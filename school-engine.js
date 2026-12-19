import {eventConfig,eventRoll,awakenPlayer,talentPlayer,rememberEvents} from './chronicle-events.js?v=050';
import {schools,alumni,surname} from './schools.js?v=030';import {AB} from './roster.js?v=030';import {skills45,effective45,rng,hash,clamp,simulateGame,liveGame,verifyGame,selectLineup,empty} from './engine.js?v=050';
const positions=['CF','2B','SS','3B','1B','C','LF','RF','C','SS','CF','1B','P','P','P','P','P','P'];
// Independent name stream keeps name retries out of ability and scouting rolls.
const families51=[...new Set((Object.values(surname).join(' ')+' '+`
青木 赤井 赤木 浅井 浅野 足立 荒井 有田 安藤 飯田 池田 石井 石川 石田 石橋 石原 泉 井上 今井 今村 岩井 岩崎 岩田 岩本 上田 上野 内田 梅田 浦野 江口 遠藤 大石 大久保 大島 大谷 大塚 大西 大野 大橋 大森 大山 岡 岡崎 岡田 岡本 小川 小倉 小野 小原 小山
片岡 加藤 金子 鎌田 上村 神谷 川上 川口 川崎 川島 川田 河合 菊池 北川 北村 木下 木村 工藤 久保 久保田 熊谷 黒川 黒田 小池 小島 小松 近藤 後藤 五十嵐
坂井 坂口 坂本 桜井 笹川 澤田 柴田 島田 清水 白石 杉浦 杉本 菅原 鈴木 関 関口 瀬戸 園田
高木 高田 高野 竹内 竹田 田口 田島 田辺 谷口 谷本 千葉 塚本 辻 土屋 手塚 寺田 戸田 富田 豊田 鳥居
中井 中川 中島 中田 中野 中山 長尾 長田 長谷川 西 西川 西田 西野 西山 野口 野田 野村
橋本 長谷部 服部 林 原 原田 東 平井 平田 平野 広瀬 福井 福島 福田 藤井 藤田 藤本 藤原 古川 星野 細川 堀 本田
前田 牧野 正木 松井 松岡 松尾 松田 松永 松村 松本 丸山 三浦 三木 水野 宮崎 宮下 宮田 宮本 村上 村田 森 森田 森本 森山
安田 矢野 山内 山岸 山口 山崎 山下 山田 山中 山本 横山 吉川 吉田 吉野 吉村 和田 渡部 秋山 朝倉 天野 有馬 五十川 伊東 犬飼 宇野 海野 及川 大城 大竹 大原 岡部 尾崎 香川 梶原 片山 勝又 桂 川村 北原 桐山 倉田 桑原 小泉 小林 小森 斉藤 酒井 佐久間 篠原 新谷 須藤 瀬川 田代 寺本 永井 中原 成田 丹羽 西岡 畑中 馬場 浜田 早川 平山 藤森 堀内 増田 三宅 村松 八木 矢島 湯浅 吉岡 若林
`).trim().split(/\s+/))];
const given=[...new Set(`
翔 悠斗 陸 大輝 蓮 翼 智也 颯太 海斗 遼 拓真 健太 悠真 蒼 太一
陽翔 湊 律 樹 碧 大和 晴翔 朝陽 悠人 陽向 颯 大翔 結翔 悠翔 蒼空 奏太 湊斗 悠生 悠太 悠介 悠希 海翔 瑛太 大晴 一翔 亮太 優斗 颯真 翔太 晴人 蒼真 直樹 一真 瑛人 陸斗 壮真 拓海 陽太 優真 遥斗 琉生 太陽 伊織 晃太 佑真 奏汰 翔平 健斗 将太 健人 直人 隼人 匠 歩夢 直輝 航平 颯介 智樹 海人 泰成 大地 玲央 優樹 将吾 陽輝 虎太郎 陽介 一輝 仁 快斗 翔吾 拓也 諒 悠馬 涼太 大智 凛太郎 佑介 大河 陽大 雅人 亮介 直哉 侑也 諒太 大誠 健吾 歩 健太郎 悠 大樹 光希 颯斗 琉斗 圭太 康太 晴 飛鳥 昴 快 晃 駿 隼 駿介 颯人 壮太 諒介 晴斗 晴也 大志 遥人 煌 久遠 慶太 航 奏 多聞 慎之介 圭吾 侑斗 瑛斗 蒼太 琉翔 旭 朔 朔太郎 直斗 圭介 拓馬 遼太郎 光太 大貴 奏人 一成 聡太 壮一郎 一樹 壮介 遼平 達也 悠貴 勇人 祐樹 誠也 涼 昂平 晃大 颯馬 一颯 貫太 龍之介 瞬 駿太 涼介 達哉 湧斗 元気 優成 颯一郎 景太 豪 志音 奏斗 修平 凌 亮 晴樹 泰雅 佑磨 直希 陽向 翔真 翔大 尚輝 将大 拓哉 圭 俊輔 颯也 智紀 悠仁 悠成 勇太 晃生 奏介 智大 祐太 海里 瑛士 優輝 悠平 龍太郎 一平 海晴
`.trim().split(/\s+/))];
const key51=name=>name.replace(/\s/g,'');
function names51(team,roster=[],avoid=new Set()){
 const local=surname[team.pref]?.split(' ')??[];
 const lasts=new Set(),firsts=new Set();
 const add=p=>{
  const parts=p.name.trim().split(/\s+/);
  lasts.add(parts[0]);if(parts[1])firsts.add(parts[1]);
  avoid.add(key51(p.name));
 };
 roster.forEach(add);
 return (p,seed)=>{
  const r=rng(hash(seed+'/names51/'+p.id)),pick=a=>a[Math.floor(r()*a.length)];
  for(let i=0;i<96;i++){
   const last=pick(local.length&&r()<.35?local:families51),first=pick(given);
   if(i<48&&(lasts.has(last)||firsts.has(first)))continue;
   if(avoid.has(last+first))continue;
   p.name=last+' '+first;add(p);return;
  }
  for(const last of families51)for(const first of given)if(!avoid.has(last+first)){
   p.name=last+' '+first;add(p);return;
  }
  throw Error('選手名の候補が不足しています');
 };
}
const school=id=>schools.find(x=>x.id===id)??generatedSchool(id);export const getSchool=school;
function makePlayer(t,year,i,grade,seed,useAlumni=false){const r=rng(hash(`${seed}/${t.id}/${year}/${i}`));const n=(surname[t.pref]??surname.default).split(' '),pos=i<18?positions[i]:positions[hash(seed+'/extra/'+t.id+'/'+year+'/'+i)%positions.length],v=t.power-15+(grade-1)*6;let name=n[Math.floor(r()*n.length)]+' '+given[Math.floor(r()*given.length)];let a=Object.fromEntries(AB.map(k=>[k,clamp(Math.round(v+(r()-.5)*30),15,100)]));let p=pos==='P'?{velocity:Math.round(115+t.power*.40+grade*2+r()*7),control:clamp(Math.round(v+r()*12),20,100),stamina:clamp(Math.round(v+10+r()*12),25,105),break:Math.round(3+t.power*.09+r()*4)}:null;let positionsObj=pos==='P'?{}:{[pos]:100};if(pos==='CF')Object.assign(positionsObj,{LF:85,RF:85});if(pos==='SS')positionsObj['2B']=80;if(pos==='P'){a.contact=Math.round(a.contact*.7);a.power=Math.round(a.power*.7);}return {id:`${t.id}-Y${year}-${i}`,team:t.id,name,grade,age:14+grade,number:i+1,bats:r()<.25?'L':'R',throws:'R',type:'普通',ratings:a,potential:Object.fromEntries(AB.map(k=>[k,Math.min(120,a[k]+15+Math.floor(r()*15))])),trajectory:a.power>=75?3:2,positions:positionsObj,pitch:p,pitchPotential:p?{velocity:Math.min(160,p.velocity+9),control:Math.min(115,p.control+20),stamina:Math.min(115,p.stamina+15),break:Math.min(27,p.break+5)}:null,role:pos==='P'?'SP':'RP',active:true,entry:year,development:1};}
function initialTeam(t,seed,legends,year=1,avoid=new Set()){let ps=positions.map((_,i)=>makePlayer(t,year,i,1+i%3,seed));const assign=names51(t,[],avoid);ps.forEach(p=>assign(p,seed));if(legends){const used=new Set();for(const [name,pos] of alumni[t.name]??[]){let p=ps.find(p=>!used.has(p.id)&&(pos==='P'?p.pitch:p.positions[pos]));if(!p)continue;used.add(p.id);p.name=name;for(const k of AB)p.ratings[k]=Math.min(p.potential[k],p.ratings[k]+8);}}if(t.name==='京都教育大学附属'){ps[3].grade=2;ps[3].age=16;for(const [i,name,pos,a] of [[0,'横山正','CF',[78,67,85,76,80,76,73]],[1,'北尾想樹','2B',[83,60,80,70,85,82,80]]]){let p=ps[i];p.name=name;p.grade=1;p.age=15;p.hidden=true;p.positions={[pos]:100,...(pos==='CF'?{LF:85,RF:85}:{SS:85})};p.ratings=Object.fromEntries(AB.map((k,j)=>[k,a[j]]));p.potential=Object.fromEntries(AB.map((k,j)=>[k,Math.min(120,a[j]+22)]));}}for(const q of registrations(t))applySpecial(ps[q.slot],q);return ps;}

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

