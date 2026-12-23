#!/usr/bin/env node
// Node.js 20+  |  node observations.mjs [--output path/to/weather.json]
// Pull public SILSO, GFZ and NOAA data. No API credentials or profile fields.
// Keep original UTC measurement times on partial failure. An unusable update
// exits nonzero without replacing the last snapshot.
import { constants } from 'node:fs';
import { lstat, open, realpath, rename, unlink } from 'node:fs/promises';
import { basename, dirname, join, resolve } from 'node:path';
import { randomUUID } from 'node:crypto';

const fileLimit = 256 * 1024;
const isRecord = obj => obj && typeof obj === 'object' && !Array.isArray(obj);

async function destination() {
  const args = process.argv.slice(2);
  if (args.length && (args.length !== 2 || args[0] !== '--output'))
    throw Error('Invalid arguments');
  const file = resolve(args[1] || 'weather.json');
  const parent = dirname(file);
  if (basename(file) !== 'weather.json' || await realpath(parent) !== parent)
    throw Error('Expected weather.json in a real directory');
  return file;
}

async function inspect(file) {
  let stats;
  try { stats = await lstat(file); }
  catch (error) {
    if (error.code === 'ENOENT') return null;
    throw error;
  }
  if (!stats.isFile() || stats.nlink !== 1 || stats.size > fileLimit)
    throw Error('Invalid previous file');
  return [stats.dev,stats.ino,stats.size,stats.mtimeMs].join('/');
}

async function readPrevious(file, stamp) {
  if (stamp === null) return {};
  const handle = await open(file,constants.O_RDONLY | (constants.O_NOFOLLOW || 0) |
                                 (constants.O_NONBLOCK || 0));
  try {
    const stats = await handle.stat();
    if (!stats.isFile() || stats.nlink !== 1 || stats.size > fileLimit)
      throw Error('Invalid previous file');
    const data = JSON.parse(await handle.readFile('utf8'));
    if (!isRecord(data) || !['sn','kp','speed','bz','xray'].some(key=>Object.hasOwn(data,key)))
      throw Error('Previous file is not an observation snapshot');
    return data;
  } finally {
    await handle.close();
  }
}

async function writeSnapshot(file,stamp,data) {
  const body = JSON.stringify(data) + '\n';
  if (Buffer.byteLength(body)>fileLimit) throw Error('Snapshot size exceeded');
  const temp = join(dirname(file),'.weather-'+randomUUID()+'.tmp');
  const handle = await open(temp,'wx',0o644);
  try {
    try {
      await handle.writeFile(body,'utf8');
      await handle.sync();
    } finally {
      await handle.close();
    }
    if ((await inspect(file))!==stamp) throw Error('Previous file changed');
    await rename(temp,file);
  } catch (error) {
    await unlink(temp).catch(()=>{});
    throw error;
  }
}

