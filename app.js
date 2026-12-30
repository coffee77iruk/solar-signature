'use strict';
(()=>{
if (window.self !== window.top) { document.body.replaceChildren(); return; }
// Each row pairs a concrete opportunity with a reason, a small experiment
// and a way to refine it. Group by solar-cycle phase, then by birthday quarter.
const scenes=[
 [
  ['작은 이상치가','평균에서 벗어난 한 점에 새 질문이 숨어 있어요.','같은 현상이 보이는 다른 날짜를 찾아보세요.','그 시각의 품질 표시부터 확인해 보세요.'],
  ['비교 기준이','무엇과 견주느냐에 따라 보이지 않던 차이가 드러나요.','다른 기준 모델도 한 그림에 겹쳐 보세요.','두 표본의 관측 조건부터 맞춰 보세요.'],
  ['동료의 시선이','같은 그림도 서로 다른 곳을 먼저 보게 돼요.','그림만 보여 주고 첫인상을 물어보세요.','해석이 갈린 구간에 표시를 남겨 보세요.'],
  ['옛 관측 기록이','예전에 지나친 메모가 막힌 분석을 풀어 줘요.','보류했던 사례를 새 자료와 견줘 보세요.','옛 기록의 단위와 시각을 다시 맞춰 보세요.'],

  ['작은 실험이','가장 단순한 설정에서 가설의 윤곽이 잡혀요.','자료 한 건으로 첫 실험을 돌려 보세요.','고정할 조건과 바꿀 조건을 나눠 적어 보세요.'],
  ['두 번째 시도가','조건을 하나만 바꾸면 결과가 갈린 이유가 보여요.','변수 하나의 범위를 조금 넓혀 보세요.','기준값 근처에서 간격을 좁혀 보세요.'],
  ['짧은 토론이','해결 과정을 말로 풀다 보면 다음 단계가 보여요.','동료에게 다른 접근법을 하나 물어보세요.','토론에서 합의한 전제를 한 줄로 남겨 보세요.'],
  ['첫 번째 초안이','쓰다 멈춘 자리가 다음 실험을 알려 줘요.','비어 있는 문단에 질문을 하나 적어 보세요.','근거가 필요한 문장에 표시해 두세요.'],

  ['낯선 관점이','다른 분야의 표현이 익숙한 문제를 새롭게 보여 줘요.','옆 분야에서 같은 문제를 어떻게 부르는지 찾아보세요.','분야마다 뜻이 다른 용어 하나를 풀어 써 보세요.'],
  ['자료의 접점이','겹치는 관측 구간에서 각 자료의 강점이 드러나요.','두 자료가 겹치는 사례를 하나 더 찾아보세요.','두 자료의 시간 간격을 맞춰 다시 그려 보세요.'],
  ['함께 그린 그림이','각자 본 특징을 모으면 해석의 빈틈이 보여요.','동료의 결과를 옆 패널에 놓아 보세요.','패널마다 달랐던 눈금을 통일해 보세요.'],
  ['마지막 질문이','발표 뒤에 받은 질문이 다음 연구의 단서가 돼요.','답하지 못한 질문을 후속 과제로 적어 보세요.','청중이 멈칫한 슬라이드 한 장을 고쳐 보세요.'],

  ['보류한 결과가','본론에서 덜어 낸 결과에도 쓸모가 남아 있어요.','빠진 결과로 후속 연구의 제목을 붙여 보세요.','비슷한 결과를 한 표로 묶어 보세요.'],
  ['한 장의 표가','숫자를 나란히 놓으면 가장 중요한 차이가 보여요.','비교할 항목 하나를 표에 더해 보세요.','핵심과 먼 열을 접고 표를 읽어 보세요.'],
  ['짧은 설명이','연구를 처음 듣는 사람의 반응에서 실마리를 얻어요.','전공이 다른 사람에게 결과를 설명해 보세요.','설명에 꼭 필요한 용어만 남겨 보세요.'],
  ['결론 한 줄이','결과가 뒷받침하는 범위를 짚으면 글에 힘이 실려요.','결론 뒤에 열린 질문 하나를 붙여 보세요.','요약과 본문의 수치가 맞는지 살펴보세요.']
 ],
 [
  ['짧은 안부가','무심코 지나친 근황이 좋은 대화 소재가 돼요.','요즘 가장 즐거운 일이 뭔지 물어보세요.','지난번에 들은 소식의 뒷얘기를 물어보세요.'],
  ['작은 배려가','평소와 다른 말투에 상대가 바라는 게 담겨 있어요.','가볍게 도울 일이 있는지 물어보세요.','상대가 말을 마칠 때까지 기다려 보세요.'],
  ['의외의 공통점이','대수롭지 않은 취향 하나로 거리가 좁혀져요.','서로 좋아하는 장소를 하나씩 추천해 보세요.','둘 다 좋아했던 노래를 다시 들어 보세요.'],
  ['오래된 사진이','잊고 있던 장면을 꺼내면 어색함이 풀려요.','함께 찍은 사진과 짧은 안부를 보내 보세요.','사진 속 하루에서 고마웠던 일을 전해 보세요.'],

  ['가벼운 인사가','마주칠 때마다 망설였던 첫마디가 쉽게 나와요.','먼저 인사하고 짧은 질문을 건네 보세요.','지난 대화에서 반가웠던 말을 전해 보세요.'],
  ['구체적인 약속이','막연한 다음 만남에 윤곽이 잡히는 때예요.','만나고 싶은 장소를 한 곳 제안해 보세요.','서로 무리 없는 시간을 먼저 맞춰 보세요.'],
  ['솔직한 제안이','작게 꺼낸 바람에 반가운 답이 돌아올 수 있어요.','둘이 해 보고 싶은 일을 하나 말해 보세요.','상대가 편한 방식을 먼저 물어보세요.'],
  ['미뤄 둔 답장이','조금 늦어도 기다린 마음에 닿을 수 있어요.','답장 끝에 다음 만남을 제안해 보세요.','길어진 설명을 덜고 진심 한 줄을 남겨 보세요.'],

  ['새로운 얼굴이','익숙한 모임에서 낯선 이야기 하나를 듣게 돼요.','아직 말을 못 나눈 사람에게 인사해 보세요.','조용한 사람도 답하기 쉬운 질문을 골라 보세요.'],
  ['서로의 취향이','서로 다른 점을 알수록 함께할 일이 늘어나요.','각자 처음 해 보는 것을 하나씩 골라 보세요.','둘 다 편안했던 장소를 다시 찾아보세요.'],
  ['함께한 시간이','아무 일 없이 나란히 있는 시간도 기억에 남아요.','잠깐 같이 걸을 사람을 불러 보세요.','화면을 내려놓고 눈을 맞춰 보세요.'],
  ['다정한 한마디가','당연하게 여겼던 수고를 알아주면 마음이 가까워져요.','고마웠던 일을 그 자리에서 말해 보세요.','도움받았던 순간을 구체적으로 짚어 보세요.'],

  ['반가운 기억이','한동안 뜸했던 인연을 다시 잇기 좋은 때예요.','추억의 장소를 핑계로 안부를 물어보세요.','그때 못 했던 감사 인사를 전해 보세요.'],
  ['차분한 대화가','서운했던 순간을 풀어낼 실마리가 보여요.','다음에는 어떻게 하면 좋을지 함께 정해 보세요.','내가 이해한 게 맞는지 짧게 되물어 보세요.'],
  ['작은 보답이','받은 마음을 돌려줄 좋은 구실이 생겨요.','먼저 도울 수 있는 일을 제안해 보세요.','상대가 좋아했던 작은 것을 떠올려 보세요.'],
  ['지킨 약속이','사소한 약속 하나가 오래 가는 믿음을 만들어요.','함께 이어 갈 작은 약속을 정해 보세요.','잊고 있던 부탁 한 가지를 마무리해 보세요.']
 ],
 [
  ['익숙한 산책길이','매일 지나치던 풍경에 눈길을 끄는 게 있어요.','평소 안 가던 골목으로 한 번 돌아가 보세요.','늘 걷던 길에서 좋아하는 풍경을 하나 찍어 보세요.'],
  ['작은 정리가','늘 손이 가는 자리에서 시간을 아낄 수 있어요.','자주 쓰는 물건의 자리를 바꿔 보세요.','책상 위에 오늘 쓸 것만 남겨 보세요.'],
  ['이웃의 추천이','가까운 곳에서 나만 몰랐던 즐거움을 발견해요.','동네에서 가 볼 만한 곳을 물어보세요.','추천받고 미뤄 둔 곳을 한 군데 골라 보세요.'],
  ['오래된 메모가','지금이라서 해 볼 만한 일이 기록 속에 있어요.','예전 메모에서 한 가지를 오늘 일정에 넣어 보세요.','아직도 끌리는 문장에 밑줄을 그어 보세요.'],

  ['첫 시도가','궁금해만 하던 일이 의외로 잘 맞을 수 있어요.','눈여겨보던 취미 수업을 찾아보세요.','집에 있는 도구로 가장 쉬운 단계만 해 보세요.'],
  ['아주 작은 습관이','매일 하는 일 뒤에 붙인 행동이 오래 남아요.','물 한 잔을 마신 뒤 기지개를 켜 보세요.','자주 잊는 일을 눈에 띄는 곳에 적어 두세요.'],
  ['뜻밖의 동행이','혼자 미루던 일도 누군가와 시작하면 쉬워져요.','같이 장을 보거나 산책할 사람을 찾아보세요.','함께할 일에서 각자 맡을 몫을 정해 보세요.'],
  ['작은 마무리가','미완성으로 남은 일이 생각보다 금방 풀려요.','작은 일 하나를 끝내고 다음 단계를 적어 보세요.','하다 만 일에서 마지막 한 단계만 처리해 보세요.'],

  ['새로운 취향이','누군가 좋아하는 것에 내 마음도 움직여요.','친구가 추천한 노래를 한 곡 들어 보세요.','저장해 둔 목록에서 다시 듣고 싶은 곡을 골라 보세요.'],
  ['함께한 한 끼가','식탁에서 나눈 이야기가 기분 좋은 계획으로 이어져요.','서로 좋아하는 메뉴를 하나씩 골라 보세요.','함께 먹기 편한 시간부터 맞춰 보세요.'],
  ['작은 나눔이','내게 남는 것이 누군가에겐 꼭 필요한 물건일 수 있어요.','좋아하는 책을 빌려주고 싶은 사람을 떠올려 보세요.','빌린 물건을 챙겨 짧은 인사와 함께 돌려주세요.'],
  ['비워 둔 시간이','약속 사이의 짧은 틈에 마음이 한결 가벼워져요.','약속 장소 근처에서 잠깐 들를 곳을 찾아보세요.','두 일정 사이에 쉬는 시간을 남겨 보세요.'],

  ['잊었던 물건이','서랍 한쪽에서 다시 쓸 만한 물건이 눈에 띄어요.','한동안 안 쓰던 물건에 새 쓰임을 찾아보세요.','서랍 한 칸에서 남길 물건부터 골라 보세요.'],
  ['가벼운 손질이','작은 불편이 사라지면 하루가 훨씬 수월해져요.','자주 쓰는 앱 하나를 손닿는 곳으로 옮겨 보세요.','자꾸 신경 쓰이던 알림 하나를 꺼 보세요.'],
  ['공들인 결과가','혼자 간직한 것을 보여 줄 좋은 기회가 생겨요.','최근 완성한 것을 가까운 사람에게 보여 주세요.','누군가에게 보여 주고 싶은 부분만 골라 보세요.'],
  ['하루의 기록이','오늘 남길 한 줄에서 내일의 할 일이 선명해져요.','내일 기대되는 일 하나를 달력에 적어 보세요.','오늘 잘한 일을 한 줄로 남겨 보세요.']
 ]
];

// Symbolic interpretation only. Each branch has a named, inspectable input.
function birthdayQuarter(day,birth){
 const year=+day.slice(0,4);
 const anniversary=y=>{
  const stamp=Date.UTC(y,+birth.slice(5,7)-1,+birth.slice(8));
  return birth.slice(5)==='02-29'&&new Date(stamp).getUTCMonth()===2?stamp-86400000:stamp;
 };
 const at=Date.parse(day+'T00:00:00Z');
 const y=at<anniversary(year)?year-1:year;
 return Math.floor(4*(at-anniversary(y))/(anniversary(y+1)-anniversary(y)));
}
function solarPattern(series){
 if(series?.length!==28||!Number.isFinite(series[27]))return {};
 const prior=series.slice(0,27),v=series[27];
 // Midranks ensure that 28 identical measurements (including zero) are neutral.
 const rank=prior.every(Number.isFinite)?
   prior.reduce((n,x)=>n+(x<v?1:x===v ? .5 : 0),0)*100/27:null;
 const tail=series.slice(-6);
 if(!tail.every(Number.isFinite))return {rank};
 const slope=(tail[5]+tail[4]+tail[3]-tail[2]-tail[1]-tail[0])/3;
 return {rank,slope,trend:slope>=5?1:slope<=-5?-1:0};
}
// Initial articulation, vowel balance, syllable endings and length have
// separate roles. An unsupported script never gets a guessed pronunciation.
function nameSounds(letters){
 const plain=c=>c.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase();
 const initials=letters.map(c=>plain(c)[0]||'');
 const classify=first=>['ᄀᄁᄃᄄᄇᄈᄏᄐᄑgbkdptcq','ᄉᄊᄌᄍᄎᄒsjzhfxv','ᄂᄆnm','ᄅrl','ᄋaeiouyw'].findIndex(set=>first&&set.includes(first));
 const onset=classify(initials[0]);
 const endSound=classify(initials.at(-1));
 const sharp='ᄌᄍᄎj'.includes(initials.at(-1)||' ');
 const last=letters.at(-1)||'';
 const vowel=plain(last)[/[가-힣]/u.test(last)?1:0];
 const rounded=!!vowel&&'ᅩᅭᅮᅲᅬᅱou'.includes(vowel);
 const middle=classify(initials[Math.floor(initials.length/2)]);
 let out=0,inside=0,flat=0;
 for(const c of letters){
   const vowel=plain(c)[/[가-힣]/u.test(c)?1:0];
   if(vowel&&'ᅡᅢᅣᅤᅩᅪᅫᅬᅭao'.includes(vowel))out++;
   else if(vowel&&'ᅥᅦᅧᅨᅮᅯᅰᅱᅲeu'.includes(vowel))inside++;
   else if(vowel&&'ᅳᅴᅵiy'.includes(vowel))flat++;
 }
 return {onset,endSound,middle,sharp,rounded,out,inside,balance:out+inside+flat?Math.sign(out-inside):null};
}

const endings=[
 ['부담을 덜어 주는 날','빈틈을 메우는 날','위로가 되는 날','쉼표가 되는 날','여유를 주는 날'],
 ['실마리가 되는 날','생각을 정리해 주는 날','마음을 녹이는 날','흐름을 바꾸는 날','시야를 맑게 하는 날'],
 ['힘이 되는 날','기준이 되는 날','마음을 잇는 날','리듬을 되찾아 주는 날','빛나는 날'],
 ['물꼬를 트는 날','힌트를 주는 날','대화를 여는 날','변화를 부르는 날','시야를 넓혀 주는 날'],
 ['기회를 여는 날','해답이 되는 날','인연을 넓혀 주는 날','전환점이 되는 날','새 길을 여는 날']
];
const approach={
 south:['상대의 말을 끝까지 들으면 방향이 잡혀요.','두 의견의 접점부터 찾으면 일이 풀려요.','먼저 물어보고 답에 맞춰 움직이면 좋아요.'],
 middle:['혼자 생각을 정리한 뒤 나누면 뜻이 잘 통해요.','서로 한 번씩 주고받을 때 호흡이 맞아요.','가볍게 제안하고 반응을 살피면 기회가 보여요.'],
 north:['내가 편안한 선을 정해 두면 선택이 쉬워져요.','꼭 지키고 싶은 한 가지를 기준으로 삼아요.','먼저 원하는 방향을 밝히면 일이 빨라져요.'],
 missing:['조용히 생각할 때 좋은 수가 떠올라요.','두 가지 생각을 나란히 놓으면 길이 보여요.','생각을 말로 꺼낼 때 다음 수가 보여요.']
};
// Compare the change of the two three-day means, then look at flares.
// A calmer or more active Sun can call for different next steps even within
// the same birth season.
const tempo=[
 ['계획을 줄이면 그동안 놓친 부분이 보여요.','힘을 빼고 한 가지에만 시간을 써도 충분해요.','기다리던 소식도 천천히 살펴볼 때예요.'],
 ['고치고 싶던 한 부분이 또렷해져요.','속도를 살짝 늦추면 선택이 수월해져요.','새 제안은 작게 받아들여야 오래 가요.'],
 ['익숙한 방식에서 군더더기가 눈에 띄어요.','평소 편했던 순서를 지키면 일이 잘 풀려요.','늘 하던 일에 새 재미를 더하기 좋아요.'],
 ['한 번 더 손보면 금방 탄력이 붙어요.','망설이던 일에 조금씩 속도가 붙어요.','먼저 움직인 쪽에 반가운 답이 돌아와요.'],
 ['빠르게 훑고 한 곳만 골라 힘을 실어 보세요.','작은 계기 하나로 막혔던 일이 풀릴 수 있어요.','생각에 그쳤던 일을 시작할 기회가 찾아와요.']
];
const followUp=[
 ['생각난 방법을 바로 써 봐요.','끝낼 지점을 먼저 정해 두세요.','첫 단계를 작게 쪼개 보세요.'],
 ['궁금한 점 하나를 말로 꺼내 보세요.','마지막에 한 번만 더 살펴보세요.','빠진 것이 없는지 차분히 짚어 보세요.'],
 ['도움이 될 사람을 떠올려 보세요.','기억에 남는 느낌을 한 단어로 적어 보세요.','상대의 반응을 기다려 보세요.'],
 ['다음에 이어 갈 한 가지도 골라 두세요.','중간에 한 번 쉬어 가세요.','막히면 잠깐 자리를 바꿔 보세요.'],
 ['다른 방법도 하나 열어 두세요.','마지막 선택은 천천히 해도 좋아요.','생각할 여유를 조금 남겨 두세요.'],
 ['처음 떠오른 질문부터 꺼내 보세요.','결정한 내용을 한 줄로 남겨 보세요.','가장 중요한 한 가지만 짚어 보세요.']
];
// A day's change and the mean absolute day-to-day change answer
// different questions: which step to begin with and how long to spend on it.
function dailyVariation(values){
 if(values?.length!==28||!values.every(Number.isFinite))return null;
 const changes=values.slice(1).map((v,i)=>v-values[i]);
 return {daily:changes.at(-1),average:changes.reduce((n,v)=>n+Math.abs(v),0)/27};
}
const firstSteps=[
 ['가정 확인','자료 점검','기준 설정','가설 세우기','사례 탐색'],
 ['마음 정리','안부 묻기','공통점 찾기','말 건네기','제안하기'],
 ['우선순위 정하기','준비하기','계획 짜기','가볍게 시작','새 방법 시도']
];
const lastSteps=[
 ['재검토','요약하기','비교하기','의견 듣기','추가 분석'],
 ['경청하기','마음 전하기','대화 이어가기','의견 맞추기','다음 약속'],
 ['한 번 더 확인','마무리','그대로 이어가기','함께하기','한 걸음 더']
];
function timePlan(r,sig,w,topic,notes){
 const a=dailyVariation(sig.series),b=dailyVariation(w.sn_series);
 const {duration,events,kp}=r.rule;
 if(!a||!b||duration==null||duration<2)return '';
 const delta=b.daily-a.daily;
 const start=delta<=-20?0:delta<-5?1:delta<=5?2:delta<20?3:4;
 const flareStep=({up:4,burst:4,rest:1,down:0,fewer:1,multiple:3,match:2})[events.flare];
 const finish=flareStep??
   ({rising:0,active:0,falling:4,steady:2,social:3})[kp]??2;
 // Larger recent fluctuations reserve more preparation time. Smooth the
 // fraction for two very quiet intervals, and leave at least one minute per step.
 const share=(b.average+1)/(a.average+b.average+2);
 const minutes=Math.max(1,Math.min(duration-1,Math.round(duration*share)));
 const first=firstSteps[topic][start],last=lastSteps[topic][finish];
 const signed=v=>(v>0?'+':'')+Number(v.toFixed(1));
 notes.push(['시간 배분','전날 대비 흑점수 '+signed(a.daily)+' → '+signed(b.daily)+' · '+first+
   '\n27일간 평균 변동 폭 '+Number(a.average.toFixed(1))+' → '+Number(b.average.toFixed(1))+
   ' · 첫 단계 '+Math.round(share*100)+'%\n'+(flareStep!=null?'플레어':kp?'Kp':'기본')+' 흐름 → '+last]);
 return first+' '+minutes+'분 · '+last+' '+(duration-minutes)+'분';
}
function personalize(r,day,sig,w,topic){
 const {name,solar,kp,field,events,unit}=r.rule;
 const finite=Number.isFinite;
 if(![w.sn,w.kp,w.speed,w.bz].some(finite)&&!r.rule.x)return;
 const birth=solarPattern(sig.series),now=solarPattern(w.sn_series);
 const complete=finite(birth.rank)&&finite(now.rank);
 const gap=complete?now.rank-birth.rank:null;
 const motion=finite(birth.trend)&&finite(now.trend);
 const change=motion?now.trend-birth.trend:0;
 const flare=({up:1,burst:1,down:-1,rest:-1,fewer:-1})[events.flare]||0;
 const geo=({rising:-1,falling:1,active:-1})[kp]||0;
 // A one-quartile shift counts as one step. Smaller changes in momentum,
 // flare activity and geomagnetic activity count as half steps.
 const score=(complete?gap/25:0)+(change+flare+geo)/2;
 const drive=score<=-1.5?0:score<-.5?1:score<=.5?2:score<1.5?3:4;
 const quarter=birthdayQuarter(day,sig.day);
 const stage=Math.min(3,Math.max(0,quarter+(birth.trend||0)));
 const target=name.sharp?3:[1,3,2,0,0][name.onset];
 const step=target==null?stage:stage+Math.sign(target-stage);
 const [focus,meaning,expand,refine]=scenes[topic][sig.season*4+step];
 const {phase,origin,reference}=solar;
 const useMiddle=name.rounded&&name.shape==='open'&&name.middle>=0;
 const lens=useMiddle?name.middle:name.onset>=0?name.onset:
   phase?(phase.kind==='day'?(phase.fraction<.5?0:3):(phase.fraction<.5?1:4)):
   ({rising:1,falling:0,active:4,steady:2,quiet:4,social:2})[kp]??3;
 const expandFirst=score>0||score===0&&(now.trend>0||name.shape==='open');
 r.title=focus+' '+endings[drive][lens];
 const gain=motion?now.slope-birth.slope:null;
 const speed=gain<=-25?0:gain<-5?1:gain<=5?2:gain<25?3:4;
 const angle=name.balance!=null?approach[field][name.balance+1]:
   motion?tempo[speed][flare+1]:field!=='missing'?approach[field][1]:'';
 r.body=[meaning,angle].filter(Boolean).join(' ');
 const emphasis=name.sharp?5:name.shape==='closed'?name.endSound:name.middle;
 const next=emphasis>=0?followUp[emphasis][name.shape==='closed'?1:name.rounded?2:0]:'';
 r.cardAction=[expandFirst?expand:refine,next].filter(Boolean).join(' ');
 r.action=r.cardAction;
 const scene=['탐색','연습','교류','결실'];
 const slope=t=>!finite(t.trend)?'자료 부족':(['하락','유지','상승'][t.trend+1]+' ('+(t.slope>0?'+':'')+Number(t.slope.toFixed(1))+')');
 const rank=t=>finite(t.rank)?Number(t.rank.toFixed(1))+'%':'자료 부족';
 const label=['덜어내기','다듬기','균형 잡기','넓히기','도전하기'][drive];
 const direction=['실행','점검','공감','전환','여유'][lens];
 const why=[
   ['오늘의 주제',phaseName[sig.season]+' · 생일 이후 '+(quarter+1)+'번째 분기 → '+scene[stage]+(step!==stage?' → 이름 반영 후 '+scene[step]:'')+'\n탄생일 흑점수 흐름 '+slope(birth)+' · 최신 '+slope(now)],
   ['27일 내 위치','탄생일 '+rank(birth)+' → 최신 '+rank(now)+(complete?' · '+(gap>0?'+':'')+Number(gap.toFixed(1))+'%p':'')],
   ['오늘의 방향','흑점 위치 '+Number((complete?gap/25:0).toFixed(2))+' · 추세 '+change/2+' · 플레어 '+flare/2+' · Kp '+geo/2+'\n합계 '+Number(score.toFixed(2))+' → '+label+' · '+(expandFirst?'시도':'정리')],
   ['표현 방식',(useMiddle?'가운데 글자의 첫소리':name.onset>=0?'이름 첫소리':phase?'탄생 시점의 낮과 밤':kp?'Kp 흐름':'기본값')+' → '+direction+
    (name.balance!=null?'\n바깥 모음 '+name.out+' · 안쪽 모음 '+name.inside+' → '+['생각 먼저','주고받기','말 먼저'][name.balance+1]:'')]
 ];
 if(name.balance==null&&motion)why.push(['오늘의 속도','3일 평균 변화량 차이 '+Number(gain.toFixed(1))+' · '+['여유','감속','유지','가속','활기'][speed]+' · '+['다듬기','기본','시작'][flare+1]]);
 if(emphasis>=0)why.push(['한 걸음 더',(name.sharp||name.shape==='closed'?'끝 글자':'가운데 글자')+'의 첫소리 → '+['실행','점검','공감','전환','여유','핵심 짚기'][emphasis]+(name.rounded&&name.shape==='open'?' · 둥근 모음으로 마침':'')]);
 const pause=['arrival','fast','again','several'].includes(events.cme);
 const forecast=events.pace==='fast'||events.attention==='one'||events.attention==='break'||['교차 점검','일정 여유','확인 후 결정'].includes(events.forecast);
 if(unit!=null){
   const bonus=complete?Math.round(6*(1-Math.abs(gap)/100)):0;
   const cost=(pause?2:0)+(forecast?1:0);
   const minutes=Math.max(1,Math.min(30,name.beats*unit+bonus-cost));
   r.rule.duration=minutes;
   why.push(['집중 조정','흑점 위치 유사도 +'+bonus+'분 · CME −'+(pause?2:0)+'분 · 모델 전망 −'+(forecast?1:0)+'분 → '+minutes+'분']);
 }
 r.token=[label,direction,r.rule.duration!=null?'집중 '+r.rule.duration+'분':''].filter(Boolean).join(' · ');
 const plan=timePlan(r,sig,w,topic,why);
 if(plan){
   r.action+='\n'+plan;
   r.cardPlan=plan;
 }
 // Clock readings are device-local. They never go to the anonymous card.
 if(origin||reference){
   const times=r.slots.map(s=>s.pc+' '+s.task);
   r.action+='\n기기 시각   '+times.join(' / ');
 }
 r.notes.unshift(...why);
}

const guideByTopic = [
  {
    rising: "마감까지 일정을 함께 조절해 주는 동료",
    falling: "새 주제를 제안하는 선배",
    steady: "함께 글을 쓸 때 손발이 맞는 동료",
    active: "발표 장비를 미리 점검해 주는 동료",
    quiet: "글에 몰두할 시간을 지켜 주는 동료",
    social: "자료를 함께 정리할 동료"
  },
  {
    rising: "마음이 급할 때 속도를 늦춰 주는 친구",
    falling: "낯선 모임에 초대해 주는 친구",
    steady: "대화의 호흡이 잘 맞는 사람",
    active: "약속이 틀어질 때 다른 날을 잡아 주는 친구",
    quiet: "내 이야기에 귀 기울이는 사람",
    social: "모임을 함께 준비해 주는 친구"
  },
  {
    rising: "바쁠 때 쉬어 갈 틈을 챙겨 주는 사람",
    falling: "새 길로 걸어 보자고 권하는 이웃",
    steady: "걸음이 나와 꼭 맞는 산책 친구",
    active: "비 소식에 우산을 하나 더 챙기는 사람",
    quiet: "조용한 자리를 알려 주는 이웃",
    social: "무거운 짐을 함께 들어 주는 사람"
  }
];

function kpGuide(topic, kind) {
  return guideByTopic[topic][kind];
}

;
// Local apparent solar times, using the same NOAA GML approximation as solarNoon.
// All event calculations use UTC. Only date selection and pc use the PC timezone.
function solarClock(today, profile, moment, cities) {
  const result = {origin:null, reference:null, birthSolar:null, phase:null};
  if (typeof today !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(today)) return result;
  const target = Date.parse(today + "T00:00:00Z");
  if (!Number.isFinite(target) || new Date(target).toISOString().slice(0,10) !== today)
    return result;

  const minute = 60000, day = 1440 * minute;
  const two = n => String(n).padStart(2, "0");
  const clock = (h,m) => two(h) + ":" + two(m);
  const pcDay = d => String(d.getFullYear()).padStart(4,"0") + "-" +
                     two(d.getMonth()+1) + "-" + two(d.getDate());
  const valid = p => !!p && typeof p.name === "string" && p.name.length > 0 &&
      typeof p.zone === "string" && p.zone.length > 0 &&
      Number.isFinite(p.lon) && Math.abs(p.lon) <= 180;

  function fractionalYear(ms) {
    const year = new Date(ms).getUTCFullYear(), jan = Date.UTC(year,0,1);
    const days = (Date.UTC(year+1,0,1)-jan) / day;
    return 2*Math.PI/days*((ms-jan)/day - .5);
  }
  function eq(ms) {
    const a = fractionalYear(ms);
    return 229.18*(.000075 + .001868*Math.cos(a) - .032077*Math.sin(a)
                     - .014615*Math.cos(2*a) - .040849*Math.sin(2*a));
  }

  // NOAA GML solar declination and sunrise hour angle at zenith 90.833°.
  // In apparent solar minutes, sunrise and sunset lie this far from noon.
  function halfLight(ms,lat) {
    if (!Number.isFinite(lat) || Math.abs(lat)>=90) return null;
    const a = fractionalYear(ms), rad = Math.PI/180, phi = lat*rad;
    const decl = .006918 - .399912*Math.cos(a) + .070257*Math.sin(a)
                 - .006758*Math.cos(2*a) + .000907*Math.sin(2*a)
                 - .002697*Math.cos(3*a) + .00148*Math.sin(3*a);
    const cosH = (Math.cos(90.833*rad) - Math.sin(phi)*Math.sin(decl)) /
                 (Math.cos(phi)*Math.cos(decl));
    // A polar day or night has no usable pair of horizon crossings.
    return Math.abs(cosH)<1 ? 4*Math.acos(cosH)/rad : null;
  }

  function birthPhase(ms,apparent,lat) {
    const h = halfLight(ms,lat);
    if (h===null) return null;
    const rise = 720-h, set = 720+h;
    if (apparent>=rise && apparent<set)
      return {kind:"day",fraction:(apparent-rise)/(2*h)};
    // An early morning birth belongs to the night following yesterday's sunset.
    const elapsed = apparent<rise ? apparent+1440-set : apparent-set;
    return {kind:"night",fraction:elapsed/(1440-2*h)};
  }

  function event(place, apparentMinutes, phase=null) {
    if (!valid(place) || !Number.isFinite(apparentMinutes)) return null;
    const {name,zone,lon,lat} = place;
    // Solar date and PC date can differ by two days across the date line.
    // Comparing actual instants also covers 23- and 25-hour civil days.
    for (let offset=-2; offset<=2; offset++) {
      const base = target + offset*day - 4*lon*minute;
      let ms = base + apparentMinutes*minute;
      for (let i=0; i<8; i++) {
        let desired = apparentMinutes;
        if (phase) {
          const h = halfLight(ms,lat);
          if (h===null) { ms=NaN; break; }
          const scale = 2*phase.fraction-1;
          // Keep post-midnight targets near 00:00, pre-midnight near 24:00.
          desired = phase.kind==="day" ? 720 + scale*h :
                    (scale<0 ? 1440 : 0) + scale*(720-h);
        }
        const next = base + (desired-eq(ms))*minute;
        if (Math.abs(next-ms)<1) {ms=next;break;}
        ms=next;
      }
      if (!Number.isFinite(ms)) continue;
      const actual = new Date(ms);
      if (pcDay(actual) !== today) continue;
      let instant = Math.round(ms/minute)*minute;
      let local = new Date(instant);
      // Never round a late event into tomorrow or across a DST clock jump.
      if (pcDay(local) !== today || local.getTimezoneOffset() !== actual.getTimezoneOffset()) {
        instant = Math.floor(ms/minute)*minute;
        local = new Date(instant);
      }
      if (pcDay(local) === today)
        return {pc:clock(local.getHours(),local.getMinutes()),name,zone,lon,instant};
    }
    return null;
  }

  const origin = profile?.geo;
  const country = profile?.nation;
  const row = country ? cities?.[country]?.[1]?.[0] : null;
  const reference = country ? {name:row?.[0], zone:row?.[1], lon:row?.[2]} : origin;
  result.reference = event(reference,720);
  if (!valid(origin)) return result;

  const utc = moment?.utc;
  if (!utc && !profile?.hm) {
    result.origin = event(origin,720);
    return result;
  }
  if (typeof utc !== "string" || !/^\d{4}-\d{2}-\d{2} [0-2]\d:[0-5]\d$/.test(utc))
    return result;
  const iso = utc.replace(" ","T");
  const birth = Date.parse(iso + ":00Z");
  if (!Number.isFinite(birth) || new Date(birth).toISOString().slice(0,16) !== iso)
    return result;
  const date = new Date(birth);
  const raw = date.getUTCHours()*60 + date.getUTCMinutes() + 4*origin.lon + eq(birth);
  const apparent = ((raw%1440)+1440)%1440;
  const display = Math.round(apparent)%1440;
  result.birthSolar = clock(Math.floor(display/60), display%60);
  const phase = birthPhase(birth,apparent,origin.lat);
  if (phase) {
    result.origin = event(origin,apparent,phase);
    if (result.origin) {
      result.phase = phase;
      return result;
    }
  }
  // Missing latitude or polar conditions on either date: preserve the
  // apparent time. Leave a genuinely absent civil-day event unavailable.
  const same = event(origin,apparent);
  if (!phase || (same && halfLight(same.instant,origin.lat)===null))
    result.origin = same;
  return result;
}

;
// All selectors use named conditions. This layer interprets observed data and
// never rewrites it. The thresholds for advice are creative conventions.
function namePattern(text){
 const letters=Array.from((text||"").normalize("NFKC").matchAll(/[\p{L}\p{N}]/gu),m=>m[0]);
 const finalConsonant=c=>/[가-힣]/u.test(c)&&/[\u11a8-\u11c2]$/u.test(c.normalize("NFD"));
 const closures=letters.filter(finalConsonant).length;
 const last=letters.at(-1)||"";
 let shape="neutral",ending=letters.length?"끝 글자 구분 없음":"이름 미입력";
 if(/[가-힣]/u.test(last)){
   shape=finalConsonant(last)?"closed":"open";
   ending=shape==="closed"?"끝 글자에 받침 있음":"끝 글자에 받침 없음";
 }else{
   const latin=last.normalize("NFD").replace(/\p{M}/gu,"");
   if(/^[a-z]$/i.test(latin)){
     shape=/^[aeiou]$/i.test(latin)?"open":"closed";
     ending=shape==="closed"?"영문 자음으로 끝남":"영문 모음으로 끝남";
   }
 }
 return {...nameSounds(letters),shape,ending,letters:letters.length,closures,beats:letters.length?letters.length+closures:3};
}
function activityClass(n,median){
 // Matches the four columns of the signature types.
 if(!Number.isFinite(n))return null;
 if(n===0)return 3;
 if(!Number.isFinite(median))return null;
 return n>median?0:n<median?1:2;
}
function magneticGuide(current,natal){
 if(!Number.isFinite(current))return null;
 if(current>=5)return "active";
 if(!Number.isFinite(natal))return current<3?"quiet":"social";
 // Rounded thirds keep GFZ 1.333 and 2.333 on the same unit scale.
 const diff=Math.round(3*current)-Math.round(3*natal);
 return diff>=3?"rising":diff<=-3?"falling":"steady";
}
function makeReading(day,person,clock,natal,w,subject,locations){
 const finite=Number.isFinite;
 const num=x=>finite(x)?String(+x.toFixed(2)):"미수신";
 const tone=["펼치기","다듬기","이어가기","여백"];
 const stages=["관찰","시작","연결","마무리"];
 const name=namePattern(person.name);
 const b=activityClass(natal.sn,natal.median),d=activityClass(w.sn,w.median);
 const field=!finite(w.bz)?"missing":w.bz<=-2?"south":w.bz>=2?"north":"middle";
 const withHour=finite(clock.kp_at_birth);
 const daily=!withHour&&finite(natal.kp)&&finite(w.kp_max)&&finite(w.kp);
 const currentKp=daily?w.kp_max:w.kp, natalKp=daily?natal.kp:clock.kp_at_birth;
 const kp=magneticGuide(currentKp,natalKp);
 const x=/^[ABCMX]/.test(w.xray||"")?w.xray[0]:"";
 const wind=!finite(w.speed)?null:w.speed<380?5:w.speed<500?4:3;
 const cost=x==="M"||x==="X"?2:x==="C"?1:0;
 const unit=wind==null?null:wind-cost;
 const duration=unit==null?null:Math.min(30,name.beats*unit);
 const high=x==="M"||x==="X"||kp==="active";
 const guide=kp?kpGuide(subject,kp):"";
 const relation={rising:"속도 조절",falling:"새로운 제안",steady:"호흡 맞추기",active:"변수 대비",quiet:"집중",social:"협력"}[kp];
 const style={closed:"정리형",open:"제안형",neutral:""}[name.shape];
 const fieldGoal={south:"의견 반영",north:"우선순위 정하기",middle:"균형 맞추기",missing:""}[field];
 const seen=[w.sn,w.kp,w.speed,w.bz].some(finite)||!!x;
 const title="오늘의 관측을 기다리고 있어요";
 const body="우주환경 자료가 없어요. 연결을 확인하고 새로고침해 주세요.";
 const action="",token="";
 const notes=[];
 const diffText=(n,m)=>!finite(n)?"자료 없음":n===0?"0 → 여백":!finite(m)?num(n)+" · 중앙값 없음":num(n)+(n>m?" > ":n<m?" < ":" = ")+num(m)+" → "+tone[activityClass(n,m)];
 notes.push(["흑점수", "탄생일 "+diffText(natal.sn,natal.median)+"\n최신일 "+diffText(w.sn,w.median)]);
 if(d!=null)notes.push([["연구운","인연운","일상운"][subject],["극소기","상승기","극대기","하강기"][natal.season]+"에서 태어남 → "+stages[natal.season]+" × "+tone[d]]);
 if(seen){
   notes.push(["끝소리와 Bz",[name.ending+(style?" → "+style:""),fieldGoal?"Bz "+num(w.bz)+" nT → "+fieldGoal:"Bz 미수신"].join("\n")]);
   if(duration!=null){
     const beats=name.letters?name.letters+"글자 + 받침 "+name.closures+"개 = "+name.beats+"박":"이름 없이 기본 3박";
     const change=x?"X선 "+w.xray+(cost?"로 "+cost+"분 단축":"로 유지"):"X선 미수신 · 단축 없음";
     notes.push(["기본 시간",beats+"\n태양풍 "+num(w.speed)+" km/s → 박당 "+wind+"분 · "+change+"\n"+name.beats+"박 × "+unit+"분 = "+name.beats*unit+"분"]);
   }else notes.push(["집중 시간","태양풍 속도 미수신으로 계산 보류"+(x?" · X선 "+w.xray:"")]);
 }
 if(kp){
   const pair=daily?"탄생일 최대 "+num(natalKp)+" → 최신일 현재까지 최대 "+num(currentKp)+" (UTC)":withHour?"출생 시각 "+num(clock.kp_at_birth)+" → 최신 "+num(w.kp):"최신 "+num(w.kp)+"만 사용";
   notes.push(["귀인", "Kp "+pair+" · "+relation]);
 }
 const solar=solarClock(day,person,clock,locations),slots=[];
 if(seen){
   const {origin,reference,birthSolar,phase}=solar;
   const work=high?"짧은 점검":fieldGoal||tone[d]||relation||"집중";
   const rest=kp?{active:"대안 확인",rising:"일정 조절",falling:"새 시도",steady:"함께하기",quiet:"집중",social:"협력"}[kp]:fieldGoal||tone[d]||(high?"점검":"집중");
   if(origin){
     slots.push({...origin,task:work});
     const position=phase?(phase.kind==="day"?"낮":"밤")+"의 "+num(phase.fraction*100)+"% 지점":birthSolar?"같은 태양시 적용":"태양 남중";
     const marker=high?" · "+(kp==="active"?"Kp 5 이상":"X선 "+x+"등급"):"";
     notes.push(["출생지",origin.name+(birthSolar?" · 출생 태양시 "+birthSolar:"")+" · "+position+marker+" → "+origin.pc+" "+work]);
   }
   if(reference){
     const same=origin&&origin.instant===reference.instant;
     const q=person.nation?locations[person.nation][0]+" 대표 도시 ":"";
     if(same){
       if(work!==rest)slots[0].task=work+" · "+rest;
       if(origin.name!==reference.name)slots[0].name+="/"+reference.name;
     }else slots.push({...reference,task:rest});
     if(person.nation||!same||work!==rest)notes.push(["기준 도시",q+reference.name+"의 태양 남중 → "+reference.pc+" "+rest]);
   }
   slots.sort((a,b)=>a.instant-b.instant);
 }
 const why=[];
 if(d!=null)why.push("흑점수  "+(b==null?"":tone[b]+" → ")+tone[d]);
 else if(seen)why.push("흑점수 비교 보류");
 if(kp)why.push("Kp  "+(finite(natalKp)?num(natalKp)+" → ":"")+num(currentKp));
 if(!seen)why.push("관측 자료 미수신");
 const times=slots.map(s=>s.pc+" "+s.name+" · "+s.task).join("　/　");
 return {title,body,action,token,guide,slots,times,notes,summary:why.join("　 | 　"),
    rule:{b,d,name,field,kp,wind,x,unit,duration,solar,high}};
}

;
// Daily indices use the entered calendar date. Only the 3-hour Kp lookup
// uses the UTC instant corresponding to the birth city's wall clock.
function localBirth(profile, history, slots, weather) {
  const day = profile?.day;
  const dayMs = 86400000, slotMs = 10800000;
  const firstDay = Date.UTC(1918, 0, 1), firstKp = Date.UTC(1932, 0, 1);
  const midnight = typeof day === "string" && /^\d{4}-\d{2}-\d{2}$/.test(day)
    ? Date.parse(day + "T00:00:00Z") : NaN;
  const iso = ms => new Date(ms).toISOString();
  const stamp = ms => iso(ms).slice(0, 16).replace("T", " ");
  const two = n => String(n).padStart(2, "0");
  if (!Number.isFinite(midnight) || midnight < firstDay || iso(midnight).slice(0, 10) !== day)
    throw new Error("1918년 1월 1일 이후의 올바른 생년월일을 입력해 주세요.");

  // SILSO cycle, minimum year/month, maximum year/month. The ±12-month
  // windows are the app's symbolic seasons, not SILSO classifications.
  const cycles = [
    [15,1913,7,1917,8], [16,1923,8,1928,4], [17,1933,9,1937,4],
    [18,1944,2,1947,5], [19,1954,4,1958,3], [20,1964,10,1968,11],
    [21,1976,3,1979,12], [22,1986,9,1989,11], [23,1996,8,2001,11],
    [24,2008,12,2014,4], [25,2019,12,2024,10]
  ];
  const month = Number(day.slice(0, 4)) * 12 + Number(day.slice(5, 7));
  let row = cycles[0], minimum = false;
  for (const c of cycles) {
    const elapsed = month - (c[1] * 12 + c[2]);
    if (elapsed >= 0) row = c;
    if (Math.abs(elapsed) <= 12) minimum = true;
  }
  const delta = month - (row[3] * 12 + row[4]);
  const season = minimum ? 0 : Math.abs(delta) <= 12 ? 2 : delta < 0 ? 1 : 3;

  // The SN array starts on 1917-12-05 so the first selectable date already
  // has 27 preceding samples. A missing observation is distinct from zero.
  const start = (midnight - firstDay) / dayMs;
  const series = Array.from({length:28}, (_, i) => {
    const key = iso(midnight + (i - 27) * dayMs).slice(0, 10);
    const value = weather?.sn_history?.[key] ?? history?.[0]?.[start + i];
    return Number.isFinite(value) && value >= 0 ? value : null;
  });
  const before = series.slice(0, 27);
  const median = before.every(Number.isFinite) ? before.sort((a,b) => a-b)[13] : null;
  const validKp = k => Number.isFinite(k) && k >= 0 && k <= 9;
  const unpack = n => Number.isInteger(n) && n >= 0 && n <= 27
    ? Math.round(n * 1000 / 3) / 1000 : null;
  const daily = weather?.kp_history?.[day];
  const kp = midnight < firstKp ? null : validKp(daily) ? daily
    : unpack(history?.[1]?.[(midnight - firstKp) / dayMs]);
  const sig = {day, cycle:row[0], season, sn:series[27], median, kp, series};
  const hm = profile.hm;
  if (hm == null || (typeof hm === "string" && !hm.trim())) return {sig, moment:{}};
  if (typeof hm !== "string" || !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(hm))
    throw new Error("출생 시각은 00:00부터 23:59까지 입력해 주세요.");
  const zone = profile.geo?.zone;
  if (typeof zone !== "string" || !zone.trim())
    throw new Error("출생 시각을 입력했다면 출생 도시를 검색해 선택해 주세요.");

  const wall = midnight + (Number(hm.slice(0, 2)) * 60 + Number(hm.slice(3))) * 60000;
  function offsetLabel(offset) {
    const s = Math.abs(offset) / 1000;
    return (offset < 0 ? "-" : "+") + two(Math.floor(s / 3600)) + ":" +
      two(Math.floor(s / 60) % 60) + (s % 60 ? ":" + two(s % 60) : "");
  }
  let instant, zoneLabel;
  const notes = [];
  const fixed = /^([+-])(\d{2}):([0-5]\d)$/.exec(zone);
  if (zone === "UTC" || fixed) {
    const minutes = fixed ? (fixed[1] === "-" ? -1 : 1) *
      (Number(fixed[2]) * 60 + Number(fixed[3])) : 0;
    if (minutes < -720 || minutes > 840)
      throw new Error("UTC 시차는 -12:00부터 +14:00까지 입력해 주세요.");
    instant = wall - minutes * 60000;
    zoneLabel = fixed ? "UTC" + offsetLabel(minutes * 60000) : "UTC";
  } else {
    if (zone.length > 128 || !/^[a-zA-Z0-9_+.-]+(?:\/[a-zA-Z0-9_+.-]+)*$/.test(zone))
      throw new Error("출생 도시의 시간대를 확인해 주세요.");
    let formatter;
    try {
      formatter = new Intl.DateTimeFormat("en-GB", {
        timeZone:zone, calendar:"gregory", numberingSystem:"latn", hourCycle:"h23",
        year:"numeric", month:"2-digit", day:"2-digit",
        hour:"2-digit", minute:"2-digit", second:"2-digit"
      });
    } catch {
      throw new Error("이 기기에서 해당 시간대를 찾을 수 없어요. 출생 도시를 확인해 주세요.");
    }
    function wallAt(ms) {
      const p = {};
      for (const part of formatter.formatToParts(ms)) {
        if (part.type !== "literal") p[part.type] = Number(part.value);
      }
      return Date.UTC(p.year, p.month-1, p.day, p.hour % 24, p.minute, p.second);
    }
    // Gather both sides of any nearby clock change. Round-tripping each
    // possible offset handles skipped dates, repeated times, and historical
    // offsets containing minutes or seconds without assuming a 1-hour jump.
    const offsets = new Set();
    for (const hours of [-36, -12, 0, 12, 36]) {
      const probe = wall + hours * 3600000;
      offsets.add(wallAt(probe) - probe);
    }
    const valid = Array.from(offsets, diff => wall - diff)
      .filter(ms => Number.isFinite(ms) && wallAt(ms) === wall)
      .sort((a,b) => a-b);
    if (!valid.length)
      throw new Error("당시 시계가 앞으로 조정되어 해당 지역에는 없는 시각이에요. 출생 시각을 확인해 주세요.");
    instant = valid[0];
    const offset = offsetLabel(wall - instant);
    zoneLabel = (zone === "Asia/Seoul" ? "서울" : zone) + " (UTC" + offset + ")";
    if (valid.length > 1) {
      const later = offsetLabel(wall - valid[valid.length - 1]);
      notes.push("두 번 있었던 시각 중 첫 번째(UTC" + offset +
        ")를 적용했어요. 두 번째는 UTC" + later + "예요.");
    }
  }

  const slot = Math.floor(instant / slotMs) * slotMs;
  const slotKey = stamp(slot);
  const index = (slot - firstKp) / slotMs;
  const byte = slots?.[index];
  const encoded = Number.isInteger(byte) && byte >= 0 && byte <= 255;
  let value = encoded ? unpack(byte & 127) : null;
  let provisional = encoded && !!(byte & 128);
  const recent = weather?.kp_slots?.[slotKey];
  if (index >= 0 && (value == null || provisional) && validKp(recent)) {
    value = recent;
    provisional = true;
  }
  const hour = new Date(slot).getUTCHours();
  const interval = two(hour) + ":00–" + two(hour + 3) + ":00 UTC";
  notes.push(interval + " 구간의 Kp " +
    (value == null ? "기록을 확인할 수 없어요." : provisional ? "잠정값이에요." : "관측값이에요."));
  return {sig, moment:{utc:stamp(instant), kp_slot:slotKey, kp_at_birth:value,
    zone_label:zoneLabel, time_note:notes.join(" ")}};
}

;
// Local search for the compact GeoNames rows used by Solar Signature.
function makePlaceSearch(db) {
  const common = ["KR","JP","US","CN","GB","CA","AU","DE","FR","VN","IN"];
  const aliases = {
    "KR": "한국|남한|대한민국|Korea|Republic of Korea|South Korea|KOR",
    "US": "미국|미합중국|United States|United States of America|USA|America|아메리카",
    "GB": "영국|United Kingdom|UK|Britain|Great Britain|GBR",
    "CN": "중국|중화인민공화국|China|PRC",
    "JP": "일본|Japan",
    "DE": "독일|Germany",
    "TW": "대만|타이완",
    "AU": "호주|오스트레일리아|Australia",
    "HK": "홍콩|Hong Kong",
    "KP": "북한|North Korea",
    "SG": "싱가포르|싱가폴",
    "TH": "태국|타이",
    "TR": "튀르키예|터키|Turkey",
    "NL": "네덜란드|Holland",
    "VN": "베트남|Viet Nam",
    "NZ": "뉴질랜드|New Zealand",
    "RU": "러시아|Russian Federation",
    "AE": "UAE|아랍에미리트",
    "CH": "스위스|Schweiz",
    "FR": "프랑스|France"
  };
  const regions = {
    "US": {
      "Alabama": "앨라배마",
      "Alaska": "알래스카",
      "Arizona": "애리조나|아리조나",
      "Arkansas": "아칸소",
      "California": "캘리포니아|칼리포니아|CA",
      "Colorado": "콜로라도",
      "Connecticut": "코네티컷",
      "Delaware": "델라웨어",
      "District of Columbia": "컬럼비아특별구|DC",
      "Florida": "플로리다",
      "Georgia": "조지아",
      "Hawaii": "하와이",
      "Idaho": "아이다호",
      "Illinois": "일리노이",
      "Indiana": "인디애나",
      "Iowa": "아이오와",
      "Kansas": "캔자스",
      "Kentucky": "켄터키",
      "Louisiana": "루이지애나",
      "Maine": "메인",
      "Maryland": "메릴랜드",
      "Massachusetts": "매사추세츠|메사추세츠",
      "Michigan": "미시간|미시건",
      "Minnesota": "미네소타",
      "Mississippi": "미시시피",
      "Missouri": "미주리",
      "Montana": "몬태나|몬타나",
      "Nebraska": "네브래스카",
      "Nevada": "네바다",
      "New Hampshire": "뉴햄프셔",
      "New Jersey": "뉴저지|NJ",
      "New Mexico": "뉴멕시코",
      "New York": "뉴욕|NY",
      "North Carolina": "노스캐롤라이나",
      "North Dakota": "노스다코타",
      "Ohio": "오하이오",
      "Oklahoma": "오클라호마",
      "Oregon": "오리건|오레곤",
      "Pennsylvania": "펜실베이니아|펜실베니아",
      "Rhode Island": "로드아일랜드",
      "South Carolina": "사우스캐롤라이나",
      "South Dakota": "사우스다코타",
      "Tennessee": "테네시",
      "Texas": "텍사스|TX",
      "Utah": "유타",
      "Vermont": "버몬트",
      "Virginia": "버지니아",
      "Washington": "워싱턴|WA",
      "West Virginia": "웨스트버지니아",
      "Wisconsin": "위스콘신",
      "Wyoming": "와이오밍"
    },
    "CA": {
      "Ontario": "온타리오",
      "British Columbia": "브리티시컬럼비아|BC",
      "Alberta": "앨버타",
      "Quebec": "퀘벡",
      "Manitoba": "매니토바",
      "Nova Scotia": "노바스코샤"
    },
    "GB": {
      "England": "잉글랜드",
      "Scotland": "스코틀랜드",
      "Wales": "웨일스",
      "Northern Ireland": "북아일랜드"
    },
    "JP": {
      "Tokyo": "도쿄도|도쿄|동경",
      "Osaka": "오사카부|오사카",
      "Kyoto": "교토부|교토",
      "Hokkaido": "홋카이도|북해도",
      "Okinawa": "오키나와|오키나와현",
      "Kanagawa": "가나가와|가나가와현",
      "Fukuoka": "후쿠오카|후쿠오카현",
      "Chiba": "지바|치바|지바현|치바현"
    },
    "AU": {
      "New South Wales": "뉴사우스웨일스|NSW",
      "Queensland": "퀸즐랜드",
      "Victoria": "빅토리아",
      "Western Australia": "서호주"
    }
  };
  const extra = {
    "KR|Seongnam": "성남시 분당구|분당구|분당|Bundang",
    "KR|Goyang": "일산|일산동구|일산서구|Ilsan",
    "KR|Yongin": "수지구|기흥구|처인구",
    "KR|Suwon": "영통구|권선구|팔달구|장안구",
    "JP|Tokyo": "도쿄도|도쿄시|Tokyo-to|Tokyo Metropolis",
    "US|New York City": "뉴욕시|NYC"
  };

  function fold(text) {
    return text.toLowerCase().replace(/ß/g, 'ss').replace(/ς/g, 'σ')
      .normalize('NFKD').replace(/[\u0300-\u036f]/g, '').normalize('NFC');
  }
  const norm = text => fold(text).replace(/[^\p{L}\p{N}]/gu, '');
  const countries = Object.keys(db).sort().map(code => {
    const [country, rows, english] = db[code];
    const labels = [...new Set([country, english, code, ...(aliases[code] || '').split('|')]
      .map(norm).filter(Boolean))];
    // A country is a qualifier, not an alias for every one of its cities.
    const dropCountry = new RegExp('\\|(?:' + labels.join('|') + ')(?=\\|)', 'g');
    return {code, rows, labels, dropCountry, areas:new Map(), index:new Array(rows.length)};
  });

  function lookup(region, city) {
    const [country, rows, english] = db[region];
    const [name, zone, lon, lat, en, admin] = rows[city];
    return {region, country, city, name, zone, lon, lat, en, admin, english};
  }

  function areaNames(group, admin) {
    const cache = group.areas;
    if (!cache.has(admin)) {
      const names = [admin, ...(regions[group.code]?.[admin] || '').split('|')];
      if (['US', 'CA', 'AU'].includes(group.code)) {
        names.push(...names.filter(s => /[가-힣]/.test(s)).map(s => s+'주'));
      }
      cache.set(admin, '|'+names.filter(Boolean).map(norm).join('|')+'|');
    }
    return cache.get(admin);
  }

  // Only normalize rows that could match. A short preliminary check also
  // accepts accented spellings and punctuation, e.g. Sao Paulo and St Louis.
  // Test raw Hangul directly; the Korean aliases in the database are NFC.
  function prefilter(parts) {
    const longest = parts.reduce((a,b) => a.length>b.length ? a:b, '');
    const hangul = longest.match(/[가-힣]/);
    if (hangul) return s => s.includes(hangul[0]);
    if (!/^[a-z0-9]+$/.test(longest)) return null;
    const pattern = longest.slice(0,4).split('').map(c =>
      '['+c+'\\u00b2\\u00c0-\\u02af\\u1e00-\\u1eff\\u207f\\uff10-\\uff5a]'
    ).join('[^a-z0-9가-힣|]*');
    const re = new RegExp(pattern+'|[ßĲĳ]', 'i');
    return s => re.test(s);
  }

  function partsFor(labels, key, tokens) {
    for (let i=tokens.length-1; i>0; --i) {
      if (labels.includes(tokens.slice(0,i).join(''))) return tokens.slice(i);
      if (labels.includes(tokens.slice(-i).join(''))) return tokens.slice(0,-i);
    }
    return labels.includes(key) ? [] : tokens;
  }

  const recent = new Map();
  function search(query, kind='city') {
    const text = String(query ?? '').slice(0,85).trim();
    const key = norm(text);
    if (!key) {
      if (text) return [];
      if (kind==='nation') return common.filter(code => db[code]).slice(0,8).map(code => lookup(code,0));
      return (db.KR?.[1] || []).slice(0,8).map((_,i) => lookup('KR',i));
    }
    const cacheKey = kind+'|'+text;
    if (recent.has(cacheKey)) return recent.get(cacheKey).map(([code,i]) => lookup(code,i));

    // Keep only the best candidates, with input order breaking ties (country, row).
    const best = [];
    function keep(rank, order, code, city) {
      let at=best.length;
      while (at && (rank<best[at-1].rank ||
        (rank===best[at-1].rank && order<best[at-1].order))) --at;
      if (at>=32) return;
      best.splice(at,0,{rank,order,code,city});
      if (best.length>32) best.pop();
    }
    const tokens = text.split(/[\s,·/]+/).map(norm).filter(Boolean);
    const zone = text.includes('/') ? text.toLowerCase().replace(/ /g,'_') : '';
    const screen = kind==='city' ? prefilter(tokens) : null;
    // A first Latin keystroke can match most rows. Check just exact aliases
    // and name prefixes first. If there are enough, no lower rank can win.
    if (kind==='city' && /^[a-z]$/.test(key)) {
      const rare = /(?:^|\|)[^a-z0-9가-힣|]*[a-z\u00c0-\u02af\u1e00-\u1eff][^a-z0-9가-힣|]*(?=\||$)/i;
      const initial = s => {
        const c=s.charCodeAt(0);
        return c>=65 && c<=90 || c>=97 && c<=122 ? (c|32)===key.charCodeAt(0)
          : !(c>=0xac00 && c<=0xd7a3) && norm(s).startsWith(key);
      };
      for (const {code,rows} of countries) {
        for (let i=0;i<rows.length;++i) {
          const row=rows[i];
          const first=initial(row[4]) || initial(row[0]);
          const alias=rare.test(row[6]) && row[6].split('|').some(s=>norm(s)===key);
          if (first || alias) {
            const rank=norm(row[4])===key || norm(row[0])===key ? 0 : alias ? 1 : 2;
            keep(rank,-row[7],code,i);
          }
        }
      }
      if (best.length<32) best.length=0;
    }
    if (!best.length) for (const group of countries) {
      const {code, rows, labels, index} = group;
      if (kind==='nation') {
        const rank = labels.includes(key) ? 0 :
          labels.some(s => s.startsWith(key)) ? 1 :
          labels.slice(0,2).some(s => s.includes(key)) ? 2 : -1;
        const order = common.indexOf(code);
        if (rank>=0) keep(rank, order<0 ? common.length : order, code, 0);
        continue;
      }
      const parts = partsFor(labels,key,tokens);
      const q = parts.join(''), prefix='|'+q, exact=prefix+'|';
      const maybe = parts===tokens ? screen : prefilter(parts);
      for (let i=0; i<rows.length; ++i) {
        const row = rows[i];
        if (zone && row[1].toLowerCase()===zone) {
          const local = norm(zone.split('/').pop());
          keep(local===norm(row[0]) || local===norm(row[4]) ? -1 : 0, -row[7], code, i);
          continue;
        }
        if (!q) { keep(8,-row[7],code,i); continue; }
        let item = index[i];
        if (!item) {
          const area = areaNames(group,row[5]);
          const more = code==='KR' || code==='JP' || code==='US' ? extra[code+'|'+row[4]] || '' : '';
          if (maybe && !maybe(row[6]) && !maybe(area) && !(more && maybe(more))) continue;
          const first = norm(row[0]), en = norm(row[4]);
          const names = fold(row[6]+'|'+more).replace(/[^\p{L}\p{N}|]/gu,'');
          const alts = '|'+first+'|'+en+('|'+names+'|').replace(group.dropCountry,'');
          item = index[i] = {first,en,alts,area};
        }
        const {first,en,alts,area} = item;
        let rank;
        if (q===first || q===en) rank=0;
        else if (alts.includes(exact)) rank=1;
        else if (first.startsWith(q) || en.startsWith(q)) rank=2;
        else if (alts.includes(prefix)) rank=3;
        else if (area.includes(exact)) rank=4;
        else if (alts.includes(q)) rank=5;
        else if (parts.length>1 && parts.every(p => alts.includes(p) || area.includes(p))) {
          rank=parts.some(p => alts.includes('|'+p+'|')) ? 3 : 6;
        } else if (area.includes(q)) rank=7;
        else continue;
        keep(rank,-row[7],code,i);
      }
    }

    // Korean administrative seats may have both a city and a district record.
    const ids = [], seen = new Set();
    for (const {code, city} of best) {
      if (code==='KR') {
        const row = db.KR[1][city];
        const label = row[0].length>2 ? row[0].replace(/시$/,'') : row[0];
        const identity = row[5]+'|'+label;
        if (seen.has(identity)) continue;
        seen.add(identity);
      }
      ids.push([code,city]);
      if (ids.length===10) break;
    }
    if (recent.size>=64) recent.delete(recent.keys().next().value);
    recent.set(cacheKey,ids);
    return ids.map(([code,i]) => lookup(code,i));
  }
  return {search};
}

;
function drawGlyph(canvas,s,logo=false){
 const ctx=canvas.getContext("2d"),r=canvas.width/2;
 ctx.clearRect(0,0,r*2,r*2);ctx.save();ctx.translate(r,r);ctx.scale(r/100,r/100);
 const tau=Math.PI*2,n=logo?24:48, lobes=logo?4:4+s.season, spots=s?.sn||0;
 const rot=logo?0:Number(s.day.slice(-2))*tau/31,amp=logo?0:6+(spots%19)*.7;
 function circle(radius,width,color,fill=false,x=0,y=0){
   ctx.beginPath();ctx.arc(x,y,radius,0,tau);ctx.strokeStyle=ctx.fillStyle=color;ctx.lineWidth=width;fill?ctx.fill():ctx.stroke();
 }
 const gold="#fac486";ctx.lineCap="round";
 if(!logo){
   circle(86,.9,"#ffcf8d60");circle(96,.75,"#fac48636");
   for(let a=0;a<90;a++){
     const t=a*tau/90;
     circle(a%5===0?1.3:.6,.9,a%5===0?"#ffcd92":"#e9b774a0",true,96*Math.cos(t),96*Math.sin(t));
   }
 }
 for(let i=0;i<n;i++){
   const t=i*tau/n, u=logo?51:22+(spots%13)*.8;
   const h=logo?(i%2?77:93):54+amp*Math.cos(lobes*t+rot)+(i%2?-8:8);
   ctx.beginPath();ctx.moveTo(u*Math.cos(t),u*Math.sin(t));ctx.lineTo(h*Math.cos(t),h*Math.sin(t));
   ctx.lineWidth=logo?5:i%2?1.3:2.2;ctx.strokeStyle=i%2?"#ce945c":gold;ctx.stroke();
 }
 if(!logo){
   ctx.beginPath();
   for(let i=0;i<=360;i++){
     const t=i*tau/360,rad=54+amp*Math.cos(lobes*t+rot);
     ctx.lineTo(rad*Math.cos(t),rad*Math.sin(t));
   }
   ctx.strokeStyle="#ffc983b0";ctx.lineWidth=1;ctx.stroke();
   if(Number.isFinite(s.kp)){
     for(let j=0;j<=Math.floor(s.kp);j++){
       const a=tau*j/(Math.floor(s.kp)+1)+rot;
       circle(3.2,1,"#ffda9f",true,86*Math.cos(a),86*Math.sin(a));
     }
   }
   circle(16,1.8,gold);circle(7,1,gold,true);
 }else{
   circle(38,4,gold,true);circle(8,1,"#573b29",true,10,-10);circle(4,1,"#573b29",true,20,4);
 }
 ctx.restore();
}


;
const $=id=>document.getElementById(id);
const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!=null)n.textContent=text;if(cls)n.className=cls;return n};
const put=(id,s)=>{$(id).textContent=s};
function icon(id){
 const ns='http://www.w3.org/2000/svg',s=document.createElementNS(ns,'svg'),u=document.createElementNS(ns,'use');
 s.setAttribute('aria-hidden','true');u.setAttribute('href','#'+id);s.append(u);return s;
}
function rows(node,entries){
 node.replaceChildren();
 for(const [key,value] of entries)if(value)node.append(el('dt',key),el('dd',value));
}
const pad=v=>String(v).padStart(2,'0');
const localDate=()=>{const d=new Date();return [d.getFullYear(),pad(d.getMonth()+1),pad(d.getDate())].join('-')};
const fmt=(v,p=2)=>Number.isFinite(v)?String(+v.toFixed(p)):'—';
const phaseName=['극소기','상승기','극대기','하강기'],seasonName=['겨울','봄','여름','가을'];
const types=[['탐색자','관찰자','기록자','몽상가'],['개척자','설계자','정원사','발견자'],['선도자','조율자','연결자','경청자'],['전달자','편집자','수확자','수집가']];
const themes=['작은 변화에서 가능성을 발견하고','시작이 막막할 때 첫걸음을 찾고','사람과 아이디어를 한자리에 모으고','흩어진 경험에서 중요한 것을 골라'];
const ways=['먼저 손을 내미는 사람입니다.','세밀하게 다듬는 사람입니다.','작은 습관을 꾸준히 이어 가는 사람입니다.','생각할 여백을 남겨 두는 사람입니다.'];
const topics=['연구운','인연운','일상운'];
const consentTime=10*60*1000;
let date=localDate(),db,historyData,slots,lookup,person=null,result=null,subject=2;
let weather={},busy=false,next=false,lastActive=0,epoch=0,submitEpoch=0,eraseTimer,fragmentUrl=null;
const dialog=$('sheet'),content=$('content');
function cleanSheet(){
 content.replaceChildren();put('dialogTitle','');
 if(fragmentUrl){URL.revokeObjectURL(fragmentUrl);fragmentUrl=null;}
}
function close(){dialog.close();cleanSheet()}
function openSheet(title){
 cleanSheet();put('dialogTitle',title);if(!dialog.open)dialog.showModal();dialog.scrollTop=0;return content;
}
$('close').onclick=close;
dialog.onclose=()=>{if(!dialog.open)cleanSheet()};
dialog.onclick=e=>{if(e.target===dialog&&e.clientY>0){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close()}};
const outLink=(url,label)=>{const a=el('a',label);a.target='_blank';a.href=url;a.rel='noopener noreferrer';a.referrerPolicy='no-referrer';return a};
const copyLine=(title,text)=>content.append(el('h3',title),el('p',text));
function setDate(){
 const d=new Date(date+'T12:00:00');
 const stamp=date.replaceAll('-','. ')+'  '+['일','월','화','수','목','금','토'][d.getDay()]+'요일';
 document.querySelectorAll('.day').forEach(n=>{n.dateTime=date;n.textContent=stamp});
 $('calendarDate').max=date;
}
setDate();
// Only fixed public resources are fetched. The form has no action or submit endpoint.
async function resource(path,kind='json'){
 const control=new AbortController(),timer=setTimeout(()=>control.abort(),18000);
 try{
  const response=await fetch(path,{mode:'same-origin',credentials:'omit',
    cache:['./weather.json','./events.json','./forecast.json'].includes(path)?'no-store':'default',redirect:'error',referrerPolicy:'no-referrer',signal:control.signal});
  if(!response.ok)throw new Error('자료를 받지 못했어요.');
  return kind==='bytes'?new Uint8Array(await response.arrayBuffer()):await response.json();
 }finally{clearTimeout(timer)}
}
const database=Promise.all([resource('./history.json'),resource('./intervals.bin','bytes')]).then(([h,k])=>{historyData=h;slots=k;return true}).catch(()=>false);
const catalog=resource('./places.json').then(d=>{db=d;lookup=makePlaceSearch(d);return true}).catch(()=>false);
// All ages are based on observation times, not on the last successful deployment.
// Discard expired values before they can affect a reading. Preserve birth history.
const limits={sn:[48,168],kp:[6,24],speed:[1.5,12],bz:[1.5,12],xray:[1.5,12]};
const lateAfter=90*60000;
function validSnapshot(w){
 if(!w||typeof w.generated_at!=='string'||!Array.isArray(w.errors)||!Array.isArray(w.cached_keys)||
   !w.errors.every(v=>typeof v==='string')||!w.cached_keys.every(k=>Object.hasOwn(limits,k)))return false;
 const published=Date.parse(w.generated_at);
 if(!Number.isFinite(published)||published>Date.now()+900000)return false;
 const sun=n=>Number.isInteger(n)&&n>=0&&n<=2000;
 const kp=n=>Number.isFinite(n)&&n>=0&&n<=9&&Math.abs(n*3-Math.round(n*3))<=.015;
 const valid={sn:sun,kp,speed:n=>Number.isFinite(n)&&n>0&&n<=5000,
  bz:n=>Number.isFinite(n)&&Math.abs(n)<1000,xray:v=>typeof v==='string'&&/^[ABCMX]\d{1,3}(?:\.\d{1,3})?$/.test(v)};
 if(!Array.isArray(w.sn_series)||w.sn_series.length>28||!w.sn_series.every(n=>n===null||sun(n))||
    (w.median!==null&&!sun(w.median)))return false;
 for(const [table,test] of [[w.sn_history,sun],[w.kp_history,kp],[w.kp_slots,kp]]){
  if(!table||typeof table!=='object'||Array.isArray(table)||!Object.values(table).every(test))return false;
 }
 let count=0;
 for(const [k,test] of Object.entries(valid)){
  const stamp=k==='sn'?w.sn_date:w[k+'_time'];
  if(w[k]===null&&stamp===null)continue;
  if(!test(w[k])||typeof stamp!=='string'||stamp.length!==(k==='sn'?10:16))return false;
  const ms=Date.parse(k==='sn'?stamp+'T00:00:00Z':stamp.replace(' ','T')+':00Z');
  if(!Number.isFinite(ms)||ms>published+900000||new Date(ms).toISOString().slice(0,stamp.length).replace('T',' ')!==stamp)return false;
  count++;
 }
 return count>0;
}
function ageReadings(snapshot,now=Date.now()){
 const w={...snapshot,stale:[],expired:[]};
 const generated=Date.parse(w.generated_at);
 w.delayed=!Number.isFinite(generated)||now-generated>lateAfter;
 for(const [key,[warn,expire]] of Object.entries(limits)){
  if(w[key]==null)continue;
  const field=key==='sn'?'sn_date':key+'_time',stamp=w[field];
  const ms=typeof stamp==='string'?Date.parse(key==='sn'?stamp+'T00:00:00Z':stamp.replace(' ','T')+':00Z'):NaN;
  const age=(now-ms)/3600000;
  if(!Number.isFinite(age)||age< -0.25||age>expire){
   w[key]=null;w[field]=null;w.expired.push(key);
   if(key==='sn'){w.median=null;w.sn_series=[];w.median_count=0}
   if(key==='kp')w.kp_max=null;
  }else if(age>warn||w.cached_keys?.includes(key))w.stale.push(key);
 }
 return w;
}
let snapshot=null,lastFetch=0,offline=false;
// Public files are requested for everyone, never by birth date or city.
let eventFeed=null, eventToday=null, outlook24=null, eventPending=true, eventOffline=false;
const eventBooks={};
const eventArchives=Promise.all(['flare','cme'].map(async key=>{
 try{eventBooks[key]=SolarEvents.indexed(await resource('./historical_'+key+'.json'),key)}
 catch{eventBooks[key]=null}
}));
const eventText=SolarEvents.value;
// Public forecasts are independent. Only compare probabilities for the very
// same HARP, HMI exposure and horizon. No pooled whole-Sun probability.
const HOUR_MS=3600000;
function pNumber(v){
 if(v==='<1%')return 0.5;
 return typeof v==='string'&&/^(?:100|[1-9]?\d)%$/.test(v)?parseInt(v,10):null;
}
function timely(model,now){
 const t=Date.parse(model?.input_at),checked=Date.parse(model?.generated_at);
 return checked<=now+300000&&checked>now-6*HOUR_MS&&t<=checked+300000&&t>now-6*HOUR_MS;
}
function flareView(f,topic,birth,now){
 const extra=f?.models||{}, regions=[],display=[];
 const hot=new Map(),matches=new Map();
 let top=0,confirmed='',limb=null,base=null;
 for(const [name,m] of [['FLAME',f],['FLATE',extra.flate],['IFF',extra.iff]]){
  if(!timely(m,now)||m.horizon_hours!==24||pNumber(m.max_m_plus)==null)continue;
  if(name==='FLAME'&&(!SolarEvents.power(m.max_class)||pNumber(m.max_c_plus)==null))continue;
  if(name==='IFF'&&!['snapshot','time_series'].includes(m.input_mode))continue;
  const pairs=Object.entries(m.m_by_harp||{});
  if(!pairs.length&&(name!=='FLAME'||f.version===2))continue;
  if(pairs.length&&(pairs.some(([id,v])=>!/^[1-9]\d{0,8}$/.test(id)||pNumber(v)==null)||
    Math.max(...pairs.map(([,v])=>pNumber(v)))!==pNumber(m.max_m_plus)))continue;
  for(const [id,v] of pairs){
   const key=Date.parse(m.input_at)+'/'+id;
   matches.set(key,(matches.get(key)||0)+1);
   if(pNumber(v)<10)continue;
   hot.set(key,(hot.get(key)||0)+1);
   if(hot.get(key)>1)confirmed=id;
  }
  if(name==='FLAME')base=m;
  regions.push(m);
  top=Math.max(top,pNumber(m.max_m_plus));
  const description=name==='FLAME'?'강도와 확률':name==='FLATE'?'활동 이력':
    m.input_mode==='snapshot'?'자기장 분포':'자기장 변화';
  display.push([name,description,'M 이상 '+m.max_m_plus,m.input_at]);
 }
 const edge=extra.flimb;
 if(timely(edge,now)&&edge.horizon_hours===24&&pNumber(edge.limb_m_plus)!=null){
  limb=pNumber(edge.limb_m_plus);
  display.push(['FLIMB','태양 양쪽 가장자리','M 이상 '+edge.limb_m_plus,edge.input_at]);
 }
 if(!display.length)return null;
 const familiar=SolarEvents.power(birth?.flare?.top?.peak)>=10;
 const common=[...matches.values()].some(n=>n>=2);
 const alert=limb>=10;
 let tag,text;
 if(confirmed&&alert){
  tag='일정 여유';text='중요한 일 앞뒤로 여유를 남겨요.';
 }else if(confirmed){
  tag='교차 점검';text=familiar?'익숙한 절차로 한 번 더 점검해요.':
    ['결과를 다른 방법으로 한 번 더 확인해요.','약속 전에 시간과 장소를 다시 맞춰요.','마무리 전에 점검할 시간을 비워 둬요.'][topic];
 }else if(alert){
  tag='주변 살피기';text=['분석에서 빠진 사례를 하나 살펴요.','대화에 끼지 못한 사람에게 먼저 말을 걸어요.','잊고 있던 약속을 한 번 살펴요.'][topic];
 }else if(top>=10){
  tag='확인 후 결정';text=['가정을 하나씩 확인한 뒤 결론을 내려요.','추측은 잠시 접고 상대에게 직접 물어봐요.','일정을 확정하기 전에 한 번 더 확인해요.'][topic];
 }else if(base&&pNumber(base.max_c_plus)>=50){
  tag='짧은 시도';text=['작은 실험을 하나 덧붙여요.','짧게 안부를 먼저 건네요.','새 아이디어는 작게 시험해 봐요.'][topic];
 }else if(common){
  tag='계획 유지';text=['계획한 분석 순서를 유지해요.','잡아 둔 약속에 집중해요.','원래 계획에 맞춰 움직여요.'][topic];
 }else{
  tag='한 걸음';text=['질문 하나부터 적어 봐요.','편한 사람에게 짧게 안부를 물어요.','당장 할 수 있는 일 하나부터 시작해요.'][topic];
 }
 const note=[regions.length?'활동영역별 M 이상 최댓값\n'+display.filter(r=>r[0]!=='FLIMB').map((r,i)=>r[1]+' '+regions[i].max_m_plus).join('\n'):'',
  confirmed?'같은 시각, 같은 영역에서 2개 이상이 10% 이상 (HARP '+confirmed+')':'',
  base?'C 이상 최댓값 '+base.max_c_plus:'',limb!=null?'양쪽 가장자리 M 이상 '+edge.limb_m_plus:'',
  '→ '+tag].filter(Boolean).join('\n');
 return {tag,text,note,display,base};
}
// Use only hour intervals falling within the device's civil day. The end
// of an interval exactly at midnight belongs to the day just completed.
function hoursToday(m,wind,now){
 if(!timely(m,now)||!Array.isArray(m.hourly)||m.hourly.length>120||
   m.kind!==(wind?'image_linked':'primary')||m.horizon_hours!==(wind?96:72))return [];
 const issued=Date.parse(m.issued_at);
 if(!(issued<=now+300000&&issued>now-6*HOUR_MS))return [];
 const dateNow=new Date(now);
 const day=new Date(dateNow.getFullYear(),dateNow.getMonth(),dateNow.getDate());
 const stop=new Date(dateNow.getFullYear(),dateNow.getMonth(),dateNow.getDate()+1);
 const limit=Math.min(+stop,now+6*HOUR_MS);
 const chosen=[];
 for(const e of m.hourly){
  const at=Date.parse(e?.at),v=e?.value;
  if(!Number.isFinite(at)||!Number.isFinite(v)||v<=0||v>(wind?4000:1e10))return [];
  if(at<=now||at>limit||at-HOUR_MS<+day||at<=issued)continue;
  if(chosen.length&&at<=chosen.at(-1).at)return [];
  chosen.push({at,v});
 }
 return chosen;
}
function spaceView(f,topic,w,now){
 const m=f?.models||{},wind=hoursToday(m.aespa,true,now),flux=hoursToday(m.aieflux,false,now);
 if(!wind.length&&!flux.length)return null;
 const display=[],notes=[];
 const local=t=>{const d=new Date(t);return pad(d.getHours())+':'+pad(d.getMinutes())};
 const range=h=>local(h[0].at-HOUR_MS)+'–'+local(h.at(-1).at);
 let pace='',attention='';
 if(wind.length){
  const speed=Math.round(wind.reduce((s,h)=>s+h.v,0)/wind.length);
  const obs=Number.isFinite(w.speed)&&!w.stale?.includes('speed')?Math.round(w.speed):null;
  pace=obs==null?(speed>=500?'fast':speed<380?'slow':'even'):speed>=obs+50?'fast':speed<=obs-50?'slow':'even';
  const v=speed+' km/s';
  display.push(['AESPA','태양풍 평균 · '+range(wind),v,m.aespa.issued_at,wind.length]);
  notes.push('태양풍 예측 평균 '+v+(obs==null?'':' · 관측 '+obs+' km/s')+'\n→ '+{fast:'짧게 나누기',even:'평소 속도',slow:'천천히 마무리'}[pace]);
 }
 if(flux.length){
  const peak=Math.max(...flux.map(h=>h.v));
  attention=peak>=1000?'one':peak>=100?'break':'steady';
  const v=peak.toLocaleString('ko-KR',{maximumSignificantDigits:3,roundingMode:'trunc'})+' pfu';
  display.push(['AIEFLUX','전자 플럭스 최대 · '+range(flux),v,m.aieflux.issued_at,flux.length]);
  notes.push('전자 플럭스 예측 최대 '+v+'\n→ '+{one:'한 가지에 집중',break:'중간 휴식',steady:'흐름 유지'}[attention]);
 }
 const start=({fast:['분석을 단계별로 나눠요.','요점부터 짧게 전해요.','일을 짧게 나눠요.'],
  slow:['결과를 천천히 살펴요.','상대의 말을 끝까지 들어요.','하던 일을 천천히 마무리해요.'],
  even:['평소 분석 속도를 유지해요.','편한 속도로 이야기해요.','하던 속도를 유지해요.']}[pace]||[])[topic];
 const end=({one:['가설 하나만 검토해요.','한 사람에게 집중해요.','한 가지에만 집중해요.'],
  break:['단계 사이에 잠깐 쉬어요.','잠시 숨을 고르고 답해요.','중간에 잠깐 쉬어요.'],
  steady:['검토 순서를 그대로 지켜요.','지금 주제를 이어 가요.','지금 하던 것부터 끝내요.']}[attention]||[])[topic];
 return {text:[start,end].filter(Boolean).join(' '),note:notes.join('\n'),display,pace,attention};
}
function modelView(f,topic,birth,w=weather,now=Date.now()){
 const solar=flareView(f,topic,birth,now),space=spaceView(f,topic,w,now);
 return {solar,space,count:(solar?.display.length||0)+(space?.display.length||0)};
}
function eventsView(){
 const now=Date.now(),zone=Intl.DateTimeFormat().resolvedOptions().timeZone||'UTC';
 eventToday=SolarEvents.resolve(date,zone,eventBooks,eventFeed,now,true);
 for(const k of ['flare','cme'])put(k+'Today',eventPending&&!eventFeed?'확인 중':eventText(k,eventToday[k]));
 const checked=['flare','cme'].map(k=>eventToday[k]?.through).filter(Number.isFinite);
 const late=checked.some(t=>now-t>lateAfter);
 const incomplete=checked.length<2||eventFeed?.cached;
 put('eventInfo',eventPending&&!eventFeed?'목록 확인 중':!checked.length?'목록 미수신':
   eventOffline||late?'목록 갱신 지연':incomplete?'일부 미수신':'기기 기준 오늘');
 put('eventOpenText',person?'탄생일과 비교':'기록 보기');
}
async function getSolarNews(){
 eventPending=true;
 const [feed,model]=await Promise.allSettled([resource('./events.json'),resource('./forecast.json')]);
 try{
  const next=SolarEvents.buildRecent(feed.value);
  if(next.created>Date.now()+900000)throw Error();
  if(!eventFeed||eventFeed.created<=next.created)eventFeed=next;
  eventOffline=false;
 }catch{eventOffline=true}
 if(model.status==='fulfilled'){
  const t=m=>Date.parse(m?.collected_at||m?.generated_at);
  if(model.value===null||t(model.value)<=Date.now()+300000&&(!outlook24||t(model.value)>=t(outlook24)))outlook24=model.value;
 }
 eventPending=false;
}
function applyEvents(r,p){
 const birth=SolarEvents.resolve(p.day,p.geo?.zone||'UTC',eventBooks,eventFeed);
 const news=SolarEvents.compare(birth,eventToday,subject);
 const forecast=modelView(outlook24,subject,birth);
 // Shared alerts inform timing and never replace a personal headline.
 r.notes.push(...news.notes);
 if(forecast.solar)r.notes.push(['24시간 전망',forecast.solar.note]);
 if(forecast.space)r.notes.push(['남은 시간',forecast.space.note]);
 r.events={birth,today:eventToday,news,forecast};
 r.rule.events={flare:news.flash,cme:news.motion,forecast:forecast.solar?.tag||null,
   pace:forecast.space?.pace||null,attention:forecast.space?.attention||null};
 put('eventOpenText','탄생일과 비교');
 return r.events;
}
function listEvents(label,group){
 const {day,zone}=group;
 const section=el('section',null,'eventDay');
 section.append(el('h3',label+' · '+day),el('p',zone==='UTC'?'UTC 기준':zone.replaceAll('_',' ')+' 기준'));
 for(const k of ['flare','cme']){
  const x=group[k],flare=k==='flare';
  const row=el('div',null,'eventLine');
  row.append(el('strong',flare?'플레어':'CME'),el('span',eventText(k,x)));section.append(row);
  if(!x){section.append(el('small','관측 범위 밖이거나 자료가 부족해요.'));continue}
  const mark=x.top?' · '+(flare?'최대 등급':'대표 사건')+' '+SolarEvents.stamp(x.top.time).slice(5)+' '+SolarEvents.minute(x.top.time)+' UTC':'';
  section.append(el('small',x.source+mark));
  if(x.count){
   const detail=el('details');
   detail.append(el('summary',flare?'최대 시각과 등급':'목록 시각과 속도'));
   for(const e of [...x.list].sort((a,b)=>a.time-b.time)){
    const line=el('div',null,'eventLine');
    const v=flare?e.peak+(e.saturated?'*':''):((Number.isFinite(e.speed)?Math.round(e.speed)+' km/s':'속도 미기재')+(e.halo?' · 헤일로':''));
    line.append(el('time',SolarEvents.stamp(e.time).slice(5)+' '+SolarEvents.minute(e.time)+' UTC'),el('span',v));
    detail.append(line);
   }
   section.append(detail);
  }
 }
 content.append(section);
}
function showModels(){
 const {solar,space,count}=modelView(outlook24,subject,result?.r.events.birth);
 if(!count){
  content.append(el('p','유효한 예측 자료가 없어 전망은 풀이에서 뺐어요.','through'));
  return;
 }
 const group=el('section',null,'modelPanel');
 group.append(el('div','연구용 예측 · '+count+'개 모델','forecastLabel'));
 function panel(title,data){
  group.append(el('h3',title));
  for(const [name,label,value,time,n] of data.display){
   const row=el('div',null,'modelLine');
   const info=el('div');info.append(el('strong',name),el('span',label));
   row.append(info,el('b',value));
   const stamp=time.slice(0,16).replace('T',' ');
   row.append(el('small',n?n+'개 구간 · 게시 '+stamp+' UTC':'입력 영상 '+stamp+' UTC'));
   group.append(row);
  }
 }
 if(solar){
  panel('24시간 플레어 전망',solar);
  const b=solar.base;
  if(b)group.append(el('p','FLAME의 C 이상 최댓값은 '+b.max_c_plus+'예요. 플레어가 발생할 경우의 추정 상한은 '+b.max_class+'입니다.'));
  group.append(el('p','FLIMB는 양쪽 가장자리를 함께 봐요. 나머지는 활동영역별 최댓값이에요. 이 확률들은 서로 더하지 않아요.'));
 }
 if(space){
  panel('오늘 남은 시간',space);
  group.append(el('p','기기 시각 기준으로 지금부터 오늘 자정까지, 최대 6시간을 봐요.'));
  const more=el('details');more.append(el('summary','시간별 예측 자료 안내'));
  if(space.pace)more.append(el('p','AESPA는 4일 전 태양 영상에 연결된 시간별 예측을 사용해요.'));
  if(space.attention)more.append(el('p','AIEFLUX는 정지궤도에서 에너지가 2 MeV를 넘는 전자의 플럭스를 예측해요.'));
  group.append(more);
 }
 content.append(group);
}
function showEvents(){
 sync();
 openSheet(result?'두 날의 태양 활동':'오늘의 태양 활동');
 if(result)listEvents('탄생일',result.r.events.birth);
 listEvents('오늘',eventToday);
 const checked=['flare','cme'].map((key,i)=>{
  const t=eventToday[key]?.through;
  return (i?'CME':'플레어')+' '+(Number.isFinite(t)?SolarEvents.stamp(t).slice(5)+' '+SolarEvents.minute(t)+' UTC까지':'수신 불가');
 });
 content.append(el('p',checked.join(' · '),'through'));
 if(eventToday.arrivals.length)copyLine('지구 도달 예보',eventToday.arrivals.map(ms=>SolarEvents.stamp(ms)+' '+SolarEvents.minute(ms)+' UTC').join(' / ')+' · NASA 모형이 예상한 충격파 도달 시각이에요. 실제 도달을 확인한 기록은 아니에요.');
 showModels();
 copyLine('어떻게 읽나요?','플레어는 목록상 최대 시각, CME는 목록의 최초 관측 또는 시작 시각으로 날짜를 나눠요. 오늘은 기기 시각, 탄생일은 출생지 시각을 쓰고 출생지가 없으면 UTC를 적용해요.');
 content.append(el('p','등록 0건은 목록에서 찾지 못했다는 뜻이에요. 관측 공백과 발표 지연이 있을 수 있어요. 속도는 기록된 최댓값이며 LASCO의 하늘면 속도와 DONKI 추정 속도는 직접 비교하지 않아요. *는 포화된 관측입니다.'));
}
$('eventOpen').onclick=showEvents;
$('eventBirth').onclick=showEvents;