export function createSchoolState(selected,seed=123,legends=true,admission="boost"){if(!school(selected))throw Error('学校不明');const s={version:1,admission,selected,seed,year:1,week:0,calendarWeek:0,calendarVersion:2,season:'summer',phase:'training',starts:{},pending:null,queue:null,serial:0,teams:schools,players:{},lineups:{},history:[],graduates:[],stats:{},yearStatsYear:1,yearStats:{},yearStatsPartial:false,log:[],bracket:[],last:null,legends};const avoid51=new Set(Object.values(alumni).flatMap(rows=>rows.map(row=>key51(row[0]))));for(const t of schools){const ps=initialTeam(t,seed,legends,1,avoid51);for(const p of ps)s.players[p.id]=p;s.lineups[t.id]=addedLineup(t,ps);}const t=schools.find(t=>t.name==='京都教育大学附属');if(t)s.lineups[t.id]={dh:'off',CF:`${t.id}-Y1-0`,'2B':`${t.id}-Y1-1`,order:['CF','2B','SS','3B','1B','C','LF','RF','DH']};spring32(s,true);scoutPotential(s);tuneRoster47(s,true);return initCareer(s);}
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
export function trainingAptitude(p,k){const keys=[...AB,...PITCH_FOCUS],i=keys.indexOf(k);const a=p.hidden?hiddenApt[school(p.team)?.name]?.[Number(p.id.split('-').at(-1))]?.[i]:undefined;return (p.diamond?1.75:1)*(a??(.85+(hash(`${p.id}/apt/${k}`)%31)/100));}
function intensity(f,k,isPitch){if(!isPitch)return f===k?1:f==='all'?.32:.055;return f===k?(k==='break'?.75:1):f==='pitch'?(k==='break'?.45:.85):f==='all'?.18:.035;}
// Growth phases use separate deterministic rolls, independent of game and effects.
export function growthPhaseConfig(s){const x=s.growthPhaseSettings??{};const n=(v,d)=>typeof v==='number'&&Number.isFinite(v)?clamp(v,0,100):d;return {start:n(x.start,2),continue:n(x.continue,65)};}
export function growthPhase(p,s){const c=growthPhaseConfig(s),old=p.growthPhase??0,r=rng(hash(`${s.seed}/phase/${s.year}/${s.calendarWeek}/${p.id}`));let streak=c.start===0?0:old?(r()*100<c.continue?old+1:0):(r()*100<c.start*(p.diamond?2:1)?1:0);p.growthPhase=streak;return {streak,old,multiplier:streak?1.6:1};}
export function playerScore(p){const a=p.ratings??{},q=p.pitch;const batting=AB.reduce((n,k)=>n+(a[k]??0),0)/AB.length;const pitching=q?((q.velocity-100)*2+q.control+q.stamina+q.break*4)/4:0;return Math.round(q?(p.twoWay?Math.max(batting,pitching):pitching):batting);}
export function train(s,focus,mode='manual',recovery=false){if(recovery?!afterLoss(s):(s.phase!=='training'||s.calendarWeek>=trainingEnd(s)))throw Error('練習期間終了');syncConversion(s);const valid=['contact','power','speed','arm','field','catch','eye','pitch','all'];if(!valid.includes(focus))throw Error('練習不正');if(!['manual','batch','auto'].includes(mode))throw Error('練習方式不正');const teamsToTrain=recovery?[school(s.selected)]:schools;const plan=trainingPlan(s),eff=mode==='auto'?.6:mode==='batch'?.9:1;const before=trainingSnapshot(s),ec=eventConfig(s),events=[],phases=[],great=new Set(),active={};for(const t of teamsToTrain){active[t.id]=[];if(eventRoll(rng(hash(`${s.seed}/great/${s.year}/${s.calendarWeek}/${t.id}`)),ec.great)){great.add(t.id);if(t.id===s.selected)events.push({kind:"great",team:t.id,year:s.year,date:dateLabel(s)});}}const r=rng(hash(`${s.seed}/${s.year}/week${s.calendarWeek}`));for(const p of Object.values(s.players)){if(!p.active||recovery&&p.team!==s.selected)continue;active[p.team].push(p);const own=p.team===s.selected;const phase=growthPhase(p,s);const boost=(morale55(s,p.team)>0?1.1:1)*trainingBonus(s,p)*(great.has(p.team)?2.5:1)*phase.multiplier*(own?form(s,p).factor:1);if(own&&(phase.streak||phase.old))phases.push({id:p.id,name:p.name,streak:phase.streak,old:phase.old});const f=own?focus:['contact','power','speed','arm','field','catch','eye','pitch','all'][hash(`${p.team}/${s.year}/${s.calendarWeek}`)%9];const personal=plan.players[p.id]??f;const weight=(k,isPitch)=>{if(!own)return intensity(f,k,isPitch);if(mode==='auto')return intensity('all',k,isPitch)*eff*trainingAptitude(p,k);return (plan.team*intensity(f,k,isPitch)+plan.individual*intensity(personal,k,isPitch)+(100-plan.team-plan.individual)*intensity('all',k,isPitch))/100*eff*trainingAptitude(p,k);};for(const k of AB){p.ratings[k]+=growthGain(p.ratings[k],p.potential[k],weight(k,false)*boost,r);}if(p.pitch){for(const k of ['control','stamina','break','velocity']){const v=p.pitch[k],norm=k==='velocity'?(v-100)*2:k==='break'?v*4:v;p.pitch[k]+=growthGain(v,p.pitchPotential[k],weight(k,true)*boost,r,norm);}}}for(const t of teamsToTrain){const er=rng(hash(`${s.seed}/awaken/${s.year}/${s.calendarWeek}/${t.id}`));if(eventRoll(er,ec.awakening)){const e=awakenPlayer(active[t.id],er);if(e&&t.id===s.selected)events.push({...e,team:t.id,year:s.year,date:dateLabel(s)});}}for(const t of teamsToTrain){
  weeklyStory(s,t,active[t.id],events);
  personalityEvent(s,t,active[t.id],events,focus,plan,mode);
}schoolLife(s,events,mode);relationship(s,events);
for(const e of [...events])if(['bond','turn','trait','rival','awakening'].includes(e.kind))roll45(s,s.players[e.id],'成長イベント',.20,events,'event/'+e.kind,e.key);
for(const t of teamsToTrain)if(morale55(s,t.id)>0)s.spirit55[t.id].left--;
for(const p of active[s.selected])progressConversion(p,events,s);burst(s,active[s.selected],.002,"week",events);day50(s,events,recovery?'recovery':'practice');encounter(s,events);rememberEvents(s,events);s.week++;const date=dateLabel(s);s.calendarWeek++;
 const after=trainingSnapshot(s), old=new Map(before.rows.map(p=>[p.id,p]));const players=after.rows.map(p=>{const prev=old.get(p.id);const changes=[...AB.map(k=>({key:k,before:prev.ratings[k],after:p.ratings[k],delta:p.ratings[k]-prev.ratings[k]})),...(p.pitch&&prev.pitch?Object.keys(p.pitch).map(k=>({key:k,before:prev.pitch[k],after:p.pitch[k],delta:p.pitch[k]-prev.pitch[k]})):[])].filter(x=>x.delta!==0);return {id:p.id,name:p.name,grade:p.grade,changes};});
 const report={year:s.year,week:s.week,date,focus:mode==='auto'?'auto':focus,mode,weeks:1,events,phases,metrics:after.metrics.map((m,i)=>({...m,before:before.metrics[i].current,delta:m.current-before.metrics[i].current})),players};
 if(!Array.isArray(s.trainingLog))s.trainingLog=[];s.trainingLog.push(report);s.trainingLog=s.trainingLog.slice(-48);return report;
}
// Run each calendar week exactly once, preserving deterministic event draws and AI growth.
export function trainPeriod(s,weeks,mode='batch',focus=trainingPlan(s).focus,onLast){if(!['batch','auto'].includes(mode))throw Error('期間練習方式不正');if(s.phase!=='training'||!Number.isInteger(weeks)||weeks<1||weeks>trainingEnd(s)-s.calendarWeek||!TRAIN_FOCUS.includes(focus))throw Error('練習期間不正');const before=trainingSnapshot(s),date=dateLabel(s),reports=[],previous=[...(s.trainingLog??[])];for(let i=0;i<weeks;i++){if(i===weeks-1)onLast?.();reports.push(train(s,focus,mode));}const after=trainingSnapshot(s),old=new Map(before.rows.map(p=>[p.id,p]));const players=after.rows.map(p=>{const a=old.get(p.id);return {id:p.id,name:p.name,grade:p.grade,changes:[...AB.map(k=>({key:k,before:a.ratings[k],after:p.ratings[k],delta:p.ratings[k]-a.ratings[k]})),...(p.pitch&&a.pitch?Object.keys(p.pitch).map(k=>({key:k,before:a.pitch[k],after:p.pitch[k],delta:p.pitch[k]-a.pitch[k]})):[])].filter(c=>c.delta!==0)};});const report={year:s.year,week:s.week,date:weeks===1?date:`${date} ～ ${reports.at(-1).date}`,focus:mode==='auto'?'auto':focus,mode,weeks,events:reports.flatMap(r=>r.events),phases:reports.flatMap(r=>r.phases??[]),metrics:after.metrics.map((m,i)=>({...m,before:before.metrics[i].current,delta:m.current-before.metrics[i].current})),players};s.trainingLog=[...previous,report].slice(-48);return report;}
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
function commit(s,m,g){verifyGame(g);if(g.winner===null)return null;const winner=g.teams[g.winner];
 if(winner===s.selected&&m.stage!=='練習試合')s.officialWins=(s.officialWins??0)+1;
 if(g.teams.includes(s.selected)&&['national','spring'].includes(s.phase)&&s.bracket.length<=4)s.topFour=true;for(const t of g.teams)s.starts[t]=(s.starts[t]??0)+1;if(g.teams.includes(s.selected)){s.last={stage:m.stage,teams:g.teamNames,score:g.score,innings:g.innings,players:Object.entries(g.stat).filter(([id])=>s.players[id]?.team===s.selected).map(([id,st])=>({id,name:s.players[id].name,b:st.b,p:st.p})),events:g.events.slice(-15).map(e=>({inning:e[0],half:e[1],bat:g.names[g.participants[e[4]]],code:e[6],pos:e[11]?.pos}))};const {frames,...box}=g;s.lastBox=box;s.last.growth=matchGrowth(s,g);if(s.queue)s.queue.played50=true;if(s.yearStatsYear!==s.year){s.yearStatsPartial=Object.keys(s.stats).length>0;s.yearStatsYear=s.year;s.yearStats={};}for(const [id,st] of Object.entries(g.stat)){if(s.players[id]?.team!==s.selected)continue;let dest=s.stats[id]??(s.stats[id]=empty()),annual=s.yearStats[id]??(s.yearStats[id]=empty());for(const k of ['b','p','f'])st[k].forEach((v,i)=>{dest[k][i]=(dest[k][i]??0)+v;annual[k][i]=(annual[k][i]??0)+v;});}}s.log.push({season:s.season,stage:m.stage,a:school(m.away).name,b:school(m.home).name,score:g.score,winner:school(winner).name,winnerId:winner,own:g.teams.includes(s.selected)});return winner;}
function automatic(s,m){
 if(![m.away,m.home].includes(s.selected)&&(generatedSchool(m.away)||generatedSchool(m.home))&&s.phase==='local'&&s.local[m.group].length>2){
  const power=id=>generatedSchool(id)?.power??analysis40(s,id).power;
  const limit=clamp(.5+(power(m.away)-power(m.home))*.014,.04,.96);
  return rng(hash(s.seed+'/local/'+s.year+'/'+m.index))()<limit?m.away:m.home;
 }
 const v=matchView(s,m);for(let n=0;n<30;n++){if(s.matchRetry&&[m.away,m.home].includes(s.selected)){m.index=s.serial++;delete s.matchRetry;}const g=simulateGame(v,m,m.index,{starters:starters(v,m)});const winner=commit(s,m,g);if(winner)return winner;m.index=s.serial++;}throw Error('再試合上限');}
