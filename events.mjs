#!/usr/bin/env node
// Node.js 20+   node scripts/events.mjs [--output path/to/events.json]
//                [--seed path/to/public-donki.json]
// Scheduled public catalog refresh. The only inputs are the previous snapshot
// and the clock. All activity times and day labels in this file are UTC.
import { constants } from 'node:fs';
import { lstat, open, realpath, rename, unlink } from 'node:fs/promises';
import { basename, dirname, join, resolve } from 'node:path';
import { randomUUID } from 'node:crypto';

const HOUR=3600000, DAY=24*HOUR, MIN=60000, MAX_FILE=16*1024*1024;
const KEEP_DAYS=5*366;
const ARCHIVE={from:'2026-08-31 00:00',to:'2026-12-22 23:59'};
const iso=t=>new Date(t).toISOString();
const day=t=>iso(t).slice(0,10);
const minute=t=>iso(t).slice(0,16).replace('T',' ');
const stamp=s=>Date.parse(s.replace(' ','T')+':00Z');
const record=x=>x!==null && typeof x==='object' && !Array.isArray(x);
const validDay=s=>typeof s==='string' && /^20\d\d-\d\d-\d\d$/.test(s) &&
  Number.isFinite(Date.parse(s)) && day(Date.parse(s))===s;
const validMinute=s=>typeof s==='string' && /^20\d\d-\d\d-\d\d \d\d:\d\d$/.test(s) &&
  Number.isFinite(stamp(s)) && minute(stamp(s))===s;
const validISO=s=>typeof s==='string' && /^20\d\d-\d\d-\d\dT\d\d:\d\d:\d\d\.\d\d\dZ$/.test(s) &&
  Number.isFinite(Date.parse(s)) && iso(Date.parse(s))===s;
const validClass=s=>typeof s==='string' && /^[ABCMX]\d{1,3}(?:\.\d{1,3})?$/.test(s) && +s.slice(1)>0;
const validSpeed=x=>Number.isFinite(x) && x>0 && x<=6000;
const strength=s=>s?+s.slice(1)*10**'ABCMX'.indexOf(s[0]):-1;
const bool=x=>typeof x==='boolean'?x:null;
const keys=['flare','cme'];
function check(ok){ if(!ok) throw Error('Invalid event data'); }

// Reject invalid calendar dates, missing time zones, and unparseable timestamps.
function time(s){
  if(typeof s!=='string' || !/^20\d\d-\d\d-\d\dT\d\d:\d\d(?::[0-5]\d(?:\.\d{1,6})?)?Z$/.test(s))return null;
  const t=Date.parse(s);
  return Number.isFinite(t) && iso(t).slice(0,16)===s.slice(0,16)?minute(t):null;
}

async function destination(){
  const args=process.argv.slice(2);
  const options=new Map();
  for(let i=0;i<args.length;i+=2){
    check(['--output','--seed'].includes(args[i]) && !options.has(args[i]) && args[i+1]);
    options.set(args[i],resolve(args[i+1]));
  }
  const file=options.get('--output') || resolve('events.json'), seed=options.get('--seed');
  check(basename(file)==='events.json' && await realpath(dirname(file))===dirname(file));
  if(seed)check(basename(seed)==='public-donki.json' && await realpath(dirname(seed))===dirname(seed));
  return {file,seed};
}
function fingerprint(stat){
  check(stat.isFile() && stat.nlink===1 && stat.size<=MAX_FILE);
  return [stat.dev,stat.ino,stat.size,stat.mtimeMs].join('/');
}
async function inspect(file){
  try { return fingerprint(await lstat(file)); }
  catch(e){ if(e.code==='ENOENT')return null; throw e; }
}
async function read(file,id){
  check(id!==null);
  const f=await open(file,constants.O_RDONLY | (constants.O_NOFOLLOW||0) | (constants.O_NONBLOCK||0));
  try{
    check(fingerprint(await f.stat())===id);
    return JSON.parse((await f.readFile('utf8')).replace(/^\uFEFF/,''));
  }finally{ await f.close(); }
}
async function previous(file,id,now){
  if(id===null)return null;
  const p=await read(file,id);
  check(record(p) && validISO(p.generated_at) && Date.parse(p.generated_at)<=now+5*MIN &&
        record(p.coverage) && record(p.checked_at));
  for(const key of keys){
    const list=p[key+'s'], ranges=p.coverage[key], last=p.checked_at[key];
    check(Array.isArray(list) && Array.isArray(ranges) && record(p[key+'_history']));
    check(last===null ? (!list.length && !ranges.length) ||
      (key==='cme' && ranges.length===1 && ranges[0].to===ARCHIVE.to) :
      validISO(last) && last<=p.generated_at && ranges.length>0);
  }
  return p;
}
async function archive(file,now){
  if(!file)return null;
  const rows=await read(file,await inspect(file));
  check(Array.isArray(rows) && rows.length && rows.length<=10000 && stamp(ARCHIVE.to)<now);
  const list=rows.map(r=>parseCme(r,now));
  check(list.every(r=>r.start>=ARCHIVE.from && r.start<=ARCHIVE.to));
  return list;
}
async function save(file,id,data){
  const body=JSON.stringify(data)+'\n';
  check(Buffer.byteLength(body)<=MAX_FILE);
  const tmp=join(dirname(file),'.events-'+randomUUID()+'.tmp');
  const f=await open(tmp,'wx',0o644);
  try{
    try{ await f.writeFile(body,'utf8'); await f.sync(); }finally{ await f.close(); }
    check(await inspect(file)===id);
    await rename(tmp,file);
  }catch(e){ await unlink(tmp).catch(()=>{}); throw e; }
}