// All date strings and all Kp interval start times are UTC.
async function currentWeather(previous) {
  const noaa = 'https://services.swpc.noaa.gov/json/';
  const feeds = {
    gfz: 'https://kp.gfz.de/fileadmin/files_for_gfz_cms/Kp_ap_Ap_SN_F107_nowcast.txt',
    sn: 'https://www.sidc.be/SILSO/DATA/EISN/EISN_current.txt',
    speed: noaa + 'rtsw/rtsw_wind_1m.json',
    bz: noaa + 'rtsw/rtsw_mag_1m.json',
    xray: noaa + 'goes/primary/xray-flares-latest.json'
  };
  const names = {sn:'흑점수',kp:'Kp',speed:'태양풍',bz:'Bz',xray:'X선'};
  const maxBytes = {gfz:65536,sn:16384,speed:6000000,bz:4000000,xray:65536};
  const hour = 3600000, day = 24*hour;
  const utcDay = ms => new Date(ms).toISOString().slice(0,10);
  const utcMinute = ms => new Date(ms).toISOString().slice(0,16).replace('T',' ');
  const out = {
    sn:null,median:null,sn_date:null,sn_series:[],median_count:0,sn_history:{},
    kp:null,kp_time:null,kp_max:null,kp_history:{},kp_slots:{},
    speed:null,speed_time:null,speed_source:null,bz:null,bz_time:null,bz_source:null,
    xray:null,xray_time:null,xray_source:null,stale:[],errors:[],cached:false,cached_keys:[],
    sources:{sn:feeds.sn,kp:feeds.gfz,speed:feeds.speed,bz:feeds.bz,xray:feeds.xray}
  };

  // Limit the decompressed body as well as Content-Length. Do not follow
  // redirects, pass through any visitor data, or retry another host.
  async function download(key) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);
    try {
      const response = await fetch(feeds[key], {redirect:'error',signal:controller.signal});
      const limit = maxBytes[key];
      if (response.status!==200 || !response.body ||
          Number(response.headers.get('Content-Length'))>limit) {
        controller.abort();
        return null;
      }
      const reader = response.body.getReader();
      const decoder = new TextDecoder('utf-8',{fatal:true});
      let text = '', count = 0;
      for (;;) {
        const {value,done} = await reader.read();
        if (done) break;
        count += value.byteLength;
        if (count>limit || controller.signal.aborted) {
          controller.abort();
          return null;
        }
        text += decoder.decode(value,{stream:true});
      }
      if (controller.signal.aborted) return null;
      text += decoder.decode();
      return key==='gfz' || key==='sn' ? text : latest(key,text,Date.now());
    } catch {
      controller.abort();
      return null;
    } finally {
      clearTimeout(timer);
    }
  }

  // NOAA may supply multiple spacecraft for one minute. Retain only good
  // primary measurements. GOES current_class is not the last flare's peak.
  function latest(key,text,now) {
    const rows = JSON.parse(text);
    if (!Array.isArray(rows)) return null;
    let best = null;
    for (const row of rows) {
      if (!row || typeof row.time_tag!=='string') continue;
      const tag = row.time_tag;
      if (best && tag.slice(0,16)<best.tag) continue;
      if (!/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d{1,6})?Z?$/.test(tag)) continue;
      const ms = Date.parse(tag.endsWith('Z')?tag:tag+'Z');
      if (!Number.isFinite(ms) || ms>now || ms<now-12*hour ||
          (best && ms<=best.ms) || new Date(ms).toISOString().slice(0,19)!==tag.slice(0,19)) continue;
      let value, source;
      if (key==='xray') {
        value = row.current_class;
        if (typeof value!=='string' || !/^[ABCMX]\d{1,3}(?:\.\d{1,3})?$/.test(value)) continue;
        source = Number.isInteger(row.satellite) && row.satellite>0 && row.satellite<100
                 ? 'GOES-'+row.satellite : 'GOES';
      } else {
        if (row.active!==true || (row.overall_quality!==undefined && row.overall_quality!==0)) continue;
        value = key==='speed'?row.proton_speed:row.bz_gsm;
        if (!Number.isFinite(value) ||
            (key==='speed' ? value<=0 || value>5000 : Math.abs(value)>=1000)) continue;
        source = typeof row.source==='string' && /^[A-Za-z0-9 _-]{1,24}$/.test(row.source)
                 ? row.source : 'NOAA';
      }
      best = {value,ms,source,tag:tag.slice(0,16)};
    }
    return best;
  }

  const [gfz,silso,speed,bz,xray] = await Promise.all(
    ['gfz','sn','speed','bz','xray'].map(download)
  );
  const now = Date.now(), today = utcDay(now);
  const fresh = [], carried = new Set();
  out.generated_at = new Date(now).toISOString();
  function accept(key,ms,value) {
    const age = (now-ms)/hour;
    if (!Number.isFinite(age) || age<0 || age>({sn:168,kp:24}[key]??12)) return false;
    if (age>({sn:48,kp:6}[key]??1)) out.stale.push(key);
    if (carried.has(key)) out.cached_keys.push(key);
    else fresh.push(key);
    out[key] = value;
    if (key==='sn') out.sn_date = utcDay(ms);
    else out[key+'_time'] = utcMinute(ms);
    return true;
  }

  const snSource = {};
  function daily(text,isGFZ) {
    if (!text) return;
    for (const row of text.split(/\r?\n/)) {
      if (!row || row.startsWith('#')) continue;
      const p = row.trim().split(/\s+/);
      if (p.length!==(isGFZ?28:8) || !/^\d{4}$/.test(p[0]) ||
          !/^\d{1,2}$/.test(p[1]) || !/^\d{1,2}$/.test(p[2])) continue;
      const key = p[0]+'-'+p[1].padStart(2,'0')+'-'+p[2].padStart(2,'0');
      const ms = Date.parse(key+'T00:00:00Z');
      if (!Number.isFinite(ms) || ms>now || ms<now-100*day || utcDay(ms)!==key) continue;
      if (isGFZ) {
        const serial = (ms-Date.UTC(1932,0,1))/day;
        if (+p[3]!==serial || +p[4]!==serial+.5 || !/^[012]$/.test(p[27])) continue;
        for (let j=0; j<8; j++) {
          const t = ms+3*j*hour, k = +p[7+j];
          if (t<=now && validKp(k))
            out.kp_slots[utcMinute(t)] = k;
        }
      } else if (!Number.isInteger(+p[6]) || +p[6]<=0) continue;
      const n = +p[isGFZ?24:4];
      if (Number.isInteger(n) && n>=0 && n<=2000) {
        out.sn_history[key] = n;
        snSource[key] = isGFZ?feeds.gfz:feeds.sn;
      }
    }
  }
  // GFZ supplies recent history across the month boundary. SILSO's current
  // monthly EISN file takes precedence where both report a valid number.
  daily(gfz,true);
  daily(silso,false);
  // Only allow validated public fields back into the snapshot. Rebuild the
  // series, daily maxima, links and flags instead of copying metadata or text.
  function dateMs(tag) {
    if (typeof tag!=='string' || !/^\d{4}-\d\d-\d\d$/.test(tag)) return NaN;
    const ms = Date.parse(tag+'T00:00:00Z');
    return Number.isFinite(ms) && utcDay(ms)===tag && ms<=now && now-ms<=366*day ? ms : NaN;
  }
  function timeMs(tag) {
    if (typeof tag!=='string' || !/^\d{4}-\d\d-\d\d \d\d:\d\d$/.test(tag)) return NaN;
    const date = dateMs(tag.slice(0,10));
    const ms = date + (Number(tag.slice(11,13))*60+Number(tag.slice(14)))*60000;
    return Number.isFinite(ms) && ms<=now && utcMinute(ms)===tag ? ms : NaN;
  }
  function validKp(v) {
    return Number.isFinite(v) && v>=0 && v<=9 && Math.abs(3*v-Math.round(v*3))<=.015;
  }
  const previousSN = isRecord(previous.sn_history) ? previous.sn_history : {};
  const previousKP = isRecord(previous.kp_slots) ? previous.kp_slots : {};
  const lastSN = Object.keys(out.sn_history).sort().at(-1);
  const lastKP = Object.keys(out.kp_slots).sort().at(-1);
  function recoverSN(key,n) {
    if (!Number.isFinite(dateMs(key)) || !Number.isInteger(n) || n<0 || n>2000 ||
        Object.hasOwn(out.sn_history,key)) return;
    out.sn_history[key] = n;
    snSource[key] = previous.sources?.sn===feeds.gfz ? feeds.gfz : feeds.sn;
  }
  function recoverKP(tag,v) {
    const ms = timeMs(tag);
    if (ms%(3*hour)===0 && validKp(v) && !Object.hasOwn(out.kp_slots,tag)) out.kp_slots[tag]=v;
  }
  recoverSN(previous.sn_date,previous.sn);
  recoverKP(previous.kp_time,previous.kp);
  for (const [date,n] of Object.entries(previousSN)) recoverSN(date,n);
  for (const [tag,v] of Object.entries(previousKP)) recoverKP(tag,v);
  const date = Object.keys(out.sn_history).sort().at(-1);
  if (date!==lastSN) carried.add('sn');
  if (date && accept('sn',dateMs(date),out.sn_history[date])) {
    out.sources.sn = snSource[date];
    const end = Date.parse(date);
    for (let i=27;i>=0;i--) out.sn_series.push(out.sn_history[utcDay(end-i*day)]??null);
    const prior = out.sn_series.slice(0,27).filter(Number.isFinite).sort((a,b)=>a-b);
    out.median_count = prior.length;
    if (prior.length===27) out.median = prior[13];
    else out.errors.push('직전 27일 흑점수에 결측이 있어요.');
  }
  const byDate = {};
  const slots = Object.keys(out.kp_slots).sort();
  for (const tag of slots) (byDate[tag.slice(0,10)]??=[]).push(out.kp_slots[tag]);
  for (const [key,values] of Object.entries(byDate)) {
    if (values.length===8 || key===today) out.kp_history[key] = Math.max(...values);
  }
  const last = slots.at(-1);
  if (last!==lastKP) carried.add('kp');
  if (last && accept('kp',timeMs(last),out.kp_slots[last]))
    out.kp_max = Math.max(...byDate[last.slice(0,10)]);
  for (const [key,observation] of Object.entries({speed,bz,xray})) {
    const oldTime = timeMs(previous[key+'_time']), old = previous[key];
    const ok = key==='xray'
      ? typeof old==='string' && /^[ABCMX]\d{1,3}(?:\.\d{1,3})?$/.test(old)
      : Number.isFinite(old) && (key==='speed' ? old>0 && old<=5000 : Math.abs(old)<1000);
    if (ok && oldTime>(observation?.ms ?? -Infinity)) {
      carried.add(key);
      if (accept(key,oldTime,old)) {
        const instrument = previous[key+'_source'];
        if (typeof instrument==='string' && /^(?:GOES-\d{1,2}|GOES|ACE|SOLAR1|SOLAR-1|IMAP|DSCOVR|NOAA)$/.test(instrument))
          out[key+'_source'] = instrument;
      }
    } else if (observation && accept(key,observation.ms,observation.value)) {
      out[key+'_source'] = observation.source;
    }
  }
  if (!fresh.length) throw Error('No usable observations returned');
  out.cached = out.cached_keys.length>0;
  if (out.cached) out.errors.push(out.cached_keys.map(k=>names[k]).join(' · ')+' 저장된 관측값');
  const absent = Object.keys(names).filter(k=>out[k]===null);
  if (absent.length) out.errors.push(absent.map(k=>names[k]).join(' · ')+' 자료 없음');
  if (out.stale.length) out.errors.push(out.stale.map(k=>names[k]).join(' · ')+' 갱신 지연');
  return out;
}


try {
  const file = await destination();
  const stamp = await inspect(file);
  const previous = await readPrevious(file,stamp);
  const data = await currentWeather(previous);
  await writeSnapshot(file,stamp,data);
  const keys = ['sn','kp','speed','bz','xray'];
  const count = keys.filter(k=>data[k]!==null).length;
  console.log('Observation snapshot saved',data.generated_at,
              'available',count,'retained',data.cached_keys.length,'delayed',data.stale.length);
} catch {
  // No provider response, user-controlled filename, or environment data in logs.
  console.error('Observation update failed. Check feed availability and the destination weather.json file. No snapshot replaced.');
  process.exitCode = 1;
}
