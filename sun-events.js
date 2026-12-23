'use strict';
// Times in the source feeds are UTC. All day boundaries are computed locally.
const SolarEvents=(()=>{
 const MIN=60000, DAY=86400000, HOUR=3600000;
 const utc=t=>typeof t==='string'?Date.parse(t.replace(' ','T')+':00Z'):NaN;
 const stamp=ms=>new Date(ms).toISOString().slice(0,10);
 const minute=ms=>new Date(ms).toISOString().slice(11,16);
 const power=label=>typeof label==='string'&&/^[ABCMX]\d{1,3}(?:\.\d{1,3})?$/.test(label)
   ? Number(label.slice(1))*10**('ABCMX'.indexOf(label[0])-2):0;
 const dateMs=s=>Date.parse(s+'T00:00:00Z');
 // Binary search for the first valid local minute, including DST transitions.
 function windowFor(day,zone='UTC'){
  const d=dateMs(day);
  if(!Number.isFinite(d))return null;
  if(!zone||zone==='UTC')return [d,d+DAY];
  const m=zone.match(/^([+-])(\d\d):(\d\d)$/);
  if(m){const s=d-(m[1]==='-'?-1:1)*(Number(m[2])*60+Number(m[3]))*MIN;return [s,s+DAY]}
  try{
   const f=new Intl.DateTimeFormat('en-CA',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit'});
   const local=ms=>{const o=Object.fromEntries(f.formatToParts(ms).map(x=>[x.type,x.value]));return o.year+'-'+o.month+'-'+o.day};
   function edge(t){
    const label=stamp(t);let lo=t/MIN-1600,hi=t/MIN+1600;
    while(lo<hi){const mid=Math.floor((lo+hi)/2);if(local(mid*MIN)<label)lo=mid+1;else hi=mid}
    return lo*MIN;
   }
   const from=edge(d),to=edge(d+DAY);
   return from<to&&local(from)===day?[from,to]:null;
  }catch{return null}
 }
 const overlap=(a,b,c,d)=>a<d&&c<b;
 function indexed(data,key){
  if(!data||!Array.isArray(data.events))return null;
  const flare=key==='flare',scale=flare?MIN:1000;
  const ranges=flare?data.coverage.map(([s,e])=>[dateMs(s),dateMs(e)+DAY]):[[data.start*1000,data.end*1000]];
  const gaps=(data.gaps||[]).map(([s,e])=>flare?[dateMs(s),dateMs(e)+DAY]:[s*1000,e*1000]);
  const partial=(data.partial||[]).map(([s,e])=>[dateMs(s),dateMs(e)+DAY]);
  const saturated=new Set(data.saturated||[]);
  const near=ms=>{
   let lo=0,hi=data.events.length;
   while(lo<hi){const i=Math.floor((lo+hi)/2);if(data.events[i][0]*scale<ms)lo=i+1;else hi=i}
   return lo;
  };
  return (from,to)=>{
   if(!ranges.some(([s,e])=>overlap(from,to,s,e)))return null;
   let edge=from;
   for(const [s,e] of ranges)if(s<=edge&&e>edge)edge=e;
   const missing=edge<to||gaps.some(([s,e])=>overlap(from,to,s,e));
   const incomplete=missing||partial.some(([s,e])=>overlap(from,to,s,e));
   const list=data.events.slice(near(from),near(to)).map(([t,v,h])=>flare?
    {time:t*scale,peak:v,saturated:saturated.has(t)}:{time:t*scale,speed:v,halo:h===1});
   if(!list.length&&incomplete)return null;
   if(!flare&&!list.length&&to>data.gapEnd*1000)return null;
   return {source:flare?'GOES':'SOHO/LASCO',partial:incomplete,list};
  };
 }
 function buildRecent(data){
  if(!data||!Number.isFinite(Date.parse(data.generated_at))||!data.coverage||!data.checked_at)throw Error('Invalid events');
  const result={created:Date.parse(data.generated_at)};
  for(const key of ['flare','cme']){
   const flare=key==='flare',raw=data[key+'s'];
   if(!Array.isArray(raw)||!Array.isArray(data.coverage[key]))throw Error('Invalid catalog');
   const list=raw.map(e=>flare?{time:utc(e.peak_time),peak:e.peak}:
    {time:utc(e.start),speed:e.speed,arrival:utc(e.earth_time),joint:e.earth_joint===true});
   if(list.some(e=>!Number.isFinite(e.time)||(flare?!power(e.peak):
      e.speed!=null&&(!Number.isFinite(e.speed)||e.speed<=0||e.speed>10000))))throw Error('Invalid record');
   result[key]={list,source:flare?'GOES':'NASA DONKI',checked:Date.parse(data.checked_at[key]),
    ranges:data.coverage[key].map(r=>[utc(r.from),utc(r.to)+MIN])};
  }
  return result;
 }
 function describe(key,sample){
  if(!sample)return null;
  const {list}=sample, flare=key==='flare';
  const priority=e=>flare?power(e.peak):(e.speed??-1);
  return {...sample,count:list.length,top:list.reduce((a,e)=>!a||priority(e)>priority(a)?e:a,null)};
 }
 function dayEvents(key,window,archive,live,now,ongoing){
  if(!window)return null;
  const [from,end]=window,to=Math.min(end,now+1), feed=live?.[key];
  if(from>=to)return null;
  let recent=null;
  const edge=feed?.ranges.at(-1)?.[1];
  if(feed&&(!ongoing||(Number.isFinite(feed.checked)&&feed.checked<=now+15*MIN&&
    now-feed.checked<=6*HOUR&&Number.isFinite(edge)&&now-edge<=6*HOUR))){
   const until=ongoing?Math.min(to,edge):to;
   if(until>from&&feed.ranges.some(([s,e])=>overlap(from,until,s,e))){
    const partial=!feed.ranges.some(([s,e])=>s<=from&&e>=until);
    const list=feed.list.filter(e=>from<=e.time&&e.time<to);
    if(!partial||list.length)recent={source:feed.source,partial,list,checked:feed.checked,through:edge-MIN};
   }
  }
  // Pick a single catalog for each event type. Never double count overlap.
  if(ongoing||recent&&!recent.partial)return describe(key,recent);
  const old=archive?.(from,to);
  return describe(key,old||recent);
 }
 function resolve(day,zone,archives,live,now=Date.now(),today=false){
  const window=windowFor(day,zone);
  const info={day,zone,window,arrivals:[]};
  for(const key of ['flare','cme'])info[key]=dayEvents(key,window,archives[key],live,now,today||window?.[1]>now);
  const cm=live?.cme;
  if(today&&window&&cm&&now-cm.checked<=6*HOUR&&cm.checked<=now+15*MIN&&now-cm.ranges.at(-1)?.[1]<=6*HOUR){
   info.arrivals=[...new Set(cm.list.filter(e=>e.time<=now&&e.arrival>=window[0]&&e.arrival<window[1]).map(e=>e.arrival))].sort((a,b)=>a-b);
  }
  return info;
 }
 function value(key,item){
  if(!item)return '자료 없음';
  if(!item.count)return '등록 0건';
  const top=key==='flare'?item.top.peak+(item.top.saturated?'*':''):
   Number.isFinite(item.top.speed)?Math.round(item.top.speed)+' km/s':'';
  return (top?top+' · ':'')+item.count+'건'+(item.partial?' (일부)':'');
 }
 // Symbolic guidance, not a physical prediction. Never infer a CME arrival from its speed.
 function compare(birth,today,subject){
  const f=today.flare,b=birth.flare,c=today.cme,a=birth.cme,arr=today.arrivals.length>0;
  const F=power(f?.top?.peak),B=power(b?.top?.peak);
  const canCompare=f&&b&&!f.partial&&!b.partial&&!f.top?.saturated&&!b.top?.saturated;
  let flash=null,motion=null,title='';
  if(f){
   if(!f.count)flash=canCompare&&b.count?'rest':'quiet';
   else if(!canCompare)flash=F>=10?'burst':f.count>=3?'multiple':'single';
   else if(!b.count||F>=B*2)flash='up';
   else if(B>=F*2)flash='down';
   else flash=f.count>b.count?'multiple':f.count<b.count?'fewer':'match';
  }
  const origin=a?.partial?null:a;
  if(arr)motion='arrival';
  else if(c){
   if(!c.count)motion=origin?.count?'settle':'still';
   else if(c.top.speed>=1000)motion=origin?.top?.speed>=1000?'again':'fast';
   else if(!origin)motion=c.count>1?'several':'move';
   else if(!origin.count)motion='new';
   else motion=origin.top.speed>=1000?'steady':c.count>1?'several':'return';
  }
  const action={
   quiet:['하던 분석 한 가지를 이어가세요.','상대의 이야기를 먼저 들어 보세요.','익숙한 일부터 가볍게 시작해요.'],
   rest:['새 분석 전에 기존 결과를 정리해요.','새 약속보다 지난 대화를 이어가세요.','벌여 둔 일 하나를 마무리해요.'],
   burst:['눈에 띈 가설 하나를 바로 검토하세요.','전하고 싶은 말을 한 문장으로 건네세요.','떠오른 생각 하나를 작게 시험해요.'],
   single:['질문 하나를 메모해 두세요.','가벼운 안부를 먼저 건네보세요.','미뤄 둔 일의 첫 단계만 해보세요.'],
   multiple:['가설을 나란히 적고 하나만 검증해요.','여러 대화 중 답하고 싶은 한 곳에 집중해요.','할 일이 겹치면 한 가지만 먼저 골라요.'],
   up:['새로운 가설을 작은 표본으로 시험해요.','먼저 구체적인 만남을 제안해 봐요.','생각만 하던 일을 오늘 작게 시작해요.'],
   down:['결론을 내기 전에 오차를 확인하세요.','긴 설득보다 짧은 질문을 건네세요.','시작한 일을 한 번 더 다듬어 봐요.'],
   fewer:['변수 하나를 골라 차이를 살펴봐요.','한 사람과 긴 대화를 나눠 보세요.','일정을 줄이고 한 가지에 집중해요.'],
   match:['성과가 좋았던 분석 순서를 다시 써 봐요.','편하게 대화했던 주제를 다시 꺼내요.','평소 잘 맞았던 순서로 시작하세요.']
  };
  const movement={
   arrival:'도달 예보가 있어 일정 사이에 여유를 두세요.',
   settle:'새 약속을 잡기 전에 남은 일을 정리해요.',
   still:'계획한 순서를 차분히 따라가세요.',
   move:'예정에 없던 제안은 조건부터 확인해요.',
   new:'작은 일정 변경을 한 번 시도해 봐요.',
   several:'일정이 겹칠 때를 대비해 순서를 정해요.',
   return:'예전에 잘 풀렸던 대응 방법을 떠올려요.',
   fast:'계획을 바꾸기 전에 대안을 하나 준비해요.',
   again:'급한 일은 익숙한 확인 절차부터 밟으세요.',
   steady:'서두르기보다 중간 점검을 한 번 넣어요.'
  };
  const flabel={quiet:'등록 없음',rest:'정리',burst:'빠른 시도',single:'한 걸음',multiple:'우선순위',up:'시작',down:'다듬기',fewer:'집중',match:'같은 리듬'};
  const clabel={arrival:'일정 여유',settle:'마무리',still:'계획 유지',move:'조건 확인',new:'작은 변화',several:'순서 조율',return:'경험 활용',fast:'대안 준비',again:'익숙한 점검',steady:'중간 점검'};
  if(arr)title='일정에 여유를 남길 날';
  else if(motion==='fast'||motion==='again')title='두 번째 선택지를 챙길 날';
  else if(flash==='up'&&F>=10)title='작은 시도로 문을 열 날';
  else if(flash==='down'&&motion==='settle')title='매듭을 짓기 좋은 날';
  const notes=[];
  for(const [key,label,tip] of [['flare','플레어',flabel[flash]],['cme','CME',clabel[motion]]]){
   const then=value(key,birth[key]),current=value(key,today[key]);
   notes.push([label,'탄생일 '+then+'\n오늘 '+current+(tip?'\n'+(key==='cme'&&arr?'지구 도달 예보 · ':'')+'→ '+tip:'\n오늘 자료가 없어 풀이에서 제외')]);
  }
  return {title,flash,motion,flare:action[flash]?.[subject]||'',cme:movement[motion]||'',notes};
 }
 return {indexed,buildRecent,resolve,compare,value,windowFor,minute,stamp,power};
})();