// Do not follow redirects, substitute user data, or fetch URLs inside feeds.
// Enforce a decoded-size limit even for gzip and chunked responses.
async function download(url,limit){
  const controller=new AbortController();
  const timer=setTimeout(()=>controller.abort(),22000);
  try{
    const r=await fetch(url,{redirect:'error',credentials:'omit',signal:controller.signal});
    check(r.status===200 && r.body && Number(r.headers.get('content-length'))<=limit);
    const pieces=[];
    let bytes=0;
    for await(const block of r.body){
      bytes+=block.byteLength;
      check(bytes<=limit && !controller.signal.aborted);
      pieces.push(block);
    }
    const rows=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(Buffer.concat(pieces)));
    check(Array.isArray(rows) && rows.length<=6000 && rows.every(record));
    return {rows,headers:r.headers};
  }finally{ clearTimeout(timer); controller.abort(); }
}

function flareEvent(o){
  const {start,peak_time,peak,end,satellite}=o;
  check(validMinute(start) && validMinute(peak_time) && peak_time>=start && validClass(peak));
  check(end===null || (validMinute(end) && end>=peak_time));
  return {start,peak_time,end,peak,satellite:Number.isInteger(satellite) && satellite>0 && satellite<100?satellite:null};
}
function parseFlare(row){
  // A flare with no maximum yet is not a measured peak. It will be picked
  // up on a later run. Never substitute GOES current_class for max_class.
  const start=time(row.begin_time);
  check(start);
  if(row.max_time==null && row.max_class==null && row.end_time==null && 'max_time' in row)return null;
  const end=time(row.end_time);
  check(row.end_time==null || end);
  return flareEvent({start,peak_time:time(row.max_time),end,peak:row.max_class,satellite:row.satellite});
}

function cmeEvent(o,now){
  const {id,start,location,speed,earth_time,model_time}=o;
  check(validMinute(start) && typeof id==='string' &&
    /^20\d\d-\d\d-\d\dT\d\d:\d\d:\d\d-CME-\d{3,5}$/.test(id));
  check(speed===null || validSpeed(speed));
  check(model_time===null || validMinute(model_time));
  check(earth_time===null || (model_time && validMinute(earth_time) && earth_time>start &&
    stamp(earth_time)-stamp(start)<=15*DAY));
  return {id,start,location:typeof location==='string' && /^[NS]\d{1,2}[EW]\d{1,3}$/.test(location)?location:null,
    speed,earth_time,earth_status:earth_time?(stamp(earth_time)>now?'forecast':'past_forecast'):null,
    model_time,earth_minor:earth_time?bool(o.earth_minor):null,
    earth_glancing:earth_time?bool(o.earth_glancing):null,earth_joint:earth_time?bool(o.earth_joint):null};
}