function retireSummer(s){for(const p of Object.values(s.players))if(p.grade===3)p.active=false;}
function resultHistory(s,champion,qualified){s.history.push({rules:41,nationalWins:s.log.filter(g=>g.own&&g.winnerId===s.selected&&g.stage?.includes("甲子園")).length,school:s.selected,year:s.year,season:s.season,champion:school(champion).name,qualified,ownChampion:champion===s.selected,ownWins:s.log.filter(x=>x.own&&(x.winnerId===s.selected||(!x.winnerId&&x.winner===school(s.selected).name))).length});}
function finishSummer(s){retireSummer(s);s.season='autumn';s.phase='training';s.calendarWeek=20;s.qualified=false;s.champion=null;s.queue=null;s.pending=null;s.log=[];}
function springField(s){const selected=[];for(const [name,prefs,quota] of districts){const candidates=schools.filter(t=>prefs.includes(t.pref));const wins=id=>s.log.filter(x=>x.winnerId===id&&x.stage.includes('地区')).length;const localWins=id=>s.log.filter(x=>x.winnerId===id&&!x.stage.includes('地区')).length;const score=t=>wins(t.id)*100+localWins(t.id)*10+t.power*.1+(s.regionalChampions?.includes(t.id)?500:0);candidates.sort((a,b)=>score(b)-score(a)||a.id.localeCompare(b.id));selected.push(...candidates.slice(0,quota).map(t=>t.id));}if(selected.length<32){const extras=schools.filter(t=>!selected.includes(t.id)).sort((a,b)=>b.power-a.power);selected.push(...extras.slice(0,32-selected.length).map(t=>t.id));}return selected;}
export function startTournament(s){if(s.phase!=='training')throw Error('練習期間ではありません');const remaining=trainingEnd(s)-s.calendarWeek;if(remaining>0)trainPeriod(s,remaining,'auto');for(const p of ownRoster(s))p.energy=100;s.log=[];s.last=null;s.queue=null;s.pending=null;if(s.season==='summer'){s.calendarWeek=12;s.local=summerDraw(s);s.phase='local';}else if(s.season==='autumn'){s.calendarWeek=24;s.local=prefDraw(s,'autumn');s.phase='autumnLocal';}else{ s.calendarWeek=44;s.bracket=shuffle(s.springField??[],rng(hash(`${s.seed}/${s.year}/spring`)));s.qualified=s.bracket.includes(s.selected);s.phase='spring';if(!s.bracket.length)throw Error('選抜校がありません');}}
function completeRound(s){const q=s.queue;s.queue=null;if(['local','autumnLocal','regional'].includes(s.phase)){s.local=q.out;if(Object.values(s.local).every(a=>a.length===1)){if(s.phase==='local'){s.bracket=shuffle(Object.values(s.local).flat(),rng(hash(`${s.seed}/${s.year}/summernational`)));s.phase='national';s.qualified=s.bracket.includes(s.selected);s.calendarWeek=16;}else if(s.phase==='autumnLocal'){const champs=Object.values(s.local).flat();s.local=Object.fromEntries(districts.map(([n,prefs])=>[n,shuffle(champs.filter(id=>prefs.includes(school(id).pref)),rng(hash(`${s.seed}/${s.year}/${n}`)))]));s.phase='regional';s.calendarWeek=26;}else{s.regionalChampions=Object.values(s.local).flat();s.springField=springField(s);s.history.push({rules:41,school:s.selected,year:s.year,season:'autumn',champion:s.regionalChampions.map(id=>school(id).name).join('・'),qualified:s.springField.includes(s.selected),ownChampion:s.regionalChampions.includes(s.selected),ownWins:s.log.filter(x=>x.own&&(x.winnerId===s.selected||(!x.winnerId&&x.winner===school(s.selected).name))).length});s.phase='training';s.season='winter';s.calendarWeek=28;}}else s.calendarWeek=Math.min(s.phase==='local'?15:s.phase==='autumnLocal'?25:27,s.calendarWeek+1);}else{s.bracket=q.out.national;if(s.bracket.length===1){s.champion=s.bracket[0];resultHistory(s,s.champion,s.qualified);s.phase=s.season==='summer'?'summerDone':'done';s.calendarWeek=s.season==='summer'?19:47;}else s.calendarWeek=Math.min(s.season==='summer'?19:47,s.calendarWeek+1);}}
function buildQueue(s){const grouped=['local','autumnLocal','regional'].includes(s.phase)?s.local:{national:s.bracket};const out={},matches=[];for(const [group,ids] of Object.entries(grouped)){let a=[...ids];out[group]=[];if(a.length<=1){out[group]=a;continue;}const n=2**Math.floor(Math.log2(a.length)),byes=a.length===n?0:2*n-a.length;for(let i=0;i<byes;i++)out[group].push(a.shift());for(let i=0;i<a.length;i+=2){const stage=s.phase==='local'?group+' 夏予選・残り'+ids.length+'校':s.phase==='autumnLocal'?group+' 秋大会':s.phase==='regional'?group+' 地区大会':(s.phase==='spring'?'春の甲子園':'夏の甲子園')+'・残り'+ids.length+'校';matches.push(makeMatch(s,a[i],a[i+1],stage,group));}}s.queue={out,matches,played50:false};}
export function nextRound(s,watch=false){if(s.pending)return s.pending;if(!['local','national','autumnLocal','regional','spring'].includes(s.phase))throw Error('大会未開始');if(!s.queue)buildQueue(s);while(s.queue.matches.length){const m=s.queue.matches.shift();if(watch&&[m.away,m.home].includes(s.selected)){if(s.matchRetry){m.index=s.serial++;delete s.matchRetry;}s.pending=m;return m;}s.queue.out[m.group].push(automatic(s,m));}if(!s.queue.played50)extraTurn50(s,"interval/"+s.phase);completeRound(s);if(s.phase==='local'&&s.local[school(s.selected).pref]?.length===1&&s.local[school(s.selected).pref][0]===s.selected)return nextRound(s);return null;}
export function beginLive(s){if(!s.pending)throw Error('試合がありません');const m=s.pending,v=matchView(s,m);return liveGame(v,m,m.index,{starters:starters(v,m)});}
export function finishLive(s,g){const m=s.pending;if(!m||g.index!==m.index||g.teams[0]!==m.away||g.teams[1]!==m.home)throw Error('試合不一致');const winner=commit(s,m,g);if(!winner){m.index=s.serial++;return false;}s.queue.out[m.group].push(winner);s.pending=null;nextRound(s);return true;}
export function advanceAfterSummer(s){if(s.worldInput)throw Error('代表戦が進行中です');if(!['summerDone','done'].includes(s.phase)||s.season!=='summer')throw Error('夏大会未終了');s.baton=null;passBaton(s);finishSummer(s);}
export function nextYear(s,dest=s.selected){
 if(!schools.some(t=>t.id===dest))throw Error('異動先が不正です');initCareer(s);const class48=scoutClass48(s);if(s.phase!=='done'||s.season!=='winter')throw Error('春大会未終了');const cohort=Object.values(s.players).filter(p=>p.grade===3).map(p=>playerScore(p));const incoming=new Map([...new Set([...s.posts.map(p=>p.id),dest])].map(id=>[id,prestige(s,id).bonus]));s.year++;s.exhibitionYear={};const ec=eventConfig(s),events=[];s.yearStatsYear=s.year;s.yearStats={};s.yearStatsPartial=false;s.lastBox=null;const avoid51=new Set([...Object.values(s.players),...s.graduates,...class48.map(x=>x.c)].map(p=>key51(p.name)));for(const t of schools){
 const ps=Object.values(s.players).filter(p=>p.team===t.id);
 const assign=names51(t,ps,avoid51);
 const admit=i=>{const n=makePlayer(t,s.year,i,1,s.seed);assign(n,s.seed);if(incoming.has(t.id))recruitBoost(n,incoming.get(t.id),s.seed);const er=rng(hash(`${s.seed}/talent/${n.id}`));if(eventRoll(er,ec.talent)){const e=talentPlayer(n,er);if(e&&t.id===dest)events.push({...e,team:t.id,year:s.year,date:`${s.year}年目 4月 第1週`});}s.players[n.id]=n;};
 for(const p of ps){if(p.grade===3){if(t.id===s.selected||s.stats[p.id])s.graduates.push({school:t.id,id:p.id,name:p.name,year:s.year-1,pro50:p.pro50,skills45:[...(p.skills45??[])],diamond:p.diamond,star:p.star,identity:p.identity,potential:{...p.potential},pitchPotential:p.pitchPotential&&{...p.pitchPotential},bats:p.bats,throws:p.throws,trajectory:p.trajectory,ratings:{...p.ratings},pitch:p.pitch?{...p.pitch}:null,positions:{...p.positions},stories:p.stories??[],twoWay:p.twoWay===true,grade:p.grade,entry:p.entry,type:p.type,talent:p.talentEvent===true,score:playerScore(p),cohortRank:1+cohort.filter(v=>v>playerScore(p)).length,cohortSize:cohort.length,friendly:s.exhibition?.[p.id],stats:s.stats[p.id]??empty()});delete s.players[p.id];const i=Number(p.id.split('-').at(-1));if(i<18)admit(i);delete s.stats[p.id];if(s.exhibition)delete s.exhibition[p.id];}else{p.grade++;p.age++;p.active=true;}}
 // Only the original 18 slots recur. Each cohort has two optional numbers.
 const extra=prestige(s,t.id).intake-6;
 for(let j=0;j<extra;j++)admit(18+2*(s.year%3)+j);
 const l=s.lineups[t.id]??{};for(const k of Object.keys(l)){if(Array.isArray(l[k])&&k!=='order')l[k]=l[k].filter(id=>s.players[id]);else if(typeof l[k]==='string'&&!['dh'].includes(k)&&!s.players[l[k]])delete l[k];}}s.week=0;s.calendarWeek=0;s.trainingLog=[];s.phase='training';s.season='summer';s.bracket=[];s.log=[];s.last=null;s.qualified=false;s.champion=null;s.starts={};s.queue=null;s.pending=null;s.springField=[];s.spirit55={};if(graduates55(s).some(pro55))cheer55(s,s.selected);rebirth(s);moveSchool(s,dest);spring32(s);scoutPotential(s);tuneRoster47(s,false);admit48(s,class48,events);arrival53(s);crossover53(s);
events.splice(0,events.length,...events.filter(e=>!s.players[e.id]?.rebornFrom));s.lastGrowthEvents=events;rememberEvents(s,events);s.retries={};delete s.cheer50;delete s.conditionWeek;delete s.matchRetry;}
export function saveLineup(s,order,field,rotation,middle,closer){if(s.worldInput)throw Error('代表戦が進行中です');const ps=ownRoster(s).filter(p=>p.active);const pos=['C','1B','2B','3B','SS','LF','CF','RF','P'];if(order.length!==9||new Set(order).size!==9||order.some(x=>!pos.includes(x)))throw Error('打順の守備位置は重複不可');const ids=Object.values(field).filter(Boolean),pitchIds=[...rotation,...middle,...(closer?[closer]:[])].filter(Boolean);if(new Set(ids).size!==ids.length||ids.some(id=>!ps.some(p=>p.id===id)))throw Error('野手の重複・無効選手');if(Object.keys(field).some(k=>!pos.includes(k)||k==='P'))throw Error('無効な守備位置');if(new Set(pitchIds).size!==pitchIds.length||pitchIds.some(id=>!ps.some(p=>p.id===id&&p.pitch)))throw Error('投手起用の重複・無効選手');s.lineups[s.selected]={dh:'off',...field,order:order.map(x=>x==='P'?'DH':x),rotation:rotation.filter(Boolean),middle:middle.filter(Boolean),closer:closer||null};lockTwoWay45(s);syncConversion(s);}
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
  if (s.recoverySeason===s.year+'/'+s.season || s.pending || s.lastCamp?.year === s.year && s.lastCamp.season === s.season) return false;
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
        now[key] += growthGain(v,cap[key],trainingAptitude(p,key)*trainingBonus(s,p)*2.8/skills.length,random,norm);
      }
      if (now[key] > before) changes.push({key,before,after:now[key]});
    }
    rows.push({id:p.id,name:p.name,changes});
  }
  while (!['summerDone','done'].includes(s.phase)) nextRound(s);
  const events=[];for(const row of rows)roll45(s,s.players[row.id],'合宿',.12,events,'camp/'+s.season,row.changes[0]?.key);
  burst(s,rows.map(x=>s.players[x.id]),.02,"camp",events);day50(s,events,"camp");rememberEvents(s,events);s.lastCamp = {events,year:s.year,season:s.season,label,rows};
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
  const m=manager(s,p.team).type;const index=Math.min(4,Number(p.team===s.selected&&s.conditionWeek===s.calendarWeek)+Number((m===0||m===4)&&hash(p.id+s.calendarWeek+'m')%2===0)+hash([s.seed,s.year,s.calendarWeek,p.id,'form'].join('/'))%5);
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
    const scouts=targets.filter(p=>p.scoutedBy===s.selected);const stars=scouts.length?scouts:targets.filter(p=>p.star);const local=stars.length?stars:targets.filter(p=>school(p.team).pref===pref);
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
    s.rival={actor:actor.id,other:other.id,manual:!!s.rival?.manual&&actor.id===s.rival.actor&&other.id===s.rival.other};
    if(s.calendarWeek%4===3){
      const a=pick('home',growthOptions(actor)),b=pick('away',growthOptions(other));
      if(a&&b){
        b.now[b.key]++;
        improve(s,actor,a,'rival',school(other.team).name+'の'+other.name+'と切磋琢磨。相手も＋1',1,events);
      }
    }
  }
  const coach=coachInfo(s);
  const alumniHere=s.graduates.filter(g=>g.school===s.selected);const visit=alumniHere.length && s.calendarWeek%8===2 ? pick('ob',alumniHere) : null;
  function lesson(key,kind,name,amount){
    const choices=active.flatMap(p=>growthOptions(p).filter(x=>x.key===key).map(x=>({p,x})));
    const choice=pick(kind,choices);
    if(choice)improve(s,choice.p,choice.x,kind,name+'の個人指導',amount,events);
  }
  if(visit)visitOB(s,visit,active,events,lesson);
  if(coach&&s.calendarWeek%4===1){lesson(coach.key,'coach',coach.name,1);coach45(s,active,events);}
  const m=manager(s).type;for(const p of active)p.energy=clamp((p.energy??100)+(m===4?5:m===2?3:0)+(mode==='auto'?5:mode==='batch'?-2:-4),40,100);
}

function passBaton(s) {
  const roster=ownRoster(s);
  const senior=roster.filter(p=>p.grade===3).sort((a,b)=>playerScore(b)-playerScore(a))[0];
  if(!senior)return;
  const key=specialty(senior);
  const choices=roster.filter(p=>p.grade<3).flatMap(p=>growthOptions(p).filter(x=>x.key===key).map(x=>({p,x})));
  const next=choices.sort((a,b)=>b.x.apt-a.x.apt)[0];
  const events=[];
  for(const mentor of roster.filter(p=>p.grade===3&&p.skills45?.length)){
   const candidates=roster.filter(p=>p.grade<3).flatMap(p=>choices45(p,mentor.skills45).map(name=>({p,name})));
   const x=candidates[hash(mentor.id+'/baton/'+s.year)%candidates.length];
   if(x)learn45(s,x.p,x.name,mentor.name+'先輩からの継承',events);
  }
  s.baton45=events.slice();
  if(next)improve(s,next.p,next.x,'baton',senior.name+'先輩から継承',3,events);
  rememberEvents(s,events);
  s.baton=events.at(-1);
  if(!next)s.baton45.pop();
}

export function operate(s,id) {
  const p=s.players[id];
  if(!meetMirai(s)||(personal50(s)&&s.mirai.player!==id)||!p?.active||p.team!==s.selected)throw Error('手術の対象外です');
  const success=hash([s.seed,s.year,'doctor'].join('/'))%100<40;
  s.operated=s.year;s.mirai.open=false;
  const events=[];
  for(const key of [...AB,...(p.pitch?PITCH_FOCUS:[])]){
    const pitching=PITCH_FOCUS.includes(key);
    const now=pitching?p.pitch:p.ratings, cap=pitching?p.pitchPotential:p.potential;
    const before=now[key];
    if(success){
      const d=key==='velocity'?5:key==='break'?2:20;cap[key]=Math.min(ceiling(key),cap[key]+d);now[key]=Math.min(cap[key],before+d);
    }else now[key]=Math.max(key==='velocity'?100:1,before-(key==='break'?1:5));
    legacyEvent(s,p,'doctor',success?'手術成功・限界突破':'手術失敗',key,before,now[key],events);
  }
  rememberEvents(s,events);
  return {success,events};
}

function rebirth(s) {
  const ob=s.graduates.find(p=>p.id===s.rebirthId);
  if(!ob)return;
  if(ob.identity&&Object.values(s.players).some(p=>p.identity===ob.identity))return;
  const rookie=ownRoster(s).filter(p=>p.grade===1&&!!p.pitch===!!ob.pitch).sort((a,b)=>Number(!!a.talentEvent)-Number(!!b.talentEvent))[0];
  if(!rookie)return;
  rookie.name=ob.name;delete rookie.talentEvent;
  rookie.positions={...ob.positions};
  rookie.twoWay=!!ob.twoWay;
  rookie.rebornFrom=ob.id;rookie.skills45=[...(ob.skills45??[])];
  const key=specialty(ob);
  const pitch=PITCH_FOCUS.includes(key);
  const now=pitch?rookie.pitch:rookie.ratings,cap=pitch?rookie.pitchPotential:rookie.potential;
  const previous=pitch?ob.pitch[key]:ob.ratings[key];
  const before=now[key];
  const rate=.9+rng(hash(s.seed+'/'+s.year+ob.id))()*.05;
  for(const k of ['identity','star','bats','throws','trajectory'])if(ob[k]!=null)rookie[k]=ob[k];
  for(const k of [...AB,...(ob.pitch?PITCH_FOCUS:[])]){
    const a=AB.includes(k)?'ratings':'pitch',b=a==='ratings'?'potential':'pitchPotential';
    const v=ob[a][k];rookie[b][k]=ob[b]?.[k]??Math.max(rookie[b][k],v);
    rookie[a][k]=Math.max(k==='velocity'?100:1,Math.round(v*rate));
  }
  const events=[];
  legacyEvent(s,rookie,'rebirth',ob.year+'年目卒業のOBが転生',key,before,now[key],events);
  rememberEvents(s,events);
  s.rebirthId=null;
}

