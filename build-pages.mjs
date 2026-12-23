// Build the entire site off-line from the user's perspective. No user requests or profile values are processed here.
import {mkdir,readFile,writeFile,appendFile,copyFile,stat} from 'node:fs/promises';
import {existsSync} from 'node:fs';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
import {setTimeout as delay} from 'node:timers/promises';
import {fetchForecast} from './flame.mjs';
import {collectFlareModels} from './flare-models.mjs';
import {collectSpaceModels} from './space-models.mjs';
const run=promisify(execFile);
const root='site';
const base='https://coffee77iruk.github.io/solar-signature/';
const json=async file=>JSON.parse(await readFile(file,'utf8'));
async function previous(name,max){
 const url=base+name;
 for(let attempt=0;attempt<3;attempt++)try{
  const response=await fetch(url,{redirect:'error',signal:AbortSignal.timeout(15000)});
  if(response.status===404&&name==='events.json'&&!existsSync('observations'))return;
  assert(response.ok&&Number(response.headers.get('content-length'))<=max);
  const parts=[];let size=0;
  for await(const bytes of response.body){
   size+=bytes.length;
   assert(size<=max);
   parts.push(bytes);
  }
  const d=JSON.parse(Buffer.concat(parts).toString('utf8'));
  assert(d&&Array.isArray(d.errors)&&Number.isFinite(Date.parse(d.generated_at)));
  if(name==='events.json')assert(Array.isArray(d.flares)&&Array.isArray(d.cmes)&&d.coverage);
  if(name==='weather.json')assert(Object.hasOwn(d,'kp'));
  await writeFile(root+'/'+name,JSON.stringify(d),{flag:'wx'});
  return;
 }catch{
  if(attempt===2)throw Error('Refusing to lose previous '+name);
  await delay((attempt+1)*2000);
 }
}
async function forecast(){
 // Keep each forecast separate. A missing panel must never masquerade as 0%.
 const [first,solar,space]=await Promise.allSettled([
  fetchForecast(),collectFlareModels(),collectSpaceModels()
 ]);
 const f=first.value;
 const flame=f&&Date.now()-Date.parse(f.input_at)<6*3600000&&f.max_c_plus&&f.max_m_plus?f:null;
 const models={flate:null,iff:null,flimb:null,aespa:null,aieflux:null,...solar.value,...space.value};
 const available=Object.keys({flame,...models}).filter(k=>k==='flame'?flame:models[k]);
 // Keep FLAME's original top-level fields usable by already-open v3 tabs.
 const panel=available.length?{version:2,collected_at:new Date().toISOString(),...flame,models}:null;
 await writeFile(root+'/forecast.json',JSON.stringify(panel)+'\n');
 console.log('SSWM public models available:',available.join(', ')||'none');
 return panel;
}
const hour=3600000, day=24*hour;
const koreaDate=ms=>new Date(ms+9*hour).toISOString().slice(0,10);
const toUTC=ms=>new Date(ms).toISOString().slice(0,16).replace('T',' ');
async function daily(weather,events,model){
 // The first successful collection of each Korean day produces exactly one file.
 const observed=Date.parse(weather.generated_at);
 const date=koreaDate(observed), file='observations/'+date.slice(0,4)+'/'+date+'.json';
 if(existsSync(file))return console.log('Already archived for '+date+' KST.');
 assert(Math.abs(Date.now()-observed)<hour);
 const start=Date.parse(date+'T00:00:00+09:00');
 const from=toUTC(start-day),until=toUTC(start);
 const inRange=tag=>tag>=from&&tag<until;
 const read=(row,names)=>Object.fromEntries(names.map(key=>[key,row[key]??null]));
 const record={
  archive_date_kst:date, snapshot_time_utc:weather.generated_at,
  latest:read(weather,['sn','sn_date','median','median_count','kp','kp_time','kp_max','speed','speed_time','speed_source','bz','bz_time','bz_source','xray','xray_time','xray_source','cached_keys','stale','errors']),
  units:{speed:'km/s',bz:'nT',cme_speed:'km/s',time:'UTC'},
  sources:weather.sources,
  interval:{date_kst:koreaDate(start-day),from_utc:from,until_utc_exclusive:until},
  kp_slots:Object.fromEntries(Object.entries(weather.kp_slots||{}).filter(([t])=>inRange(t))),
  event_catalogs:events.sources, event_checked_at:events.checked_at, event_errors:events.errors,
  experimental_forecast:model,
  coverage:Object.fromEntries(['flare','cme'].map(k=>[k,events.coverage[k].some(r=>r.from<=from&&r.to>=toUTC(start-60000))])),
  flares:events.flares.filter(e=>inRange(e.peak_time)).map(e=>read(e,['start','peak_time','end','peak','satellite'])),
  cmes:events.cmes.filter(e=>inRange(e.start)).map(e=>read(e,['id','start','location','speed','earth_time','model_time','earth_joint','earth_glancing']))
 };
 const encoded=Buffer.from(JSON.stringify(record,null,2)+'\n').toString('base64');
 assert(encoded.length<120000,'Unexpected archive size');
 if(process.env.GITHUB_OUTPUT)
  await appendFile(process.env.GITHUB_OUTPUT,'date='+date+'\nsnapshot='+encoded+'\n');
 console.log('Prepared',file,record.flares.length,'flares,',record.cmes.length,'CMEs.');
}
async function collect(name,args){
 try{
  const {stdout}=await run(process.execPath,args,{timeout:80000});
  console.log(stdout.trim());
 }catch{
  // If no new event catalog is reachable, keep the timestamps on the last
  // complete snapshot. Do not publish empty data over a working site.
  if(name!=='events.json'||!existsSync(root+'/'+name))throw Error('Collection failed: '+name);
  console.warn('Using previous events.json with original timestamps.');
 }
 return json(root+'/'+name);
}
await mkdir(root);
for(const name of ['index.html','app.js','sun-events.js','theme.css','history.json','intervals.bin','mark.svg','places.json','sun.jpg','historical_cme.json','historical_flare.json']){
 assert((await stat(name)).isFile());
 if(name.endsWith('.js'))await run(process.execPath,['--check',name]);
 if(name.startsWith('historical_'))assert((await json(name)).events.length>1000);
 await copyFile(name,root+'/'+name);
}
await Promise.all([previous('weather.json',262144),previous('events.json',16777216)]);
const [model,weather,events]=await Promise.all([
 forecast(),
 collect('weather.json',['observations.mjs','--output',resolve(root,'weather.json')]),
 collect('events.json',['events.mjs','--output',resolve(root,'events.json'),'--seed',resolve('public-donki.json')])
]);
assert(weather.generated_at&&Array.isArray(weather.errors)&&events.checked_at&&events.coverage);
await daily(weather,events,model);