function parseCme(row,now){
  const id=row.activityID, start=time(row.startTime), analyses=row.cmeAnalyses??[];
  check(start && Array.isArray(analyses) && analyses.every(record));
  // Prefer DONKI's designated analysis. Allow a preliminary record without
  // speed and select the latest revision when more than one is designated.
  const sorted=analyses.slice().sort((a,b)=>
    Number(b.isMostAccurate===true)-Number(a.isMostAccurate===true) ||
    (time(b.submissionTime)||'').localeCompare(time(a.submissionTime)||''));
  const best=sorted[0];
  // Only the WSA-ENLIL Earth field is relevant here. impactList commonly
  // contains other planets and spacecraft. A newer run without an Earth
  // prediction supersedes an older forecast. Joint simulations may repeat.
  let model=null,model_time=null;
  for(const a of sorted){
    if(best.isMostAccurate===true && a.isMostAccurate!==true)continue;
    const runs=a.enlilList??[];
    check(Array.isArray(runs) && runs.every(record));
    for(const m of runs){
      const t=time(m.modelCompletionTime);
      if(!t || t<start || stamp(t)>now+5*MIN || (model_time && t<=model_time))continue;
      if(Array.isArray(m.cmeIDs) && m.cmeIDs.length && !m.cmeIDs.includes(id))continue;
      model=m; model_time=t;
    }
  }
  const arrival=time(model?.estimatedShockArrivalTime);
  const earth_time=arrival && arrival>start && stamp(arrival)-stamp(start)<=15*DAY?arrival:null;
  return cmeEvent({id,start,location:row.sourceLocation,speed:validSpeed(best?.speed)?best.speed:null,
    earth_time,model_time,earth_minor:model?.isEarthMinorImpact,earth_glancing:model?.isEarthGB,
    earth_joint:Array.isArray(model?.cmeIDs)?model.cmeIDs.length>1:null},now);
}

// Stale source snapshots must not move the edge of catalog coverage forward.
async function fetchFeed(key,url,began,old){
  const isFlare=key==='flare';
  const {rows,headers}=await download(url,isFlare?2*1024*1024:12*1024*1024);
  const now=Date.now();
  const header=(isFlare && headers.get('last-modified')) || headers.get('date');
  const asOf=header?Date.parse(header):now;
  check(Number.isFinite(asOf) && asOf>=now-2*HOUR && asOf<=now+5*MIN);
  const end=Math.min(asOf,now,Date.parse(day(began))+DAY-1);
  const from=isFlare?minute(end-7*DAY):day(began-29*DAY)+' 00:00';
  const to=minute(end);
  const prev=old?.coverage[key].at(-1);
  check(!prev || to>=prev.to);
  const events=rows.map(r=>isFlare?parseFlare(r):parseCme(r,now)).filter(Boolean);
  for(const e of events){
    check(e.start<=to && (!isFlare || (e.peak_time<=to && (!e.end || e.end<=to))));
    check(isFlare?stamp(e.start)>=end-8*DAY:e.start>=from);
  }
  // [] can be a quiet catalog. Do not turn a contradictory empty response
  // into a deletion of all previously listed events within the same window.
  check(events.length || !old?.[key+'s'].some(e=>e.start>=from && e.start<=to));
  return {events,from,to,checked:iso(now)};
}

function combineCoverage(ranges,fresh,cutoff,now){
  const merged=[];
  const list=fresh?[...ranges,{from:fresh.from,to:fresh.to}]:[...ranges];
  check(list.length<=KEEP_DAYS+2);
  list.sort((a,b)=>a.from.localeCompare(b.from));
  for(const r of list){
    check(record(r) && validMinute(r.from) && validMinute(r.to) && r.from<=r.to &&
          stamp(r.to)<=now+5*MIN && stamp(r.to)-stamp(r.from)<=(KEEP_DAYS+1)*DAY);
    if(r.to<cutoff) continue;
    const from=r.from<cutoff?cutoff:r.from;
    const prev=merged.at(-1);
    if(prev && stamp(from)<=stamp(prev.to)+MIN){
      if(r.to>prev.to)prev.to=r.to;
      if(from<prev.from)prev.from=from;
    }else merged.push({from,to:r.to});
  }
  return merged;
}

function mergeEvents(key,events,fresh,cutoff,now){
  const flare=key==='flare', sortBy=flare?'peak_time':'start';
  const map=new Map();
  for(const raw of events){
    const e=flare?flareEvent(raw):cmeEvent(raw,now);
    check(stamp(e[sortBy])<=now+5*MIN);
    if(e[sortBy]<cutoff || (fresh && e.start>=fresh.from && e.start<=fresh.to))continue;
    map.set(flare?e.start:e.id,e);
  }
  for(const e of fresh?.events||[])map.set(flare?e.start:e.id,e);
  return [...map.values()].sort((a,b)=>b[sortBy].localeCompare(a[sortBy]));
}

