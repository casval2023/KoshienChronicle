import {eventConfig,eventRoll,awakenPlayer,talentPlayer,rememberEvents} from './chronicle-events.js?v=030';
import {schools,alumni,surname} from './schools.js?v=030';import {AB} from './roster.js?v=030';import {rng,hash,clamp,simulateGame,liveGame,verifyGame,selectLineup,empty} from './engine.js?v=030';
const positions=['CF','2B','SS','3B','1B','C','LF','RF','C','SS','CF','1B','P','P','P','P','P','P'];
const given='翔 悠斗 陸 大輝 蓮 翼 智也 颯太 海斗 遼 拓真 健太 悠真 蒼 太一'.split(' ');
const school=id=>schools.find(x=>x.id===id);export const getSchool=school;
function makePlayer(t,year,i,grade,seed,useAlumni=false){const r=rng(hash(`${seed}/${t.id}/${year}/${i}`));const n=(surname[t.pref]??surname.default).split(' '),pos=positions[i%positions.length],v=t.power-15+(grade-1)*6;let name=n[Math.floor(r()*n.length)]+' '+given[Math.floor(r()*given.length)];let a=Object.fromEntries(AB.map(k=>[k,clamp(Math.round(v+(r()-.5)*30),15,100)]));let p=pos==='P'?{velocity:Math.round(115+t.power*.40+grade*2+r()*7),control:clamp(Math.round(v+r()*12),20,100),stamina:clamp(Math.round(v+10+r()*12),25,105),break:Math.round(3+t.power*.09+r()*4)}:null;let positionsObj=pos==='P'?{}:{[pos]:100};if(pos==='CF')Object.assign(positionsObj,{LF:85,RF:85});if(pos==='SS')positionsObj['2B']=80;if(pos==='P'){a.contact=Math.round(a.contact*.7);a.power=Math.round(a.power*.7);}return {id:`${t.id}-Y${year}-${i}`,team:t.id,name,grade,age:14+grade,number:i+1,bats:r()<.25?'L':'R',throws:'R',type:'普通',ratings:a,potential:Object.fromEntries(AB.map(k=>[k,Math.min(120,a[k]+15+Math.floor(r()*15))])),trajectory:a.power>=75?3:2,positions:positionsObj,pitch:p,pitchPotential:p?{velocity:Math.min(160,p.velocity+9),control:Math.min(115,p.control+20),stamina:Math.min(115,p.stamina+15),break:Math.min(27,p.break+5)}:null,role:pos==='P'?'SP':'RP',active:true,entry:year,development:1};}
function initialTeam(t,seed,legends,year=1){let ps=positions.map((_,i)=>makePlayer(t,year,i,1+i%3,seed));if(legends){const used=new Set();for(const [name,pos] of alumni[t.name]??[]){let p=ps.find(p=>!used.has(p.id)&&(pos==='P'?p.pitch:p.positions[pos]));if(!p)continue;used.add(p.id);p.name=name;for(const k of AB)p.ratings[k]=Math.min(p.potential[k],p.ratings[k]+8);}}if(t.name==='京都教育大学附属'){ps[3].grade=2;ps[3].age=16;for(const [i,name,pos,a] of [[0,'横山正','CF',[78,67,85,76,80,76,73]],[1,'北尾想樹','2B',[83,60,80,70,85,82,80]]]){let p=ps[i];p.name=name;p.grade=1;p.age=15;p.hidden=true;p.positions={[pos]:100,...(pos==='CF'?{LF:85,RF:85}:{SS:85})};p.ratings=Object.fromEntries(AB.map((k,j)=>[k,a[j]]));p.potential=Object.fromEntries(AB.map((k,j)=>[k,Math.min(120,a[j]+22)]));}}for(const q of registrations(t))applySpecial(ps[q.slot],q);return ps;}

// User-provided names, fictional ratings, one initial first-year player per added school.
export const specialPlayers={
 '兵庫県立大学附属':{slot:0,name:'城内義元',pos:{LF:100,RF:90,CF:75},a:[88,91,43,45,40,45,85],cap:[111,116,65,65,60,65,108],trajectory:4,field:'LF'},
 '神戸高専':{
   slot:12,name:'北 和昂',field:'C',pos:{C:100,'1B':95,LF:90,CF:80,RF:90},
   a:[86,92,56,80,63,70,82],cap:[110,117,78,101,85,92,105],trajectory:4,
   pitch:{velocity:140,control:54,stamina:62,break:8},
   pitchPotential:{velocity:154,control:78,stamina:85,break:16},
   rotation:[13,12,15]
 },
 '津山':{slot:12,name:'森宣紀',pos:{RF:100,LF:85,'1B':85},a:[70,85,83,94,62,63,65],cap:[97,113,106,119,88,87,92],trajectory:4,field:'RF',pitch:{velocity:151,control:68,stamina:89,break:12},pitchPotential:{velocity:165,control:98,stamina:118,break:23}},
 '豊中':{slot:9,name:'長谷川大樹',pos:{SS:100,'2B':95,'3B':90,'1B':85},a:[81,79,83,84,85,83,81],cap:[105,103,107,108,110,108,105],trajectory:3,field:'SS'},
 '大正白稜':{slot:9,name:'本庄元',pos:{'2B':100,SS:95,'3B':80},a:[90,55,72,65,91,93,90],cap:[116,82,98,90,116,119,116],trajectory:2,field:'2B'}
};
function applySpecial(p,q){p.name=q.name;p.hidden=true;p.positions={...q.pos};p.ratings=Object.fromEntries(AB.map((k,i)=>[k,q.a[i]]));p.potential=Object.fromEntries(AB.map((k,i)=>[k,q.cap[i]]));p.trajectory=q.trajectory;if(q.pitch){p.pitch={...q.pitch};p.pitchPotential={...q.pitchPotential};p.twoWay=true;p.role='SP';}}
function addedLineup(t,ps){const l={dh:'off'};for(const q of registrations(t)){if(q.field)l[q.field]=ps[q.slot].id;if(q.pitch)l.rotation=(q.rotation??[q.slot,13,15]).map(i=>ps[i].id);}return l;}
// On existing saves, append only previously absent schools. Keep all prior players,
// results, brackets, and pending matches untouched; newly added schools enter future draws.
export function migrateNewSchools(s){let changed=false;const existing=new Set(Object.values(s.players).map(p=>p.team));for(const t of schools){if(existing.has(t.id))continue;if(!registrations(t).length)continue;const ps=initialTeam(t,s.seed,s.legends,s.year);if(s.season!=='summer')for(const p of ps)if(p.grade===3)p.active=false;for(const p of ps)s.players[p.id]=p;s.lineups[t.id]=addedLineup(t,ps);changed=true;}s.teams=schools;return changed;}