import {createNPB} from './npb.js?v=030';
const OF='LF CF RF',IF='1B 2B 3B SS';
const special32=[
 ['堀金賢',OF,[41,99,88,98,42,41,38],[158,40,97,9]],
 ['ロペス','1B 3B '+OF,[47,95,72,89,43,45,42]],
 ['山岡明紀夫','1B 3B '+OF,[44,86,65,82,41,42,39]],
 ['大森秀平',IF,55,[128,55,56,14],109],
 ['菊池亮介',OF,57,[129,57,55,13],108],
 ['セル',IF,[72,69,73,74,78,75,68]],
 ['ポール',OF,[74,73,71,78,73,68,75],[144,74,78,18]],
 ['ロン',IF,[77,48,69,65,80,78,76]],
 ['たっつー',OF,[76,52,72,69,80,75,74]],
 ['幡谷篤','',54,[128,56,55,14]],
 ['廣瀬直哉',OF,[78,67,85,76,80,76,73]],
 ['あっちゃん',OF,65,null,85]
];
const ceiling=k=>k==='velocity'?175:k==='break'?35:120;
function assignStar(p,row){
 const pro=!Array.isArray(row);
 const [name,pos,a,q,cap]=pro?[row.name,'',AB.map(k=>clamp(Math.round(row.ratings[k]*.82+9),30,99)),row.pitch&&PITCH_FOCUS.map(k=>Math.round(row.pitch[k]*(k==='velocity'?.97:.91)))]:row;
 p.star=pro?'歴代プロ':'特別転生';p.identity=p.name=name;
 p.positions=pro?{...row.positions}:Object.fromEntries(pos.split(' ').filter(Boolean).map(k=>[k,95]));
 p.bats=pro?row.bats:name==='ポール'?'L':'R';p.throws=pro?row.throws:p.bats;
 p.ratings=Object.fromEntries(AB.map((k,i)=>[k,typeof a==='number'?a:a[i]]));
 p.potential=Object.fromEntries(AB.map(k=>[k,cap??Math.min(120,p.ratings[k]+(pro?32:24))]));
 p.trajectory=p.ratings.power>=80?4:3;
 p.pitch=q?Object.fromEntries(PITCH_FOCUS.map((k,i)=>[k,q[i]])):null;
 p.pitchPotential=q?Object.fromEntries(PITCH_FOCUS.map((k,i)=>[k,Math.min(ceiling(k),Math.max(cap===109||cap===108?[162,cap,cap,27][i]:0,q[i]+[13,30,30,8][i]))])):null;
 p.twoWay=!!q&&(!pro?!!pos:!!row.twoWay||p.ratings.contact>=60);
 p.role=q?'SP':'RP';
}
export function spring32(s,initial=false){
 const rand=rng(hash(s.seed+'/spring32/'+s.year)),pick=a=>a[Math.floor(rand()*a.length)];
 const ps=Object.values(s.players),norm=n=>n.replace(/\s/g,'');
 const names=new Set(ps.map(p=>norm(p.identity||p.name)));
 const teams=schools.filter(t=>t.id!==s.selected);
 if(!s.managers||!initial){
   if(!s.managers||s.managers.until<s.year){
    const kanna=rand()<.1?s.selected:pick(teams).id;
    s.managers={until:s.year+2,kanna,types:Object.fromEntries(schools.map(t=>[t.id,t.id===kanna?4:Math.floor(rand()*4)]))};
   }
 }
 if(initial==='restore')return;
 const available=ps.filter(p=>p.grade===1&&!p.hidden&&!p.rebornFrom&&!p.star&&!p.talentEvent);
 const pros=Object.values(createNPB()).filter(p=>!names.has(norm(p.name)));
 const pool=[...special32.filter(a=>!names.has(norm(a[0])))];
 for(let i=0;i<20&&pros.length;i++)pool.push(pros.splice(Math.floor(rand()*pros.length),1)[0]);
 const home=rand()<(s.admission==='off'?0:s.admission==='normal'?.10:1/3);
 const used=new Set();
 while(pool.length){
   const row=pool.splice(Math.floor(rand()*pool.length),1)[0],name=norm(row.name||row[0]);
   if(names.has(name))continue;
   const slots=available.filter(p=>!used.has(p.team)&&!!p.pitch===!!(row.pitch||row[3]));
   const p=(home&&!used.has(s.selected)&&pick(slots.filter(p=>p.team===s.selected)))||pick(slots.filter(p=>p.team!==s.selected));
   if(!p)continue;
   assignStar(p,row);
   const past=s.graduates.findLast(g=>g.identity&&g.identity===p.identity);
   if(past?.skills45)p.skills45=[...past.skills45];
   used.add(p.team);names.add(name);
 }
}
export function manager(s,t=s.selected){
 const type=s.managers?.types[t]??0;
 return {type,name:['ひなた','しおり','なぎさ','みのり','かんな'][type],grade:3-(s.managers?.until??s.year+2)+s.year,
 effect:['元気系・好調になりやすい','分析系・試合で投打＋3','癒やし系・週ごとに体力＋3','努力家・練習効率＋10％','特別・調子上昇、投打＋5、体力＋5、練習＋15％、超覚醒率2倍'][type],
 match:['走力・パワー＋2','ミート・選球眼・制球＋2','捕球・スタミナ・守備＋2','肩・守備・ミート＋2','全能力＋2（球速・変化量＋1）'][type]+(t===s.selected&&s.cheer50===s.year?' ／ 次戦はさらに＋1':'')};
}
function trainingBonus(s,p){
 const m=s.managers?.types[p.team],f=s.players[s.focusId],r=s.players[s.inside];
 let v=(m===4?1.15:m===3?1.1:1)*(p.convert?0.5:1);
 if(f?.active){
  if(p===f)v*=1.2;
  if(r?.active&&(p===r||p===f))v*=1.1;
  if(s.players[s.rival?.other]?.active&&(p.id===s.rival.other||p===f))v*=1.05;
 }
 return v;
}
function validate44(s,id,pos){
 const p=s.players[id];
 if(!p?.active||p.team!==s.selected||p.convert||!positions.includes(pos)||(pos==='P'?p.pitch:p.positions[pos]))throw Error('未習得の守備位置を選んでください');
}
export function convert(s,id,pos){startConversions(s,[{id,pos}])}
export function startConversions(s,items){
 const seen=new Set();
 for(const {id,pos} of items){
  if(seen.has(id))throw Error('選手が重複しています');
  validate44(s,id,pos);seen.add(id);
 }
 for(const {id,pos} of items)s.players[id].convert={pos,left:4};
}
function targets44(s){
 const l=selectLineup(s,s.selected,(s.starts?.[s.selected]??0)+1);
 return new Map(l.slots.filter(x=>x.pos!=='P'&&x.pos!=='DH'&&!s.players[x.id].positions[x.pos]).map(x=>[x.id,x.pos]));
}
export function syncConversion(s){
 const targets=targets44(s);
 for(const p of ownRoster(s)){
  const pos=targets.get(p.id);
  if(p.skip44!==pos)delete p.skip44;
  if(p.convert?.auto&&p.convert.pos!==pos)delete p.convert;
  if(pos&&!p.convert&&p.skip44!==pos)p.convert={pos,left:4,auto:true};
 }
}
export function cancelConversion(s,id){
 const p=s.players[id];
 if(!p?.convert||p.team!==s.selected)throw Error('習得中の選手を選んでください');
 p.skip44=targets44(s).get(id);
 delete p.convert;
}
function progressConversion(p,events,s){
 if(!p.convert||--p.convert.left)return;
 const pos=p.convert.pos;delete p.convert;
 if(pos==='P'){p.pitch={velocity:120,control:35,stamina:40,break:5};p.pitchPotential={velocity:148,control:76,stamina:80,break:18};p.twoWay=true;p.role='SP';speed47(s,p);}
 else {p.positions[pos]=85;if(p.pitch)p.twoWay=true;}
 legacyEvent(s,p,'convert','コンバート完了・'+pos,'field',p.ratings.field,p.ratings.field,events);
}
export function burst(s,players,rate,tag,events){
 const r=rng(hash([s.seed,s.year,s.calendarWeek,'burst',tag].join('/')));
 if(!players.length||r()>=rate*(manager(s).type===4?2:1))return;
 const p=players[Math.floor(r()*players.length)],n=5+Math.floor(r()*11),before=p.ratings.contact;
 for(const k of [...AB,...(p.pitch?PITCH_FOCUS:[])]){
  const field=AB.includes(k),now=field?p.ratings:p.pitch,cap=field?p.potential:p.pitchPotential;
  const d=k==='break'?Math.ceil(n/4):n;
  cap[k]=Math.min(ceiling(k),cap[k]+d);now[k]=Math.min(cap[k],now[k]+d);
 }
 legacyEvent(s,p,'burst','超覚醒！ 全能力・上限＋'+n+'（変化量換算・上限あり）','contact',before,p.ratings.contact,events);
 events.unshift(events.pop());
}
export function job(p){
 const roll=hash(p.id+'/'+p.name+'/job')%100;
 if(roll<((p.score>=80?8:0)+5*(p.pro50??0)))return roll===0&&p.score>=80?'スター選手':'プロ野球選手';
 return ['会社員','スポーツ用品店','トレーナー','医師','教員','大学野球','社会人野球'][roll%7];
}
function visitOB(s,visit,active,events,lesson){
 const work=job(visit),tag=visit.name+'（'+work+'）',pro=work.includes('選手');
 if(work==='会社員'||work==='医師'||pro){
  for(const p of active)p.energy=Math.min(100,(p.energy??100)+(work==='会社員'?15:60));
  if(work==='医師'||pro)s.conditionWeek=s.calendarWeek+1;
  events.push({kind:'support',name:visit.name,story:tag+'・全員の体力回復'+(work!=='会社員'?'、翌週の調子アップ':'')});
 }
 const key=({'スポーツ用品店':'power','トレーナー':'speed','教員':'eye','大学野球':'contact','社会人野球':'field'})[work];
 if(key)lesson(key,'visit',tag,work.includes('野球')?3:2);
 if(pro){
  for(const p of active){
   const x=growthOptions(p).sort((a,b)=>b.apt-a.apt)[0];if(x)improve(s,p,x,'visit',tag+'の特訓',work==='スター選手'?5:3,events);
  }
  const e=awakenPlayer(active,rng(hash(s.seed+tag+s.year+s.calendarWeek)));
  if(e)events.push({...e,team:s.selected,year:s.year,date:dateLabel(s)});
  burst(s,active,.1,tag,events);
 }
}
function matchGrowth(s,g,international=false){
 const events=[],played=[],changes=[];let best=-1,mvp;
 for(const [id,{b,p}] of Object.entries(g.stat)){
  const a=s.players[id];if(a?.team!==s.selected||(!b[1]&&!p[10]))continue;
  played.push(a);
  const score=b[3]+b[6]*3+b[11]+p[7]+p[11]*3;
  if(score>best){best=score;mvp=a;}
  const gain=(k,n)=>{
   const x=growthOptions(a).find(x=>x.key===k);if(!x||!n)return;
   const v=x.now[k];x.now[k]=Math.min(x.cap,v+n);changes.push({id:a.id,name:a.name,k,n:x.now[k]-v});
  };
  gain('contact',Math.min(2,b[3]));gain('power',Math.min(2,b[6]));gain('control',Math.min(2,Math.ceil(p[7]/3)));gain('stamina',p[11]);
  if(g.teams[g.winner]===s.selected)gain('eye',1);
 }
 if(mvp&&best>0){const x=growthOptions(mvp)[0];if(x)improve(s,mvp,x,'mvp','自校の殊勲選手',1,events);}
 gameLearn45(s,g,events);burst(s,played,.01,g.id,events);
 delete s.cheer50;
 if(!international)day50(s,events,'game/'+g.id,g.teamNames[g.teams[0]===s.selected?1:0]);
 rememberEvents(s,events);
 return {changes,events,mvpId:mvp?.id,mvp:best>0?mvp?.name:null};
}

export function afterLoss(s){
 return !s.pending && ['local','national','autumnLocal','regional','spring'].includes(s.phase)
   && s.log.some(g=>g.own && g.winnerId && g.winnerId!==s.selected);
}
export function personal50(s){
 const p=s.players[s.mirai?.player];
 return p?.active&&!(p.grade===3&&s.season==='summer'&&s.log.some(g=>g.own&&g.winnerId!==s.selected))?p:null;
}
export function meetMirai(s){
 return s.mirai?.year===s.year && s.mirai.open && s.operated!==s.year;
}
function encounter(s,events){
 if(s.mirai?.year===s.year||s.operated===s.year||hash(s.seed+'/mirai/'+s.year+'/'+s.week)%1000>=30)return;
 s.mirai={year:s.year,open:true};
 events.unshift({kind:'mirai',name:'Dr.ミライ',story:'特別手術の誘い。受けるかどうかは監督次第です。',date:dateLabel(s),year:s.year});
}
// A loss ends the school's fixtures. Use the existing queue for the remaining schools.
export function recoveryPractice(s,focus){
 if(!afterLoss(s))throw Error('敗退後の練習期間ではありません');
 const original=s.seed,week=s.calendarWeek;
 s.seed=hash(original+'/recovery/'+s.year+'/'+s.week);
 const excluded=ownRoster(s).filter(p=>p.active&&p.grade===3&&s.season==='summer');
 for(const p of excluded)p.active=false;
 let report;
 try{report=train(s,focus,'manual',true);}
 finally{
  s.seed=original;s.calendarWeek=week;
  for(const p of excluded)p.active=true;
 }
 s.recoverySeason=s.year+'/'+s.season;
 if(!s.queue)buildQueue(s);
 s.queue.played50=true;
 nextRound(s);
 report.recovery=true;
 return report;
}