function daily(key,ranges,rows,older,cutoff){
  const flare=key==='flare';
  const result={};
  const empty=()=>flare?{count:0,peak:null,peak_time:null}:{count:0,speed:null,earth_time:null};
  // Keep compact daily records even when their detailed events age out.
  for(const [d,o] of Object.entries(older)){
    check(validDay(d));
    if(d>=cutoff.slice(0,10))continue;
    check(record(o) && Number.isInteger(o.count) && o.count>=0 && o.count<10000);
    const v={...empty(),count:o.count};
    if(o.partial===true)v.partial=true;
    if(flare && o.count){
      check(validClass(o.peak) && validMinute(o.peak_time) && o.peak_time.startsWith(d));
      v.peak=o.peak;v.peak_time=o.peak_time;
    }else if(!flare && o.count){
      check(o.speed===null || validSpeed(o.speed));
      check(o.earth_time===null || validMinute(o.earth_time));
      v.speed=o.speed;v.earth_time=o.earth_time;
    }
    result[d]=v;
  }
  // Missing day means no coverage. Zero means no events listed by that
  // catalog during covered time. Mark incomplete boundary days explicitly.
  for(const {from,to} of ranges){
    for(let t=Date.parse(from.slice(0,10));t<=stamp(to);t+=DAY){
      const d=day(t);
      const v=result[d]??=empty();
      if(from>d+' 00:00' || to<d+' 23:59')v.partial=true;
    }
  }
  for(const e of rows){
    const d=(flare?e.peak_time:e.start).slice(0,10);
    const v=result[d]??={...empty(),partial:true};
    v.count++;
    if(flare){
      if(strength(e.peak)>strength(v.peak)){v.peak=e.peak;v.peak_time=e.peak_time;}
    }else{
      if(e.speed!==null && (v.speed===null || e.speed>v.speed))v.speed=e.speed;
      // First predicted Earth shock among that day's listed CMEs. It can
      // belong to a different CME from the daily maximum speed.
      if(e.earth_time && (!v.earth_time || e.earth_time<v.earth_time))v.earth_time=e.earth_time;
    }
  }
  return result;
}

async function run(){
  const {file,seed}=await destination(),id=await inspect(file);
  const before=Date.now(),old=await previous(file,id,before);
  const initial=await archive(seed,before);
  const sources={
    flare:'https://services.swpc.noaa.gov/json/goes/primary/xray-flares-7-day.json',
    cme:'https://ccmc.gsfc.nasa.gov/DONKI-API/get/CME?startDate='+day(before-29*DAY)+'&endDate='+day(before)
  };
  const fresh=await Promise.all(keys.map(key=>fetchFeed(key,sources[key],before,old).catch(()=>null)));
  if(!fresh.some(Boolean))throw Error('No catalog available');
  const now=Date.now(),cutoff=day(now-KEEP_DAYS*DAY)+' 00:00';
  const out={generated_at:iso(now),sources,checked_at:{},coverage:{},cached_keys:[],errors:[]};
  for(const [i,key] of keys.entries()){
    const batch=fresh[i];
    const prior=[...(old?.coverage[key]||[])];
    let list=old?.[key+'s']||[];
    if(key==='cme' && initial){
      // A rerun with --seed must never resurrect a removed DONKI record
      // inside an already refreshed interval. An existing record wins a tie.
      const missing=initial.filter(r=>!prior.some(p=>p.from<=r.start && r.start<=p.to));
      list=[...missing,...list];
      prior.push(ARCHIVE);
    }
    const ranges=combineCoverage(prior,batch,cutoff,now);
    out.coverage[key]=ranges;
    out.checked_at[key]=batch?.checked || (ranges.length?old?.checked_at[key]||null:null);
    if(!batch){
      if(ranges.length)out.cached_keys.push(key);
      out.errors.push(key==='flare'?'NOAA GOES 플레어 목록 갱신 실패':'NASA DONKI CME 목록 갱신 실패');
    }
    const rows=mergeEvents(key,list,batch,cutoff,now);
    out[key+'s']=rows;
    out[key+'_history']=daily(key,ranges,rows,old?.[key+'_history']||{},cutoff);
  }
  await save(file,id,out);
  console.log('events.json updated. '+keys.map((k,i)=>k+' '+(fresh[i]?'ok':out.checked_at[k]?'cached':'unavailable')).join(', '));
}
run().catch(()=>{console.error('Event update failed. Existing snapshot left unchanged.');process.exitCode=1;});