export function createSchoolState(selected,seed=123,legends=true){if(!school(selected))throw Error('学校不明');const s={version:1,selected,seed,year:1,week:0,calendarWeek:0,calendarVersion:2,season:'summer',phase:'training',starts:{},pending:null,queue:null,serial:0,teams:schools,players:{},lineups:{},history:[],graduates:[],stats:{},yearStatsYear:1,yearStats:{},yearStatsPartial:false,log:[],bracket:[],last:null,legends};for(const t of schools){const ps=initialTeam(t,seed,legends);for(const p of ps)s.players[p.id]=p;s.lineups[t.id]=addedLineup(t,ps);}const t=schools.find(t=>t.name==='京都教育大学附属');if(t)s.lineups[t.id]={dh:'off',CF:`${t.id}-Y1-0`,'2B':`${t.id}-Y1-1`,order:['CF','2B','SS','3B','1B','C','LF','RF','DH']};return s;}
// Training metrics use fixed groups so averages can be compared across sessions.
export const TRAIN_METRICS=[...AB.map(k=>({key:k,group:'field',unit:'pt'})),...['velocity','control','stamina','break'].map(k=>({key:k,group:'pitch',unit:k==='velocity'?'km/h':k==='break'?'段階':'pt'}))];
export function trainingSnapshot(s){
 const roster=ownRoster(s).filter(p=>p.active!==false);
 const rows=roster.map(p=>({id:p.id,name:p.name,grade:p.grade,pitcher:!!p.pitch,twoWay:p.twoWay===true,ratings:{...p.ratings},potential:{...p.potential},pitch:p.pitch?{...p.pitch}:null,pitchPotential:p.pitchPotential?{...p.pitchPotential}:null}));
 const metrics=TRAIN_METRICS.map(m=>{const group=rows.filter(p=>m.group==='pitch'?p.pitch:(!p.pitcher||p.twoWay));const values=group.map(p=>m.group==='pitch'?p.pitch[m.key]:p.ratings[m.key]);const caps=group.map(p=>m.group==='pitch'?p.pitchPotential[m.key]:p.potential[m.key]);const n=group.length;return {...m,n,current:n?values.reduce((a,b)=>a+b,0)/n:0,cap:n?caps.reduce((a,b)=>a+b,0)/n:0,headroom:n?caps.reduce((a,b,i)=>a+Math.max(0,b-values[i]),0)/n:0};});
 return {rows,metrics};
}
export const TRAIN_FOCUS=['contact','power','speed','arm','field','catch','eye','pitch','all'];
const PITCH_FOCUS=['velocity','control','stamina','break'];
export function trainingPlan(s){const raw=s.trainingPlan??{},num=(v,d)=>Number.isFinite(Number(v))?Math.max(0,Math.min(90,Math.round(Number(v)))):d;const team=num(raw.team,50),individual=Math.min(90-team,num(raw.individual,40));const players={};for(const [id,f] of Object.entries(raw.players??{})){const p=s.players[id];if(p?.team===s.selected&&p.active&&(TRAIN_FOCUS.includes(f)||p.pitch&&PITCH_FOCUS.includes(f)))players[id]=f;}return {focus:TRAIN_FOCUS.includes(raw.focus)?raw.focus:'all',team,individual,players};}
export function setTrainingPlan(s,raw){s.trainingPlan=raw; s.trainingPlan=trainingPlan(s);return s.trainingPlan;}
const hiddenApt={ '京都教育大学附属':{0:[1.3,.8,1.5,1,1.2,1.1,1.2],1:[1.4,.7,1.1,1,1.5,1.5,1.3]},'兵庫県立大学附属':{0:[1.5,1.6,.6,.7,.6,.6,1.4]},'神戸高専':{12:[1.45,1.6,.8,1.1,.9,1,1.3,1,.9,1,.9]},'津山':{12:[.9,1.4,1.3,1.4,.8,.8,.9,1.6,1,1.4,.9]},'豊中':{9:[1.2,1.2,1.2,1.2,1.2,1.2,1.2]},'大正白稜':{9:[1.6,.6,1,.8,1.6,1.6,1.4]}};
export function trainingAptitude(p,k){const keys=[...AB,...PITCH_FOCUS],i=keys.indexOf(k);const a=p.hidden?hiddenApt[school(p.team)?.name]?.[Number(p.id.split('-').at(-1))]?.[i]:undefined;return a??(.85+(hash(`${p.id}/apt/${k}`)%31)/100);}
function intensity(f,k,isPitch){if(!isPitch)return f===k?1:f==='all'?.32:.055;return f===k?(k==='break'?.75:1):f==='pitch'?(k==='break'?.45:.85):f==='all'?.18:.035;}
// Growth phases use separate deterministic rolls, independent of game and effects.
export function growthPhaseConfig(s){const x=s.growthPhaseSettings??{};const n=(v,d)=>typeof v==='number'&&Number.isFinite(v)?clamp(v,0,100):d;return {start:n(x.start,2),continue:n(x.continue,65)};}
export function growthPhase(p,s){const c=growthPhaseConfig(s),old=p.growthPhase??0,r=rng(hash(`${s.seed}/phase/${s.year}/${s.calendarWeek}/${p.id}`));let streak=c.start===0?0:old?(r()*100<c.continue?old+1:0):(r()*100<c.start?1:0);p.growthPhase=streak;return {streak,old,multiplier:streak?1.6:1};}
export function playerScore(p){const a=p.ratings??{},q=p.pitch;const batting=AB.reduce((n,k)=>n+(a[k]??0),0)/AB.length;const pitching=q?((q.velocity-100)*2+q.control+q.stamina+q.break*4)/4:0;return Math.round(q?(p.twoWay?Math.max(batting,pitching):pitching):batting);}
export function train(s,focus,mode='manual'){if(s.phase!=='training'||s.calendarWeek>=trainingEnd(s))throw Error('練習期間終了');const valid=['contact','power','speed','arm','field','catch','eye','pitch','all'];if(!valid.includes(focus))throw Error('練習不正');if(!['manual','batch','auto'].includes(mode))throw Error('練習方式不正');const plan=trainingPlan(s),eff=mode==='auto'?.6:mode==='batch'?.9:1;const before=trainingSnapshot(s),ec=eventConfig(s),events=[],phases=[],great=new Set(),active={};for(const t of schools){active[t.id]=[];if(eventRoll(rng(hash(`${s.seed}/great/${s.year}/${s.calendarWeek}/${t.id}`)),ec.great)){great.add(t.id);if(t.id===s.selected)events.push({kind:"great",team:t.id,year:s.year,date:dateLabel(s)});}}const r=rng(hash(`${s.seed}/${s.year}/week${s.calendarWeek}`));for(const p of Object.values(s.players)){if(!p.active)continue;active[p.team].push(p);const own=p.team===s.selected;const phase=growthPhase(p,s);const boost=(great.has(p.team)?2.5:1)*phase.multiplier*(own?form(s,p).factor:1);if(own&&(phase.streak||phase.old))phases.push({id:p.id,name:p.name,streak:phase.streak,old:phase.old});const f=own?focus:['contact','power','speed','arm','field','catch','eye','pitch','all'][hash(`${p.team}/${s.year}/${s.calendarWeek}`)%9];const personal=plan.players[p.id]??f;const weight=(k,isPitch)=>{if(!own)return intensity(f,k,isPitch);if(mode==='auto')return intensity('all',k,isPitch)*eff*trainingAptitude(p,k);return (plan.team*intensity(f,k,isPitch)+plan.individual*intensity(personal,k,isPitch)+(100-plan.team-plan.individual)*intensity('all',k,isPitch))/100*eff*trainingAptitude(p,k);};for(const k of AB){p.ratings[k]+=growthGain(p.ratings[k],p.potential[k],weight(k,false)*boost,r);}if(p.pitch){for(const k of ['control','stamina','break','velocity']){const v=p.pitch[k],norm=k==='velocity'?(v-100)*2:k==='break'?v*4:v;p.pitch[k]+=growthGain(v,p.pitchPotential[k],weight(k,true)*boost,r,norm);}}}for(const t of schools){const er=rng(hash(`${s.seed}/awaken/${s.year}/${s.calendarWeek}/${t.id}`));if(eventRoll(er,ec.awakening)){const e=awakenPlayer(active[t.id],er);if(e&&t.id===s.selected)events.push({...e,team:t.id,year:s.year,date:dateLabel(s)});}}for(const t of schools){
  weeklyStory(s,t,active[t.id],events);
  personalityEvent(s,t,active[t.id],events,focus,plan,mode);
}schoolLife(s,events,mode);rememberEvents(s,events);s.week++;const date=dateLabel(s);s.calendarWeek++;
 const after=trainingSnapshot(s), old=new Map(before.rows.map(p=>[p.id,p]));const players=after.rows.map(p=>{const prev=old.get(p.id);const changes=[...AB.map(k=>({key:k,before:prev.ratings[k],after:p.ratings[k],delta:p.ratings[k]-prev.ratings[k]})),...(p.pitch?Object.keys(p.pitch).map(k=>({key:k,before:prev.pitch[k],after:p.pitch[k],delta:p.pitch[k]-prev.pitch[k]})):[])].filter(x=>x.delta!==0);return {id:p.id,name:p.name,grade:p.grade,changes};});
 const report={year:s.year,week:s.week,date,focus:mode==='auto'?'auto':focus,mode,weeks:1,events,phases,metrics:after.metrics.map((m,i)=>({...m,before:before.metrics[i].current,delta:m.current-before.metrics[i].current})),players};
 if(!Array.isArray(s.trainingLog))s.trainingLog=[];s.trainingLog.push(report);s.trainingLog=s.trainingLog.slice(-48);return report;
}
// Run each calendar week exactly once, preserving deterministic event draws and AI growth.
export function trainPeriod(s,weeks,mode='batch',focus=trainingPlan(s).focus){if(!['batch','auto'].includes(mode))throw Error('期間練習方式不正');if(s.phase!=='training'||!Number.isInteger(weeks)||weeks<1||weeks>trainingEnd(s)-s.calendarWeek||!TRAIN_FOCUS.includes(focus))throw Error('練習期間不正');const before=trainingSnapshot(s),date=dateLabel(s),reports=[],previous=[...(s.trainingLog??[])];for(let i=0;i<weeks;i++)reports.push(train(s,focus,mode));const after=trainingSnapshot(s),old=new Map(before.rows.map(p=>[p.id,p]));const players=after.rows.map(p=>{const a=old.get(p.id);return {id:p.id,name:p.name,grade:p.grade,changes:[...AB.map(k=>({key:k,before:a.ratings[k],after:p.ratings[k],delta:p.ratings[k]-a.ratings[k]})),...(p.pitch?Object.keys(p.pitch).map(k=>({key:k,before:a.pitch[k],after:p.pitch[k],delta:p.pitch[k]-a.pitch[k]})):[])].filter(c=>c.delta!==0)};});const report={year:s.year,week:s.week,date:weeks===1?date:`${date} ～ ${reports.at(-1).date}`,focus:mode==='auto'?'auto':focus,mode,weeks,events:reports.flatMap(r=>r.events),phases:reports.flatMap(r=>r.phases??[]),metrics:after.metrics.map((m,i)=>({...m,before:before.metrics[i].current,delta:m.current-before.metrics[i].current})),players};s.trainingLog=[...previous,report].slice(-48);return report;}
const shuffle=(a,r)=>{a=[...a];for(let i=a.length-1;i>0;i--){let j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
// Ability-dependent stochastic progression; cap is never exceeded.
export function growthGain(value,cap,intensity,r,norm=value){if(value>=cap)return 0;const base=norm<40?1.7:norm<60?1.05:norm<80?.46:norm<90?.18:norm<100?.075:.035;const x=base*intensity*(.25+.75*Math.min(1,(cap-value)/12));return Math.min(cap-value,Math.floor(x)+(r()<x%1?1:0));}
export function dateLabel(s){const w=Math.max(0,Math.min(47,s.calendarWeek??0));return `${s.year}年目 ${(Math.floor(w/4)+3)%12+1}月 第${w%4+1}週`;}
export const trainingEnd=s=>s.season==='summer'?12:s.season==='autumn'?24:44;
const districts=[['北海道',['北海道'],2],['東北',['青森','岩手','秋田','山形','宮城','福島'],3],['関東・東京',['茨城','栃木','群馬','埼玉','千葉','東京','神奈川','山梨'],6],['東海',['静岡','愛知','岐阜','三重'],3],['北信越',['新潟','長野','富山','石川','福井'],2],['近畿',['滋賀','京都','大阪','兵庫','奈良','和歌山'],6],['中国',['岡山','広島','鳥取','島根','山口'],3],['四国',['香川','徳島','愛媛','高知'],3],['九州',['福岡','佐賀','長崎','熊本','大分','宮崎','鹿児島','沖縄'],4]];
const prefDraw=(s,tag)=>Object.fromEntries([...new Set(schools.map(t=>t.pref))].map(pref=>[pref,shuffle(schools.filter(t=>t.pref===pref).map(t=>t.id),rng(hash(`${s.seed}/${s.year}/${tag}/${pref}`)))]));
export function migrateCalendar(s){if(s.calendarVersion===2)return s;s.calendarVersion=2;s.season='summer';s.starts={};s.queue=null;s.pending=null;s.calendarWeek=s.phase==='training'?Math.min(12,(s.week??0)*2):s.phase==='local'?12:s.phase==='national'?16:19;for(const h of s.history)h.season??='summer';return s;}
function starters(s,m){return Object.fromEntries([m.away,m.home].map(t=>[t,selectLineup(s,t,(s.starts[t]??0)+1).starter]));}
function makeMatch(s,a,b,stage,group){return {away:a,home:b,stage,group,index:s.serial++,round:1};}
function commit(s,m,g){verifyGame(g);if(g.winner===null)return null;const winner=g.teams[g.winner];for(const t of g.teams)s.starts[t]=(s.starts[t]??0)+1;if(g.teams.includes(s.selected)){s.last={stage:m.stage,teams:g.teamNames,score:g.score,innings:g.innings,players:Object.entries(g.stat).filter(([id])=>s.players[id].team===s.selected).map(([id,st])=>({id,name:s.players[id].name,b:st.b,p:st.p})),events:g.events.slice(-15).map(e=>({inning:e[0],half:e[1],bat:g.names[g.participants[e[4]]],code:e[6],pos:e[11]?.pos}))};const {frames,...box}=g;s.lastBox=box;if(s.yearStatsYear!==s.year){s.yearStatsPartial=Object.keys(s.stats).length>0;s.yearStatsYear=s.year;s.yearStats={};}for(const [id,st] of Object.entries(g.stat)){if(s.players[id].team!==s.selected)continue;let dest=s.stats[id]??(s.stats[id]=empty()),annual=s.yearStats[id]??(s.yearStats[id]=empty());for(const k of ['b','p','f'])st[k].forEach((v,i)=>{dest[k][i]+=v;annual[k][i]+=v;});}}s.log.push({season:s.season,stage:m.stage,a:school(m.away).name,b:school(m.home).name,score:g.score,winner:school(winner).name,winnerId:winner,own:g.teams.includes(s.selected)});return winner;}
function automatic(s,m){for(let n=0;n<30;n++){const g=simulateGame(s,m,m.index,{starters:starters(s,m)});const winner=commit(s,m,g);if(winner)return winner;m.index=s.serial++;}throw Error('再試合上限');}
function retireSummer(s){for(const p of Object.values(s.players))if(p.grade===3)p.active=false;}
function resultHistory(s,champion,qualified){s.history.push({year:s.year,season:s.season,champion:school(champion).name,qualified,ownChampion:champion===s.selected,ownWins:s.log.filter(x=>x.own&&(x.winnerId===s.selected||(!x.winnerId&&x.winner===school(s.selected).name))).length});}
function finishSummer(s){retireSummer(s);s.season='autumn';s.phase='training';s.calendarWeek=20;s.qualified=false;s.champion=null;s.queue=null;s.pending=null;s.log=[];}
function springField(s){const selected=[];for(const [name,prefs,quota] of districts){const candidates=schools.filter(t=>prefs.includes(t.pref));const wins=id=>s.log.filter(x=>x.winnerId===id&&x.stage.includes('地区')).length;const localWins=id=>s.log.filter(x=>x.winnerId===id&&!x.stage.includes('地区')).length;const score=t=>wins(t.id)*100+localWins(t.id)*10+t.power*.1+(s.regionalChampions?.includes(t.id)?500:0);candidates.sort((a,b)=>score(b)-score(a)||a.id.localeCompare(b.id));selected.push(...candidates.slice(0,quota).map(t=>t.id));}if(selected.length<32){const extras=schools.filter(t=>!selected.includes(t.id)).sort((a,b)=>b.power-a.power);selected.push(...extras.slice(0,32-selected.length).map(t=>t.id));}return selected;}
export function startTournament(s){if(s.phase!=='training')throw Error('練習期間ではありません');const remaining=trainingEnd(s)-s.calendarWeek;if(remaining>0)trainPeriod(s,remaining,'auto');for(const p of ownRoster(s))p.energy=100;s.log=[];s.last=null;s.queue=null;s.pending=null;if(s.season==='summer'){s.calendarWeek=12;s.local=prefDraw(s,'summer');s.phase='local';}else if(s.season==='autumn'){s.calendarWeek=24;s.local=prefDraw(s,'autumn');s.phase='autumnLocal';}else{ s.calendarWeek=44;s.bracket=shuffle(s.springField??[],rng(hash(`${s.seed}/${s.year}/spring`)));s.qualified=s.bracket.includes(s.selected);s.phase='spring';if(!s.bracket.length)throw Error('選抜校がありません');}}
function completeRound(s){const q=s.queue;s.queue=null;if(['local','autumnLocal','regional'].includes(s.phase)){s.local=q.out;if(Object.values(s.local).every(a=>a.length===1)){if(s.phase==='local'){s.bracket=shuffle(Object.values(s.local).flat(),rng(hash(`${s.seed}/${s.year}/summernational`)));s.phase='national';s.qualified=s.bracket.includes(s.selected);s.calendarWeek=16;}else if(s.phase==='autumnLocal'){const champs=Object.values(s.local).flat();s.local=Object.fromEntries(districts.map(([n,prefs])=>[n,shuffle(champs.filter(id=>prefs.includes(school(id).pref)),rng(hash(`${s.seed}/${s.year}/${n}`)))]));s.phase='regional';s.calendarWeek=26;}else{s.regionalChampions=Object.values(s.local).flat();s.springField=springField(s);s.history.push({year:s.year,season:'autumn',champion:s.regionalChampions.map(id=>school(id).name).join('・'),qualified:s.springField.includes(s.selected),ownChampion:s.regionalChampions.includes(s.selected),ownWins:s.log.filter(x=>x.own&&(x.winnerId===s.selected||(!x.winnerId&&x.winner===school(s.selected).name))).length});s.phase='training';s.season='winter';s.calendarWeek=28;}}else s.calendarWeek=Math.min(s.phase==='local'?15:s.phase==='autumnLocal'?25:27,s.calendarWeek+1);}else{s.bracket=q.out.national;if(s.bracket.length===1){s.champion=s.bracket[0];resultHistory(s,s.champion,s.qualified);s.phase=s.season==='summer'?'summerDone':'done';s.calendarWeek=s.season==='summer'?19:47;}else s.calendarWeek=Math.min(s.season==='summer'?19:47,s.calendarWeek+1);}}
function buildQueue(s){const grouped=['local','autumnLocal','regional'].includes(s.phase)?s.local:{national:s.bracket};const out={},matches=[];for(const [group,ids] of Object.entries(grouped)){let a=[...ids];out[group]=[];if(a.length<=1){out[group]=a;continue;}const n=2**Math.floor(Math.log2(a.length)),byes=a.length===n?0:2*n-a.length;for(let i=0;i<byes;i++)out[group].push(a.shift());for(let i=0;i<a.length;i+=2){const stage=s.phase==='local'?group+' 夏予選':s.phase==='autumnLocal'?group+' 秋大会':s.phase==='regional'?group+' 地区大会':(s.phase==='spring'?'春の甲子園':'夏の甲子園')+'・残り'+ids.length+'校';matches.push(makeMatch(s,a[i],a[i+1],stage,group));}}s.queue={out,matches};}
export function nextRound(s,watch=false){if(s.pending)return s.pending;if(!['local','national','autumnLocal','regional','spring'].includes(s.phase))throw Error('大会未開始');if(!s.queue)buildQueue(s);while(s.queue.matches.length){const m=s.queue.matches.shift();if(watch&&[m.away,m.home].includes(s.selected)){s.pending=m;return m;}s.queue.out[m.group].push(automatic(s,m));}completeRound(s);return null;}
export function beginLive(s){if(!s.pending)throw Error('試合がありません');const m=s.pending;return liveGame(s,m,m.index,{starters:starters(s,m)});}
export function finishLive(s,g){const m=s.pending;if(!m||g.index!==m.index||g.teams[0]!==m.away||g.teams[1]!==m.home)throw Error('試合不一致');const winner=commit(s,m,g);if(!winner){m.index=s.serial++;return false;}s.queue.out[m.group].push(winner);s.pending=null;return true;}
export function advanceAfterSummer(s){if(!['summerDone','done'].includes(s.phase)||s.season!=='summer')throw Error('夏大会未終了');s.baton=null;passBaton(s);finishSummer(s);}
export function nextYear(s){if(s.phase!=='done'||s.season!=='winter')throw Error('春大会未終了');const cohort=Object.values(s.players).filter(p=>p.grade===3).map(p=>playerScore(p));s.year++;const ec=eventConfig(s),events=[];s.yearStatsYear=s.year;s.yearStats={};s.yearStatsPartial=false;s.lastBox=null;for(const t of schools){const ps=Object.values(s.players).filter(p=>p.team===t.id);for(const p of ps){if(p.grade===3){if(t.id===s.selected)s.graduates.push({id:p.id,name:p.name,year:s.year-1,ratings:{...p.ratings},pitch:p.pitch?{...p.pitch}:null,positions:{...p.positions},stories:p.stories??[],twoWay:p.twoWay===true,grade:p.grade,entry:p.entry,type:p.type,talent:p.talentEvent===true,score:playerScore(p),cohortRank:1+cohort.filter(v=>v>playerScore(p)).length,cohortSize:cohort.length,stats:s.stats[p.id]??empty()});delete s.players[p.id];const i=Number(p.id.split('-').at(-1));const n=makePlayer(t,s.year,i,1,s.seed);const er=rng(hash(`${s.seed}/talent/${n.id}`));if(eventRoll(er,ec.talent)){const e=talentPlayer(n,er);if(e&&t.id===s.selected)events.push({...e,team:t.id,year:s.year,date:`${s.year}年目 4月 第1週`});}s.players[n.id]=n;delete s.stats[p.id];}else{p.grade++;p.age++;p.active=true;}}const l=s.lineups[t.id]??{};for(const k of Object.keys(l)){if(Array.isArray(l[k])&&k!=='order')l[k]=l[k].filter(id=>s.players[id]);else if(typeof l[k]==='string'&&!['dh'].includes(k)&&!s.players[l[k]])delete l[k];}}s.week=0;s.calendarWeek=0;s.trainingLog=[];s.phase='training';s.season='summer';s.bracket=[];s.log=[];s.last=null;s.qualified=false;s.champion=null;s.starts={};s.queue=null;s.pending=null;s.springField=[];s.lastGrowthEvents=events;rememberEvents(s,events);rebirth(s);}
export function saveLineup(s,order,field,rotation,middle,closer){const ps=ownRoster(s).filter(p=>p.active);const pos=['C','1B','2B','3B','SS','LF','CF','RF','P'];if(order.length!==9||new Set(order).size!==9||order.some(x=>!pos.includes(x)))throw Error('打順の守備位置は重複不可');const ids=Object.values(field).filter(Boolean),pitchIds=[...rotation,...middle,...(closer?[closer]:[])].filter(Boolean);if(new Set(ids).size!==ids.length||ids.some(id=>!ps.some(p=>p.id===id)))throw Error('野手の重複・無効選手');for(const [k,id] of Object.entries(field))if(id&&!ps.some(p=>p.id===id&&p.positions[k]))throw Error('守備適性なし');if(new Set(pitchIds).size!==pitchIds.length||pitchIds.some(id=>!ps.some(p=>p.id===id&&p.pitch)))throw Error('投手起用の重複・無効選手');s.lineups[s.selected]={dh:'off',...field,order:order.map(x=>x==='P'?'DH':x),rotation:rotation.filter(Boolean),middle:middle.filter(Boolean),closer:closer||null};}
export function ownRoster(s){return Object.values(s.players).filter(p=>p.team===s.selected);}

// Rename an active member of the managed school without changing identity or records.
export function renameOwnPlayer(s,id,name){const p=s.players[id];if(!p||p.team!==s.selected||p.active===false)throw Error("自校の在籍選手を選択してください");const n=String(name??"").trim();if(!n||Array.from(n).length>40||/[\x00-\x1f\x7f]/.test(n))throw Error("選手名は1～40文字で入力してください");p.name=n;return n;}

// Migrate only original hidden players still using their old default names.
// Keep IDs, attributes, stats, and independently edited names intact.
export function migrateHiddenNames(s){
  const t=schools.find(t=>t.name==='京都教育大学附属');
  if(!t||!s?.players)return false;
  let changed=correctKobeName(s);
  for(const [i,oldName,newName] of [[0,'横山','横山正'],[1,'北尾','北尾想樹']]){
    const id=`${t.id}-Y1-${i}`;
    const p=s.players[id];
    if(p?.id===id && p.team===t.id && p.hidden===true && p.name===oldName){p.name=newName;changed=true;}
    // Graduates and latest box score are tied to the same permanent player ID.
    for(const row of [...(s.graduates??[]),...(s.last?.players??[])]){
      if(row.id===id && row.name===oldName && (!p||p.name===newName)){row.name=newName;changed=true;}
    }
  }
  return changed;
}

export const campCourses = {
  batting: {label:'打撃', skills:['contact','power','eye']},
  defense: {label:'守備・走塁', skills:['field','catch','arm','speed']},
  pitching: {label:'投手', skills:['velocity','control','stamina','break']}
};

export function campAvailable(s) {
  if (s.pending || s.lastCamp?.year === s.year && s.lastCamp.season === s.season) return false;
  if (s.phase === 'local') return s.log.some(g => g.own && g.winnerId && g.winnerId !== s.selected);
  return ['national','spring','summerDone','done'].includes(s.phase) && s.qualified === false;
}

export function runCamp(s, course) {
  if (!campAvailable(s) || !Object.hasOwn(campCourses,course)) throw Error('合宿を実施できません');
  const {skills,label} = campCourses[course];
  const rows = [];
  for (const p of ownRoster(s)) {
    if (!p.active || p.grade === 3 || (course === 'pitching' && !p.pitch)) continue;
    const changes = [];
    for (const key of skills) {
      const pitch = course === 'pitching';
      const now = pitch ? p.pitch : p.ratings;
      const cap = pitch ? p.pitchPotential : p.potential;
      const before = now[key];
      const random = rng(hash(`${s.seed}/camp/${s.year}/${s.season}/${p.id}/${key}`));
      for (let week=0; week<2; week++) {
        const v = now[key];
        const norm = key === 'velocity' ? (v-100)*2 : key === 'break' ? v*4 : v;
        now[key] += growthGain(v,cap[key],trainingAptitude(p,key)*2.8/skills.length,random,norm);
      }
      if (now[key] > before) changes.push({key,before,after:now[key]});
    }
    rows.push({name:p.name,changes});
  }
  while (!['summerDone','done'].includes(s.phase)) nextRound(s);
  s.lastCamp = {year:s.year,season:s.season,label,rows};
}

export function freshmanProfile(p,seed) {
  const personality = personalityOf(p,seed);
  const skills = p.pitch && !p.twoWay ? PITCH_FOCUS : p.pitch ? [...AB,...PITCH_FOCUS] : AB;
  const value = key => p.ratings[key] ?? p.pitch[key];
  const score = key => key === 'velocity' ? (value(key)-100)*2 : key === 'break' ? value(key)*4 : value(key);
  const best = [...skills].sort((a,b)=>score(b)-score(a))[0];
  const aptitude = [...skills].sort((a,b)=>trainingAptitude(p,b)-trainingAptitude(p,a))[0];
  return {personality,best,value:value(best),aptitude};
}


export function storyRates(s) {
  const rate = (k,d) => Number.isFinite(s.storyRates?.[k]) ? clamp(s.storyRates[k],0,100) : d;
  return {limit:rate('limit',5),turn:rate('turn',6),trait:rate('trait',12)};
}

function weeklyStory(s,t,players,events) {
  const r = rng(hash(`${s.seed}/story/${s.year}/${s.calendarWeek}/${t.id}`));
  const rates = storyRates(s);
  const limit = eventRoll(r,rates.limit);
  if (!limit && !eventRoll(r,rates.turn)) return;
  const candidates = [];
  for (const p of players) {
    const keys = p.pitch && !p.twoWay ? PITCH_FOCUS : p.pitch ? [...AB,...PITCH_FOCUS] : AB;
    for (const key of keys) {
      const pitch = PITCH_FOCUS.includes(key);
      const cap = pitch ? p.pitchPotential : p.potential;
      const now = pitch ? p.pitch : p.ratings;
      const max = key === 'velocity' ? 175 : key === 'break' ? 35 : 120;
      if (limit ? now[key] === cap[key] && cap[key] < max : now[key] < cap[key]) {
        candidates.push({p,key,now,cap,max});
      }
    }
  }
  if (!candidates.length) return;
  const {p,key,now,cap,max} = candidates[Math.floor(r()*candidates.length)];
  const target = limit ? cap : now;
  const before = target[key];
  const gain = key === 'break' ? 2 : key === 'velocity' ? 3 : 6;
  target[key] = Math.min(limit ? max : cap[key],before+(limit ? gain : 1));
  if (t.id !== s.selected) return;
  const games = s.stats[p.id];
  const played = games?.b[0] || games?.p[0];
  const story = limit ? (p.growthPhase ? '成長期にコツをつかんだ' : '反復練習で壁を越えた') :
    played ? '実戦の反省が実を結んだ' : '出番を待ちながら自主練を重ねた';
  const e = {kind:limit?'limit':'turn',story,id:p.id,name:p.name,key,before,after:target[key],date:dateLabel(s),year:s.year,team:t.id};
  p.stories ??= [];
  p.stories.push(e);
  events.push(e);
}


export const traitHints = {
  '負けず嫌い':'次戦の先発から外れると、奪い返したい気持ちで得意な練習に集中',
  '冷静沈着':'投手は制球、野手は選球眼を磨く',
  'ムードメーカー':'声をかけて仲間と一緒に得意分野を磨く',
  '努力家':'個別指示やチームの重点を反復練習',
  'マイペース':'自分に合った練習で適性の高い能力を磨く',
  '研究熱心':'弱点を分析し、苦手な能力を伸ばす',
  '仲間思い':'課題のある仲間と一緒に弱点を克服',
  '勝負師':'次戦の先発に選ばれると、投手は球速・変化量、野手は長打力・ミートを磨く'
};

function personalityOf(p, seed) {
  const traits = Object.keys(traitHints);
  return traits[hash(p.id + '/' + seed) % traits.length];
}

function growthOptions(p) {
  const keys = p.pitch && !p.twoWay ? PITCH_FOCUS : p.pitch ? [...AB,...PITCH_FOCUS] : AB;
  return keys.flatMap(key => {
    const pitching = PITCH_FOCUS.includes(key);
    const now = pitching ? p.pitch : p.ratings;
    const cap = (pitching ? p.pitchPotential : p.potential)[key];
    const n = now[key];
    const score = key === 'velocity' ? (n-100)*2 : key === 'break' ? n*4 : n;
    return n < cap ? [{key,now,cap,score,apt:trainingAptitude(p,key)}] : [];
  });
}

function personalityEvent(s,t,players,events,focus,plan,mode) {
  const random = rng(hash(`${s.seed}/trait/${s.year}/${s.calendarWeek}/${t.id}`));
  if (!eventRoll(random,storyRates(s).trait)) return;
  const lineup = selectLineup(s,t.id,(s.starts?.[t.id]??0)+1);
  const pick = list => list[Math.floor(random()*list.length)];
  const own = t.id === s.selected;
  const pool = players.map(p => ({
    p, trait:personalityOf(p,s.seed), skills:growthOptions(p),
    pos:lineup.slots.find(slot=>slot.id===p.id)?.pos
  })).filter(item=>item.skills.length);
  const options = pool.filter(({trait,pos}) =>
    trait === '負けず嫌い' ? !pos : trait === '勝負師' ? !!pos : true);
  if (!options.length) return;
  const actor = pick(options);
  const {p,trait,skills,pos} = actor;
  const bestFit = list => [...list].sort((a,b)=>b.apt-a.apt)[0];
  const weakest = list => [...list].sort((a,b)=>a.score-b.score)[0];
  const strongest = list => [...list].sort((a,b)=>b.score-a.score)[0];
  const prefer = keys => keys.map(k=>skills.find(a=>a.key===k)).find(Boolean) ?? bestFit(skills);
  const apply = (member,skill,gain,story) => {
    const {key,now,cap} = skill;
    const before = now[key];
    now[key] = Math.min(cap,before+gain);
    if (!own) return;
    const e = {kind:'trait',trait,story,id:member.id,name:member.name,key,before,after:now[key],
      year:s.year,date:dateLabel(s),team:t.id};
    member.stories ??= [];
    member.stories.push(e);
    events.push(e);
  };
  switch (trait) {
    case '負けず嫌い':
      apply(p,bestFit(skills),2,'先発を奪い返すために居残り練習');
      break;
    case '冷静沈着':
      apply(p,prefer(p.pitch ? ['control','eye'] : ['eye','catch']),1,'一球ずつ狙いを確かめた');
      break;
    case '努力家': {
      const target = mode==='auto' ? 'all' : own ? (plan.individual ? plan.players[p.id] : null) ?? focus :
        TRAIN_FOCUS[hash(`${t.id}/${s.year}/${s.calendarWeek}`)%9];
      const match = skills.filter(a=>a.key===target || target==='pitch' && PITCH_FOCUS.includes(a.key));
      apply(p,bestFit(match.length ? match : skills),match.length?2:1,'練習後も同じ動作を繰り返した');
      break;
    }
    case 'マイペース':
      apply(p,bestFit(skills),1,'自分のリズムをつかんだ');
      break;
    case '研究熱心':
      apply(p,weakest(skills),2,'映像で弱点を見つけ、フォームを修正');
      break;
    case '勝負師':
      apply(p,prefer(pos==='P'?['velocity','break']:['power','contact']),2,'先発を意識した実戦練習で手応え');
      break;
    case '仲間思い':
    case 'ムードメーカー': {
      const friends = pool.filter(x=>x!==actor);
      const help = trait==='仲間思い';
      const choose = help ? weakest : strongest;
      const friend = help ? friends.sort((a,b)=>weakest(a.skills).score-weakest(b.skills).score)[0] : pick(friends);
      const story = help?'二人で弱点を克服':'声を掛け合い得意技に磨きをかけた';
      apply(p,choose(skills),1,friend ? friend.p.name+'と'+story : '自主練で手応え');
      if (friend) apply(friend.p,choose(friend.skills),1,p.name+'に誘われ、'+story);
      break;
    }
  }
}

function correctKobeName(s) {
  const team = schools.find(t=>t.name==='神戸高専').id;
  const oldName = name => name==='北和昴' || name==='北 和昴' || name==='北　和昴';
  const name = specialPlayers['神戸高専'].name;
  const ids = new Set();
  for (const p of [...Object.values(s.players),...(s.graduates??[])]) {
    if (!p.id?.startsWith(team+'-Y') || !p.id.endsWith('-12') || !oldName(p.name)) continue;
    if (p.team ? !p.hidden : !p.twoWay) continue;
    p.name = name;
    ids.add(p.id);
    for (const e of p.stories??[]) if (oldName(e.name)) e.name=name;
  }
  if (!ids.size) return false;
  const update = rows => {
    for (const row of rows??[]) if (ids.has(row.id) && oldName(row.name)) row.name=name;
  };
  update(s.eventLog);
  update(s.last?.players);
  update(s.lastGrowthEvents);
  for (const r of s.trainingLog??[]) {
    update(r.players);
    update(r.events);
    update(r.phases);
  }
  for (const id of ids) if (oldName(s.lastBox?.names?.[id])) s.lastBox.names[id]=name;
  if (s.selected===team) {
    for (const row of s.lastCamp?.rows??[]) if (oldName(row.name)) row.name=name;
  }
  for (const e of s.last?.events??[]) if (oldName(e.bat) && s.last?.teams?.includes('神戸高専')) e.bat=name;
  return true;
}


const numazu = [
  {slot:9,name:'松崎 司',pos:{SS:100,'1B':90,'2B':95,'3B':100},field:'SS',
    a:[78,86,82,87,76,75,72],cap:[101,113,106,112,99,98,96],trajectory:4},
  {slot:12,name:'須藤 優',pos:{C:90,'1B':90,'2B':90,'3B':90,SS:90,LF:90,CF:90,RF:90},field:'C',
    a:[65,66,64,67,65,64,65],cap:[90,92,89,93,92,90,89],trajectory:3,
    pitch:{velocity:133,control:65,stamina:65,break:16},pitchPotential:{velocity:151,control:90,stamina:91,break:23},rotation:[13,12,15]},
  {slot:0,name:'福永',pos:{CF:100,LF:85,RF:85},a:[35,35,35,35,35,35,35],cap:[74,74,74,74,74,74,74],trajectory:2}
];

function registrations(t) {
  if(t.name==='沼津高専')return numazu;
  return specialPlayers[t.name] ? [specialPlayers[t.name]] : [];
}

export function form(s,p) {
  const index=hash([s.seed,s.year,s.calendarWeek,p.id,'form'].join('/'))%5;
  const energy=clamp(p.energy??100,40,100);
  return {label:['絶不調','不調','普通','好調','絶好調'][index],energy,
    factor:(.9+index*.05)*(.65+energy*.0035)};
}

function legacyEvent(s,p,kind,story,key,before,after,events) {
  const e={kind,story,key,before,after,id:p.id,name:p.name,team:p.team,year:s.year,date:dateLabel(s)};
  p.stories??=[];
  p.stories.push(e);
  events.push(e);
}

function improve(s,p,skill,kind,story,amount,events) {
  const {key,now,cap}=skill;
  const before=now[key];
  now[key]=Math.min(cap,before+amount);
  legacyEvent(s,p,kind,story,key,before,now[key],events);
}

export function specialty(p) {
  const skills=p.pitch&&!p.twoWay?PITCH_FOCUS:p.pitch?[...AB,...PITCH_FOCUS]:AB;
  const score=k=>k==='velocity'?(p.pitch.velocity-100)*2:k==='break'?p.pitch.break*4:p.ratings[k]??p.pitch?.[k]??0;
  return [...skills].sort((a,b)=>score(b)-score(a))[0];
}

export function coachInfo(s) {
  const ob=s.graduates.find(g=>g.id===s.coachId);
  return ob?{name:ob.name,key:specialty(ob)}:null;
}

export function rivalInfo(s) {
  const pool=ownRoster(s).filter(p=>p.active);
  const actor=pool.find(p=>p.id===s.rival?.actor)??pool.sort((a,b)=>playerScore(b)-playerScore(a))[0];
  if(!actor)return null;
  let other=s.players[s.rival?.other];
  if(!other?.active||other.team===s.selected||actor.id!==s.rival?.actor){
    const pref=school(s.selected).pref;
    const targets=Object.values(s.players).filter(p=>p.active&&p.team!==s.selected&&p.grade===actor.grade);
    const local=targets.filter(p=>school(p.team).pref===pref);
    const score=playerScore(actor);
    other=(local.length?local:targets).sort((a,b)=>Math.abs(playerScore(a)-score)-Math.abs(playerScore(b)-score))[0];
  }
  return other?{actor,other}:null;
}

function schoolLife(s,events,mode) {
  const active=ownRoster(s).filter(p=>p.active);
  const pick=(tag,list)=>list[hash([s.seed,s.year,s.calendarWeek,tag].join('/'))%list.length];
  const rival=rivalInfo(s);
  if(rival){
    const {actor,other}=rival;
    s.rival={actor:actor.id,other:other.id};
    if(s.calendarWeek%4===3){
      const a=pick('home',growthOptions(actor)),b=pick('away',growthOptions(other));
      if(a&&b){
        b.now[b.key]++;
        improve(s,actor,a,'rival',school(other.team).name+'の'+other.name+'と切磋琢磨。相手も＋1',1,events);
      }
    }
  }
  const coach=coachInfo(s);
  const visit=s.graduates.length && s.calendarWeek%8===2 ? pick('ob',s.graduates) : null;
  function lesson(key,kind,name,amount){
    const choices=active.flatMap(p=>growthOptions(p).filter(x=>x.key===key).map(x=>({p,x})));
    const choice=pick(kind,choices);
    if(choice)improve(s,choice.p,choice.x,kind,name+'の個人指導',amount,events);
  }
  if(visit)lesson(specialty(visit),'visit',visit.name,2);
  if(coach&&s.calendarWeek%4===1)lesson(coach.key,'coach',coach.name,1);
  for(const p of active)p.energy=clamp((p.energy??100)+(mode==='auto'?5:mode==='batch'?-2:-4),40,100);
}

function passBaton(s) {
  const roster=ownRoster(s);
  const senior=roster.filter(p=>p.grade===3).sort((a,b)=>playerScore(b)-playerScore(a))[0];
  if(!senior)return;
  const key=specialty(senior);
  const choices=roster.filter(p=>p.grade<3).flatMap(p=>growthOptions(p).filter(x=>x.key===key).map(x=>({p,x})));
  const next=choices.sort((a,b)=>b.x.apt-a.x.apt)[0];
  if(!next)return;
  const events=[];
  improve(s,next.p,next.x,'baton',senior.name+'先輩から継承',3,events);
  rememberEvents(s,events);
  s.baton=events[0];
}

export function operate(s,id) {
  const p=s.players[id];
  if(s.phase!=='training'||s.operated===s.year||!p?.active||p.team!==s.selected)throw Error('手術の対象外です');
  const success=hash([s.seed,s.year,'doctor'].join('/'))%100<40;
  s.operated=s.year;
  const events=[];
  for(const key of [...AB,...(p.pitch?PITCH_FOCUS:[])]){
    const pitching=PITCH_FOCUS.includes(key);
    const now=pitching?p.pitch:p.ratings, cap=pitching?p.pitchPotential:p.potential;
    const before=now[key];
    if(success){
      cap[key]=key==='velocity'?175:key==='break'?35:120;
      now[key]=cap[key];
    }else now[key]=Math.max(key==='velocity'?100:1,before-(key==='break'?1:5));
    legacyEvent(s,p,'doctor',success?'手術成功・限界突破':'手術失敗',key,before,now[key],events);
  }
  rememberEvents(s,events);
  return {success,events};
}

function rebirth(s) {
  const ob=s.graduates.find(p=>p.id===s.rebirthId);
  if(!ob)return;
  const rookie=ownRoster(s).find(p=>p.grade===1&&!!p.pitch===!!ob.pitch);
  if(!rookie)return;
  rookie.name=ob.name;
  rookie.positions={...ob.positions};
  rookie.twoWay=!!ob.twoWay;
  rookie.rebornFrom=ob.id;
  const key=specialty(ob);
  const pitch=PITCH_FOCUS.includes(key);
  const now=pitch?rookie.pitch:rookie.ratings,cap=pitch?rookie.pitchPotential:rookie.potential;
  const previous=pitch?ob.pitch[key]:ob.ratings[key];
  const before=now[key];
  cap[key]=Math.max(cap[key],previous);
  now[key]=Math.max(before,Math.round((before+previous)/2));
  const events=[];
  legacyEvent(s,rookie,'rebirth',ob.year+'年目卒業のOBが転生',key,before,now[key],events);
  rememberEvents(s,events);
  s.rebirthId=null;
}