export function regionOf(team){
 return districts.find(([,prefs])=>prefs.includes(school(team).pref))?.[0]??'その他';
}
export function prestige(s,id=s.selected){
 const base=school(id).power;
 let score=base;
 for(const h of s.history){if((h.school??s.selected)!==id)continue;
  score=clamp(score+change41(h,score),30,100);
 }
 const i=tier56(score);
 return {score,intake:i===5?8:i>=3?7:6,label:['F 弱小','E 新興','D 中堅','C 有力','B 強豪','A 名門'][i],bonus:Math.max(0,Math.round((Math.min(score,86)-base)*.65))+[0,0,1,2,4,7][i]};
}
function recruitBoost(p,bonus,seed){
 const r=rng(hash(seed+'/entry/'+p.id));
 const base=r(),special=r()<.75?Math.floor(r()*(p.pitch?11:7)):-1;
 const keys=[...AB,...(p.pitch?PITCH_FOCUS:[])];
 for(const k of keys){
  const now=AB.includes(k)?p.ratings:p.pitch,cap=AB.includes(k)?p.potential:p.pitchPotential;
  const fraction=keys.indexOf(k)===special?r():Math.min(1,base*.55+r()*.65-.15);
  const n=Math.round(Math.max(0,fraction)*bonus/(k==='velocity'?3:k==='break'?5:1));
  cap[k]=Math.min(ceiling(k),cap[k]+n);
  now[k]=Math.min(cap[k],now[k]+n);
 }
}
function relationship(s,events){
 const r=rng(hash(s.seed+'/bond/'+s.year+'/'+s.week)),roll=r();
 if(roll>=.15)return;
 const available=ownRoster(s).filter(p=>p.active&&growthOptions(p).length);
 if(!available.length)return;
 const choose=a=>a[Math.floor(r()*a.length)];
 const lead=available.find(p=>p.id===s.focusId)??choose(available);
 const give=(p,msg,amount)=>{
  const x=choose(growthOptions(p));if(!x)return;
  improve(s,p,x,'bond',msg,amount,events);events.unshift(events.pop());
 };
 if(roll<.05)give(lead,'監督と居残り練習。フォームを見直した',2);
 else if(roll<.10)give(choose(available),manager(s).name+'と練習ノートを読み返し、課題を克服',2);
 else {
  const pair=rivalInfo(s);
  const internal=s.players[s.inside];
  const other=internal?.active&&internal!==lead&&(!pair||r()<.5)?internal:pair?.other;
  const actor=other===internal?lead:pair?.actor;
  if(!actor||!other||!other.active||!growthOptions(actor).length||!growthOptions(other).length)return;
  give(other,actor.name+'との勝負で成長',1);
  give(actor,other.name+'と真剣勝負。互いに一歩前進',1);
 }
}
export function friendly(s,opponent){
 if(s.phase!=='training'||s.pending||s.calendarWeek>=trainingEnd(s)||!school(opponent)||opponent===s.selected)throw Error('練習試合を組めません');
 const m=makeMatch(s,s.selected,opponent,'練習試合','friendly');
 const log=s.log;
 s.log=[];
 try{automatic(s,m)}finally{s.log=log}
 for(const [id,st] of Object.entries(s.lastBox.stat)){
  if(s.players[id]?.team!==s.selected)continue;
  for(const dest of [s.exhibition??={},s.exhibitionYear??={} ]){
   const d=dest[id]??=empty();
   for(const k of ['b','p','f'])st[k].forEach((v,i)=>d[k][i]+=v);
  }
 }
 s.week++;s.calendarWeek++;
 return s.lastBox;
}
export function recordSplit(total,practice,mode){
 if(mode==='all')return total;
 if(mode==='practice')return practice??{};
 const result={};
 for(const [id,x] of Object.entries(total)){
  const row=result[id]=empty();
  for(const k of ['b','p','f'])x[k].forEach((v,i)=>row[k][i]=v-(practice?.[id]?.[k]?.[i]??0));
 }
 return result;
}

const countries=['韓国','台湾','キューバ','ドミニカ共和国','メキシコ','ベネズエラ','カナダ'];
const squads=[
 'キム パク イ チェ チョン カン ハン ユン シン',
 '陳 林 王 張 李 黄 呉 劉 蔡',
 'ロペス ガルシア ペレス ゴメス ラモス サントス クルス ディアス バルデス',
 'ペーニャ モタ カスティーヨ レイエス ラミレス ソト ロハス ベルトレ オルティス',
 'ガルサ ロサーノ メディナ トレス リオス サラス ベガ モレノ ルイス',
 'アビラ ブランコ パーラ ピニャ ララ レオン モラ シルバ サノ',
 'ロイ クラーク ホール ジョーンズ スコット ウッド リー テイラー ベル',
 '横井 高瀬 松井 戸田 西村 細川 三浦 寺田 池田',
 'リード ジャクソン スミス デービス カーター ジョンソン ブラウン ウォーカー ハリス'
];
export function worldStatus(s){
 if(s.season!=='summer'||s.phase!=='summerDone'||s.champion!==s.selected)return null;
 if(s.worldCup?.year===s.year)return s.worldCup;
 return {year:s.year,step:0,field:['日本',...shuffle(countries.slice(),rng(hash(s.seed+'/draw/'+s.year)))],games:[],done:false};
}
function internationalTeam(s,name){
 const idx=name==='アメリカ'?8:name==='大学日本代表'?7:countries.indexOf(name);
 const id='world-'+idx,usa=idx===8,level=[80,79,84,86,77,83,75,90,116][idx];
 const r=rng(hash(s.seed+'/'+s.year+'/'+id));
 const fullNames=teamNames41(s,idx);const team={id,name,short:name,power:level,color:'#244270'};
 const ps=positions.map((_,i)=>{
  const p=makePlayer(team,s.year,i,3,s.seed);
  p.name=fullNames[i];
  for(const k of AB)p.ratings[k]=clamp(level+Math.floor(r()*19)-9,40,120);
  p.trajectory=usa?4:3;
  if(p.pitch){
   p.pitch={velocity:usa?168+Math.floor(6*r()):Math.round(122+level*.37+r()*5),control:level,stamina:level,break:usa?33:Math.round(level*.22)};
   p.ratings.contact-=18;p.ratings.power-=20;
  }
  return p;
 });
 // A suspended V04.7 international game must replay with its original numbers.
 if(s.speed47||!s.worldInput)shapeWorld47(s,team,ps,idx);
 return {team,ps};
}
export function worldSetup(s){
 const w=worldStatus(s);
 if(!w||w.done)throw Error('現在は挑戦できません');
 const stage=['大学日本代表・壮行試合','世界大会・1回戦','世界大会・準々決勝','世界大会・準決勝','世界大会・決勝'][w.step];
 const rival=w.step===0?'大学日本代表':w.step===4?'アメリカ':w.field[1];
 const international=internationalTeam(s,rival),home=international.team.id;
 const view={...s,teams:[...s.teams,international.team],players:Object.fromEntries([...ownRoster(s),...international.ps].map(p=>[p.id,p])),lineups:{...s.lineups,[home]:{dh:'off'}}};
 const match={away:s.selected,home,stage,round:1};
 return {view,match,w,rival,stage};
}
export function playWorld(s,finished=null){
 if(!finished&&!s.worldInput)prepareWorld50(s);
 const {view,match,w,rival,stage}=worldSetup(s);
 let g=finished;
 if(g){
  if(!s.worldInput||g.index!==s.serial||g.teams[1]!==match.home||g.teams[0]!==s.selected)throw Error('代表戦不一致');
  verifyGame(g);s.serial++;delete s.worldInput;
 }else if(s.worldInput)throw Error('中断した代表戦を再開してください');
 if(!g||g.winner===null)
 for(let i=0;i<30;i++){
  g=simulateGame(view,match,s.serial++,{starters:starters(view,match)});
  verifyGame(g);
  if(g.winner!==null)break;
 }
 if(g.winner===null)throw Error('決着がつきませんでした');
 const won=g.winner===0;
 delete s.legacyLive50;g.growth46=matchGrowth(s,g,true);
 const hero=g.growth46.mvpId,st=g.stat[hero];
 const rec={stage,rival,score:g.score,won,others:[],hero50:st?{id:hero,name:g.names[hero],b:st.b,p:st.p,positions:s.players[hero].positions,pitch:!!s.players[hero].pitch}:null,lesson50:w.lesson50?.step===w.step?w.lesson50.story:null};
 w.games.push(rec);
 if(w.step===4||(!won&&w.step>0)){
  w.done=true;w.champion=won;
 }else{
  if(w.step>0){
   const next=['日本'];
   for(let i=2;i<w.field.length;i+=2){
    const a=w.field[i],b=w.field[i+1];
    const left=internationalTeam(s,a),right=internationalTeam(s,b);
    const teams=[left.team,right.team];
    const side={...s,teams,players:Object.fromEntries([...left.ps,...right.ps].map(p=>[p.id,p])),lineups:Object.fromEntries(teams.map(t=>[t.id,{dh:'off'}]))};
    let result;
    for(let n=0;n<30;n++){
     result=simulateGame(side,{away:left.team.id,home:right.team.id,stage,round:1},s.serial++);
     verifyGame(result);
     if(result.winner!==null)break;
    }
    if(result.winner===null)throw Error('他会場で決着がつきませんでした');
    const winner=result.teamNames[result.winner];
    next.push(winner);rec.others.push({a,b,winner,score:result.score});
   }
   w.field=next;
  }
  w.step++;
 }
 s.worldCup=w;
 migrateSpeed47(s);
 s.starts[s.selected]=(s.starts[s.selected]??0)+1;
 const h=s.history.find(x=>x.year===s.year&&x.season==='summer');
 if(h)h.international=structuredClone(w.games);
 return {stage,g,won,champion:w.champion};
}
function scoutPotential(s){
 for(const p of ownRoster(s)){
  if(p.grade!==1||p.hidden||p.star||p.rebornFrom||p.talentEvent)continue;
  const r=rng(hash(s.seed+'/diamond/'+p.id));
  if(r()>=.055)continue;
  p.diamond=true;
  for(const k of [...AB,...(p.pitch?PITCH_FOCUS:[])]){
   const cap=AB.includes(k)?p.potential:p.pitchPotential;
   cap[k]=Math.max(cap[k],(k==='velocity'?158:k==='break'?25:100)+Math.floor(r()*(k==='break'?7:14)));
  }
 }
}

const largePrefs=new Set('北海道 埼玉 千葉 東京 神奈川 愛知 大阪 兵庫 福岡'.split(' '));
const cities='札幌 弘前 盛岡 仙台 秋田 鶴岡 郡山 水戸 宇都宮 高崎 川越 船橋 八王子 横浜 甲府 浜松 名古屋 大垣 四日市 長岡 松本 高岡 金沢 敦賀 大津 宇治 堺 姫路 橿原 田辺 米子 出雲 倉敷 福山 下関 高松 鳴門 松山 南国 北九州 唐津 佐世保 別府 八代 延岡 霧島 那覇'.split(' ');
const extras=new Map();
export function summerSize(pref){return largePrefs.has(pref)?32:16}
function summerDraw(s){
 const draw=prefDraw(s,'summer');
 Object.keys(draw).forEach((pref,i)=>{
  const ids=draw[pref];
  for(let j=0;ids.length<summerSize(pref);j++)ids.push('sim'+i+'_'+j);
  draw[pref]=shuffle(ids,rng(hash(s.seed+'/pref40/'+s.year+'/'+pref)));
 });
 return draw;
}
function generatedSchool(id){
 if(typeof id!=='string'||!/^sim\d+_\d+$/.test(id))return;
 if(extras.has(id))return extras.get(id);
 const [i,j]=id.slice(3).split('_').map(Number),pref=[...new Set(schools.map(t=>t.pref))][i];
 const suffix=['青陵','星雲','朝凪','蒼空','光陽','海星','緑風','明翔','白峰','桜丘','新星','黎明','清和','瑞穂','翔洋','望岳'][j%16];
 const name=(j<16?cities[i]:pref)+suffix;
 const t={id,name,pref,short:name,power:36+hash(id+'/power')%28,color:'#276789',fictional:true};
 extras.set(id,t);return t;
}
export function matchView(s,m){
 const extra=[m.away,m.home].map(generatedSchool).filter(Boolean);
 if(!extra.length)return reinforce41(s,m,s);
 const ps=Object.values(s.players).filter(p=>[m.away,m.home].includes(p.team));
 for(const t of extra){
  const draft=positions.map((_,i)=>makePlayer(t,s.year,i,i%3+1,s.seed));
  const assign=names51(t);for(const p of draft){assign(p,s.seed);speed47(s,p)}
  uneven47(s,draft);ps.push(...draft);
 }
 return reinforce41(s,m,{...s,teams:[...s.teams,...extra],players:Object.fromEntries(ps.map(p=>[p.id,p])),lineups:{...s.lineups,...Object.fromEntries(extra.map(t=>[t.id,{dh:'off'}]))}});
}
export function upcoming(s){
 if(s.pending)return s.pending;
 if(!['local','national','autumnLocal','regional','spring'].includes(s.phase))return null;
 const v={...s};if(!v.queue)buildQueue(v);
 return v.queue.matches.find(m=>m.away===s.selected||m.home===s.selected);
}
export function analysis40(s,id){
 const ps=Object.values(s.players).filter(p=>p.team===id&&p.active);
 const best=ps.sort((a,b)=>playerScore(b)-playerScore(a))[0];
 const mean=(xs,n)=>Math.round(xs.sort((a,b)=>b-a).slice(0,n).reduce((a,b)=>a+b,0)/Math.max(1,Math.min(n,xs.length)));
 const hit=mean(ps.map(p=>(p.ratings.power+p.ratings.contact)/2),8);
 const pitch=mean(ps.filter(p=>p.pitch).map(p=>((p.pitch.velocity-100)*2+p.pitch.control+p.pitch.break*4+p.pitch.stamina)/4),2);
 const field=mean(ps.map(p=>(p.ratings.field+p.ratings.catch)/2),8);
 const speed=mean(ps.map(p=>p.ratings.speed),8);
 return {best,hit,pitch,field,speed,power:Math.round((hit*3+pitch*3+field+speed)/8)};
}
export function initCareer(s){
 migrateSpeed47(s);
 s.careerId??=s.seed+'-'+s.selected;
 s.posts??=[{id:s.selected,from:1}];if(s.rival&&s.rival.manual==null)s.rival.manual=!!s.focusId&&s.rival.actor===s.focusId&&!!s.rival.other;
 for(const h of s.history)h.school??=s.selected;
 for(const p of s.graduates)p.school??=s.selected;
 return s;
}
export function offers(s){
 const r=rng(hash(s.seed+'/offers/'+s.year));
 const clubs=schools.filter(t=>t.id!==s.selected);
 if(r()>.72)return [];
 const low=shuffle(clubs.filter(t=>t.power<49),r)[0];
 return [low,...shuffle(clubs.filter(t=>t!==low&&t.power<=prestige(s).score+12),r).slice(0,2)].filter(Boolean);
}
function moveSchool(s,id){
 if(id===s.selected)return;
 s.posts.push({id,from:s.year});s.selected=id;
 for(const key of ['focusId','rival','inside','coachId','rebirthId','baton','lastCamp','trainingPlan','eventLog','days50','mirai','recoverySeason'])delete s[key];
}
export function worldLive(s){
 prepareWorld50(s);
 const {view,match}=worldSetup(s);
 const gen=liveGame(view,match,s.serial,{starters:starters(view,match)});
 return {view,match,gen};
}