function weatherView(){
 eventsView();
 const w=weather;
 const items=[['sn','흑점수','mid',fmt(w.sn,0),''],['kp','지자기 Kp','wave',fmt(w.kp),''],['speed','태양풍','wind',fmt(w.speed,1),'km/s'],['bz','자기장 Bz','mag',fmt(w.bz),'nT'],['xray','X선 등급','ray',w.xray||'—','']];
 const count=items.filter(a=>a[3]!=='—').length;
 const state=busy&&!count?'확인 중':!count?'미수신':offline||w.delayed?'갱신 지연':w.stale?.length?'일부 지연':count<5?'일부 미수신':'최근 관측';
 put('observed',state+' · UTC');$('refresh').disabled=busy;
 $('metrics').replaceChildren(...items.map(([key,title,svg,value,unit])=>{
  const item=el('div',null,'metric'),label=el('div');label.append(icon(svg),title);
  const b=el('b',value);if(unit)b.append(el('small',unit));
  const stamp=key==='sn'?w.sn_date:w[key+'_time'];
  const tm=el('time',stamp?stamp.slice(5).replace('-','.')+(w.stale?.includes(key)?' *':''):'—');
  item.append(label,b,tm);return item;
 }));
 const msg=busy&&!count?'':!count?'최신 관측값을 받지 못했어요. 잠시 후 새로고침해 주세요.':
  offline?'연결이 끊겨 이전에 받은 관측값을 표시해요.':
  w.expired?.length?'오래된 관측값은 운세에서 제외했어요.':
  w.stale?.length?'* 갱신이 늦어진 관측값이에요. 관측 시각을 확인해 주세요.':
  w.delayed?'자료 갱신이 늦어지고 있어요. 관측 시각을 확인해 주세요.':(w.errors||[]).join(' · ');
 put('weatherWarning',msg);$('weatherWarning').hidden=!msg;
}
let forecastKey='';
function updateWeather(force){
 const current=snapshot?ageReadings(snapshot):{};
 const now=Date.now(),sign=[Math.floor(now/HOUR_MS),...[outlook24,...Object.values(outlook24?.models||{})].map(m=>timely(m,now))].join(',');
 if(!force&&sign===forecastKey&&current.delayed===weather.delayed&&String(current.stale)===String(weather.stale)&&String(current.expired)===String(weather.expired))return;
 forecastKey=sign;
 weather=current;weatherView();if(person&&!$('results').hidden)render();
}
async function refresh(){
 if(busy){next=true;return}
 const news=getSolarNews();
 busy=true;lastFetch=Date.now();$('refresh').disabled=true;
 if(!snapshot)weatherView();
 try{
  const data=await resource('./weather.json');
  if(!validSnapshot(data))throw Error();
  if(!snapshot||Date.parse(data.generated_at)>=Date.parse(snapshot.generated_at))snapshot=data;
  offline=false;
 }catch{offline=true}
 await news;
 busy=false;updateWeather(true);
 if(next){next=false;refresh()}
}
$('refresh').onclick=()=>{if(!busy)refresh()};
refresh();
function sync(){
 if(lastActive&&Date.now()-lastActive>=consentTime)clearAll();
 if(date!==localDate()){
  date=localDate();setDate();close();updateWeather(true);refresh();return;
 }
 if(document.hidden)return;
 if(snapshot)updateWeather(false);
 if(!busy&&Date.now()-lastFetch>=15*60*1000)refresh();
}
setInterval(sync,10000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)sync()});
window.addEventListener('pageshow',e=>{if(e.persisted)clearAll();sync()});
function touch(){
 if($('clear').hidden)return;
 const now=Date.now();if(lastActive&&now-lastActive>=consentTime){clearAll();return}
 lastActive=now;clearTimeout(eraseTimer);eraseTimer=setTimeout(sync,consentTime+100);
}
for(const type of ['pointerdown','keydown','scroll'])document.addEventListener(type,touch,{passive:true});
function dirty(){$('clear').hidden=false;$('sample').hidden=true;touch();$('error').hidden=true}
$('fields').addEventListener('input',dirty);
function digits(s){return s.normalize('NFKC').replace(/\D/g,'')}
function reformat(field,segments,sep){
 field.addEventListener('input',e=>{
  if(e.isComposing||e.inputType==='deleteContentBackward'||field.selectionStart!==field.value.length)return;
  let raw=digits(field.value),parts=[];
  for(const len of segments){if(!raw)break;parts.push(raw.slice(0,len));raw=raw.slice(len)}
  field.value=parts.join(sep);
 });
}
reformat($('date'),[4,2,2],'.');reformat($('hour'),[2,2],':');
$('calendarDate').onchange=()=>{if($('calendarDate').value){$('date').value=$('calendarDate').value.replaceAll('-','.');dirty()}};
$('date').onkeydown=e=>{if(e.key==='Enter')$('go').click()};
$('date').oninput=()=>{$('calendarDate').value=''};
function expand(open){
 $('expand').setAttribute('aria-expanded',String(open));$('extra').hidden=!open;
 $('expand').childNodes[1].textContent=open?'맞춤 정보 접기 ':'맞춤 정보 추가 ';
}
$('expand').onclick=()=>expand($('extra').hidden);
function picker(id){
 const input=$(id),list=$(id+'List');
 let pick=null,timer,version=0,options=[],curr=-1;
 const shut=()=>{version++;clearTimeout(timer);options=[];curr=-1;list.hidden=true;list.replaceChildren();input.setAttribute('aria-expanded','false');input.removeAttribute('aria-activedescendant')};
 const select=item=>{
  pick=item;input.value=id==='nation'?item.country:[...new Set([item.name,item.admin,item.country].filter(Boolean))].join(' · ');
  dirty();shut();input.blur();
 };
 const search=()=>{
  shut();const mine=version;
  timer=setTimeout(async()=>{
    const ready=await catalog;
    if(version!==mine||document.activeElement!==input)return;
    list.hidden=false;input.setAttribute('aria-expanded','true');
    if(!ready){list.append(el('div','목록을 불러오지 못했어요. 새로고침해 주세요.','tip'));return}
    options=lookup.search(input.value.trim(),id);
    if(!options.length)list.append(el('div','일치하는 곳이 없어요. 다른 지명으로 검색해 주세요.','tip'));
    options.forEach((item,i)=>{
      const row=el('button',id==='city'?item.name:item.country);
      row.id=id+'Choice'+i;row.type='button';row.tabIndex=-1;row.setAttribute('role','option');
      row.setAttribute('aria-selected','false');
      row.append(el('small',id==='city'?[item.admin,item.country,item.en!==item.name&&item.en].filter(Boolean).join(' · '):item.english));
      row.onmousedown=e=>e.preventDefault();row.onclick=()=>select(item);list.append(row);
    });
  },105);
 };
 input.oninput=()=>{pick=null;search()};
 input.onfocus=()=>{if(pick)input.select();else search()};
 input.onblur=()=>{const v=version;setTimeout(()=>{if(version===v&&document.activeElement!==input)shut()},220)};
 input.onkeydown=e=>{
   if(e.isComposing)return;
   if(e.key==='Escape'){shut();return}
   if(e.key==='Enter'&&options.length){e.preventDefault();select(options[Math.max(0,curr)])}
   if(!['ArrowUp','ArrowDown'].includes(e.key)||!options.length)return;
   e.preventDefault();const n=options.length;
   curr=(curr<0?(e.key==='ArrowDown'?0:n-1):(curr+(e.key==='ArrowDown'?1:-1)+n)%n);
   Array.from(list.children).forEach((node,i)=>node.setAttribute('aria-selected',String(i===curr)));
   input.setAttribute('aria-activedescendant',list.children[curr].id);
   list.children[curr].scrollIntoView({block:'nearest'});
 };
 return {get value(){return pick},clear(){pick=null;shut();input.value=''}};
}
const city=picker('city'),nation=picker('nation');
function clearResult(){
 person=null;result=null;put('eventOpenText','기록 보기');
 $('signals').open=false;
 for(const id of ['person','token','title','body','signature','trait','birthData','personal','signalNames','solarTips'])$(id).replaceChildren();
 $('symbol').width=320;$('results').hidden=true;
}
function clearAll(){
 epoch++;submitEpoch++;clearTimeout(eraseTimer);lastActive=0;close();
 if(document.activeElement instanceof HTMLElement)document.activeElement.blur();
 clearResult();city.clear();nation.clear();lookup=db?makePlaceSearch(db):null;
 document.querySelectorAll('input').forEach(f=>{f.value=''});$('sample').disabled=false;
 expand(false);put('error','');$('error').hidden=true;$('go').disabled=false;
 $('start').hidden=false;$('clear').hidden=true;$('sample').hidden=false;subject=2;
 window.scrollTo(0,0);
}
$('clear').onclick=clearAll;
window.addEventListener('pagehide',clearAll);
$('edit').onclick=()=>{if(person?.sample){clearAll();return}clearResult();$('start').hidden=false;window.scrollTo(0,0)};
function getProfile(){
 const dayStr=digits($('date').value);
 if(dayStr.length!==8)throw new Error('생년월일을 숫자 8자리로 적어 주세요.');
 const day=dayStr.slice(0,4)+'-'+dayStr.slice(4,6)+'-'+dayStr.slice(6);
 if(day>date)throw new Error('오늘 이후의 생일은 입력할 수 없어요.');
 const hour=$('hour').value.trim(),hm=hour?hour.replace(/^(\d):/,'0$1:'):'';
 if(($('city').value.trim()||hm)&&!city.value){expand(true);throw new Error('태어난 시각을 적용하려면 출생지를 검색하고 목록에서 선택해 주세요.')}
 if($('nation').value.trim()&&!nation.value){expand(true);throw new Error('국적을 목록에서 선택하거나 입력란을 비워 주세요.')}
 return {day,hm,name:$('name').value.normalize('NFKC').replace(/[\p{Cc}\p{Cf}]/gu,'').trim().slice(0,14),geo:city.value,nation:nation.value?.region||''};
}
async function submit(sample){
 sync();const id=++submitEpoch;$('go').disabled=$('sample').disabled=true;
 try{
  if(!await database)throw new Error('기본 관측 자료가 없어요. 페이지를 다시 열어 주세요.');
  await eventArchives;
  if(id!==submitEpoch)return;
  const p=sample?{day:'2024-05-11',name:'',hm:'',geo:null,nation:'',sample:true}:getProfile();
  const {moment}=localBirth(p,historyData,slots,weather);
  if(moment.utc&&Date.parse(moment.utc.replace(' ','T')+':00Z')>Date.now())throw new Error('현재보다 늦은 출생 시각이에요.');
  person=p;dirty();render();$('start').hidden=true;$('results').hidden=false;
  $('person').focus({preventScroll:true});window.scrollTo(0,0);
 }catch(e){put('error',e instanceof Error&&/[가-힣]/.test(e.message)?e.message:'입력을 확인하고 다시 시도해 주세요.');$('error').hidden=false}
 finally{if(id===submitEpoch)$('go').disabled=$('sample').disabled=false}
};
$('go').onclick=()=>submit(false);
$('sample').onclick=()=>submit(true);
document.querySelectorAll('#topics button').forEach(b=>b.onclick=()=>{sync();subject=Number(b.dataset.topic);render()});
function render(){
 if(!person)return;
 const {sig,moment}=localBirth(person,historyData,slots,weather);
 const kind=activityClass(sig.sn,sig.median),s=sig.season;
 const r=makeReading(date,person,moment,sig,weather,subject,db||{});
 const sign=seasonName[s]+'의 태양'+(kind==null?'':' · '+types[s][kind]);
 const {birth,news,forecast}=applyEvents(r,person);
 personalize(r,date,sig,weather,subject);
 result={sig,moment,r,sign};
 document.querySelectorAll('#topics button').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.topic)===subject)));
 put('person',person.sample?'예시 · 2024.05.11생':person.name?person.name+'님의 태양 운세':'오늘의 태양 운세');
 put('edit',person.sample?'직접 입력':'정보 수정');
 put('photo',person.sample?'예시 태양 사진':'탄생일 사진 자료실');
 put('token',r.token);put('title',r.title);put('body',busy&&!weather.sn_date?'공개 관측값을 가져오고 있어요.':r.body);
 rows($('personal'),[['오늘의 제안',r.action],['오늘의 귀인',r.guide]]);
 if(r.action){
   const dd=$('personal').firstElementChild?.nextElementSibling;
   if(dd)dd.replaceChildren(...r.action.split('\n').map((line,i)=>el('span',line,i?'pace':'suggestion')));
 }
 const tips=[['플레어',news.flare],['CME',news.cme],['24시간 전망',forecast.solar?.text],['남은 시간',forecast.space?.text]].filter(([,value])=>value);
 $('signals').hidden=!tips.length;
 put('signalNames',tips.map(([key])=>key).join(' · ')+' 풀이');
 rows($('solarTips'),tips);
 put('signature',sign);put('trait',kind==null?'흑점수가 집계되지 않아 태양주기만 사용했어요.':themes[s]+' '+ways[kind]);
 drawGlyph($('symbol'),{...sig,kp:moment.kp_at_birth??sig.kp});
 rows($('birthData'),[['태양주기','제'+sig.cycle+'주기 '+phaseName[s]],['흑점수',fmt(sig.sn)], [Number.isFinite(moment.kp_at_birth)?'출생 시각 Kp':'하루 최대 Kp',fmt(moment.kp_at_birth??sig.kp)],
  ['탄생일 플레어',eventText('flare',birth.flare)],['탄생일 CME',eventText('cme',birth.cme)]]);
 $('save').disabled=!r.token&&!r.summary.includes('Kp')&&!weather.sn_date;
}

