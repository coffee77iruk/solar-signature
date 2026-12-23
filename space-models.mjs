// Public SSWM plot data only. Never execute page code or follow embedded URLs.
// source is also the human-readable provenance link for each forecast.
import {fetchPanel} from './flame.mjs';
const urls={
  aespa:'https://sswl.mgjeon.com/realtime/aespa',
  aieflux:'https://sswl.mgjeon.com/realtime/aieflux'
};
const H=3600000;
const iso=t=>new Date(t).toISOString();
function check(ok){if(!ok)throw Error('Unverified public forecast');}
function one(text,re){
  const hits=[...text.matchAll(re)];
  check(hits.length===1);
  return hits[0][1];
}
function utc(s){
  check(typeof s==='string' && /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d{1,6})?(?:Z|\+00:00)$/.test(s));
  const ms=Date.parse(s);
  check(Number.isFinite(ms) && iso(ms).slice(0,19)===s.slice(0,19));
  return ms;
}
function field(s,k){
  return one(s,new RegExp('(?:^|[,\\{])'+k+':"([^"]{1,90})"','g'));
}
function numeric(s,k){
  const v=Number(one(s,new RegExp('(?:^|[,\\{])'+k+':(-?(?:\\d+\\.?\\d*|\\.\\d+)(?:[eE][+-]?\\d+)?)(?=[,}])','g')));
  check(Number.isFinite(v));
  return v;
}
function attr(s,k){return one(s,new RegExp('\\s'+k+'="([^"]+)"','g'));}
function plot(html,key){
  const visible=html.replace(/<(script|template|style|noscript)\b[^>]*>[\s\S]*?<\/\1\s*>/gi,'').replace(/<!--[\s\S]*?-->/g,'');
  const main=one(visible,/<main\b[^>]*>([\s\S]*?)<\/main>/gi);
  check(attr(main,'data-model')===key && one(main,/<h2\b[^>]*id="model-heading"[^>]*>([^<]+)<\/h2>/g)==='SSWM/'+key.toUpperCase());
  const svg=one(main,/(<svg\b[^>]*data-first-forecast-time=[^>]*>[\s\S]*?<\/svg>)/g);
  const wind=key==='aespa';
  const first=utc(attr(svg,'data-first-forecast-time')),last=utc(attr(svg,'data-last-forecast-time'));
  const count=Number(attr(svg,'data-forecast-count'));
  check(count>1 && count<=400 && last===first+(count-1)*H && first%H===0);
  const path=one(svg,wind?/(<path\b[^>]*data-series="forecast"[^>]*>)/g:
    /(<path\b[^>]*data-series="primary-forecast"[^>]*>)/g);
  const d=attr(path,'d');
  check(/^M\d+\.\d+,\d+\.\d+(?: L\d+\.\d+,\d+\.\d+)+$/.test(d));
  const points=d.split(' ').map(p=>p.slice(1).split(',').map(Number));
  check(points.length===count);
  // Check the *rendered* axis scale and every supplied forecast point. Plot
  // coordinates are used only for validation, never as the returned values.
  const ticks=[...svg.matchAll(/<text\b[^>]*class="[^"]*y-label[^"]*"[^>]*>(.*?)<\/text>/g)];
  check(ticks.length===(wind?5:7));
  ticks.forEach(([tag,text],i)=>{
    check(Number(attr(tag,'y'))===252-i*(wind?60:40));
    if(wind)check(Number(text)===200+i*175);
    else check(one(text,/^10<tspan\b[^>]*>(\d)<\/tspan>$/g)===String(i));
  });
  function verify(t,v){
    const index=(t-first)/H;
    check(Number.isInteger(index) && index>=0 && index<count && v>0);
    const [x,y]=points[index];
    const expected=wind?252-(v-200)*240/700:252-40*Math.log10(v);
    check(Math.abs(y-expected)<0.006 && (!index || x>points[index-1][0]));
  }
  return {main,svg,first,last,count,verify};
}
function result(key,kind,issued,input,now,horizon,hourly){
  check(input<=issued && issued<=now && now-input<=6*H && hourly.length>0);
  check(hourly.some(p=>Date.parse(p.at)>now));
  return {source:urls[key],kind,generated_at:iso(now),issued_at:iso(issued),input_at:iso(input),
    horizon_hours:horizon,hourly};
}
function bins(s){
  check(s.startsWith('{') && s.endsWith('}'));
  return s.slice(1,-1).split('},{').map(raw=>{
    const row='{'+raw+'}';
    check(field(row,'hour_label_policy')==='utc-hour-end-v1');
    const t=utc(field(row,'window_end'));
    check(t%H===0 && utc(field(row,'time'))===t && utc(field(row,'window_start'))===t-H);
    return {row,t,v:numeric(row,'value')};
  });
}
function wind(html,now){
  const {main,svg,first,last,count,verify}=plot(html,'aespa');
  check(main.includes('ACE (Forecast)') && svg.includes('4-day forecast'));
  // The displayed series is the separate paired-AIA replay, not the 72 h
  // operational formula and not the observed ACE or persistence series.
  const meta=one(html,/current_context:\{aespa_dual:\{([^{}]{1,600})\}/g);
  const issued=utc(field(meta,'issued_at'));
  check(utc(field(meta,'target_end'))===last && field(meta,'coronal_hole_method')==='EZSEG');
  const selected=one(svg,/(<circle\b[^>]*selected-forecast-point[^>]*>[\s\S]*?<\/circle>)/g);
  check(utc(attr(selected,'data-target-time'))===last && utc(attr(selected,'data-source-time'))===last-96*H);
  const series=bins(one(html,/image_forecast_points:\[([^\]]+)\]/g))
    .filter(p=>p.t-H>=first && p.t-H<=last);
  check(series.length===count);
  const hourly=[];
  let input;
  for(const [i,{row,t,v}] of series.entries()){
    const start=t-H, scheduled=start-96*H;
    check(start===first+i*H && v>0 && v<=5000);
    verify(start,v);
    // Skip earlier archival samples. Only intervals starting at or after
    // the published batch issue qualify for today's forecast.
    if(start<issued)continue;
    check(field(row,'calculation_mode')==='direct_211_ezseg_193');
    check(utc(field(row,'scheduled_source_time'))===scheduled);
    check(utc(field(row,'ace_source_time'))===start-27*24*H);
    input=utc(field(row,'source_time'));
    check(Math.abs(input-scheduled)<=H/2 && input<=issued);
    hourly.push({at:iso(t),value:Number(v.toFixed(1)),origin_at:iso(input)});
  }
  check(hourly.length>=24 && hourly.length<=97);
  check(Math.abs(Number(one(selected,/, ([\d.]+) km\/s<\/title>/g))-hourly.at(-1).value)<0.01);
  return result('aespa','image_linked',issued,input,now,96,hourly);
}
function flux(html,now){
  const {main,first,last,count,verify}=plot(html,'aieflux');
  // Match the issued primary product only, never the secondary run,
  // the historical inputs, or an observational GOES data series.
  const panel=one(html,/products:\{eflux:\{([\s\S]*?)\},efluxSecondary:/g);
  check(field(panel,'alignment_policy')==='issue-anchored-hour-end-v3');
  check(field(panel,'electron_source')==='primary' && field(panel,'issue_kind')==='issued_as_received');
  check(panel.endsWith('status:"ready"') && count===72);
  const input=utc(field(panel,'source_as_of')),issued=utc(field(panel,'published_at'));
  check(utc(field(panel,'issue_time'))===input && first===input+H && last===input+72*H);
  check(utc(field(panel,'forecast_start'))===first && utc(field(panel,'forecast_end'))===last);
  const series=bins(one(panel,/sample_count:72,sample_unit:"pfu",samples:\[([^\]]+)\],satellite:/g));
  const satellite=Number(one(panel,/\],satellite:(\d{1,2}),source_as_of:/g));
  check(series.length===72 && main.includes('GOES-'+satellite+' (Forecast)'));
  const hourly=series.map(({row,t,v},i)=>{
    check(t===first+i*H && v>0 && v<=1e7 && Math.abs(Math.log10(v)-numeric(row,'log10_flux'))<1e-5);
    verify(t,v);
    return {at:iso(t),value:Number(v.toPrecision(6))};
  });
  return {...result('aieflux','primary',issued,input,now,72,hourly),satellite};
}
export async function collectSpaceModels(){
  async function get(key,parse){
    try{return parse(await fetchPanel(urls[key]),Date.now());}catch{return null;}
  }
  const [aespa,aieflux]=await Promise.all([get('aespa',wind),get('aieflux',flux)]);
  return {aespa,aieflux};
}