const firstNames41=[
 'ミンジュン ソジュン ジホ ヒョヌ ジュンソ ジフ ミンホ ドユン ソンウ ジュノ',
 '宇翔 柏翰 冠宇 子豪 承恩 宗翰 俊傑 家豪 哲瑋 志豪',
 'カルロス ミゲル ホセ ルイス ダニエル ペドロ ラウル アリエル フリオ レオネル',
 'フアン ホセ ルイス ラファエル フリオ マヌエル ロビンソン ペドロ オスカル ダビド',
 'ホセ カルロス フアン ルイス ディエゴ ミゲル アレハンドロ フェルナンド マルコ ホルヘ',
 'ホセ ヘスス カルロス フランシスコ エドゥアルド ミゲル ルイス ロナルド ガブリエル エンリケ',
 'ライアン ジェームズ アレックス ネイサン ノア ジャック ルーカス ベンジャミン イーサン リアム',
 '陽翔 悠真 蓮 湊 大輝 陸 大翔 拓海 翔太 健太 遥斗 太一',
 'ジェームズ ウィリアム ジャック マイケル イーサン ルーク ノア タイラー ジェイコブ ダニエル'
];
function teamNames41(s,idx){
 if(idx===7){
  const assign=names51({}),seed=s.seed+'/university/'+s.year;
  return positions.map((_,id)=>{const p={id};assign(p,seed);return p.name});
 }
 const east=[0,1].includes(idx);
 const names=squads[idx].split(' ').flatMap(last=>firstNames41[idx].split(' ').map(first=>east?last+' '+first:first+'・'+last));
 return shuffle(names,rng(hash(s.seed+'/names41/'+s.year+'/'+idx)));
}
function reinforce41(s,m,v){
 const national=m.stage?.includes('甲子園');
 const final=s.phase==='local'&&s.local?.[m.group]?.length===2;
 if(!national&&!final)return v;
 const limit=national?75:67;
 let result=v;
 for(const id of [m.away,m.home]){
  if(id===s.selected)continue;
  const prev=analysis40(v,id);
  if(prev.power>=limit)continue;
  if(result===v)result={...v,players:{...v.players},lineups:{...v.lineups},callups:{}};
  const t=school(id),line=result.lineups[id]={...v.lineups[id],dh:'off'};
  const r=rng(hash([s.seed,s.year,s.season,id,'help41'].join('/')));
  const roster=Object.values(v.players).filter(p=>p.active&&p.team===id);
  const names=new Set(roster.map(p=>p.name));
  const add=(slot,level)=>{
   const p=makePlayer(t,s.year,slot,3,hash('help/'+s.seed+'/'+id));
   p.id='extra-'+id+'-'+s.year+'-'+slot;p.number=1+Math.max(18,...roster.map(q=>q.number||0))+result.callups[id].length;p.callup=true;
   const family=p.name.split(' ')[0];
   if(names.has(p.name)){const pool=given.map(n=>family+' '+n).filter(n=>!names.has(n));p.name=pool[Math.floor(r()*pool.length)]??family+' 直人'}
   names.add(p.name);
   for(const k of AB)p.potential[k]=p.ratings[k]=clamp(level+Math.floor(r()*17)-8,30,110);
   p.trajectory=level>=85?4:3;
   if(p.pitch){
    p.pitch={velocity:Math.round(122+level*.34),control:level,stamina:level+3,break:Math.round(level*.24)};
    p.pitchPotential={...p.pitch};speed47(s,p);p.ratings.power-=28;p.ratings.contact-=24;
   }
   const weak=AB[Math.floor(r()*AB.length)];
   p.ratings[weak]=Math.max(20,p.ratings[weak]-15-Math.floor(r()*10));
   result.players[p.id]=p;result.callups[id].push(p.id);return p;
  };
  result.callups[id]=[];
  const level=national?86:79;
  if(prev.pitch<limit+3){
   const ace=add(12,level);
   line.rotation=[ace.id];
   if(prev.pitch<limit-8&&analysis40(result,id).power<limit){const rp=add(13,level-5);rp.role='RP';line.middle=[rp.id];}
  }
  const defense=positions.slice(0,8);
  const value=k=>Math.max(0,...roster.filter(p=>p.positions[k]).map(playerScore));
  defense.sort((a,b)=>value(a)-value(b));
  const count=clamp(Math.ceil((limit-prev.power)/6)+1,2,6);
  for(const k of defense.slice(0,count)){
   if(analysis40(result,id).power>=limit)break;
   const p=add(positions.indexOf(k),level-2);line[k]=p.id;
  }
 }
 return result;
}
const tier56=score=>[48,55,62,70,80].filter(n=>score>=n).length;
export const results56=[
 ['甲子園優勝',22,17,13,10,8,6],
 ['甲子園3勝以上',11,9,7,5,4,3],
 ['甲子園2勝',9,7,5,4,3,2],
 ['甲子園1勝',7,5,4,3,2,0],
 ['甲子園初戦敗退',5,4,3,2,0,-2],
 ['夏予選敗退',0,-1,-2,-3,-5,-7],
 ['秋の地区優勝',6,5,4,3,2,1],
 ['秋の選抜内定',3,3,2,1,1,0],
 ['秋の選抜外',0,0,-1,-2,-3,-4]
];
export function change41(h,score){
 const i=tier56(score)+1;
 if(h.season==='autumn')return results56[h.ownChampion?6:h.qualified?7:8][i];
 if(h.ownChampion)return results56[0][i];
 // Nonparticipants in the spring have already been evaluated in autumn.
 if(!h.qualified)return h.season==='winter'?0:results56[5][i];
 const n=h.nationalWins??0;
 return results56[n>=3?1:n>=2?2:n===1?3:4][i];
}

export function lockTwoWay45(s){
 const cfg=s.lineups[s.selected];
 if(!cfg?.order)return;
 const l=selectLineup(s,s.selected,(s.starts?.[s.selected]??0)+1);
 const pins=cfg.pins45={},cover=cfg.cover45={};
 for(const [i,x] of l.slots.entries()){
  const p=s.players[x.id];
  if(!p.pitch||(!p.twoWay&&!Object.keys(p.positions).length))continue;
  pins[p.id]=i;
  if(x.pos==='P'){
   const k=Object.keys(p.positions).sort((a,b)=>Number(!!cfg[a])-Number(!!cfg[b])||p.positions[b]-p.positions[a])[0];
   if(k&&!Object.values(cfg).includes(p.id))cover[p.id]=k;
  }else if(!cfg[x.pos])cover[p.id]=x.pos;
 }
}
function choices45(p,pool=Object.keys(skills45)){
 return pool.filter(name=>skills45[name]&&!p.skills45?.includes(name)&&Object.keys(skills45[name]).every(k=>AB.includes(k)||p.pitch));
}
function learn45(s,p,name,source,events){
 if(p?.team!==s.selected||!choices45(p,[name]).length)return;
 const key=Object.keys(skills45[name])[0],v=effective45(p),before=(AB.includes(key)?v.ratings:v.pitch)[key];
 (p.skills45??=[]).push(name);
 legacyEvent(s,p,'skill45',source+'で「'+name+'」を習得',key,before,before+skills45[name][key],events);
}
function roll45(s,p,source,chance,events,tag,key){
 if(p?.team!==s.selected)return;
 const r=rng(hash([s.seed,s.year,s.week,p.id,tag].join('/')));
 if(r()>=chance)return;
 const all=choices45(p),fav=all.filter(n=>key in skills45[n]);
 const pool=fav.length&&r()<.75?fav:all;
 if(pool.length)learn45(s,p,pool[Math.floor(r()*pool.length)],source,events);
}
function coach45(s,active,events){
 const coach=s.graduates.find(x=>x.id===s.coachId);
 if(!coach)return;
 const r=rng(hash([s.seed,s.year,s.week,coach.id,'coach45'].join('/')));
 if(r()>=.25)return;
 const pool=coach.skills45?.length?coach.skills45:Object.keys(skills45).filter(n=>specialty(coach) in skills45[n]);
 const options=active.flatMap(p=>choices45(p,pool).map(name=>({p,name})));
 const x=options[Math.floor(r()*options.length)];
 if(x)learn45(s,x.p,x.name,coach.name+'コーチの指導',events);
}
function gameLearn45(s,g,events){
 for(const [id,{b,p}] of Object.entries(g.stat)){
  const a=s.players[id];if(a?.team!==s.selected||(!b[1]&&!p[10]))continue;
  const key=b[6]?'power':p[7]>=3?'control':b[13]?'speed':b[3]?'contact':p[10]?'stamina':'eye';
  roll45(s,a,'試合',(b[6]||p[7]>=5||b[3]>=3)?.09:.025,events,'game/'+g.id,key);
 }
}

// A fixed draw per pitcher preserves opponent previews, retries and save reloads.
// Mean reduction = .05*1 + .20*6 + .30*7 + .40*8 + .05*9 = 7 km/h.
function speed47(s,p){
 if(!p.pitch)return;
 const r=rng(hash(s.seed+'/speed47/'+p.id)),u=r();
 const reduction=u<.05?Math.floor(r()*3):u<.25?6:u<.55?7:u<.95?8:9;
 p.pitch.velocity=Math.max(100,p.pitch.velocity-reduction);
}
function migrateSpeed47(s){
 if(s.speed47||s.worldInput)return;
 for(const p of Object.values(s.players))speed47(s,p);
 s.speed47=true;
}
function tuneRoster47(s,initial){
 const classes=new Map();
 for(const p of Object.values(s.players)){
  if(!initial&&p.grade!==1)continue;
  // A reserved reincarnation already receives a percentage of the final velocity.
  if(p.rebornFrom)continue;
  speed47(s,p);
  if(p.star||p.hidden||p.talentEvent||p.pitch)continue;
  const key=p.team+'/'+p.grade;
  if(!classes.has(key))classes.set(key,[]);
  classes.get(key).push(p);
 }
 for(const players of classes.values())uneven47(s,players);
 s.speed47=true;
}
function uneven47(s,players){
 if(!players.length)return;
 const r=rng(hash(s.seed+'/uneven/'+players[0].id));
 const pool=players.filter(p=>!p.pitch);
 if(!pool.length)return;
 const p=pool[Math.floor(r()*pool.length)],key=AB[Math.floor(r()*AB.length)];
 p.ratings[key]=Math.max(1,p.ratings[key]-10-Math.floor(r()*8));
}
function shapeWorld47(s,team,ps,idx){
 const r=rng(hash(s.seed+'/profile47/'+s.year+'/'+team.id));
 const roll=n=>Math.floor(r()*n);
 const cut=idx===8?6:idx===7?3:0;
 const level=team.power-=cut;
 const weakSide=roll(2)?'arm':'field';
 // Keep the middle of the order dangerous, with trade-offs at the corners.
 for(const [i,p] of ps.entries()){
  const a=p.ratings;
  for(const k of AB)a[k]=clamp(a[k]-cut+roll(9)-4,20,120);
  const focus=roll(AB.length),weak=(focus+1+roll(AB.length-1))%AB.length;
  a[AB[focus]]=Math.min(120,a[AB[focus]]+6);
  a[AB[weak]]=Math.max(20,a[AB[weak]]-14-roll(12));
  if(p.pitch){
   speed47(s,p);
   const q=p.pitch;
   q.control=clamp(level+roll(15)-7,40,120);
   q.stamina=clamp(level+roll(17)-8,40,120);
   q.break=clamp((idx===8?30:Math.round(level*.22))+roll(5)-2,8,35);
   switch((i-12)%3){
    case 0:q.control-=15+roll(8);break;
    case 1:q.stamina-=22+roll(10);break;
    case 2:q.break-=5+roll(3);break;
   }
   a.contact=Math.max(22,a.contact-12);a.power=Math.max(20,a.power-12);
  }
 }
 // The third baseman and both catchers have a visible weakness even after auto-selection.
 ps[3].ratings[weakSide]=level-28-roll(10);
 for(const i of [5,8]){
  ps[i].ratings.contact=level-25-roll(12);
  ps[i].ratings.power=level-22-roll(13);
 }
}