;
$('security').onclick=()=>{
 openSheet('입력 정보는 어디에 남나요?');
 copyLine('운세는 기기 안에서 계산해요','생년월일, 별명, 출생 시각, 지역, 국적과 검색어를 서버에 보내지 않아요. 지명 목록과 관측 기록을 모두에게 같은 파일로 제공합니다.');
 copyLine('자동 저장을 하지 않아요','입력값과 결과는 이 페이지의 메모리에서만 사용해요. ‘모두 지우기’를 누르거나 페이지를 떠나면 지워요. 10분간 이용하지 않으면 자동으로 지우며, 화면이 멈춰 있었다면 페이지로 돌아왔을 때 지웁니다.');
 copyLine('접속 정보','GitHub Pages에서 화면과 공통 관측 자료를 받아요. GitHub는 접속 IP와 시각 등을 처리할 수 있어요. 관측값 요청에는 입력 정보나 쿠키를 담지 않아요. 광고나 방문자 분석 도구는 쓰지 않아요.');
 copyLine('사진 자료실은 별도 선택','외부 자료실을 열면 해당 기관에 조회 날짜와 접속 정보가 전달돼요. 열기 전에 보낼 날짜를 알려 드려요.');
 copyLine('공용 기기라면','닫기 전에 모두 지워 주세요. 저장한 카드와 외부 방문 기록, 브라우저나 키보드의 입력 기록은 이 앱에서 지울 수 없어요.');
 if(!$('clear').hidden){const b=el('button','지금 모두 지우기','primary');b.onclick=clearAll;content.append(b)}
};
$('credits').onclick=()=>{
 openSheet('출처와 이용 안내');
 copyLine('태양의 답장','매시간 37분에 갱신을 예약하고 실행이 끝난 뒤 2시간 후에 다시 점검해요. 실제 반영 시각은 관측소와 GitHub 상황에 따라 달라져요. 흑점수는 최신 관측일, Kp는 3시간 구간의 시작 시각을 표시해요. 자료 시각은 UTC이며 운세 기준일은 기기의 오늘이에요.');
 copyLine('실제 태양 사진','첫 화면은 2024년 5월 11일 12:07 UTC의 SDO/AIA 171 Å 관측 사진이에요. 화면에 맞게 색감과 가장자리를 조정했어요. 결과의 원형 문양은 탄생일 자료를 그린 상징입니다.');
 content.append(el('p','Courtesy of NASA/SDO and the AIA, EVE, and HMI science teams.'));
 copyLine('관측 기록과 이용 조건','일 흑점수와 3시간 Kp로 중앙값과 최댓값을 계산합니다. 내장 기록은 2026년 12월 22일까지입니다. 최근 공개 자료를 덧붙이며, 빈 구간은 임의로 채우지 않아요. 비상업적 이용에 한합니다.');
 copyLine('플레어와 CME','플레어는 1975년 11월 5일부터, CME는 1996년 1월 11일부터 기록이 있어요. 자료가 없는 구간은 제외합니다. 1995년 1월 3일 이전에는 광학 관측의 최대 시각이 쓰인 경우가 있어요. 재처리한 X선 등급은 당시 발표와 다를 수 있습니다.');
 copyLine('관측과 예보','GOES XRS의 플레어 최대 시각과 SOHO/LASCO 또는 NASA DONKI의 CME 시각을 사용해요. 지구 도달은 NASA 모형 예보이고, 24시간 플레어 전망은 연구용 추정치입니다.');
 content.append(el('p','SOHO/LASCO CME Catalog v2 · CDAW Data Center (NASA, The Catholic University of America, Naval Research Laboratory). SOHO is a joint ESA/NASA mission.'));
 copyLine('우주환경 전망','경희대학교 우주환경연구실 SSWM의 연구용 예측을 사용해요. 자료가 오래되거나 예측을 확인할 수 없는 모델은 제외해요. 운세는 재미로만 봐 주세요.');
 content.append(el('p','NASA SDO/AIA·HMI SHARP, Stanford JSOC, IAS/MEDOC, ROB/SIDC, LMSAL SolarSoft/HEK, aiapy, Predictive Science EZSEG, ACE/SWEPAM·MAG, NOAA SWPC GOES/XRS·SEISS, GFZ Kp, WDC Kyoto Dst.'));
 const sources=[
 ['NOAA NCEI · GOES 과거 자료','https://www.ngdc.noaa.gov/stp/space-weather/solar-data/solar-features/solar-flares/x-rays/goes/xrs/'],
 ['NOAA NCEI · GOES XRS 과학 자료','https://data.ngdc.noaa.gov/platforms/solar-space-observing-satellites/goes/multi/l2/data/xrsf-l2-flrpt_science/csv/'],
 ['SOHO/LASCO CME Catalog','https://cdaw.gsfc.nasa.gov/CME_list/'],
 ['NASA DONKI','https://ccmc.gsfc.nasa.gov/DONKI/'],
 ['SSWM · 전체 모델과 자료 출처','https://sswl.mgjeon.com/models'],
 ['FLAME · Lim et al. (2025)','https://doi.org/10.5303/JKAS.2025.58.2.197'],
 ['FLATE · Lim et al. (2019)','https://doi.org/10.3847/1538-4357/ab45e7'],
 ['IFF · Kim et al. (2026)','https://doi.org/10.3847/2041-8213/ae6cf8'],
 ['FLIMB · Lee et al. (2024)','https://doi.org/10.3847/2041-8213/ad6b9b'],
 ['AESPA · Ahn et al. (2026)','https://doi.org/10.3847/1538-4365/ae985f'],
 ['AIEFLUX · Son et al. (2022)','https://doi.org/10.1029/2022SW003153'],
 ['교토 WDC · Dst','https://doi.org/10.17593/14515-74000'],
 ['WDC-SILSO · 벨기에 왕립천문대','https://doi.org/10.24414/qnza-ac80'],
 ['CC BY-NC 4.0','https://creativecommons.org/licenses/by-nc/4.0/'],
 ['GFZ · 지자기 지수','https://doi.org/10.5880/Kp.0001'],
 ['Matzka et al. (2021)','https://doi.org/10.1029/2020SW002641'],
 ['GeoNames · 지명과 좌표(한글명·별칭 가공)','https://download.geonames.org/export/dump/'],
 ['CC BY 4.0','https://creativecommons.org/licenses/by/4.0/'],
 ['NOAA SWPC · 태양풍, Bz, GOES X선','https://services.swpc.noaa.gov/'],
 ['NOAA · 태양 위치 계산','https://gml.noaa.gov/grad/solcalc/solareqns.PDF'],
 ['NASA · 태양 영상','https://sdo.gsfc.nasa.gov/assets/img/browse/2024/05/11/20240511_120722_1024_0171.jpg']];
 content.append(...sources.map(([label,url])=>outLink(url,label)));
};
$('why').onclick=()=>{
 sync();if(!result)return;
 openSheet('오늘의 풀이 근거');const list=el('dl');rows(list,result.r.notes);content.append(list);
 const m=result.moment;
 if(m.utc)copyLine('출생 시각 환산',m.zone_label+' · '+m.utc+' UTC. '+m.time_note);
 const details=el('details');details.append(el('summary','계산 규칙 보기'));
 for(const s of [
 '생일부터 다음 생일까지를 네 구간으로 나눠 탐색·연습·교류·결실의 순서로 읽어요. 2월 29일은 평년에 2월 28일을 써요. 탄생일을 포함한 3일 평균 흑점수가 앞선 3일보다 5 이상 높으면 한 단계 앞서고 5 이상 낮으면 한 단계 물러나요. 첫 단계와 끝 단계에서 멈춰요.',
 '각 기준일의 흑점수보다 낮은 날은 1, 같은 날은 0.5로 세어 직전 27일 중 위치를 구해요. 최신 위치에서 탄생일 위치를 뺀 뒤 25%p로 나눠요. 상승·유지·하락을 +1·0·−1로 놓고 두 날의 추세 차이도 절반 더해요.',
 '플레어 시작·빠른 시도 또는 Kp 하락은 각각 +0.5, 플레어 정리·다듬기·집중 또는 Kp 상승·변수 대비는 각각 −0.5예요. 자료가 없는 항목은 합산에서 빼요. 합계가 양수면 시도, 음수면 정리, 0이면 최신 상승세나 열린 끝소리일 때 시도를 권해요. ±0.5 이내는 균형, ±1.5부터는 도전이나 덜어내기로 읽어요.',
 '흑점수는 각각 직전 27일 중앙값보다 높으면 펼치기, 낮으면 다듬기, 같으면 이어가기, 0이면 여백으로 읽어요. 탄생일의 태양주기 단계에 따라 관찰·시작·연결·마무리를 주제로 삼아요.',
 '탄생일과 오늘의 플레어 최대 X선 세기를 비교해요. 두 배 이상이면 시작, 절반 이하면 다듬기, 그 사이면 건수 차이로 우선순위를 정해요. 한쪽이 비거나 포화된 경우에는 비율을 계산하지 않아요.',
 'CME는 두 날의 등록 여부와 오늘의 건수를 봐요. 기록 속도가 1,000 km/s 이상이면 대안 준비, 오늘 지구 도달 예보가 있으면 일정에 여유를 두는 쪽으로 읽어요. 속도만으로 지구 도달을 판단하지 않아요.',
 '같은 시각과 같은 활동영역에서 M등급 이상 확률이 10% 이상인 모델이 두 개 이상이면 교차 점검, 한 곳에서만 기준을 넘으면 확인 후 결정으로 읽어요. 태양 가장자리도 10% 이상이면 일정에 여유를 두고, 가장자리만 높으면 주변을 살펴요.',
 'M등급 기준에 못 미치면 C등급 이상 확률이 50% 이상일 때 작은 시도를 권해요. 그 외에는 같은 영역을 비교할 수 있으면 계획을 유지하고, 비교할 수 없으면 한 걸음만 제안해요.',
 '오늘 남은 시간 중 6시간 이내의 태양풍 예측 평균이 관측보다 50 km/s 이상 빠르면 짧게 나누고, 그만큼 느리면 천천히 마무리해요. 최근 관측이 없으면 예측 평균 380 미만, 380~500 미만, 500 이상으로 나눠요.',
 '같은 시간대의 전자 플럭스 예측 최댓값이 100 pfu 미만이면 흐름 유지, 1,000 pfu 미만이면 중간 휴식, 그 이상이면 한 가지에 집중하는 쪽으로 읽어요. 모든 해석 기준은 재미를 위해 정했어요.',
 '이름 첫소리는 ㄱ·ㄷ·ㅂ 계열은 실행, ㅅ·ㅈ·ㅎ 계열은 점검, ㄴ·ㅁ은 공감, ㄹ은 전환, ㅇ은 여유로 읽어요. 주제는 실행이면 연습, 점검이면 결실, 공감이면 교류, 전환·여유면 탐색 쪽으로 한 단계 옮겨요. 끝 글자가 ㅈ·ㅉ·ㅊ 또는 j로 시작하면 결실을 우선해요. 둥근 모음으로 끝나면 제목은 가운데 글자의 첫소리로 읽어요. 이름이 없으면 낮·밤 구간 또는 Kp로 표현을 고르고, 3일 평균 변화량의 차이(±5, ±25 기준)와 플레어를 함께 읽어요.',
 '한글 모음은 ㅏ·ㅗ 계열과 ㅓ·ㅜ 계열을 세어 말하기와 생각하기의 비중을 정해요. ㅡ·ㅣ 계열은 중립이에요. 영문은 a·o와 e·u를 비교해요. 이름 끝에 받침이 있으면 정리, 없으면 제안에 무게를 둬요. 영문 끝은 자음과 모음을 구분해요. 정리할 때는 끝 글자, 제안할 때는 가운데 글자(짝수면 뒤쪽)의 첫소리로 다음 행동을 정해요. 단, 끝 글자의 첫소리가 ㅈ·ㅉ·ㅊ 또는 j이면 핵심을 짚고, 받침 없이 ㅗ·ㅛ·ㅜ·ㅠ·ㅚ·ㅟ 또는 o·u로 끝나면 한 번 더 살펴요. Bz가 −2 nT 이하면 상대 의견, +2 nT 이상이면 내 기준, 그 사이면 균형을 중시해요.',
 '이름의 글자와 한글 받침마다 한 박씩, 이름이 없으면 세 박으로 계산해요. 태양풍이 380 km/s 미만이면 한 박에 5분, 500 미만이면 4분, 그 이상이면 3분이에요. X선이 C등급이면 박당 1분, M·X면 2분 줄여요. 두 흑점수 위치가 가까울수록 최대 6분 더해요. CME 도달 예보·고속·여러 건이면 2분, 모델이 점검·여유·짧은 진행·집중·휴식을 권하면 1분을 빼고 1~30분으로 맞춰요.',
 '탄생일과 최신일 각각 전날 대비 흑점수 증감을 비교해요. 그 차이가 −20 이하, −5 미만, ±5 이내, +20 미만, +20 이상인지에 따라 준비에서 시도로 옮겨 가요. 마무리는 플레어 흐름을 따르고 없으면 Kp를 참고해요. 첫 단계 시간은 최근과 과거 27일간 하루 변동 폭의 평균에 각각 1을 더한 두 값 중 최근 값의 비율로 정하고, 2분 이상일 때만 나눠요.',
 'Kp가 5 이상이면 변수에 대비하고, 그 외에는 출생 시각보다 1 이상 높으면 속도 조절, 1 이상 낮으면 새 시도, 차이가 작으면 협력을 권해요. 출생 시각 Kp가 없으면 탄생일 최대와 최신 관측일 현재까지의 최대를 비교해요. 둘 중 하나가 비면 최신 Kp만 써요.',
 '태어난 순간에 낮이나 밤이 지난 비율을 출생지의 오늘에 적용해요. 백야·극야에는 같은 태양시를, 시각을 모르면 남중을 써요. 국적은 대표 도시의 남중 시각을 정할 때만 사용해요. 비워 두면 출생지를 기준으로 합니다.'
 ])details.append(el('p',s));
 content.append(details,el('p','관측 자료를 운세로 해석한 규칙은 재미용이에요. 실제 미래를 예측하지 않습니다.'));
};
$('photo').onclick=()=>{
 if(!person)return;
 if(person.sample){
   openSheet('예시 태양 사진');
   const img=el('img');img.src='./sun.jpg';img.alt='2024년 5월 11일 NASA SDO 관측 사진';
   content.append(img,el('p','2024.05.11 · 12:07 UTC · NASA SDO/AIA 171 Å'));return;
 }
 const day=person.day,y=+day.slice(0,4),id=day.replaceAll('-','');
 let dest,label,disclosure=day;
 if(y>=2010){
   dest='https://solarmonitor.org/?date='+id;label='SolarMonitor';
 }else if(y>=1996){
   dest='https://soho.nascom.nasa.gov/data/REPROCESSING/Completed/'+y+'/eit195/'+id+'/';label='NASA SOHO';
 }else if(y>=1940){
   dest='https://www.sidc.be/uset/data/drawings/'+day.slice(0,7).replace('-','/')+'/';label='벨기에 왕립천문대';disclosure=day.slice(0,7);
 }else{
   dest='https://solarwww.mtk.nao.ac.jp/mitaka_solar/wl-fulldisk-photo/calendar/'+y+'/jpg/';label='일본 국립천문대';disclosure=String(y);
 }
 openSheet('외부 자료실을 열까요?');
 copyLine('공유되는 정보',label+'에 조회 날짜('+disclosure+')와 IP 주소 등 접속 정보가 전달되고 브라우저 방문 기록에 남을 수 있어요. 별명, 시각, 출생지, 국적은 보내지 않아요.');
 content.append(el('p','운세를 보는 데 사진 조회는 필요하지 않아요. 자료가 없는 날도 있습니다.'));
 if(y<2010)content.append(el('p',y<1996?'목록에서 '+id+'가 들어간 파일을 찾아보세요. 흑점 관측 스케치만 있는 날짜도 있어요.':'목록에서 1024.jpg로 끝나는 태양 사진을 선택하세요.'));
 const go=el('button',label+' 열기','primary');
 // The external URL never exists in a link element before an explicit choice.
 go.onclick=()=>{window.open(dest,'_blank','noopener,noreferrer');close()};
 const cancel=el('button','열지 않고 돌아가기','link');cancel.onclick=close;content.append(go,cancel);
};
$('compare').onclick=()=>{
 if(!result)return;openSheet('흑점수 비교');
 const r=result.sig,w=weather;
 const lines=[r.series,w.sn_series||[]],high=Math.max(10,...lines.flat().filter(Number.isFinite));
 const c=el('canvas');c.width=950;c.height=390;const g=c.getContext('2d');
 g.fillStyle='#11141d';g.fillRect(0,0,c.width,c.height);g.font='30px sans-serif';
 for(const v of [0,Math.round(high/2),high]){
   const y=315-v/high*265;
   g.fillStyle='#c2c7d2';g.fillText(String(v),12,y+8);g.strokeStyle='#343a45';g.beginPath();g.moveTo(90,y);g.lineTo(918,y);g.stroke();
 }
 g.fillText('27일 전',85,365);g.fillText('기준일',820,365);
 lines.forEach((series,i)=>{
   g.strokeStyle=g.fillStyle=i?'#80e4d3':'#ffbb80';g.lineWidth=5;g.setLineDash(i?[11,7]:[]);
   let prev=null;
   series.forEach((v,j)=>{
     if(!Number.isFinite(v)){prev=null;return}
     const x=90+828*j/27,y=315-v/high*265;
     if(prev){g.beginPath();g.moveTo(...prev);g.lineTo(x,y);g.stroke()}
     g.beginPath();g.arc(x,y,j===27?8:3.5,0,Math.PI*2);g.fill();prev=[x,y];
   });
 });content.append(c);
 const d=el('dl');
 rows(d,[['주황 실선','탄생일 '+fmt(r.sn)+' · 중앙값 '+fmt(r.median)],['민트 점선','최신일 '+fmt(w.sn)+' · 중앙값 '+fmt(w.median)]]);
 content.append(d,el('p','각 기준일까지 28일의 흑점수예요. 중앙값은 기준일을 뺀 직전 27일로 계산하고, 관측 기록이 없는 구간은 비워 둡니다.'));
};
$('save').onclick=()=>{
 sync();if(!result)return;
 openSheet('익명 카드 저장');
 const c=el('canvas');c.width=1080;c.height=1350;const g=c.getContext('2d');
 const bg=g.createRadialGradient(540,350,20,540,350,855);
 bg.addColorStop(0,'#452b1e');bg.addColorStop(.64,'#171923');bg.addColorStop(1,'#101219');
 g.fillStyle=bg;g.fillRect(0,0,1080,1350);g.strokeStyle='#825536';g.lineWidth=2;g.strokeRect(33,33,1014,1284);
 const line=(s,y,size,color='#fff0dd',weight=500)=>{
    g.fillStyle=color;g.textAlign='center';g.font=weight+' '+size+'px sans-serif';g.fillText(s,540,y,904);
 };
 // The badge is generic. No name, location, birth date, glyph, or personal times.
 line('태양의 답장',130,48,'#ffce93',700);line('S O L A R    S I G N A T U R E',187,23,'#efbc86');
 const badge=el('canvas');badge.width=badge.height=390;drawGlyph(badge,null,true);g.drawImage(badge,395,235,290,290);
 line(date.replaceAll('-','. ')+'     '+topics[subject],615,33,'#ffca8b');
 line(result.r.title,722,57,'#fff3e1',700);
 let y=811;
 function block(s,color){
   g.font='500 36px sans-serif';let row='';
   for(const word of s.split(' ')){
    const next=row?row+' '+word:word;
    if(g.measureText(next).width>860){line(row,y,36,color);y+=50;row=word}else row=next;
   }line(row,y,36,color);y+=76;
 }
 block(result.r.body,'#ebebf4');if(result.r.action)block(result.r.cardAction||result.r.action,'#ffd09e');
 if(result.r.cardPlan)line(result.r.cardPlan,1152,32,'#80e4d3');
 line('재미로 보는 오늘의 운세    ·    개인 비상업용',1218,25,'#c6c7cf');
 line('WDC-SILSO CC BY-NC 4.0    ·    GFZ CC BY 4.0    ·    NOAA SWPC',1263,22,'#b3b6c6');
 const frame=el('img');frame.alt='오늘의 운세 카드 미리보기';
 content.append(frame,el('p','별명과 출생 정보, 지역, 추천 시각은 뺐어요. 저장한 사진은 직접 삭제해야 합니다. 아이폰에서는 이미지를 길게 눌러 저장할 수 있어요.'));
 const key=epoch;
 c.toBlob(blob=>{
    if(key!==epoch||!blob||!frame.isConnected||!dialog.open)return;
    fragmentUrl=URL.createObjectURL(blob);
    frame.src=fragmentUrl;
    const link=el('a','사진으로 저장','primary');link.href=fragmentUrl;link.download='solar-reply.png';content.append(link);
 },'image/png');
};

})();
