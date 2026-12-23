/* 카톡 내보내기 파일에서 올해 대화만 골라 요약본을 만든다 (브라우저 안에서만 처리) */
(function(){
var YEAR=2026, BUDGET=50000;
var KW=/사랑|좋아해|고마워|고맙|미안|보고\s?싶|생일|축하|기념일|100일|1주년|선물|여행|처음|결혼|프러포즈|프로포즈|고백|데이트|행복|감동|울었|눈물|약속|꽃|편지|크리스마스|♥|❤|💕|😍|🥰/g;
function parse(txt){
  var lines=txt.replace(/\r/g,'').split('\n'),cur=null,days={},order=[],last=null;
  var hdr1=/^-{3,}\s*(\d{4})년\s*(\d{1,2})월\s*(\d{1,2})일/;              // PC/아이폰 날짜줄
  var hdr2=/^(\d{4})년\s*(\d{1,2})월\s*(\d{1,2})일\s*\S+요일\s*$/;           // 안드로이드 날짜줄
  var m1=/^(\d{4})년\s*(\d{1,2})월\s*(\d{1,2})일\s*(오전|오후)\s*\d{1,2}:\d{2},\s*([^:]{1,40}?)\s:\s(.*)$/; // 안드로이드 메시지
  var m2=/^(\d{4})\.\s*(\d{1,2})\.\s*(\d{1,2})\.\s*(오전|오후)?\s*\d{1,2}:\d{2},\s*([^:]{1,40}?)\s:\s(.*)$/; // 아이폰 메시지
  var m3=/^\[([^\]]{1,40})\]\s*\[(오전|오후)\s*\d{1,2}:\d{2}\]\s(.*)$/;          // PC 메시지
  function day(y,m,d){var k=y+'-'+('0'+m).slice(-2)+'-'+('0'+d).slice(-2);if(!days[k]){days[k]=[];order.push(k)}cur=k;return k}
  for(var i=0;i<lines.length;i++){var l=lines[i],r;
    if((r=hdr1.exec(l))||(r=hdr2.exec(l))){day(r[1],r[2],r[3]);last=null;continue}
    if((r=m1.exec(l))||(r=m2.exec(l))){var k=day(r[1],r[2],r[3]);last={n:r[5].trim(),t:r[6]};days[k].push(last);continue}
    if((r=m3.exec(l))&&cur){last={n:r[1].trim(),t:r[3]};days[cur].push(last);continue}
    if(last&&l.trim()&&!/^저장한 날짜|님과 카카오톡 대화$/.test(l))last.t+=' '+l.trim();
  }
  return {days:days,order:order};
}
var SKIP=/^(사진|사진 \d+장|이모티콘|동영상|파일|음성메시지|삭제된 메시지입니다\.?|보이스톡.*|페이스톡.*|\(이모티콘\)|샵검색.*)$/;
window.LLChat={YEAR:YEAR,extract:function(txt){
  var P=parse(txt),ys=P.order.filter(function(k){return +k.slice(0,4)===YEAR});
  var names={};ys.forEach(function(k){P.days[k].forEach(function(m){names[m.n]=(names[m.n]||0)+1})});
  var total=0,scored=ys.map(function(k){var ms=P.days[k].filter(function(m){return !SKIP.test(m.t.trim())});total+=ms.length;
    var kw=0;ms.forEach(function(m){var h=m.t.match(KW);if(h)kw+=h.length});return {k:k,ms:ms,s:ms.length+kw*6}});
  if(!scored.length){ // 올해 대화가 없으면 파일 끝부분 사용
    return {year:false,total:0,names:[],text:txt.slice(-BUDGET)}}
  var top=scored.slice().sort(function(a,b){return b.s-a.s}).slice(0,18).sort(function(a,b){return a.k<b.k?-1:1});
  var out='',per=Math.floor(BUDGET/top.length);
  top.forEach(function(d){var s='## '+d.k+' (메시지 '+d.ms.length+'개)\n';
    for(var i=0;i<d.ms.length&&s.length<per;i++){var t=d.ms[i].t.replace(/\s+/g,' ').slice(0,160);s+=d.ms[i].n+': '+t+'\n'}
    out+=s+'\n'});
  var nm=Object.keys(names).sort(function(a,b){return names[b]-names[a]}).slice(0,2);
  var first=ys[0],lastd=ys[ys.length-1];
  return {year:true,total:total,days:ys.length,names:nm,first:first,last:lastd,
    text:'['+YEAR+'년 대화 요약: '+first+' ~ '+lastd+', 대화한 날 '+ys.length+'일, 메시지 '+total+'개]\n[가장 많이 대화한 두 사람: '+nm.join(', ')+']\n[아래는 대화가 많았거나 특별한 말이 오간 날들의 대화]\n\n'+out.slice(0,BUDGET)}}};
})();