// Scouting. Keep the year's pool and both possible draws stable across saves.
const odds48=[[44.9,20,32,3,.1],[43.8,23,29,4,.2],[42.5,27,25,5,.5],[39,32,21,7,1],[34,37,17,10,2],[30,40,15,12,3]];
export const rarity48=['C','R','SR','SSR','UR'];
function profile48(c,level,seed){
 const r=rng(hash(seed)),roll=r()*100;
 let total=0,i=odds48[level].findIndex(x=>(total+=x)>roll);
 if(i<0)i=4;
 const jitter=n=>Math.floor(r()*(2*n+1))-n;
 const ratings={},potential={},pitch=c.pos==='P'?{}:null,pitchPotential=pitch?{}:null;
 for(const k of AB){
  const main=c.key===k;
  ratings[k]=clamp(c.base[k]+[0,7,2,17,23][i]+jitter(4),20,96);
  if(i===4&&main)ratings[k]=92+Math.floor(r()*6);
  potential[k]=clamp(Math.max(ratings[k]+16,[65,78,103,98,109][i]+jitter(9)),1,120);
 }
 if(pitch){
  pitch.velocity=c.speed+[0,3,1,7,10][i]+jitter(2);
  pitch.break=c.spin+[0,1,0,3,5][i]+jitter(1);
  pitchPotential.velocity=Math.min(170,pitch.velocity+[12,14,30,20,22][i]);
  pitchPotential.break=pitch.break+[6,8,17,12,14][i];
  for(const k of ['control','stamina']){
   pitch[k]=c.base[k]+[0,8,2,18,23][i]+jitter(4);
   if(i===4&&k===c.key)pitch[k]=92+Math.floor(r()*6);
   pitchPotential[k]=Math.min(120,Math.max(pitch[k]+15,[65,80,106,100,112][i]+jitter(6)));
  }
 }
 const peak=Math.max(...Object.values(pitch?[pitchPotential.control,pitchPotential.stamina]:potential));
 return {ratings,potential,pitch,pitchPotential,diamond:i===2,scoutRank:rarity48[i],talentIndex:[65,75,85,100].filter(v=>peak>=v).length};
}
export function scouts48(s){
 if(s.scouts48?.year!==s.year){
  const level='FEDCBA'.indexOf(prestige(s).label[0]);
  s.scouts48={year:s.year,team:s.selected,level,count:3+Math.floor(level/2),pool:[],pick:-1,choice:0};
 }
 const a=s.scouts48,n=a.count+Number(s.calendarWeek>=12)+Number(s.calendarWeek>=20);
 while(a.pool.length<n){
  const j=a.pool.length,seed=[s.seed,s.year,a.team,'scout',j].join('/'),r=rng(hash(seed)),pick=x=>x[Math.floor(r()*x.length)];
  const pos=j===0?'P':j===1?pick(['SS','3B','2B','1B']):j===2?pick(['CF','LF','RF']):pick(positions);
  const key=pos==='P'?pick(['control','stamina']):pick(AB.slice(0,6));
  const c={pos,key,base:{},speed:121+Math.floor(r()*11),spin:5+Math.floor(r()*5),season:j<a.count?'春':j===a.count?'夏':'秋'};
  r();r(); // Preserve the two original name rolls before generating attributes.
  const avoid=new Set([...Object.values(s.players),...(s.graduates??[])].map(p=>key51(p.name)));
  names51(school(a.team),[...ownRoster(s),...a.pool],avoid)(c,seed);
  for(const k of [...AB,'control','stamina'])c.base[k]=k===key?52+Math.floor(r()*10):30+Math.floor(r()*22);
  c.draws=[0,1].map(x=>profile48(c,a.level,seed+'/'+x));
  a.pool.push(c);
 }
 return a;
}
export function range48(c,k){
 const v=c.draws.map(d=>k==='talent'?d.talentIndex:(d.raw49?.[k]??d.pitch?.[k]??d.ratings[k]));
 let lo=Math.min(...v),hi=Math.max(...v);
 if(k==='talent'){
  const labels=['D','C','B','A','S'];
  if(lo===hi){if(hi<4)hi++;else lo--}
  return labels[Math.max(0,lo-(c.checked?0:1))]+'〜'+labels[Math.min(4,hi+(c.checked?0:1))];
 }
 const pad=(k==='break'?1:k==='velocity'?2:4)*(c.checked?1:3);
 return Math.max(1,lo-pad)+'〜'+Math.min(k==='break'?35:k==='velocity'?175:120,hi+pad);
}
export function research48(s,j){
 const a=scouts48(s),c=a.pool[j];
 if(!c||c.checked||a.open||s.pending||s.phase!=='training'||s.calendarWeek>=trainingEnd(s))throw Error('追加調査は練習期間中に各候補1回までです');
 c.checked=true;extraTurn50(s,"research");s.calendarWeek++;s.week++;
}
export function reveal48(s,again=false){
 const a=scouts48(s);
 if(s.calendarWeek<44||!a.pool[a.pick]||!!a.open!==again||a.final)throw Error('3月に推薦選手を指名してください');
 if(again){
  s.retries??={};
  if(a.again||(s.retries.week??0)>=2)throw Error('再抽選できません');
  s.retries.week=(s.retries.week??0)+1;a.again=true;
 }
 breakthrough49(s,a.pool[a.pick],again?1:0);a.open=true;
}
function scoutClass48(s){
 const a=scouts48(s);
 if(a.pick>=0&&!a.final)throw Error('推薦結果を確定してください');
 const other=shuffle(schools.filter(t=>t.id!==a.team).map(t=>t.id),rng(hash(s.seed+'/schools48/'+s.year)));
 return a.pool.map((c,j)=>({c,from:a.team,team:j===a.pick?a.team:other.pop(),d:j===a.pick?c.draws[a.choice]:breakthrough49(s,c,0)}));
}
function admit48(s,entries,events){
 const roster=Object.values(s.players);
 s.destinations48=[];
 for(const {c,team,from,d} of entries){
  const score=p=>Number(!!p.pitch!==(c.pos==='P'))*100+Number(!p.positions[c.pos])*3+Number(!!p.talentEvent)*10;
  const slot=roster.filter(p=>p.team===team&&p.grade===1&&!p.rebornFrom&&!p.star&&!p.hidden).sort((x,y)=>score(x)-score(y))[0];
  if(!slot)throw Error('推薦入学枠がありません');
  const {talentIndex,raw49,...data}=d;
  const p=makePlayer(school(team),s.year,positions.indexOf(c.pos),1,s.seed);
  Object.assign(p,data,{id:slot.id,number:slot.number,name:c.name,scoutedBy:from,trajectory:d.ratings.power>=75?3:2});
  // Keep the team's planned pitching depth even in a class with two reserved pitchers.
  if(slot.pitch&&!p.pitch){p.pitch=slot.pitch;p.pitchPotential=slot.pitchPotential;p.twoWay=true}
  if(!slot.pitch&&p.pitch){p.positions=slot.positions;p.twoWay=true}
  s.players[p.id]=p;
  s.destinations48.push({id:p.id,team,name:c.name,rank:p.scoutRank,from});
  for(let i=events.length-1;i>=0;i--)if(events[i].id===slot.id)events.splice(i,1);
 }
 delete s.scouts48;
}

// Resolve only when a card is revealed. Keep the two original estimates independent of bonuses.
export function breakthrough49(s,c,index){
 const d=c.draws[index];
 if(d.beyond49)return d;
 const tier=rarity48.indexOf(d.scoutRank);
 const r=rng(hash([s.seed,s.year,s.scouts48.team,c.name,c.pos,'beyond49',index].join('/')));
 d.beyond49=[];
 if(r()>=[.02,.05,.15,.30,1][tier])return d;
 const keys=d.pitch?['velocity','control','stamina','break']:AB;
 const count=tier===4?1+Math.floor(r()*3):tier===3?1+Math.floor(r()*2):1;
 const values=d.pitch||d.ratings,caps=d.pitchPotential||d.potential;
 for(const k of shuffle(keys,r)){
  const initial=Math.min(ceiling(k),Math.max(...c.draws.map(x=>x.raw49?.[k]??(x.pitch||x.ratings)[k]))+(k==='velocity'?6:k==='break'?3:12));
  const limit=k==='velocity'?152:k==='break'?21:110;
  if(initial>=limit||initial>=ceiling(k))continue;
  const after=Math.min(limit,initial+1+Math.floor(r()*(k==='velocity'?3:k==='break'?2:4+tier)));
  d.raw49??={};d.raw49[k]=values[k];
  d.beyond49.push({key:k,initial,after,estimate:range48(c,k)});
  values[k]=after;
  caps[k]=Math.min(ceiling(k),Math.max(caps[k],after+(k==='break'?2:8)));
  if(d.beyond49.length===count)break;
 }
 return d;
}

// Each turn has one draw, independent of display settings and game RNG.
const labels50={contact:'ミート',power:'パワー',speed:'走力',arm:'肩',field:'守備',catch:'捕球',eye:'選球眼',control:'制球',stamina:'スタミナ',velocity:'球速',break:'変化量'};
const lessons50={
 '大学日本代表':['逆方向への打撃を学ぶ','contact','control'],
 '韓国':['粘り強い打席を研究','eye','stamina'],
 '台湾':['鋭い振り出しを吸収','contact','break'],
 'キューバ':['腰の回転で飛ばす','power','control'],
 'ドミニカ共和国':['力強い送球を体得','arm','velocity'],
 'メキシコ':['連係プレーを磨く','field','control'],
 'ベネズエラ':['柔らかなグラブさばき','catch','break'],
 'カナダ':['次の塁を狙うスタート','speed','stamina'],
 'アメリカ':['世界の長打力を体感','power','velocity']
};
function dayRecord50(s,title,story,p,events){
 const e={kind:'day50',title,story,name:p?.name??'チーム全体',id:p?.id,team:s.selected,year:s.year,date:dateLabel(s)};
 events.unshift(e);
 s.days50=[...(s.days50??[]),e].slice(-30);
 if(p?.id&&s.players[p.id]===p)(p.stories??=[]).push(e);
 return e;
}
function raise50(p,key,amount,limitOnly=false){
 const pitch=PITCH_FOCUS.includes(key),now=pitch?p.pitch:p.ratings,cap=pitch?p.pitchPotential:p.potential;
 if(!now||!cap)return '';
 const before=now[key],max=cap[key];
 const limit=ceiling(key);
 if(limitOnly||before>=max)cap[key]=Math.max(max,Math.min(limit,max+amount));
 if(!limitOnly)now[key]=Math.max(before,Math.min(cap[key],before+amount));
 const gains=[];
 if(cap[key]>max)gains.push('上限＋'+(cap[key]-max));
 if(now[key]>before)gains.push('＋'+(now[key]-before));
 return gains.length?labels50[key]+gains.join('・'):'';
}
function teamLesson50(s,rival,events){
 const [title,bat,pit]=lessons50[rival];
 const roster=ownRoster(s).filter(p=>p.active);
 let count=0;
 for(const p of roster){
  const keys=[p.pitch?pit:bat,...(p.pitch?[bat,...PITCH_FOCUS]:[]),...AB];
  for(const k of keys){
   if(raise50(p,k,1)){count++;break}
  }
 }
 const story=rival+'の練習から'+title+'。野手は'+labels50[bat]+'、投手は'+labels50[pit]+'を優先して＋1（'+count+'人）。';
 dayRecord50(s,'代表合宿・全員で学ぶ',story,null,events);
 return story;
}
function day50(s,events,tag,opponent){
 const r=rng(hash([s.seed,s.selected,s.year,s.week,s.calendarWeek,tag,'day50'].join('/')));
 const pick=a=>a[Math.floor(r()*a.length)];
 if(r()>=.32)return;
 const ps=ownRoster(s).filter(p=>p.active&&!(p.grade===3&&s.season==='summer'&&s.log.some(g=>g.own&&g.winnerId!==s.selected)));
 if(!ps.length)return;
 const obs=s.graduates.filter(o=>o.school===s.selected);
 if(title55(s,obs,events,tag))return;
 const pair=rivalInfo(s);
 const pool=['監督の個人指導','プロスカウト来校','マネージャーと自主練','仲間と居残り練習'];
 if(!ps.some(x=>(x.pro50??0)<3))pool.splice(1,1);
 if(pair&&ps.includes(pair.actor))pool.push('ライバルからの刺激');
 if(obs.length)pool.push('OBとの出会い');
 if(opponent)pool.push('対戦校との交流','対戦校との交流');
 if(s.mirai?.year!==s.year&&s.operated!==s.year)pool.push('ミライとの遭遇');
 if(s.calendarWeek<44&&!s.scouts48?.open&&!tag.startsWith('recovery')&&tag!=='research')pool.push('中学生の視察');
 const title=pick(pool);
 let p=pick(ps),line='',bonus=1,skill=null;
 if(title==='中学生の視察'){
  const a=scouts48(s),unchecked=a.pool.filter(x=>!x.checked);
  const c=a.pool[a.pick]??pick(unchecked.length?unchecked:a.pool);
  const fresh=!c.checked;c.checked=true;
  const k=c.key;
  for(const d of c.draws){
   const now=d.pitch??d.ratings,cap=d.pitchPotential??d.potential;
   now[k]=Math.min(cap[k],now[k]+2);
  }
  dayRecord50(s,title,(fresh?'追加調査も完了。':'調査済みの候補が成長。')+labels50[k]+'＋2。推薦を見送っても成長は残ります。',{name:c.name},events);
  return;
 }
 if(title==='プロスカウト来校'){
  const high=ps.filter(x=>(x.pro50??0)<3).sort((a,b)=>playerScore(b)-playerScore(a)).slice(0,4);
  p=pick(high)??p;p.pro50=Math.min(3,(p.pro50??0)+1);
  line='視察リスト入り。卒業時のプロ入り抽選に加点（累計＋'+p.pro50*5+'ポイント）';
 }else if(title==='ミライとの遭遇'){
  s.mirai={year:s.year,open:true,player:p.id};
  line='帰り道に手術の誘い。ホームから本人の手術を選べます';
 }else if(title==='OBとの出会い'){
  const ob=pick(obs),work=job(ob);
  line=ob.name+'先輩（'+work+'）に出会い、個別指導を受けた';
  if(work.includes('選手'))bonus=3;
  const known=choices45(p,ob.skills45??[]);
  if(known.length)skill=pick(known);
 }else if(title==='マネージャーと自主練'){
  s.cheer50=s.year;line=manager(s).name+'とフォームを確認。次の自校戦で担当能力がさらに＋1';
 }else if(title==='ライバルからの刺激'){
  p=pair.actor;
  const other=pair.other;
  const gain=raise50(other,other.pitch?'control':'contact',1);
  line=other.name+'と練習動画を交換'+(gain?'（相手も'+gain+'）':'');
 }else if(title==='仲間と居残り練習'&&ps.length>1){
  const other=pick(ps.filter(x=>x!==p)),gain=raise50(other,other.pitch?'stamina':'speed',1);
  line=other.name+'と走り込み'+(gain?'（仲間も'+gain+'）':'');
 }else if(title==='対戦校との交流')line=opponent+'の選手と試合後に技術を語り合った';
 else line='監督と映像を見直し、フォームを修正';
 const keys=p.pitch&&!p.twoWay?PITCH_FOCUS:p.pitch?[...AB,...PITCH_FOCUS]:AB;
 const roll=r();
 let gain='';
 if(!skill&&roll<.18)skill=pick(choices45(p));
 if(skill){
  learn45(s,p,skill,title,events);gain='特殊能力「'+skill+'」を習得';
 }else{
  for(const key of shuffle(keys,r)){
   gain=raise50(p,key,key==='velocity'||key==='break'?1:bonus+(roll<.48?1:0),roll<.48);
   if(gain)break;
  }
 }
 dayRecord50(s,title,line+'。'+(gain||'能力は上限に到達済み'),p,events);
}
function extraTurn50(s,tag){
 const events=[];day50(s,events,tag);rememberEvents(s,events);
}

export function prepareWorld50(s){
 const w=worldStatus(s);
 if(!w||w.done||s.worldInput)return null;
 if(w.lesson50?.step===w.step)return w.lesson50;
 const rival=w.step===0?'大学日本代表':w.step===4?'アメリカ':w.field[1];
 const events=[];
 const story=teamLesson50(s,rival,events);
 w.lesson50={step:w.step,rival,story};
 s.worldCup=w;rememberEvents(s,events);
 return w.lesson50;
}

// Exhibition games use isolated IDs even for two saves of the same school.
export const guests53=['大学日本代表',...countries,'アメリカ'];
export function side53(s,key,archives){
 const club=schools.find(t=>'h'+t.id===key),saved=archives.find((_,i)=>'s'+i===key),guest=guests53.find(n=>'w'+n===key);
 const pro=club53(key);if(pro)return pro;
 if(club)return {name:club.name,ps:Object.values(s.players).filter(p=>p.active&&p.team===club.id).map(effective45),own:club.id===s.selected};
 if(saved)return {name:saved.title,ps:saved.players,own:true};
 if(guest)return {name:guest,ps:internationalTeam(s,guest).ps,country:guest===guests53[0]?null:guest};
 throw Error('チームを選択してください');
}
export function setup54(s,a,b,archives,seed,orders=[],control=null){
 if(a===b)throw Error('別のチームを選んでください');
 const sides=[a,b].map(k=>side53(s,k,archives));
 const v={seed,calendarVersion:2,year:s.year,players:{},teams:[],lineups:{},selected:null};
 sides.forEach(({ps,name},i)=>{
  const team='ex'+i;
  if(ps.length<9||!ps.some(p=>p.pitch))throw Error(name+'の選手または投手が不足しています');
  v.teams.push({id:team,name,short:name});v.lineups[team]={dh:'off'};
  ps.forEach((p,j)=>{
   const id=team+'-'+j;
   v.players[id]={bats:'R',throws:'R',role:p.pitch?'SP':'RP',trajectory:p.ratings.power>=75?3:2,...structuredClone(p),active:true,adjusted45:true,team,id};
  });
 });
 v.eventSettings=s.eventSettings;
 const match={away:'ex0',home:'ex1',stage:'エキシビション',round:1};
 const slots=sides.map((side,i)=>{
  const team='ex'+i,custom=orders[i];
  if(custom){
   const l=v.lineups[team];
   l.order=custom.map(x=>x.pos);
   for(const {id,pos} of custom){
    if(pos==='P')l.rotation=[id];else l[pos]=id;
   }
  }
  const actual=selectLineup(v,team).slots;
  if(custom&&(custom.length!==9||actual.some((x,j)=>x.id!==custom[j].id||x.pos!==custom[j].pos)))throw Error('打順・先発投手を確認してください');
  return actual;
 });
 if(control===0||control===1)v.selected='ex'+control;
 return {v,match,slots,sides};
}
export function match53(s,a,b,archives,seed,orders){
 const {v,match,sides}=setup54(s,a,b,archives,seed,orders);
 return result54(simulateGame(v,match,0),sides);
}
export function result54(g,sides){
 verifyGame(g);
 const country=sides[g.winner]?.own?sides[1-g.winner].country:null;
 const loser=1-g.winner,club=sides[g.winner]?.own&&sides[loser].club;
 const offer=club?{key:club,ids:sides[loser].ps.filter((p,j)=>g.participants.includes('ex'+loser+'-'+j)).map(p=>p.id)}:null;
 return {g,country,offer};
}
export function invite53(s,country){
 if(!guests53.slice(1).includes(country))return false;
 const wins=s.exchange53?.year===s.year?s.exchange53.wins:[];
 if(wins.includes(country))return false;
 s.exchange53={year:s.year,wins:[...wins,country]};
 return true;
}
function arrival53(s){
 const invite=s.exchange53;
 delete s.exchange53;
 if(invite?.year!==s.year-1)return;
 const wins=guests53.slice(1).filter(n=>invite.wins?.includes(n));
 if(!wins.length)return;
 const seed=hash(s.seed+'/exchange/'+s.year),r=rng(seed),pick=a=>a[Math.floor(r()*a.length)];
 const country=pick(wins),idx=country==='アメリカ'?8:countries.indexOf(country);
 const p=makePlayer(school(s.selected),s.year,pick([0,1,2,3,4,5,6,7,12,13,14]),1,seed);
 const used=ownRoster(s);
 p.id=s.selected+'-Y'+s.year+'-22';
 p.number=23;while(used.some(q=>q.number===p.number))p.number++;
 p.name=teamNames41(s,idx).find(n=>!used.some(q=>q.name===n));
 p.country53=country;
 const role=['contact','field','arm','power','catch','speed','eye','', 'power'][idx];
 for(const k of AB){
  const value=(p.pitch?40:59)+Math.floor(r()*20)+(k===role?20:0);
  p.ratings[k]=value;p.potential[k]=Math.min(120,value+25+Math.floor(r()*14));
 }
 p.trajectory=p.ratings.power>=75?3:2;
 if(p.pitch){
  p.pitch={velocity:143+Math.floor(8*r()),control:66+Math.floor(17*r()),stamina:67+Math.floor(17*r()),break:13+Math.floor(6*r())};
  p.pitchPotential={velocity:160,control:110,stamina:110,break:28};
 }
 s.players[p.id]=p;
}

import {newState,newNPBState} from './engine.js?v=050';
const leagues53=new Map();
function league53(code){
 if(!leagues53.has(code))leagues53.set(code,code==='f'?newState():newNPBState());
 return leagues53.get(code);
}
export function clubs53(code){
 return league53(code).teams.map(t=>[code+t.id,t.name]);
}
function club53(key){
 const code=key[0];
 if(!['f','n'].includes(code))return;
 const v=league53(code),t=v.teams.find(t=>code+t.id===key);
 if(t)return {name:t.name,club:key,ps:Object.values(v.players).filter(p=>p.team===t.id&&p.active)};
}
export function sign53(s,offer){
 if(!offer?.ids.length)return false;
 const offers=s.offer53?.year===s.year?s.offer53.list:[];
 if(offers.some(x=>x.key===offer.key))return false;
 s.offer53={year:s.year,list:[...offers,offer]};
 return true;
}
function crossover53(s){
 const data=s.offer53;
 delete s.offer53;
 if(data?.year!==s.year-1)return;
 const taken=new Set(Object.values(s.players).map(p=>key51(p.identity||p.name)));
 const r=rng(hash(s.seed+'/cross/'+s.year));
 for(const offer of shuffle(data.list.slice(),r)){
  const t=club53(offer.key);
  if(!t)continue;
  const pool=t.ps.filter(p=>offer.ids.includes(p.id)&&!taken.has(key51(p.name)));
  if(!pool.length)continue;
  const q=pool[Math.floor(r()*pool.length)];
  const p=makePlayer(school(s.selected),s.year,q.pitch?12:0,1,s.seed);
  Object.assign(p,{id:s.selected+'-Y'+s.year+'-23',number:24,club53:t.name,star:offer.key[0]==='n'?'歴代プロ':'ファンタジー',name:q.name,identity:q.name,bats:q.bats,throws:q.throws,role:q.role,trajectory:q.trajectory,positions:{...q.positions},twoWay:!!q.pitch&&(!!q.twoWay||Object.keys(q.positions).length>0)});
  while(ownRoster(s).some(x=>x.number===p.number))p.number++;
  function copy(group,limits,raw){
   for(const [k,value] of Object.entries(raw)){
    group[k]=clamp(Math.round(value*(k==='velocity'?.95:.84)),1,ceiling(k));
    limits[k]=Math.min(ceiling(k),Math.max(value,group[k]+(k==='velocity'?11:k==='break'?9:28)));
   }
  }
  copy(p.ratings,p.potential,q.ratings);
  if(q.pitch)copy(p.pitch,p.pitchPotential,q.pitch);
  s.players[p.id]=p;return;
 }
}

// Career rolls use the same data and rule as the alumni register.
export function graduates55(s,year=s.year-1,id=s.selected){
 return s.graduates.filter(g=>g.year===year&&g.school===id);
}
export function pro55(g){return ['プロ野球選手','スター選手'].includes(job(g))}
function cheer55(s,id){
 (s.spirit55??={})[id]={year:s.year,left:4};
}
export function morale55(s,id=s.selected){
 const row=s.spirit55?.[id];
 return row?.year===s.year?row.left:0;
}
function title55(s,obs,events,tag){
 if(s.titleYear55===s.year||!obs.length)return false;
 const pro=obs.filter(p=>pro55(p)&&s.year-p.year>=2&&s.year-p.year<=18&&!p.rebornFrom);
 if(!pro.length)return false;
 const r=rng(hash([s.seed,s.selected,s.year,s.week,s.calendarWeek,tag,'title55'].join('/')));
 if(r()>=.09)return false;
 const ob=pro[Math.floor(r()*pro.length)];
 const titles=ob.pitch&&!ob.twoWay?['最多勝','最優秀防御率','最多奪三振']:['首位打者','本塁打王','打点王','盗塁王'];
 const award=titles[Math.floor(r()*titles.length)];
 (ob.titles55??=[]).push({year:s.year,award});
 s.titleYear55=s.year;
 cheer55(s,s.selected);
 dayRecord50(s,'プロの頂点へ',ob.name+'（'+ob.year+'年卒）が'+award+'を獲得！　先輩の快挙に部室が沸いた。全員の練習効率＋10％（次の4週）',null,events);
 return true;
}
