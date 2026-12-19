import {player49,text49,bindNames49,install49} from './names49.js?v=049';
import {skills45,effective45,pinOrder45} from './engine.js?v=050';
import {reel,practiceReel,gameReel,opening} from './cinema.js?v=0501';
import {banner,trainingBanner,matchBanner,isFinal,preview} from './highlights.js?v=050';
import {eventConfig,eventSettingsHTML,bindEventSettings,eventCards,rankEvents,gameCelebration,playEffect} from './chronicle-events.js?v=050';
import {mountLive,boxScore,lineupSummary} from './chronicle-ui.js?v=050';
import {schools} from './schools.js?v=030';import {rivalInfo,coachInfo,form,specialty,operate,traitHints,campCourses,campAvailable,runCamp,freshmanProfile,storyRates,createSchoolState,train,trainPeriod,trainingPlan,setTrainingPlan,trainingAptitude,startTournament,nextRound,nextYear,ownRoster,getSchool,renameOwnPlayer,migrateHiddenNames,migrateNewSchools,trainingSnapshot,migrateCalendar,dateLabel,trainingEnd,advanceAfterSummer,beginLive,finishLive,saveLineup,growthPhaseConfig,playerScore} from './school-engine.js?v=056';import {AB,POS_JP} from './roster.js?v=030';import {selectLineup,metrics,CODES} from './engine.js?v=050';
const KEY='koshien-chronicle-v1:'+location.pathname.replace(/index\.html$/,'');let s=null,tab='home',editId=null,potentialKey='contact';const app=document.querySelector('#app'),esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));const options=(arr,val)=>arr.map(([v,n])=>`<option value="${esc(v)}" ${v===val?'selected':''}>${esc(n)}</option>`).join('');const save=()=>localStorage.setItem(KEY,JSON.stringify({...s,teams:undefined}));const restore=x=>{if(x?.version!==1||!getSchool(x.selected)||!x.players||!Array.isArray(x.history)||!['training','local','national','done','summerDone','autumnLocal','regional','spring'].includes(x.phase))throw Error('保存形式が違います');const restored={...x,teams:schools};migrateHiddenNames(restored);migrateCalendar(restored);migrateNewSchools(restored);if(!restored.managers)spring32(restored,"restore");const cfg=restored.lineups?.[restored.selected];
 if(cfg?.order&&!cfg.pins45&&!restored.worldInput)lockTwoWay45(restored);
 if(restored.worldInput&&!restored.worldCup?.lesson50)restored.legacyLive50=true;return initCareer(restored);};try{let x=localStorage.getItem(KEY);if(x){s=restore(JSON.parse(x));if(JSON.stringify({...s,teams:undefined})!==x)save();}}catch(e){app.textContent='保存データ読み込み失敗：'+e.message;throw e;}
function setup(){document.body.classList.remove('practice-mode');app.innerHTML=`<section class="kc-intro">${banner({photo:'stadium',label:'高校野球  /  監督シミュレーション',title:'夏の頂点へ。',detail:'甲子園 CHRONICLE',tone:'gold'})}${guide("まずは学校を選んで監督就任","都道府県と学校を選択します。戦力が高いほど強い選手が集まります。就任後はまず総合練習を試しましょう。")}<label>都道府県<select id="pref">${options([...new Set(schools.map(x=>x.pref))].map(x=>[x,x]),'京都')}</select></label><label>学校<select id="school"></select></label><label><input type="checkbox" id="legends" checked> 歴代プロOBを初期選手に登場させる（一部校）</label>${admissionPick("boost")}<button id="pastHall">過去の監督記録</button><button id="start" class="primary">監督就任</button><p class="note">歴史的な校名・実績を参考にした架空の大会。現在の部員・実際の大会日程・選手能力ではありません。</p><p id="err"></p></section>`;const change=()=>{document.querySelector('#school').innerHTML=options(schools.filter(t=>t.pref===document.querySelector('#pref').value).map(t=>[t.id,t.name+'（戦力 '+t.power+'）']),schools.find(t=>t.name==='京都教育大学附属')?.id)};document.querySelector('#pref').onchange=change;change();document.querySelector('#pastHall').onclick=hall40;document.querySelector('#start').onclick=()=>act(()=>{s=createSchoolState(document.querySelector('#school').value,Date.now()>>>0,document.querySelector('#legends').checked,document.querySelector('#admit34').value);});}
const labels=['ミート','パワー','走力','肩力','守備','捕球','選球眼'];const phaseLabel=()=>s.phase==='training'?({summer:'春・夏前練習',autumn:'新チーム練習',winter:'冬の練習期間'}[s.season]):({local:'夏・地方予選',national:'夏・甲子園',summerDone:'夏大会終了',autumnLocal:'秋・都道府県大会',regional:'秋・地区大会',spring:'春・甲子園',done:s.season==='summer'?'夏大会終了':'春大会終了'}[s.phase]);const avg=v=>v===null?'—':v.toFixed(3).replace(/^0/,'');function act(fn){try{fn();save();render();}catch(e){(document.querySelector('#err')??app).textContent=e.message;}}
const skillNames={contact:'ミート',power:'パワー',speed:'走力',arm:'肩力',field:'守備',catch:'捕球',eye:'選球眼',velocity:'球速',control:'制球',stamina:'スタミナ',break:'変化量'};
const focusNames={contact:'ミート',power:'パワー',speed:'走塁',arm:'肩力',field:'守備',catch:'捕球',eye:'選球眼',pitch:'投球',all:'総合練習'};
const focusLabel=k=>k==='auto'?'おまかせ練習':focusNames[k]??skillNames[k]??k;
const fmt=n=>Number(n).toFixed(1), signed=n=>n>0?'+'+fmt(n):fmt(n), rank=n=>n>=90?'S':n>=80?'A':n>=70?'B':n>=60?'C':n>=50?'D':n>=40?'E':n>=30?'F':'G';
function metricCard(m){const min=m.key==='velocity'?100:0,max=m.key==='velocity'?170:m.key==='break'?30:120;const pct=n=>Math.max(0,Math.min(100,(n-min)/(max-min)*100));return `<div class="skill-card"><div class="skill-title"><b>${skillNames[m.key]}</b><span class="muted">${m.unit==='pt'?rank(m.current):m.unit}</span></div><div class="skill-values"><strong>${fmt(m.current)}</strong><span> / ${fmt(m.cap)}</span><b class="growth">残 +${fmt(m.headroom)}</b></div><div class="skill-track" aria-label="現在と潜在能力"><i class="skill-cap" style="width:${pct(m.cap)}%"></i><i class="skill-now" style="width:${pct(m.current)}%"></i></div></div>`;}
function practiceSound(r) {
  const config = eventConfig(s);
  if (r.events?.length || rankEvents(r).length || (config.effect === 'full' && r.phases?.some(p=>p.streak))) {
    playEffect(config);
  }
}
function phaseCards(r){const ps=r.phases??[];if(!ps.length||eventConfig(s).effect==='off')return '';const best={};for(const p of ps)if(p.streak>0&&(!best[p.id]||p.streak>best[p.id].streak))best[p.id]=p;const rows=Object.values(best).sort((a,b)=>b.streak-a.streak);return rows.length?`<div class="phase-banner ${eventConfig(s).effect==='full'?'phase-full':''}"><small>GROWTH PHASE</small><h3>成長期突入・継続</h3>${rows.map(p=>`<div><b>${name48(p)}</b>　${p.streak===1?'突入！':`最長 ${p.streak}週継続！`} <span>期待値×1.6</span></div>`).join('')}</div>`:'';}
function careerCards(graduated){const ps=graduated?[...s.graduates].reverse():ownRoster(s),l=graduated?null:selectLineup(s,s.selected,(s.starts?.[s.selected]??0)+1),stats=p=>graduated?p.stats:s.stats[p.id];if(!ps.length){popup('選手人生カード','<p>卒業生の記録はまだありません。</p>');return;}const card=p=>{p=effective45(p);const st=stats(p),practice=graduated?p.friendly:s.exhibition?.[p.id],b=st?.b??[],q=st?.p??[],m=metrics(st),v=p.score??playerScore(p),cohort=graduated?null:Object.values(s.players).filter(x=>x.grade===p.grade),cohortRank=graduated?p.cohortRank:1+cohort.filter(x=>playerScore(x)>v).length,cohortSize=graduated?p.cohortSize:cohort.length,hasPitch=!!p.pitch||q[0]>0,role=graduated?((b[0]??0)>(practice?.b[0]??0)||(q[0]??0)>(practice?.p[0]??0)?'公式戦出場':'公式戦出場なし'):(p.active===false?'引退済み':l.slots.some(x=>x.id===p.id)?'次戦スタメン候補':p.pitch?'投手・控え候補':'控え候補'),title=title46(p,b,q,m);return `<article class="career-card"><small>${graduated?'卒業記録':'在籍選手'} · ${esc(getSchool(p.school??s.selected).name)}</small><h2 class="title46 ${title[0]}">${title[1]}</h2><h3>${name48(p)}</h3><div class="career-score"><div><small>能力指数（ゲーム独自）</small><strong>${v}</strong></div><div><small>出場状況</small><b>${role}</b></div></div>${cohortSize?`<p class="career-rank">ゲーム内同学年 ${cohortSize.toLocaleString()}人中 <b>${cohortRank.toLocaleString()}位</b></p>`:''}<div class="career-skills">${AB.map(k=>`<div><span>${skillNames[k]}</span><i style="width:${Math.min(100,(p.ratings[k]??0)/120*100)}%"></i><b>${rank(p.ratings[k]??0)}${p.ratings[k]??'—'}</b></div>`).join('')}${p.pitch?`<p>球速 ${p.pitch.velocity} km/h・制球 ${p.pitch.control}・スタミナ ${p.pitch.stamina}・変化 ${p.pitch.break}</p>`:''}</div><div class="career-score"><div><small>通算打率 / 本塁打（練習試合含む）</small><b>${avg(m.avg)} / ${b[6]??0}</b><small>公式戦 ${(b[6]??0)-(practice?.b[6]??0)}本・練習試合 ${practice?.b[6]??0}本</small></div><div><small>打席 / 登板</small><b>${b[1]??0} / ${q[0]??0}</b></div></div>${hasPitch?`<p>勝利 ${q[11]??0} ・奪三振 ${q[7]??0} ・RA9 ${m.ra9==null?'—':m.ra9.toFixed(2)}</p>`:''}<small>${graduated?`第${p.year}年卒業 ・${esc(job(p))}`:`${p.grade}年 · ${p.growthPhase?`成長期 ${p.growthPhase}週継続中`:'通常期'}`} ${p.diamond?'・原石':''}${p.talent||p.talentEvent?'・天才型':''}</small><div>${skillTags45(p)}</div>${(p.titles55??[]).map(t=>'<div class="spirit55">'+esc(t.year)+'年目　'+esc(t.award)+'</div>').join('')}<details class="story46"><summary>性格・成長履歴（${p.stories?.length??0}件）</summary>${storyLines(p)}</details></article>`;};browseCards(ps,card,stats,graduated);}
function resultCard(r,latest){const changed=r.players.filter(p=>p.changes.some(c=>c.delta>0)).length;const top=[...r.metrics].filter(m=>m.delta>0.0001);const best=[...r.players].map(p=>({name:p.name,id:p.id,total:p.changes.reduce((a,c)=>a+Math.max(0,c.delta),0)})).sort((a,b)=>b.total-a.total)[0];return `<details class="training-result" ${latest?'open':''}><summary><b>${esc(r.date??`第${r.week}回`)}　${esc(focusLabel(r.focus))}${(r.weeks??1)>1?'・'+r.weeks+'週':''}</b><span class="growth">${changed}/${r.players.length}人 成長</span></summary><div class="result-body">${latest?trainingBanner(r,s):""}${(r.weeks??1)>1?`<p class="note">${r.weeks}週間・大成功 ${r.events.filter(e=>e.kind==='great').length}回・才能開花 ${r.events.filter(e=>e.kind==='awakening').length}回</p>${best?.total?`<div class="latest-summary"><span><small>期間内最多成長（能力値の増分合計）</small><b>${name48(best)}</b></span><b class="growth">+${best.total}</b></div>`:''}`:''}${phaseCards(r)}${eventCards([...(r.events??[]),...rankEvents(r)],s,latest)}<div class="delta-grid">${top.map(m=>`<div><small>${skillNames[m.key]}</small><b class="growth">${signed(m.delta)} ${m.unit}</b><small>${fmt(m.before)} → ${fmt(m.current)}</small></div>`).join('')||'<p>チーム平均に変化なし</p>'}</div><h4>選手別の成長結果</h4><div class="result-list">${r.players.map(p=>`<div class="result-player"><b>${name48(p)} <small>${p.grade}年</small></b><div class="chips">${p.changes.map(c=>`<span class="growth-chip">${skillNames[c.key]??esc(c.key)} ${c.before}→${c.after} <b>${c.delta>0?'+':''}${c.delta}</b></span>`).join('')||'<small>変化なし（成長抽選・上限）</small>'}</div></div>`).join('')}</div></div></details>`;}
const positions=['C','1B','2B','3B','SS','LF','CF','RF','P'];
const posBadge=pos=>`<span class="pos-badge pos-${pos==='C'?'catcher':pos==='P'?'pitcher':['LF','CF','RF'].includes(pos)?'outfield':'infield'}">${POS_JP[pos]??'投'}</span>`;
const mean=ms=>ms.length?ms.reduce((a,m)=>a+m.current,0)/ms.length:0;
const yearLog=()=> (s.trainingLog??[]).filter(x=>x.year===s.year).slice().reverse();
function popup(title,body,bind){document.querySelector('#uiDialog')?.remove();const d=document.createElement('dialog');d.id='uiDialog';d.innerHTML=`<div class="dialog-head"><h2>${title}</h2><button type="button" data-close aria-label="閉じる">×</button></div><div class="dialog-body">${body}</div>`;document.body.append(d);d.querySelector('[data-close]').onclick=()=>d.close();d.addEventListener('close',()=>{d.remove();document.querySelector('[data-popup="'+(d.dataset.kind??'')+'"]')?.focus();});d.showModal();bind?.(d);return d;}
function teamCards(snap){const field=snap.metrics.filter(m=>m.group==='field'),pitch=snap.metrics.filter(m=>m.group==='pitch');const v=mean(field),q=mean(pitch.filter(m=>['control','stamina'].includes(m.key)));return `<div class="mini-team"><div><small>野手総合</small><b>${rank(v)} ${fmt(v)}</b></div><div><small>投手基礎</small><b>${rank(q)} ${fmt(q)}</b></div></div>`;}
function potentialTable(){const snap=trainingSnapshot(s),isPitch=['velocity','control','stamina','break'].includes(potentialKey),group=snap.rows.filter(p=>isPitch?p.pitch:(!p.pitcher||p.twoWay)),val=p=>isPitch?p.pitch[potentialKey]:p.ratings[potentialKey],cap=p=>isPitch?p.pitchPotential[potentialKey]:p.potential[potentialKey];return `<table class="potential-table"><thead><tr><th>選手</th><th>年</th><th>現在</th><th>上限</th><th>残り</th></tr></thead><tbody>${group.sort((a,b)=>(cap(b)-val(b))-(cap(a)-val(a))).map(p=>`<tr><td>${name48(p)}</td><td>${p.grade}</td><td>${val(p)}</td><td>${cap(p)}</td><td class="growth">+${Math.max(0,cap(p)-val(p))}</td></tr>`).join('')}</tbody></table>`;}
function calendarBody(){return `<div class="calendar-track">${[['春練習',0],['夏予選',12],['夏甲子園',16],['新チーム',20],['秋大会',24],['冬練習',28],['春甲子園',44]].map(([n,w],i,a)=>`<span class="${s.calendarWeek>=w&&(i===a.length-1||s.calendarWeek<a[i+1][1])?'current':''}">${n}</span>`).join('')}</div><p>${dateLabel(s)}　${phaseLabel()}</p>${s.season==='winter'?`<p>春の選抜：${s.springField?.includes(s.selected)?'出場決定！':'選出外'}</p>`:''}`;}
function showInfo(kind){let d;if(kind==='team'){const snap=trainingSnapshot(s);d=popup('チーム力・伸びしろ',`${teamCards(snap)}<p class="note">現在値 / 潜在上限（平均）</p><div class="skill-grid">${snap.metrics.map(metricCard).join('')}</div>`);}else if(kind==='potential'){d=popup('選手別の伸びしろ',`<label>能力<select id="potentialKey">${options(Object.entries(skillNames),potentialKey)}</select></label><div class="scroll" id="potentialRows">${potentialTable()}</div><p class="note">潜在上限との差。卒業までの到達を保証しません。</p>`,d=>d.querySelector('#potentialKey').onchange=e=>{potentialKey=e.target.value;d.querySelector('#potentialRows').innerHTML=potentialTable();});}else if(kind==='result'){const log=yearLog();d=popup('育成結果・履歴',log.length?`<label>練習履歴<select id="resultPick">${options(log.map((r,i)=>[String(i),`${r.date??'第'+r.week+'回'} ${focusLabel(r.focus)}${(r.weeks??1)>1?'・'+r.weeks+'週':''}`]),'0')}</select></label><div id="resultDetail">${resultCard(log[0],true)}</div>`:'<p>まだ練習記録がありません。</p>',d=>{const pick=d.querySelector('#resultPick');if(pick)pick.onchange=()=>d.querySelector('#resultDetail').innerHTML=resultCard(log[Number(pick.value)],true);});}else if(kind==='calendar'){d=popup('年間日程',calendarBody());}else if(kind==='games'){d=popup('大会結果',s.log.slice().reverse().map(x=>`<div class="game ${x.own?'own':''}"><small>${esc(x.stage)}</small><br>${esc(x.a)} ${x.score.join(' − ')} ${esc(x.b)}</div>`).join('')||'<p>大会開始前</p>');}if(d){d.dataset.kind=kind;if(kind==='result'&&yearLog().length){repeatControl(d,yearLog()[0]);const pick=d.querySelector('#resultPick');pick?.addEventListener('change',()=>{const b=d.querySelector('#repeat33');if(b)b.hidden=pick.value!=='0'});}}}
function openTrainingPlan(){const remain=trainingEnd(s)-s.calendarWeek,plan=trainingPlan(s),roster=ownRoster(s).filter(p=>p.active),baseOpts=Object.entries(focusNames);let mode='batch';const d=popup('期間練習・個別指示',`<label>チーム重点<select id="planFocus">${options(baseOpts,plan.focus)}</select></label><div class="plan-shares"><label>チーム %<input type="number" id="planTeam" min="0" max="90" value="${plan.team}"></label><label>個人 %<input type="number" id="planIndividual" min="0" max="90" value="${plan.individual}"></label><label>基礎 %<output id="planBasic">${100-plan.team-plan.individual}</output></label></div><p class="note">個人未指定はチーム重点を継承。基礎は最低10%。指示は次回まで保存。</p><details><summary>選手別の重点指示（${roster.length}人）</summary><div class="plan-players">${roster.map(p=>`<label class="plan-row"><span><b>${name48(p)}</b> <small>${p.grade}年 ${p.pitch?'投':POS_JP[Object.keys(p.positions)[0]]??''}</small><small data-apt="${esc(p.id)}"></small></span><select data-plan-player="${esc(p.id)}">${options([['','チームに従う'],...baseOpts.filter(([k])=>k!=='pitch'||p.pitch),...(p.pitch?['velocity','control','stamina','break'].map(k=>[k,skillNames[k]]):[])],plan.players[p.id]??'')}</select></label>`).join('')}</div></details><hr><label>進め方<select id="planMode"><option value="batch">期間一括（90%）</option><option value="auto">おまかせ（60%・個別指示なし）</option></select></label><label>期間<select id="planWeeks">${options([...new Set([1,4,8,remain].filter(n=>n>0&&n<=remain))].map(n=>[String(n),n===remain?`${n}週・大会直前まで`:`${n}週`]),String(remain))}</select></label><div class="line-actions"><button id="planSave">指示のみ保存</button><button id="planRun" class="primary" ${remain<=0?'disabled':''}>練習開始</button></div><p class="line-error" id="planErr"></p>`);const $=id=>d.querySelector('#'+id);const read=()=>{const team=Number($('planTeam').value),individual=Number($('planIndividual').value);if(!Number.isInteger(team)||!Number.isInteger(individual)||team<0||individual<0||team+individual>90)throw Error('チーム＋個人は0～90%の整数にしてください');return {focus:$('planFocus').value,team,individual,players:Object.fromEntries([...d.querySelectorAll('[data-plan-player]')].map(x=>[x.dataset.planPlayer,x.value]).filter(x=>x[1]))};};const update=()=>{try{const v=read();$('planBasic').textContent=100-v.team-v.individual;$('planErr').textContent='';for(const p of roster){const f=v.players[p.id]??v.focus;const k=f==='pitch'?'control':f==='all'?null:f;const el=[...d.querySelectorAll('[data-apt]')].find(x=>x.dataset.apt===p.id);el.textContent=k?` 適性 ×${trainingAptitude(p,k).toFixed(2)}`:'';}}catch(e){$('planBasic').textContent='—';$('planErr').textContent=e.message;}};d.addEventListener('input',update);update();$('planSave').onclick=()=>{try{setTrainingPlan(s,read());save();d.close();render();}catch(e){$('planErr').textContent=e.message;}};$('planRun').onclick=()=>{try{const v=read();setTrainingPlan(s,v);const r=trainPeriod(s,Number($('planWeeks').value),$('planMode').value,v.focus,()=>remember('week'));save();d.close();render();practiceShow(r);}catch(e){$('planErr').textContent=e.message;}};}
function trainingPanel(){const snap=trainingSnapshot(s),field=snap.metrics.filter(m=>m.group==='field'),weak=[...field].sort((a,b)=>a.current-b.current).slice(0,2),last=yearLog()[0],training=s.phase==='training',remaining=trainingEnd(s)-s.calendarWeek;const changed=last?.players.filter(p=>p.changes.some(c=>c.delta>0)).length??0;const delta=last?.metrics.filter(m=>m.delta>0).sort((a,b)=>b.delta-a.delta).slice(0,2).map(m=>`${skillNames[m.key]} ${signed(m.delta)}`).join(' / ')??'';return `<section class="compact-practice" id="practicePanel"><div class="practice-side"><div class="panel-heading"><h2>チーム力</h2><small>${snap.rows.length}名</small></div>${teamCards(snap)}<div class="weak-line">弱点：${weak.map(m=>skillNames[m.key]+' '+fmt(m.current)).join(' / ')}</div><div class="info-actions"><button data-popup="team">能力・上限</button><button data-popup="potential">個人上限</button></div><button class="latest-summary" data-popup="result"><span><b>育成結果・履歴</b><small>${last?`${esc(focusLabel(last.focus))}　${changed}/${last.players.length}人成長`:'まだ練習記録なし'}</small></span><span><small class="growth">${delta||'詳細'}</small> ›</span></button><div class="info-actions"><button data-popup="calendar">年間日程</button><button data-popup="games">大会結果</button></div></div>${training?`<div class="practice-main"><div class="panel-heading"><h2>練習メニュー</h2><b class="tag">残り ${Math.max(0,remaining)}週</b></div><div class="practice-grid compact-grid">${Object.entries(focusNames).map(([k,n])=>{const m=field.find(x=>x.key===k);return `<button data-train="${k}" ${remaining<=0?'disabled':''}><b>${n}</b><small>${m?`${fmt(m.current)} / +${fmt(m.headroom)}`:k==='pitch'?'投手4項目':'全能力'}</small></button>`;}).join('')}</div><div class="training-foot"><button id="trainingPlan" title="期間練習・個別指示">期間・個別指示</button><button id="friendly34" ${remaining<=0?"disabled":""}>練習試合</button><button id="tournament" class="primary">${s.season==='summer'?'夏の大会へ':s.season==='autumn'?'秋の大会へ':'春の甲子園へ'}</button></div></div>`:''}</section>`;}
let split34='all',schoolStatMode='bat',schoolSort='default',schoolPeriod='career';function schoolStats(){const bat=schoolStatMode==='bat',year=schoolPeriod==='year',data=recordSplit(year&&s.yearStatsYear===s.year?s.yearStats??{}:year?{}:s.stats,year?s.exhibitionYear:s.exhibition,split34),keys=bat?['G','PA','H','HR','RBI','AVG','OBP','SLG','OPS','SB','SH']:['G','IP','W','L','SV','K','RA9','WHIP','K/9','BB/9','FIP'],labels=bat?['試合','打席','安打','本塁打','打点','打率','出塁率','長打率','OPS','盗塁','犠打']:['登板','投球回','勝','敗','セーブ','奪三振','9回失点','WHIP','奪三振率','与四球率','FIP(参考)'];const rows=ownRoster(s).filter(p=>data[p.id]&&(bat?data[p.id].b[1]>0:data[p.id].p[0]>0)).map(p=>{const st=data[p.id],m=metrics(st),b=st.b,q=st.p;return {p,values:bat?[b[0],b[1],b[3],b[6],b[11],m.avg,m.obp,m.slg,m.ops,b[13],b[17]??0]:[q[0],q[2]/3,q[11],q[12],q[13],q[7],m.ra9,m.whip,m.k9,m.bb9,m.fip]};});const ix=Math.max(0,keys.indexOf(schoolSort==='default'?(bat?'OPS':'IP'):schoolSort)),asc=['RA9','WHIP','BB/9','FIP'].includes(keys[ix]);rows.sort((a,b)=>a.values[ix]==null?b.values[ix]==null?0:1:b.values[ix]==null?-1:(asc?1:-1)*(a.values[ix]-b.values[ix]));const fl=(v,k)=>v==null?'—':k==='IP'?`${Math.floor(v)}.${Math.round((v-Math.floor(v))*3)}`:['AVG','OBP','SLG','OPS','RA9','WHIP','K/9','BB/9','FIP'].includes(k)?v.toFixed(['AVG','OBP','SLG','OPS'].includes(k)?3:2):v;return `<section class="school-stats"><h2>自校選手成績</h2><div class="bar">${[['all','合計'],['official','公式戦'],['practice','練習試合']].map(([v,n])=>`<button data-split="${v}" class="${split34===v?'primary':''}">${n}</button>`).join('')}</div><div class="bar"><button data-school-stat="bat" class="${bat?'primary':''}">野手</button><button data-school-stat="pitch" class="${!bat?'primary':''}">投手</button></div><div class="bar"><button data-school-period="career" class="${!year?'primary':''}">在学通算</button><button data-school-period="year" class="${year?'primary':''}">今年度</button></div><label>並べ替え<select id="schoolStatSort">${options([['default','標準'],...keys.map((k,i)=>[k,labels[i]])],keys.includes(schoolSort)?schoolSort:'default')}</select></label><p class="note">${year?(s.yearStatsYear!==s.year||s.yearStatsPartial?'更新後の年度成績のみ。過去分は通算に残ります。':'今年度の出場成績'):'現役・引退済みの在籍選手の通算。卒業生は記録室。'} 規定打席・投球回による除外なし。</p><div class="scroll"><table><tr><th>選手</th><th>学年</th>${labels.map(n=>`<th>${n}</th>`).join('')}</tr>${rows.map(({p,values})=>`<tr><td>${name48(p)}</td><td>${p.grade}</td>${values.map((v,i)=>`<td>${fl(v,keys[i])}</td>`).join('')}</tr>`).join('')}</table></div>${rows.length?'':'<p>対象成績なし</p>'}${s.lastBox?'<button id="statLastBox">最新試合の両校成績・ログ</button>':''}</section>`;}

function render(){if(!s){document.body.classList.remove('practice-mode');setup();return;}if(s.worldInput){app.innerHTML='<section><h2>代表戦 中断中</h2><p>やり直し不可。保存された場面から再開します。</p><button class="primary" id="resume40">試合を再開</button></section>';document.querySelector('#resume40').onclick=liveWorld40;return}let t=getSchool(s.selected);const standing=prestige(s);const compact=tab==='home'&&s.phase==='training';document.body.classList.toggle('practice-mode',tab==='home');let h=`<section class="school-heading ${eventConfig(s).effect==='full'?'kc-school':''}"><small>${esc(t.pref)} · ${dateLabel(s)} · ${phaseLabel()}</small><h1>${esc(t.name)} <button id="prestige34">${standing.label}　${standing.score} ›</button></h1>${brief()}<div class="tag">初期学校力 ${t.power}　史実春夏出場 ${t.appear??'未収録'}　優勝 ${t.champ??'未収録'}</div></section><div class="bar main-nav">${[['home','育成・大会'],['roster','選手・采配'],['stats','成績'],['history','記録室'],['settings','設定']].map(([v,n])=>`<button data-tab="${v}" class="${tab===v?'primary':''}">${n}</button>`).join('')}</div>`;
h+=pageGuide();if(tab==='home'){
 h+=advice();
 if(morale55(s))h+='<div class="spirit55">士気上昇！　全員の練習効率＋10％　残り'+morale55(s)+'週</div>';
 if(s.days50?.length){
  const day=s.days50.at(-1);
  h+='<details class="fold33 days50"><summary>白球ドラマ　'+esc(day.title)+' ›</summary>'+eventCards([...s.days50].reverse().map(e=>({...e,title:e.date+'　'+e.title})),s)+'</details>';
 }
 const sc=scouts48(s);
 h+='<button id="sc48">中学生スカウト　'+(sc.final?'入部決定':s.calendarWeek>=44?'3月・結果発表':sc.pool.length+'人　'+(sc.pick<0?'未指名':name48(sc.pool[sc.pick])))+' ›</button>';
 if(upcoming(s)||(worldStatus(s)&&!worldStatus(s).done))h+='<button id="opp46">対戦相手の能力</button>';
 const gaps=gaps40();
 if(s.phase==='training'||gaps.length)h+='<button id="quick40">'+(gaps.length?'適性不足 '+gaps.map(k=>POS_JP[k]).join('・')+'　':'')+'コンバート ›</button>';
}
if(tab==='home'&&meetMirai(s))h+='<button class="primary" id="mirai33">Dr.ミライが来訪中 › 手術の相談</button>';if(tab==='roster')h+='<button id="club" style="width:100%;min-height:32px;padding:5px;margin-bottom:5px">部室　注目選手・ライバル・転生・コンバート</button>';if(tab==='home'&&compact){h+=trainingPanel();}
if(tab==='home'&&afterLoss(s)){h+=recoveryPanel()+'<div class="bar"><button data-popup="games">大会結果</button><button data-popup="result">練習履歴</button>'+(s.lastBox?'<button id="lastBox">最新試合</button>':'')+'</div>';}else if(tab==='home'&&!compact){h+=`<section class="calendar"><h2>${dateLabel(s)}　${phaseLabel()}</h2><div class="calendar-track">${[['春練習',0],['夏予選',12],['夏甲子園',16],['秋大会',24],['冬練習',28],['春甲子園',44]].map(([n,w],i,a)=>`<span class="${s.calendarWeek>=w&&(i===a.length-1||s.calendarWeek<a[i+1][1])?'current':''}">${n}</span>`).join('')}</div>`;if(s.phase==='training')h+=`<p>${s.season==='winter'?`春の選抜：${s.springField?.includes(s.selected)?'出場決定！':'選出外（他校の結果を見届ける）'}`:'次の大会まで '+(trainingEnd(s)-s.calendarWeek)+'週'}</p><button class="primary" data-jump="practicePanel">練習へ</button>`;else if(campAvailable(s)){h+=campPanel();if(s.phase==='done'&&s.season==='winter')h+='<button id="nextYear">合宿せず3月末の進路選択へ</button>';}else if(s.phase==='summerDone'||s.phase==='done'){if(s.lastCamp?.year===s.year&&s.lastCamp.season===s.season)h+='<button id="campReview">合宿の成果</button>';h+=`<p>優勝：${esc(getSchool(s.champion)?.name??'—')}</p><p>${s.champion===s.selected?'全国制覇！':s.qualified?'甲子園出場':'出場ならず'}</p>${s.season==='summer'?worldPanel()+'<button class="primary" id="afterSummer">3年生引退・新チーム結成</button>':'<button class="primary" id="nextYear">3月末・留任／異動を選ぶ</button>'}`;}else{h+=`<p>${s.pending?'自校の試合：'+esc(getSchool(s.pending.away).name)+' vs '+esc(getSchool(s.pending.home).name):'大会進行中'}</p><div class="bar"><button class="primary" id="watchRound">${s.pending?'試合を再開（最初から）':'自校試合を1球采配'}</button><button id="round">高速進行</button></div>`;}h+='</section>';if(s.phase==='training')h+=trainingPanel();else h+=`<details><summary>チーム力・育成履歴</summary>${trainingPanel()}</details>`;if(s.last)h+=`<details><summary>最新試合　${esc(s.last.stage)}　${s.last.score.join(" − ")}</summary>${s.lastBox?'<button id="lastBox">両校の個人成績・打席ログ</button>':''}<div class="score">${esc(s.last.teams[0])} ${s.last.score.join(' − ')} ${esc(s.last.teams[1])}</div><div class="scroll"><table><tr><th>選手</th><th>打数</th><th>安打</th><th>本塁打</th><th>打点</th><th>投球回</th><th>奪三振</th></tr>${s.last.players.map(p=>`<tr><td>${name48(p)}</td><td>${p.b[2]}</td><td>${p.b[3]}</td><td>${p.b[6]}</td><td>${p.b[11]}</td><td>${Math.floor(p.p[2]/3)}.${p.p[2]%3}</td><td>${p.p[7]}</td></tr>`).join('')}</table></div></details>`;h+=`<details><summary>大会結果</summary><div class="scroll">${s.log.slice().reverse().map(x=>`<div class="game ${x.own?'own':''}"><small>${esc(x.stage)}</small><br>${esc(x.a)} ${x.score.join(' − ')} ${esc(x.b)}</div>`).join('')||'大会開始前'}</div></details>`;}
if(tab==='roster'){const ps=ownRoster(s).filter(p=>p.active),l=selectLineup(s,s.selected,(s.starts?.[s.selected]??0)+1);if(!ps.some(p=>p.id===editId))editId=ps[0]?.id??null;h+=lineupEditor(ps,l)+`<section><h2>選手名鑑</h2><div class="bar"><button id="skills45">特殊能力</button><button id="pitch34">投手能力一覧</button><button id="freshmen">新入部員紹介</button><button id="careerNow">選手の現在地・出場状況</button></div><details class="fold33"><summary>選手名を変更</summary><form id="nameForm"><label>編集する選手<select id="editPlayer">${options(ps.map(p=>[p.id,p.name+'（'+p.grade+'年）']),editId)}</select></label><label>選手名<input id="editName" type="text" maxlength="40" required value="${esc(s.players[editId]?.name??'')}" style="width:100%"></label><button class="primary" type="submit">選手名を保存</button><p class="note">名前のみ変更。能力・成績・選手IDは維持されます。</p></form></details><details class="fold33"><summary>全選手の能力一覧</summary>${slide46(ps)}</details></section>`;}
if(tab==='stats')h+=schoolStats();
if(tab==='history')h+=`<section><h2>記録室</h2><button class="primary" id="ex53">エキシビションマッチ</button><button id="teams46">歴代チームの保存・閲覧</button><button class="primary" id="hall40">トロフィー・全国制覇・歴代最高・全戦績</button><p class="note">初期化後も、このブラウザーに監督記録が残ります。端末変更時はバックアップを使用してください。</p><button id="careerCards">卒業生一覧・選手人生カード（${s.graduates.length}人）</button><p class="note">現在のプレイの全赴任校を対象に、卒業年度・成績・能力で並べ替えできます。</p></section>`;
if(tab==='settings')h+=tactics46()+`<section>${admissionPick(s.admission??'boost')}<small>変更は自動保存。次の4月から反映。転生予約とマネージャーは別枠です。</small><details class="fold33"><summary>演出モード・育成イベント</summary>${eventSettingsHTML(s,true)}</details><details class="fold33"><summary>成長期設定</summary><p class="note">1人・1週ごとの発生率。成長期は期待成長量1.6倍、翌週も継続することがあります。0%で停止。</p><label>突入率 %<input id="phaseStart" type="number" min="0" max="100" step="0.1" value="${growthPhaseConfig(s).start}"></label><label>継続率 %<input id="phaseContinue" type="number" min="0" max="100" step="0.1" value="${growthPhaseConfig(s).continue}"></label><button id="phaseSave">成長期設定を保存</button></details><details class="fold33"><summary>選手人生イベント</summary><p class="note">超覚醒は練習後0.2%、合宿後2%、試合後1%。全能力と上限＋5〜15（変化量換算）。週戻しと試合再挑戦は各年2回、直後のみ。画面再読込で戻れなくなります。</p><p class="note">1チーム・1週ごと。限界突破は上限到達済みの能力を再び伸ばせます。突破抽選に外れた週は成長の転機で能力＋1のチャンス。対象がいない場合は発生しません。</p>
<label>限界突破 % <input id="limitRate" type="number" min="0" max="100" value="${storyRates(s).limit}"></label>
<label>成長の転機 % <input id="turnRate" type="number" min="0" max="100" value="${storyRates(s).turn}"></label>
<label>性格イベント % <input id="traitRate" type="number" min="0" max="100" step="0.1" value="${storyRates(s).trait}"></label>
<p class="note">各校で週1回、他のイベントとは別に抽選。先発は次戦の予定で判定します。能力は上限まで＋1〜2。仲間との練習は各＋1。</p>
<details class="guide"><summary>性格別の発生条件と効果</summary>${Object.entries(traitHints).map(([trait,hint])=>`<p><b>${trait}</b>　${hint}</p>`).join('')}</details>
<button id="storySave">選手人生の設定を保存</button></details><h2>データ管理</h2><div class="bar"><button id="backup">バックアップ</button><button id="import">復元</button><button id="reset">初期化</button></div><input type="file" id="file" accept=".json" hidden><p class="note">端末内に保存。データ削除前にバックアップしてください。</p><p>学校実績：<a href="https://data-man.com/kokoyakyu/ranking/win-lose/team/total/champ/region/pref/">高校野球史 甲子園篇</a>。一部未収録は仮の学校力。</p></section>`;
app.innerHTML=h+`<p id="err"></p><footer>非公式・架空の野球シミュレーション。予選は収録校のみ。夏予選は架空校を含む16～32校、全国は夏47校・春32校の独自大会。実在人物・学校の現在の能力を表すものではありません。</footer>`;bindEventSettings(app,s,async x=>{const old=s.eventSettings;s.eventSettings=x;try{save();}catch(e){s.eventSettings=old;throw e;}},x=>showSamples(x));document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{tab=b.dataset.tab;render();});document.querySelectorAll('[data-train]').forEach(b=>b.onclick=()=>{if(b.isConnected)trainAgain(b.dataset.train);});document.querySelectorAll('[data-jump]').forEach(b=>b.onclick=()=>document.getElementById(b.dataset.jump)?.scrollIntoView({block:'start',behavior:'smooth'}));document.querySelectorAll('[data-popup]').forEach(b=>b.onclick=()=>showInfo(b.dataset.popup));const nameForm=document.querySelector('#nameForm');if(nameForm){const sel=document.querySelector('#editPlayer'),inp=document.querySelector('#editName');sel.onchange=()=>{editId=sel.value;inp.value=s.players[editId].name;};nameForm.onsubmit=e=>{e.preventDefault();try{editId=sel.value;renameOwnPlayer(s,editId,inp.value);save();render();document.querySelector('#err').textContent='選手名を保存しました。';}catch(e){document.querySelector('#err').textContent=e.message;}};}const on=(id,fn)=>{let b=document.querySelector('#'+id);if(b)b.onclick=fn;};on('club',clubRoom);
on('prestige34',()=>popup('学校ランク',`<h3>${standing.label}　${standing.score} / 100</h3><p>大会ごとに、その時点のランクで加減します。春の選抜外は秋のみ評価します。</p><table class="points56"><thead><tr><th>大会結果</th>${[...'FEDCBA'].map(x=>'<th>'+x+'</th>').join('')}</tr></thead><tbody>${results56.map(([label,...nums])=>'<tr><td>'+label+'</td>'+nums.map((n,i)=>'<td class="'+(standing.label[0]==='FEDCBA'[i]?'now56':'')+'">'+(n>0?'+':'')+n+'</td>').join('')+'</tr>').join('')}</tbody></table><p>F 弱小 → E 新興（48）→ D 中堅（55）→ C 有力（62）→ B 強豪（70）→ A 名門（80）</p><p>次の春の入部見込み　<b>${standing.intake}人</b>（現在の評価）<br>F〜D 6人 ／ C・B 7人 ／ A 8人</p><p>今の評価で迎える一般新入生は野手能力・制球・スタミナと上限に0〜＋${standing.bonus}。選手ごと・能力ごとに抽選し、球速・変化量は換算します。学校ランクを問わず伸びしろの大きい原石が入部することもあります。</p>`));
on('opp46',()=>{
 const m=upcoming(s);
 const {view,match}=m?{view:matchView(s,m),match:m}:worldSetup(s);
 const id=match.away===s.selected?match.home:match.away;
 popup(view.teams.find(t=>t.id===id).name+' ／ 選手能力',team46(Object.values(view.players).filter(p=>p.active&&p.team===id)));
});
on('teams46',shelf46);on('ex53',()=>exhibition53());
on('save46',()=>{const plan=Object.fromEntries(['bunt','steal','swing'].map(k=>[k,app.querySelector('#t46'+k).value]));act(()=>{s.tactics46=plan});if(!app.querySelector('#err')?.textContent)app.querySelector('#save46').textContent='保存しました'});
on('skills45',()=>popup('特殊能力',skillsPage45()));
app.querySelectorAll('[data-detail45]').forEach(b=>b.onclick=()=>{
 const p=effective45(s.players[b.dataset.detail45]);
 popup(name48(p),compact45([{id:p.id,pos:p.pitch?'P':Object.keys(p.positions)[0]}],false)+(p.pitch?pitcherTable([p]):'')+skillTags45(p)+storyLines(p));
});
on('pitch34',()=>popup('投手能力一覧',pitcherTable(ownRoster(s).filter(p=>p.active))));
on('friendly34',scheduleFriendly);
const admit=app.querySelector('#admit34');if(admit)admit.onchange=()=>act(()=>s.admission=admit.value);
app.querySelectorAll('[data-split]').forEach(b=>b.onclick=()=>{split34=b.dataset.split;render()});on('mirai33',miraiDialog);on('manager32',clubRoom);on('undo32',undo32);on('freshmen',freshmen);
on('campReview',campResult);
app.querySelectorAll('[data-camp]').forEach(button=>button.onclick=()=>{
  if(!button.isConnected||!campAvailable(s))return;
  const previous=s;
  try{
    s=structuredClone(previous);
    checkpoint=null;runCamp(s,button.dataset.camp);
    save();
  }catch(e){s=previous;document.querySelector('#err').textContent=e.message;return;}
  render();
  campResult();dayWindow501(s.lastCamp.events,"合宿の成果へ");
});
on('storySave',()=>{
  const [limit,turn,trait]=['limitRate','turnRate','traitRate'].map(id=>document.getElementById(id).valueAsNumber);
  if(![limit,turn,trait].every(x=>Number.isFinite(x)&&x>=0&&x<=100)){
    document.querySelector('#err').textContent='0〜100%を入力';return;
  }
  act(()=>{s.storyRates={limit,turn,trait};});
});
on('trainingPlan',()=>openTrainingPlan());on('careerCards',()=>careerCards(true));on('careerNow',()=>careerCards(false));on('phaseSave',()=>{const a=document.querySelector('#phaseStart'),b=document.querySelector('#phaseContinue');if(!a.value.trim()||!b.value.trim()||![+a.value,+b.value].every(v=>Number.isFinite(v)&&v>=0&&v<=100)){document.querySelector('#err').textContent='0〜100%を入力';return;}act(()=>{s.growthPhaseSettings={start:+a.value,continue:+b.value};});});on('tournament',()=>{const remaining=trainingEnd(s)-s.calendarWeek;if(remaining>0&&!confirm(`残り${remaining}週をおまかせ練習（60%）して大会へ進みますか？`))return;checkpoint=null;act(()=>startTournament(s));if(s.phase!=='training'){const next=()=>{if(remaining>0)practiceShow(s.trainingLog.at(-1))};notice56('training',next)}});on('round',()=>before55(()=>{
 const phase=s.phase;
 checkpoint=null;
 if(s.pending)return openLive(true);
 const old=s.lastBox?.id;
 remember('game');act(()=>nextRound(s));
 if(s.lastBox&&s.lastBox.id!==old)matchShow(true,phase);
 else {checkpoint=null;notice56(phase)}
}));
on('watchRound',()=>before55(()=>{
 const phase=s.phase;
 act(()=>nextRound(s,true));
 if(s.pending)reel(eventConfig(s),()=>opening([getSchool(s.pending.away).name,getSchool(s.pending.home).name],s.pending.stage),()=>openLive());
 else notice56(phase);
}));
on('worldOrder',openLineup);on('worldPlay',playInternational);
on('afterSummer',()=>{const w=worldStatus(s);if(w&&!w.done&&!confirm('残る代表戦を辞退して3年生を引退させますか？'))return;checkpoint=null;act(()=>advanceAfterSummer(s));if(s.baton&&eventConfig(s).effect!=='off')popup('先輩からの継承',eventCards([...new Set([s.baton,...(s.baton45??[])])],s,true));});on('sc48',()=>board48());on('nextYear',()=>scouts48(s).final?march40():board48());on('quick40',quick40);on('hall40',hall40);on('worldLive',liveWorld40);
on('editLineup',()=>openLineup());on('lastBox',()=>popup('最新試合詳細',growth32()+opponentPanel46(s.lastBox)+boxScore(s.lastBox)));on('statLastBox',()=>popup('最新試合詳細',opponentPanel46(s.lastBox)+boxScore(s.lastBox)));document.querySelectorAll('[data-school-stat]').forEach(b=>b.onclick=()=>{schoolStatMode=b.dataset.schoolStat;schoolSort='default';render();});document.querySelectorAll('[data-school-period]').forEach(b=>b.onclick=()=>{schoolPeriod=b.dataset.schoolPeriod;render();});if(document.querySelector('#schoolStatSort'))document.querySelector('#schoolStatSort').onchange=e=>{schoolSort=e.target.value;render();};on('backup',()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({...s,archives40:archives(false),teams46:read46()})],{type:'application/json'}));a.download=`Koshien-Y${s.year}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);});on('import',()=>document.querySelector('#file').click());const f=document.querySelector('#file');if(f)f.onchange=async()=>{try{let x=restore(JSON.parse(await f.files[0].text()));if(confirm('現在の保存を置き換えますか？'))act(()=>{preserve(x.archives40??[]);delete x.archives40;
 if(Array.isArray(x.teams46)){
  const existing=read46(),ids=new Set(existing.map(t=>t.id));
  const all=[...existing,...x.teams46.filter(t=>t&&Array.isArray(t.players)&&!ids.has(t.id))];
  if(all.length>10)throw Error('歴代チームが10枠を超えます。記録室で空きを作ってください。');
  write46(all);
 }
 delete x.teams46;checkpoint=null;s=x;localStorage.removeItem(KEY+':pitches')});}catch(e){(document.querySelector('#err')??app).textContent=e.message;}};on('reset',()=>{if(confirm('監督の戦績・歴代最高記録を残して、現在のゲームを初期化しますか？')){try{preserve()}catch(e){alert('記録の保存に失敗。初期化を中止します。'+e.message);return}localStorage.removeItem(KEY+':pitches');localStorage.removeItem(KEY);s=null;checkpoint=null;tab='home';setup();}});}
function lineupEditor(ps,l){const cfg=s.lineups[s.selected]??{};return `<section class="lineup-summary"><div class="panel-heading"><h2>スターティングオーダー</h2><button id="editLineup" class="primary">采配編集</button></div>${warning42(l.slots)}<details class="fold33"><summary>打順・守備・投手起用を見る</summary><small>選手をタップして能力を確認。数値は特殊能力込み。</small><div class="lineup-columns"><div>${compact45(l.slots,true)}</div><div class="pitch-summary"><b>投手起用</b><p>次の先発：${name48(s.players[l.starter])}</p><small>先発ローテーション</small><div>${(cfg.rotation??[]).map((id,i)=>`<div>${i+1}. ${player49(s.players[id],s.players[id]?.name??'—')}</div>`).join('')||'自動'}</div><small>中継ぎ・抑え</small><div>${(cfg.middle??[]).map(id=>player49(s.players[id],s.players[id]?.name??'—')).join('、')||'自動'}</div><div>抑え：${player49(s.players[cfg.closer],s.players[cfg.closer]?.name??'自動')}</div></div></div></details></section>`;}
function openLineup(){const ps=ownRoster(s).filter(p=>p.active),l=selectLineup(s,s.selected,(s.starts?.[s.selected]??0)+1),cfg=s.lineups[s.selected]??{},pitchers=ps.filter(p=>p.pitch),order=l.slots.map(x=>x.pos),opt=(players,v,auto='自動')=>options([['',auto],...players.map(p=>[p.id,`${p.name}（${p.grade}年）`])],v??'');const form=`<form id="lineupForm"><div class="line-tabs"><button type="button" class="primary" data-line-tab="board">オーダー</button><button type="button" data-line-tab="pitch">投手起用</button></div><div data-line-panel="board"><div class="cap35"><b>先発メンバー</b><button type="button" id="mode35">成績を見る</button></div><div id="grid35"></div><div id="info35"></div><div id="bench35"></div></div><div hidden>${positions.map(pos=>`${pos==='P'?'':`<select data-field="${pos}">${opt(ps,cfg[pos])}</select>`}<input data-order="${pos}" value="${order.indexOf(pos)+1}">`).join('')}</div><div data-line-panel="pitch" hidden><details class="fold33" open><summary>投手能力一覧</summary>${pitcherTable(ps)}</details><p class="note">球速 ／ 制球 ／ スタミナ ／ 変化量。空欄は自動。</p>${[['rotation','先発',6],['middle','中継',5]].map(([key,label,n])=>`<h3>${key==='rotation'?'先発ローテーション':'中継ぎ'}</h3><div class="pitch-grid">${Array.from({length:n},(_,i)=>`<label>${label}${i+1}<select data-${key}>${opt(pitchers,cfg[key]?.[i])}</select></label>`).join('')}</div>`).join('')}<label>抑え<select id="closer">${opt(pitchers,cfg.closer)}</select></label></div><p class="line-error" role="alert" id="lineError"></p><div class="line-actions"><button type="submit" class="primary">采配を保存</button><button type="button" id="autoLine">全て自動</button></div></form>`;popup('オーダー編成',form,d=>{const f=d.querySelector('form'),os=[...f.querySelectorAll('[data-order]')];pitchPaint40(f);f.addEventListener("change",()=>pitchPaint40(f));bindBoard(f,ps);os.forEach(el=>{el.dataset.previous=el.value;el.onchange=()=>{const other=os.find(x=>x!==el&&x.value===el.value);if(other){other.value=el.dataset.previous;other.dataset.previous=other.value;}el.dataset.previous=el.value;};});f.querySelectorAll('[data-line-tab]').forEach(b=>b.onclick=()=>{f.querySelectorAll('[data-line-tab]').forEach(x=>x.classList.toggle('primary',x===b));f.querySelectorAll('[data-line-panel]').forEach(x=>x.hidden=x.dataset.linePanel!==b.dataset.lineTab);});f.onsubmit=e=>{e.preventDefault();try{const ord=os.slice().sort((a,b)=>Number(a.value)-Number(b.value)).map(x=>x.dataset.order),field=Object.fromEntries([...f.querySelectorAll('[data-field]')].map(x=>[x.dataset.field,x.value])),rot=[...f.querySelectorAll('[data-rotation]')].map(x=>x.value).filter(Boolean),mid=[...f.querySelectorAll('[data-middle]')].map(x=>x.value).filter(Boolean);saveLineup(s,ord,field,rot,mid,f.querySelector('#closer').value);save();d.close();render();}catch(e){f.querySelector('#lineError').textContent=e.message;}};f.querySelector('#autoLine').onclick=()=>{if(!confirm('打順・守備・投手起用を自動選出に戻しますか？'))return;try{s.lineups[s.selected]={dh:'off'};syncConversion(s);save();d.close();render();}catch(e){f.querySelector('#lineError').textContent=e.message;}};});}
function showSchoolResult(){const g=s.lastBox;const d=popup(s.last.stage==='練習試合'?'練習試合の結果':'試合結果',(eventConfig(s).effect==='full'?matchBanner(g,s):gameCelebration(g,s))+'<div class="bar">'+undoControl('game')+'<button class="primary" id="confirm32">結果を確定して進む</button></div>'+growth32()+opponentPanel46(g)+boxScore(g));d.onclose=()=>{if(checkpoint?.kind==='game')checkpoint=null;};d.querySelector('#confirm32').onclick=()=>d.close();if(d.querySelector('#undo32'))d.querySelector('#undo32').onclick=undo32;if(g.winner!==null&&g.teams[g.winner]===s.selected)playEffect(eventConfig(s),isFinal(s)?'champion':'great');}
let disposeLive=null;function openLive(fast=false){document.body.classList.remove('practice-mode');app.innerHTML='<div id="sharedLive"></div>';disposeLive=mountLive(document.querySelector('#sharedLive'),{s:matchView(s,s.pending),match:s.pending,gen:beginLive(s),title:dateLabel(s)+'・'+s.pending.stage,onFinish:g=>{const phase=s.phase;remember('game');const result=finishLive(s,g);disposeLive=null;save();render();if(!result)document.querySelector('#err').textContent='延長12回引き分け。再試合へ進んでください。';else if(s.lastBox)matchShow(fast,phase);},onExit:()=>{disposeLive=null;render();},onError:e=>console.error(e)});if(fast)document.querySelector('#cuGame').click();}


function guide(tip, body) {
  return `<details class="guide"><summary>？　${tip}</summary><p>${body}</p></details>`;
}

function pageGuide() {
  const pages = {
    roster:['打順と先発を決めよう','「采配編集」で守備と打順、投手起用を設定し、保存します。二刀流は先発日も野手出場日も保存した打順を維持します。投手交代で登板中の投手と出場中の野手を入れ替えられます。「選手の現在地・出場状況」で選手の歩みを確認できます。'],
    stats:['成績を比べて次の先発を選ぼう','野手・投手と集計期間を選び、打率や奪三振で並べ替えます。公式戦に出た選手が対象です。起用の変更は「選手・采配」へ。'],
    history:['歴代大会と卒業生を振り返ろう','卒業後は「選手人生カード」で通算成績や成長の転機を確認できます。次の大会へは「育成・大会」へ戻ります。'],
    settings:['演出と育成の確率を調整しよう','各項目の保存ボタンで確定します。学校を変えるときはバックアップを保存し、初期化後に学校を選びます。'],
  };
  if (pages[tab]) return guide(...pages[tab]);
  if(afterLoss(s))return guide('次の大会へ向けて鍛えよう','練習を選ぶと自校だけが成長します。残り試合が終わると通常の日程へ戻ります。予選敗退時は最初の練習を選ぶ前に合宿も選べます。');
  if (campAvailable(s)) return guide('甲子園期間に新チームを鍛えよう','合宿の重点を選ぶと全国大会を最後まで進めます。合宿は大会ごとに1回。結果を確認したら世代交代へ進めます。');
  if (s.phase==='training') {
    const winter = s.season==='winter' ? (s.springField?.includes(s.selected)?'春の甲子園出場決定。':'春は選出外。冬練習の後に合宿ができます。') : '';
    return guide(winter + (s.calendarWeek>=trainingEnd(s)?'大会へ進もう':'練習を選んで1週進めよう'),
      '迷ったら「総合練習」。期間・個別指示でまとめて練習できます。手動100％、期間練習90％、大会へ直行すると残りは60％。才能開花は潜在上限を伸ばし、限界突破は既に上限に達した能力に新たな伸びしろを作ります。');
  }
  if(worldStatus(s)&&!worldStatus(s).done)return guide('夏の王者に代表戦の招待が届きました','3年生の引退前に挑戦できます。試合前にオーダーを確認しましょう。');
  if (s.phase==='summerDone'||s.phase==='done') return guide(s.phase==='summerDone'?'新チームを結成しよう':'卒業生を送り、新入生を迎えよう','大会結果を確認して下のボタンで次の時期へ。選手の歩みは選手人生カードに残ります。');

  return guide('1球采配か高速進行を選ぼう','自校の対戦を操作するなら1球采配。高速進行なら1ラウンドを自動で進めます。シードや他校の試合だけの回もあります。');
}

function campPanel() {
  return `<h3>${s.season==='summer'?'夏の予選敗退':'春の選抜外'}・強化合宿</h3>
    <p>1・2年生で2週間の集中練習。重点を選ぶと大会終了まで進みます。</p>
    <div class="bar">${Object.entries(campCourses).map(([id,c])=>
      `<button data-camp="${id}">${c.label}</button>`).join('')}</div>
    <p class="note">投手コースは二刀流を含む投手のみ。成長量は能力・適性・伸びしろで変わります。</p>`;
}

function campResult() {
  const {rows,label}=s.lastCamp;
  const count=rows.filter(p=>p.changes.length).length;
  const title=label+'合宿';
  const summary=`${rows.length}人参加・${count}人成長`;
  const head=eventConfig(s).effect==='full' ? banner({photo:'bench',label:'強化合宿 / 2週間',title,detail:summary,tone:'gold'}) : `<h3>${title}　${summary}</h3>`;
  popup('合宿の成果',head+eventCards(s.lastCamp.events,s,true)+rows.map(p=>`<div class="game"><b>${name48(p)}</b>　${p.changes.map(c=>skillNames[c.key]+' '+c.before+'→'+c.after).join(' ／ ')||'変化なし'}</div>`).join(''));
}

function freshmen() {
  const members=ownRoster(s).filter(p=>p.grade===1).sort((a,b)=>Number(!!b.talentEvent)-Number(!!a.talentEvent));
  const full=eventConfig(s).effect==='full';
  const pro=members.find(p=>p.club53);
  const guest=members.find(p=>p.country53);
  const talent=members.find(p=>p.talentEvent);
  const intro=full ? banner({photo:talent?'bat':'stadium',label:s.year+'年目  /  4月',title:talent?'天才現る':'新入部員',detail:talent?talent.name+' 入部！':members.length+'人が仲間に加わった',tone:talent?'prism':'gold'}) : '';
  popup('新入部員紹介・'+members.length+'人',intro+(pro?'<div class="letter53">✦ あの対戦相手が、新入生に！<br>'+esc(pro.club53)+'から '+name48(pro)+' が転生入部。</div>':'')+(guest?'<div class="letter53">✦ 海を越えて、入部！<br>'+esc(guest.country53)+'から '+name48(guest)+' がやってきた。<br>「あの試合を見て、このチームで戦いたいと思いました！」</div>':'')+paths48()+'<p class="note">得意分野は現在の能力、伸びやすさは練習適性から判定。個別指示の参考にしよう。</p>'+members.map(p=>{
    const f=freshmanProfile(p,s.seed);
    return `<div class="game"><small>#${p.number}</small> <b>${name48(p)}</b> ${p.country53?'留学生・'+esc(p.country53)+' ':''}${p.scoutRank?'推薦 '+p.scoutRank:''} ${p.star?'★ '+esc(p.star)+' ':p.rebornFrom?'★ 転生 ':''}${p.diamond?'◆ 原石・高潜在能力 ':''}${p.talentEvent?'★ 天才型 ':''}${[...(p.pitch?['P']:[]),...Object.keys(p.positions)].map(posBadge).join('')}　${f.personality}<br><small>${traitHints[f.personality]}</small>
    <br>得意　${skillNames[f.best]} ${f.value}${f.best==='velocity'?' km/h':''}　<span class="growth">練習適性　${skillNames[f.aptitude]} ×${trainingAptitude(p,f.aptitude).toFixed(2)}</span></div>`;
  }).join(''));
}

function storyLines(p) {
  const {personality}=freshmanProfile(p,s.seed);
  return `<p><b>${personality}</b>　${traitHints[personality]}</p>`+(p.stories??[]).map(e=>
    `<div class="game"><small>${esc(e.date)}</small><br>${e.trait?esc(e.trait)+' ／ ':''}${esc(e.story)}<br><b>${e.kind==='day50'?esc(e.title):`${e.kind==='limit'?'限界突破・上限 ':''}${esc(skillNames[e.key])}  ${e.before} → ${e.after}`}</b></div>`).join('');
}


function clubRoom() {
  const members=ownRoster(s).filter(p=>p.active);
  const rival=rivalInfo(s);
  const coach=coachInfo(s);
  const eligible=s.graduates.filter(g=>g.school===s.selected&&g.ratings && g.positions);
  const list=eligible.slice().reverse().map(g=>[g.id,g.year+'年卒 '+g.name+'・'+job(g)+'・'+skillNames[specialty(g)]]);
  const rows=members.map(p=>{
    const f=form(s,p);
    return `<div class="game">${name48(p)}　${f.label}　体力${f.energy}　練習 ×${f.factor.toFixed(2)}</div>`;
  }).join('');
  const body=`
    ${desk(members,rival,list)}<h3>他校のライバル</h3>
    ${rival?`<p>${name48(rival.actor)} 対 ${esc(getSchool(rival.other.team).name)}・${name48(rival.other)}</p>
    <p class="note">毎月第4週の練習で、両者に伸びしろがあれば能力が各＋1。引退後に新たな相手を探します。</p>`:''}
    <h3>卒業生の力</h3>
    ${s.baton?`<p>${esc(s.baton.story)} → ${text49(s.baton.name)}　${skillNames[s.baton.key]} ${s.baton.before}→${s.baton.after}</p>`:''}
    ${list.length?`<p class="note">OB来訪は練習期間中の4月・6月・12月・2月の第3週が候補。職業ごとに回復や技術指導。プロは全員に特訓。コーチは毎月第2週の練習で得意技を指導（＋1）。</p>
      <label>コーチ ${coach?'・'+player49(s.graduates.find(g=>g.id===s.coachId),coach.name):''}<select id="coachPick">${options([['','未就任'],...list],s.coachId??'')}</select></label>
      <button id="clubSave" class="primary">コーチを確定</button>`:'<p>最初の卒業後にコーチ就任が解放されます。</p>'}
    <h3>Dr.ミライ</h3><p class="note">練習で偶然遭遇すると、ホームで手術の相談ができます。年1回まで。</p>
    <h3>今週の調子と体力</h3>
    <p class="note">通常練習の成長期待値に反映。毎週の体力は手動−4、期間−2、おまかせ＋5。大会開始で全回復します。</p>
    ${rows}<p id="clubError" role="alert"></p>`;
  const d=popup('部室・世代のつながり',body);
  const q=id=>d.querySelector('#'+id);
  function commit(fn) {
    const before=s;
    try {
      s=structuredClone(before);
      const result=fn();
      save();
      d.close();
      render();
      return result;
    } catch(e) {
      s=before;
      q('clubError').textContent=e.message;
    }
  }
  bindDesk(d,q,commit);
  if(q('clubSave'))q('clubSave').onclick=()=>{
    if(commit(()=>{s.coachId=q('coachPick').value;return true;}))clubRoom();
  };

}


function practiceShow(r) {
  reel(eventConfig(s),()=>practiceReel(r,focusLabel(r.focus)),skipped=>{
    showInfo('result');
    practiceSound(r);
    if(!skipped&&r.mode==='manual'){
      const day=()=>dayWindow501(r.events,'練習結果へ');
      if(r.events?.some(e=>e.kind==='mirai'))cuts55([shot55('mirai55','特別遭遇','Dr.ミライ、現る','「君の限界を、確かめてみようか」','dark')],day);
      else day();
    }
    if(meetMirai(s)&&r.events?.some(e=>e.kind==='mirai')){
      const d=document.querySelector('#uiDialog'),b=document.createElement('button');
      b.id='meet33';b.textContent='Dr.ミライ出現！ 手術の話を聞く';b.onclick=miraiDialog;
      d.querySelector('.dialog-body').prepend(b);
    }
  });
}
function matchShow(fast,phase) {
  reel(eventConfig(s),()=>gameReel(s.lastBox,s,fast),skipped=>{
    notice56(phase,skip=>{
      showSchoolResult();
      if(!skipped&&!skip)dayWindow501(s.last?.growth?.events,'試合結果へ');
    });
  });
}
function showSamples(config) {
  preview(popup,config);
  const menu=document.querySelector('#uiDialog .kc-choices');
  if(!menu)return;
  const sample=document.createElement('button');
  sample.textContent='連続演出を体験';
  sample.onclick=()=>reel(config,()=>practiceReel({
    focus:'power',date:'夏の特訓',weeks:1,players:[],
    phases:[{name:'青葉 悠',streak:5}],
    events:[{kind:'limit',name:'青葉 悠',key:'power',before:90,after:96}]
  },'パワー'),()=>sample.focus());
  menu.prepend(sample);
  const demo=document.createElement('button');
  demo.textContent='白球ドラマ・名場面集';
  demo.onclick=()=>reel({...config,effect:'full'},()=>[
   shot55('rival55','宿命の対決','好敵手、再び','一球に、三年間を懸ける。','fire'),
   shot55('mirai55','特別遭遇','Dr.ミライ','「君の限界を、確かめてみようか」','dark'),
   shot55('stadium','甲子園　決勝','頂点まで、あと一勝','憧れた舞台の、最後の九回。'),
   shot55('win','甲子園優勝','全国制覇！','仲間と駆けた夏。','rainbow'),
   shot55('flag','春、そして夏','春夏連覇！','二つの季節を制した、ただ一校。','rainbow'),
   shot55('ace53','壮行試合','大学王者に挑め','日本　対　大学日本代表'),
   shot55('circle','世界大会','世界への挑戦','日の丸を胸に。'),
   shot55('usa55','世界大会　決勝','最後の壁','日本　対　アメリカ','fire'),
   shot55('win','世界大会　決勝','世界の頂点へ','アメリカ撃破','rainbow'),
   shot55('draft55','ドラフト会議','指名の瞬間','プロ入り決定！','rainbow')
  ].map(f=>({...f,ms:1500})),()=>demo.focus());
  menu.prepend(demo);
}

import {lockTwoWay45,manager,spring32,startConversions,cancelConversion,syncConversion,job} from './school-engine.js?v=056';
var checkpoint;
function remember(kind){
 checkpoint={kind,before:structuredClone(s)};
}
function left(kind){return Math.max(0,2-(s.retries?.[kind]??0))}
function undoControl(kind){
 if(!checkpoint||checkpoint.kind!==kind||checkpoint.before.year!==s.year||!left(kind))return '';
 return '<button id="undo32">'+(kind==='week'?'1週戻る':'もう一度挑戦する')+'（残り'+left(kind)+'回）</button>';
}
function undo32(){
 const {kind,before}=checkpoint;
 if(!left(kind)||!confirm('直前の'+(kind==='week'?'練習':'試合')+'前に戻します。以降の変更も取り消しますか？'))return;
 const old=s;
 try{
  s=structuredClone(before);
  s.retries={...old.retries,[kind]:(old.retries?.[kind]??0)+1};
  if(kind==='game'){
   if(s.phase==='training')s.serial++;else if(s.pending)s.pending.index=s.serial++;
   else {if(s.matchRetry)s.serial++;s.matchRetry=true;}
  }
  save();checkpoint=null;document.querySelector('#uiDialog')?.close();tab='home';render();
  if(kind==='game')popup('あの夏を、もう一度。','<p>試合前に戻りました。先発や打順を変更できます。</p><button id="retryOrder">オーダーを見直す</button>',d=>d.querySelector('button#retryOrder').onclick=()=>{d.close();openLineup()});
 }catch(e){s=old;alert(e.message)}
}
function portrait(style,size=48){
 const m=manager(s),extra=m.type>0&&m.type<4;
 return '<span role="img" aria-label="'+m.name+'" style="display:inline-block;flex:none;border-radius:50%;border:2px solid #e6ba64;width:'+size+'px;height:'+size+'px;background:url(./scenes/manager'+(extra?'s':'')+'.webp) '+(style*50)+'% '+(extra?(m.type-1)*50:m.type===4?100:0)+'% / 300% '+(extra?300:200)+'%"></span>';
}
function advice(){
 const m=manager(s),ps=ownRoster(s).filter(p=>p.active),turn=s.calendarWeek+s.log.length+s.year-1;
 const high=ps.filter(p=>form(s,p).label==='絶好調'),low=ps.filter(p=>form(s,p).label==='絶不調'),g=ps.find(p=>p.growthPhase);
 const text=[];
 if(gaps40().length)text.push('監督、'+gaps40().map(k=>POS_JP[k]).join('・')+'を守れる選手がいません。');
 const voices=[
 ['今日も声を出していきましょう！','ベンチからも盛り上げます！','みんな、いい声出てます！'],
 ['オーダー、見直してみますか？','相手の先発が気になりますね。','弱点はチーム力で確認できますよ。'],
 ['水分補給も忘れずに。','無理せず、ひと息入れましょう。','疲れている子は部室で確認できます。'],
 ['あと一本、打っていきましょう！','今日もコツコツ積み重ねましょう。','個人練習のメニュー、決めましたか？'],
 ['監督、今日は誰を伸ばします？','みんなの背中、私が押します！','今日も大きく伸びる予感！']];
 if(turn%3!==2)text.push(voices[m.type][Math.floor(turn/3)%3]);
 if(high.length)text.push(high[turn%high.length].name+'くんは絶好調！');
 if(low.length)text.splice(turn%3===1?0:text.length,0,low[turn%low.length].name+'くんは絶不調です。');
 if(g&&turn%3===1)text.unshift(g.name+'くん、成長期です！');
 if(s.phase!=='training'&&s.log.filter(x=>x.own).length&&s.log.at(-1)?.own)text.unshift(s.log.at(-1).winnerId===s.selected?'やりましたね、監督！':'悔しいですね。次に備えましょう。');
 if(s.phase!=='training'&&s.pending)text.unshift('監督、伝令は打席の初球に3回まで使えます！');
 if(afterLoss(s))text.unshift('悔しいですね。次に向けて練習しましょう！');
 if(!text.length)text.push(['今日は誰を鍛えますか？','監督、個人練習も見直してみましょう！','今日もグラウンドで待ってます！'][turn%3]);
 return '<button id="manager32" style="display:flex;width:100%;gap:10px;align-items:center;text-align:left;margin-bottom:4px;background:#fff9e9;color:#153952">'+portrait(s.art??2)+'<span><b>'+m.name+' ・ '+m.grade+'年　› 部室・育成設定</b><br>'+(report40()||text49(text.slice(0,2).join(' '),ps))+homeNote41()+'<br><small>試合中　'+esc(m.match)+'</small></span></button>'+undoControl('week');
}
function desk(members,rival,list){
 const m=manager(s),item=p=>[p.id,(p.star?'★ '+p.star+' ':'')+p.name+'（'+p.grade+'年） 総合'+playerScore(effective45(p))];
 
 const picks=members.slice().sort((a,b)=>Number(!!b.star)-Number(!!a.star)).map(item);
 return `<h3>マネージャー　${m.name}（${m.grade}年）</h3>
 <div style="display:flex;gap:4px">${['A 実写風','B アニメ','C 美麗'].map((v,i)=>`<button style="flex:1;padding:4px" class="${(s.art??2)===i?'primary':''}" data-art="${i}">${portrait(i,60)}<br>${v}</button>`).join('')}</div>
 <p class="note">${m.effect}。試合中は${m.match}。3年で交代します。かんなの所属校は${esc(getSchool(s.managers.kanna)?.name)}です。</p>
 <h3>注目選手とライバル</h3>
 <label>注目選手<select id="focus32">${options([['','指定なし'],...picks],s.focusId)}</select></label>
 <label>校内ライバル<select id="inside32">${options([['','指定なし'],...picks],s.inside)}</select></label>
 <div class="filter34"><label>地区<select id="region34"></select></label><label>都道府県<select id="pref34"></select></label></div>
 <label>並べ替え<select id="rivalSort"></select></label>
 <label>他校ライバル<select style="max-width:100%" id="outside32"></select></label><small>順位は全国の現役同学年内。★は転生・特殊選手。</small>
 <p class="note">注目選手は練習×1.2、投打＋4。校内の両者は練習×1.1、投打＋3。他校の両者は練習×1.05、直接対決で投打＋5。</p>
 <button id="saveFocus" class="primary">注目・ライバルを保存</button>
 <details><summary>全国の転生選手一覧</summary>${Object.values(s.players).filter(p=>p.star).map(p=>'<div class="game">'+esc(p.star)+'　'+name48(p)+'　'+esc(getSchool(p.team).name+' '+p.grade+'年')+'</div>').join('')}</details>
 <h3>コンバート</h3>
 <label>選手（【現在の適性】名前）<select id="convertId">${options(picks.map(([id])=>[id,candidate43(s.players[id])+(s.players[id].convert?' 習得中':'')+(s.players[id].star?' ★'+s.players[id].star:'')]),'')}</select></label>
 <label>追加する守備位置<select id="convertPos"></select></label>
 <p class="note">4週間の練習で習得。期間中は通常の練習効率が半分です。合宿では習得週数は進みません。</p>
 ${controls44('convert32')}
 <h3>転生予約</h3><label>在校生・卒業生<select id="rebirthPick">${options([['','登録なし'],...ownRoster(s).map(item),...list],s.rebirthId)}</select></label>
 <p class="note">予約は1人。卒業後の春に最終能力の90〜95％で入学。上限は維持し、旧版で上限記録がないOBは推定します。</p>
 <button id="reserve32">転生予約を保存</button>`;
}
function bindDesk(d,q,commit){rivalSearch(q,rivalInfo(s));
 const update=fn=>{if(commit(()=>{fn();return true}))clubRoom()};
 d.querySelectorAll('[data-art]').forEach(b=>b.onclick=()=>update(()=>s.art=+b.dataset.art));
 q('saveFocus').onclick=()=>{
  const id=q('focus32').value,inside=q('inside32').value,other=q('outside32').value;
  if(inside&&(!id||id===inside))return alert('注目選手と校内ライバルは別の選手を選んでください');
  update(()=>{s.focusId=id;s.inside=inside;s.rival={actor:id||rivalInfo(s)?.actor.id,other,manual:!!other};});
 };
 q('reserve32').onclick=()=>update(()=>s.rebirthId=q('rebirthPick').value);
 const refresh=()=>{
  const p=s.players[q('convertId').value];
  q('convertPos').innerHTML=options(['P','C','1B','2B','3B','SS','LF','CF','RF'].filter(k=>k==='P'?!p.pitch:!p.positions[k]).map(k=>[k,POS_JP[k]||'投']),'');
  q('convert32').disabled=!!p.convert||!q('convertPos').value;
 };
 q('convertId').onchange=refresh;refresh();preview42(q('convertId'));
 bind44(q('convertId'),q('convertPos'),q('convert32'),update);
}
function growth32(a=s.last?.growth,hero=null){
 if(!a)return '';
 const gains=a.changes.filter(x=>x.n>0).map(x=>name48(x)+' '+skillNames[x.k]+'＋'+x.n);
 return (hero?performance50(hero):a.mvp?'<p class="star46">★ 自校の活躍選手　'+player49(s.players[a.mvpId],a.mvp)+'</p>':'')+eventCards(a.events,s,true)+'<details open><summary>試合での成長</summary>'+(gains.join(' ／ ')||'通常の能力上昇なし')+'</details>';
}
import {afterLoss,meetMirai,recoveryPractice} from './school-engine.js?v=056';
function trainAgain(focus,mode='manual',weeks=1){
 const old=s,prior=checkpoint;
 let r;
 try{
  s=structuredClone(old);
  if(afterLoss(s)){
   remember('week');r=recoveryPractice(s,focus);
  }else if(mode==='manual'){
   remember('week');r=train(s,focus);
  }else{
   r=trainPeriod(s,weeks,mode,focus,()=>remember('week'));
  }
  save();
 }catch(e){s=old;checkpoint=prior;alert(e.message);return}
 document.querySelector('#uiDialog')?.close();
 render();notice56(old.phase,()=>practiceShow(r));
}
function repeatControl(d,r){
 const mode=r.mode??'manual',focus=mode==='auto'?'all':r.focus;
 const remaining=trainingEnd(s)-s.calendarWeek;
 const ok=r.recovery?afterLoss(s):s.phase==='training'&&remaining>0;
 if(!ok||!Object.hasOwn(focusNames,focus))return;
 const weeks=r.recovery?1:Math.min(remaining,r.weeks??1);
 const b=document.createElement('button');
 b.className='primary';b.id='repeat33';
 b.textContent='もう一度同じ練習（'+focusLabel(r.focus)+'・'+(r.recovery?'1回':weeks+'週')+'）';
 b.onclick=()=>{if(b.isConnected&&d.open)trainAgain(focus,mode,weeks)};
 d.querySelector('.dialog-body').prepend(b);
}
function miraiDialog(){
 if(meetMirai(s))cuts55([shot55('mirai55','特別遭遇','Dr.ミライ','「君の可能性、もう少し見てみようか」','dark')],operation55);
}
function operation55(){
 if(!meetMirai(s))return;
 const target=personal50(s);
 const players=ownRoster(s).filter(p=>(!target||p===target)&&p.active&&!(p.grade===3&&s.season==='summer'&&s.log.some(g=>g.own&&g.winnerId!==s.selected)));
 const d=popup('Dr.ミライ、現る！',banner({photo:'mirai55',label:'特別イベント',title:'才能の、その先へ。',detail:'「監督、ひとりだけ試してみませんか？」',tone:'prism'})+
 `<p>${target?name48(target)+' が直接誘われました。今回は本人限定です。':''}今年のチャンスは一度だけ。見送っても能力は下がりません。</p>
 <p><b>成功 40％</b>　現在能力と上限＋20（球速＋5km/h、変化量＋2。上限あり）<br><b>失敗 60％</b>　現在能力−5（変化量−1、下限あり）</p>
 <label>対象選手<select id="operationPick">${options(players.map(p=>[p.id,p.name+'・'+p.grade+'年 ／ 総合'+playerScore(effective45(p))]),'')}</select></label>
 <div class="bar"><button id="operate" class="primary">手術を受ける</button><button id="decline33">見送る</button></div><p class="note">×で保留。年度内にホームから再度開けます。</p>`);
 preview42(d.querySelector('#operationPick'));
 d.querySelector('#decline33').onclick=()=>{if(confirm('今年の手術を見送りますか？')){act(()=>s.mirai.open=false);d.close()}};
 d.querySelector('#operate').onclick=()=>{
  const id=d.querySelector('#operationPick').value;
  if(!id||!confirm(s.players[id].name+'に手術を実施しますか？'))return;
  const old=s,scoreBefore=playerScore(effective45(s.players[id]));let result;
  try{s=structuredClone(old);result=operate(s,id);save()}catch(e){s=old;alert(e.message);return}
  checkpoint=null;d.close();render();
  const title=result.success?'限界突破！':'手術失敗';
  popup(title,(eventConfig(s).effect==='full'?banner({photo:result.success?'flag':'sunset',label:'Dr.ミライ',title,detail:s.players[id].name,tone:result.success?'prism':'quiet'}):'')+
   '<p><b>'+name48(s.players[id])+'　総合 '+scoreBefore+' → '+playerScore(effective45(s.players[id]))+'</b>（特殊能力込み）</p>'+
   result.events.map(e=>`<div class="game">${skillNames[e.key]}　${e.before} → ${e.after}</div>`).join(''));
 };
}
function recoveryPanel(){
 return `<section class="rebuild"><h2>敗退後の練習</h2><small>${s.season==='summer'?'1・2年生':'現役部員'}で練習し、他校の試合を1ラウンド進めます。</small>
 <div class="practice-grid compact-grid">${Object.entries(focusNames).map(([id,name])=>`<button data-train="${id}">${name}</button>`).join('')}</div>
 <button id="round">練習せず進める</button>${campAvailable(s)?'<details><summary>練習の代わりに合宿する</summary>'+campPanel()+'</details>':''}</section>`;
}import {regionOf,prestige,friendly,recordSplit} from './school-engine.js?v=056';
function statValue(p,key,st){
 const m=metrics(st);
 return ({score:p.score??playerScore(p),hr:st?.b[6]??0,avg:m.avg,hit:st?.b[3]??0,rbi:st?.b[11]??0,win:st?.p[11]??0,k:st?.p[7]??0,ra:m.ra9})[key]??p.ratings?.[key]??p.pitch?.[key]??null;
}
function browseCards(ps,card,stats,graduated){
 const year=p=>graduated?p.year:s.year-p.grade+1;
 const years=[...new Set(ps.map(year))].sort((a,b)=>b-a);
 const sorts=[['default','登録順'],['new','年度が新しい順'],['old','年度が古い順'],['score','総合能力'],['hr','本塁打'],['avg','打率'],['hit','安打'],['rbi','打点'],['win','勝利'],['k','奪三振'],['ra','9回失点が少ない順'],...Object.entries(skillNames)];
 popup('選手人生カード',`<div class="filter34"><label>${graduated?'卒業年度':'入学年度'}<select id="year34">${options([['','全年度'],...years.map(y=>[String(y),y>0?y+'年目':'就任前 '+(1-y)+'年'])],'')}</select></label>
 <label>並べ替え<select id="sort34">${options(sorts,'default')}</select></label></div>
 <label>選手<select id="careerPick"></select></label><div id="careerCard"></div><small>通算は練習試合込み。能力はゲーム内査定です。</small>`,d=>{
  const q=id=>d.querySelector('#'+id),pick=q('careerPick');
  function update(){
   const y=q('year34').value,k=q('sort34').value;
   const value=p=>statValue(p,k,stats(p));
   const list=ps.filter(p=>!y||year(p)===+y);
   if(k!=='default')list.sort((a,b)=>k==='new'?year(b)-year(a):k==='old'?year(a)-year(b):value(a)==null?Number(value(b)!=null):value(b)==null?-1:(value(b)-value(a))*(k==='ra'?-1:1));
   pick.rows49=list;pick.innerHTML=options(list.map((p,i)=>[String(i),p.name+(graduated?' ／ '+getSchool(p.school).name:'')+' ・ '+(graduated?p.year+'年卒':p.grade+'年')+(value(p)==null?'':' ／ '+(k==='avg'?avg(value(p)):k==='ra'?value(p).toFixed(2):value(p)))]),'0');
   pick.onchange=()=>q('careerCard').innerHTML=card(list[+pick.value]);pick.onchange();
  }
  q('year34').onchange=q('sort34').onchange=update;update();
 });
}
function rivalSearch(q,rival){
 const all=Object.values(s.players).filter(p=>p.active);
 const counts=new Map();
 for(const p of all){
  const v=playerScore(p),k=p.grade+'/'+v;
  if(!counts.has(k))counts.set(k,1+all.filter(x=>x.grade===p.grade&&playerScore(x)>v).length);
 }
 const rankOf=p=>counts.get(p.grade+'/'+playerScore(p)),name=p=>getSchool(p.team);
 const inside=q('inside32');
 for(const option of inside.options){
  const p=s.players[option.value];
  if(p)option.textContent=p.name+' '+p.grade+'年 ／ 総合'+playerScore(p)+'・同学年'+rankOf(p)+'位'+(p.star?' ★':'');
 }
 inside.closest('label').insertAdjacentHTML('afterend','<small>順位は全国の現役同学年内（基礎能力）</small>');
 const outside=all.filter(p=>p.team!==s.selected);
 const region=q('region34'),pref=q('pref34'),sort=q('rivalSort'),pick=q('outside32');
 const choices=(arr,title)=>options([['',title],...[...new Set(arr)].map(t=>[t,t])],'');
 region.innerHTML=choices(schools.map(t=>regionOf(t.id)),'全地区');
 sort.innerHTML=options([['star','見送り・特殊・転生優先'],['region','地区順'],['pref','都道府県順'],['score','総合能力順'],['rank','同学年全国順位'],...Object.entries(skillNames)],'star');
 const cmp=(a,b)=>schools.indexOf(name(a))-schools.indexOf(name(b));
 let target=s.rival?.manual&&rival?.other.id===s.rival.other?s.rival.other:'';
 function refresh(){
  const key=sort.value;
  const list=outside.filter(p=>(!region.value||regionOf(p.team)===region.value)&&(!pref.value||name(p).pref===pref.value));
  const val=p=>key==='star'?(p.scoutedBy===s.selected?3:p.star?2:p.hidden?1:0):statValue(p,key)??-1;
  list.sort((a,b)=>key==='rank'?rankOf(a)-rankOf(b):key==='pref'?cmp(a,b):key==='region'?regionOf(a.team).localeCompare(regionOf(b.team),'ja')||cmp(a,b):val(b)-val(a)||rankOf(a)-rankOf(b));
  pick.innerHTML=options([['','自動選出'],...list.map(p=>[p.id,(p.scoutedBy===s.selected?'見送り '+p.scoutRank+'・':p.star||p.hidden?'★ ':'')+p.name+' '+p.grade+'年・'+rankOf(p)+'位 ／ '+(skillNames[key]?skillNames[key]+(statValue(p,key)??'—'):'総合'+playerScore(p))+' ／ '+name(p).pref+' '+name(p).name])],target);
 }
 function change(){pref.innerHTML=choices(schools.filter(t=>!region.value||regionOf(t.id)===region.value).map(t=>t.pref),'全都道府県');refresh()}
 region.onchange=change;pref.onchange=sort.onchange=refresh;pick.onchange=()=>target=pick.value;change();
}
function chip42(n,score=n){return '<i class="chip40 grade'+rank(score)+'">'+n+'</i>'}
function pitching42(q){
 return chip42(q.velocity,(q.velocity-100)*2)+chip42(q.control)+chip42(q.stamina)+chip42(q.break,q.break*4);
}
function pitcherTable(ps){
 return '<div class="pitch42"><div><b>投手</b><b>球速</b><b>制球</b><b>スタミナ</b><b>変化量</b></div>'+
 ps.filter(p=>p.pitch).map(effective45).sort((a,b)=>b.pitch.velocity-a.pitch.velocity).map(p=>'<div><b>'+name48(p)+' <small>'+p.grade+'年</small></b>'+pitching42(p.pitch)+'</div>').join('')+'</div><small>球速順（km/h）・二刀流と特殊能力補正を含む</small>';
}
function candidate43(p){
 const current=positions.filter(k=>fits42(p,k)).map(k=>POS_JP[k]).join('・');
 return '【'+(current||'なし')+'】'+p.name+'（'+p.grade+'年）';
}
function preview42(sel){
 const box=document.createElement('div');
 box.className='preview42';sel.closest('label').after(box);
 function paint(){
  const p=effective45(s.players[sel.value]);
  if(!p){box.textContent='対象選手がいません';return}
  const badges=positions.filter(k=>fits42(p,k)).map(posBadge).join(' ');
  const group=(keys,values)=>'<div style="--cols:'+keys.length+'">'+keys.map(k=>'<span>'+skillNames[k]+'</span>').join('')+values+'</div>';
  box.innerHTML='<b>'+name48(p)+'　'+p.grade+'年</b>　'+(badges||'適性なし')+
   (sel.id==='operationPick'?'<p style="margin:4px 0"><b>総合 '+playerScore(p)+'</b>　基礎 '+playerScore(s.players[p.id])+' ／ 総合は特殊能力込み</p>':'')+
   group(AB,AB.map(k=>chip42(p.ratings[k])).join(''))+
   (p.pitch?group(['velocity','control','stamina','break'],pitching42(p.pitch)):'')+skillTags45(p);
 }
 sel.addEventListener('change',paint);paint();return paint;
}
function fits42(p,k){return !!(k==='P'?p.pitch:p.positions[k])}
function warning42(slots){
 const names=slots.filter(x=>!fits42(s.players[x.id],x.pos)).map(x=>POS_JP[x.pos]+' '+name48(s.players[x.id]));
 return names.length?'<div class="warning42">！適性外　'+names.join(' ／ ')+'</div>':'';
}
function scheduleFriendly(){
 const list=schools.filter(t=>t.id!==s.selected);
 popup('練習試合を申し込む',`<p>小さな球場で本塁打の抽選確率が1.1倍。練習1週を使って高速試合を行います。公式戦の大会結果や学校ランクには影響しません。試合後の成長と通算成績に反映されます。</p>
 <div class="filter34"><label>地区<select id="friendArea">${options([['','全国'],...areaNames.map(x=>[x,x])],'')}</select></label><label>並べ替え<select id="friendSort"><option value="area">地域順</option><option value="down">戦力の高い順</option><option value="up">戦力の低い順</option></select></label></div><label>対戦校<select id="opp34">${options(list.map(t=>[t.id,t.pref+'・'+t.name+' ／ 学校力 '+t.power]),list.find(t=>t.pref===getSchool(s.selected).pref)?.id)}</select></label>
 <details id="friend46"><summary>相手の選手能力</summary><div></div></details><button id="play34" class="primary">現在のオーダーで対戦</button>`,d=>{friendFilters(d,list);
 const fold=d.querySelector('#friend46');
 const show=()=>{if(fold.open)fold.querySelector('div').innerHTML=team46(Object.values(s.players).filter(p=>p.team===d.querySelector('#opp34').value&&p.active))};
 fold.ontoggle=show;d.addEventListener('change',show);
 d.querySelector('#play34').onclick=()=>before55(()=>{
  const old=s,prev=checkpoint;
  try{
   remember('game');s=structuredClone(s);friendly(s,d.querySelector('#opp34').value);save();
  }catch(e){s=old;checkpoint=prev;alert(e.message);return}
  d.close();render();matchShow(true);
 },{away:s.selected,home:d.querySelector('#opp34').value,stage:'練習試合'})});
}

function admissionPick(v){
 return `<label>自校への特別入学<select id="admit34">${options([['boost','優遇あり（毎春 約33％）'],['normal','優遇なし（10％）'],['off','自校への自動転生なし']],v)}</select></label>`;
}
import {worldStatus,playWorld,prepareWorld50,personal50} from './school-engine.js?v=056';
function worldPanel(){
 const w=worldStatus(s);
 if(!w)return '';
 const caption=w.done?(w.champion?'世界制覇！':'代表戦終了'):['壮行試合','世界大会 1回戦','世界大会 準々決勝','世界大会 準決勝','決勝 ／ 世界最強への挑戦'][w.step];
 const next=w.step===0?'大学日本代表':w.step===4?'アメリカ':w.field[1];
 return `<section class="world35"><small>JAPAN　／　夏の王者限定</small><h2>${caption}</h2>
 ${w.done?'':`<p>日本代表　対　<b>${next}</b></p>${w.lesson50?.step===w.step?'<div class="lesson50">試合前イベント済み　'+esc(w.lesson50.story)+'</div>':'<p class="note">試合開始前に相手の練習を見学。全員が成長します。</p>'}<p class="note">${!w.step?'壮行試合の勝敗にかかわらず世界大会へ。':'負けたら終了。'}全試合やり直し不可</p><div class="bar"><button id="worldOrder">采配編集</button><button class="primary" id="worldLive">1球采配</button><button id="worldPlay">高速試合</button></div>`}
 <details><summary>代表戦の記録・組み合わせ</summary>${worldResults(w.games)}
 ${!w.done&&w.step<4?w.field.map((v,i)=>i%2?'':`<p>${v} − ${w.field[i+1]}</p>`).join(''):''}
 <small>8か国の勝者が決勝シードのアメリカに挑戦。代表戦は学校の通算成績・評判に含みません。</small></details></section>`;
}
function worldResults(games){
 return games.map(x=>`<div class="game">${esc(x.stage)}　${x.won?'○':'●'} ${x.score.join(' − ')}　${esc(x.rival)}${x.hero50?performance50(x.hero50):''}${x.lesson50?'<br><small>'+esc(x.lesson50)+'</small>':''}${x.others.map(o=>'<br><small>'+esc(o.a+' '+(o.score?.join(' − ')??'対')+' '+o.b+'　勝者 '+o.winner)+'</small>').join('')}</div>`).join('');
}
function performance50(p){
 const {b,q}={b:p.b,q:p.p};
 const stats=[b[1]&&b[2]+'打数'+b[3]+'安打 '+b[6]+'本塁打 '+b[11]+'打点 '+b[13]+'盗塁',q[0]&&Math.floor(q[2]/3)+(q[2]%3?'と'+q[2]%3+'/3':'')+'回 '+q[7]+'奪三振 '+q[8]+'失点'].filter(Boolean);
 return '<p class="star46">★ 自校の活躍選手　'+name48(p)+'<br>'+stats.join('<br>')+'</p>';
}
function previewWorld50(start){
 const w=worldStatus(s);
 if(!w||w.done||s.worldInput||w.lesson50?.step===w.step)return false;
 const old=s;
 try{
  s=structuredClone(old);const lesson=prepareWorld50(s);
  save();checkpoint=null;render();
  const usa=lesson.rival==='アメリカ',college=lesson.rival==='大学日本代表';
  const show=()=>{const d=popup('試合前イベント', (eventConfig(s).effect==='off'?'':banner({photo:'circle',label:lesson.rival+'戦 ／ 試合前',title:'世界から学べ！',detail:'チーム全体が成長',tone:'gold'}))+
   '<div class="lesson50">'+esc(lesson.story)+'</div><p>この試合から反映され、帰校後も残ります。</p><div class="bar"><button id="adjust50">オーダー確認</button><button class="primary" id="begin50">試合へ進む</button></div>');
  d.querySelector('#begin50').onclick=()=>{d.close();start()};
  d.querySelector('#adjust50').onclick=()=>{d.close();openLineup()}};
  cuts55([shot55(usa?'usa55':college?'ace53':'circle',college?'壮行試合':usa?'世界大会　決勝':'世界大会',usa?'最後の壁':college?'大学王者に挑め':'世界への挑戦','日本　対　'+lesson.rival,usa?'fire':'gold')],show);
 }catch(e){s=old;render();alert(e.message)}
 return true;
}
function playInternational(){
 if(previewWorld50(playInternational))return;
 if(!confirm('一発勝負です。結果はすぐに保存されます。試合を始めますか？'))return;
 const old=s;let result;
 try{
  s=structuredClone(old);result=playWorld(s);save();checkpoint=null;
 }catch(e){s=old;alert(e.message);return}
 showInternational(result);
}
function showInternational(result){
 render();
 const {g,stage,won,champion}=result;
 const view={...s,last:{stage}};
 const title=champion?'世界制覇！':stage.includes('壮行')?'壮行試合終了':won?'次戦進出！':'世界への挑戦、終了';
 const done=()=>popup(title,banner({photo:won?'flag':'sunset',label:stage,title,detail:g.teamNames.join(' 対 ')+'　'+g.score.join(' − '),tone:champion?'prism':won?'gold':'quiet'})+growth32(g.growth46,s.worldCup.games.at(-1).hero50)+opponentPanel46(g)+boxScore(g));
 reel(eventConfig(s),()=>gameReel(g,view,true),skip=>champion&&!skip?cuts55([shot55('win','世界大会　決勝','世界の頂点へ','アメリカ撃破　'+g.score.join(' − '),'rainbow')],done):done());
}
function bindBoard(f,ps){
 const grid=f.querySelector('#grid35'),info=f.querySelector('#info35');
 let reserve46='',selected='',guard='',mode='skill',repin=false,lastPins={};
 const el=pos=>f.querySelector('[data-order="'+pos+'"]');
 function refresh(){
  const rows=[...f.querySelectorAll('[data-order]')].sort((a,b)=>+a.value-+b.value);
  const field=Object.fromEntries([...f.querySelectorAll('[data-field]')].map(x=>[x.dataset.field,x.value]));
  const cfg={dh:'off',...field,rotation:[...f.querySelectorAll('[data-rotation]')].map(x=>x.value).filter(Boolean),middle:[...f.querySelectorAll('[data-middle]')].map(x=>x.value).filter(Boolean),closer:f.querySelector('#closer').value};
  cfg.cover45=s.lineups[s.selected]?.cover45;const lineup=selectLineup({...s,lineups:{...s.lineups,[s.selected]:cfg}},s.selected,(s.starts[s.selected]??0)+1);
  const at=pos=>s.players[lineup.slots.find(y=>y.pos===pos)?.id];
  if(repin){
   const ordered=rows.map(x=>at(x.dataset.order));
   pinOrder45(ordered,lastPins);
   ordered.forEach((p,i)=>el(lineup.slots.find(y=>y.id===p.id).pos).value=i+1);
   rows.sort((a,b)=>+a.value-+b.value);repin=false;
  }
  lastPins=Object.fromEntries(rows.map((x,i)=>[at(x.dataset.order),i]).filter(([p])=>p.pitch&&(p.twoWay||Object.keys(p.positions).length)).map(([p,i])=>[p.id,i]));
  const line=(p,pos,n,bench=false)=>{
   p=effective45(p);
   const st=s.stats[p.id],m=metrics(st);
   const skill=AB.map(k=>`<i class="grade${rank(p.ratings[k])}">${p.ratings[k]}</i>`).join('');
   const stat=`<span>${avg(m.avg)}</span><span>${st?.b[6]??0}</span><span>${st?.b[11]??0}</span><span>${st?.b[13]??0}</span>`;
   return `<button type="button" class="unit35 ${!fits42(p,pos)?'unfit42':''} ${!bench&&pos===selected?'picked35':''} ${!bench&&pos===guard?'guard43':''}" ${bench?'data-sub="'+esc(p.id)+'"':'data-slot="'+pos+'"'}><span>${n}</span>${posBadge(pos)}<strong>${name48(p)}<small>${p.grade}年</small></strong>${mode==='skill'?skill:stat}</button>`;
  };
  grid.className=mode==='skill'?'':'stat35';
  grid.innerHTML='<div class="unit35 head35"><span>打</span><span>守</span><span>選手</span>'+(mode==='skill'?['ミ','パ','走','肩','守','捕','眼']:['打率','本','点','盗']).map(k=>'<span>'+k+'</span>').join('')+'</div>'+rows.map(x=>line(at(x.dataset.order),x.dataset.order,x.value)).join('');
  grid.insertAdjacentHTML('beforeend',warning42(lineup.slots));
  const p=selected&&at(selected);
  const reserves=ps.filter(x=>!lineup.slots.some(y=>y.id===x.id)&&(selected!=='P'||x.pitch)).sort((a,b)=>selected?Number(fits42(b,selected))-Number(fits42(a,selected)):0);
  info.innerHTML=p?`<b>${name48(p)}</b>　${[...(p.pitch?['P']:[]),...Object.keys(p.positions)].map(posBadge).join('')}<br>打率 ${avg(metrics(s.stats[p.id]).avg)}　${s.stats[p.id]?.b[6]??0}本　${s.stats[p.id]?.b[11]??0}打点　${form(s,p).label}`:'名前を2人タップで打順交換。守備マークを2つタップで守備交換。控えと先発はどちらからでも交代可。二刀流は保存した打順を維持。適性外は保存で自動コンバート（4週・練習効率半減）。';
  if(p)info.innerHTML+=skillTags45(p)+(p.pitch&&(p.twoWay||Object.keys(p.positions).length)?'<br>二刀流 ／ 保存時の打順を固定':'');
  if(reserve46){
   const candidate=s.players[reserve46];
   info.innerHTML='<b>'+name48(candidate)+'</b>　交代するスタメンをタップ。同じ控えで解除。';
  }
  if(guard){
   const field=f.querySelector('[data-field="'+guard+'"]');
   info.innerHTML='<b>'+POS_JP[guard]+' '+name48(at(guard))+'</b>　交換する守備マークをタップ。同じマークで解除。';
   if(field?.value){
    info.insertAdjacentHTML('beforeend',' <button type="button" id="auto43">この位置を自動に戻す</button>');
    info.querySelector('#auto43').onclick=()=>{field.value='';guard='';refresh()};
   }
  }
  const bench=f.querySelector('#bench35');
  bench.className=grid.className;
  bench.innerHTML='<small>'+(selected?'交代候補（'+POS_JP[selected]+'）'+(selected==='P'?'投手のみ':'　！適性外も起用可'):'控え選手')+'</small>'+reserves.map(x=>line(x,selected||(x.pitch?'P':Object.keys(x.positions)[0]),'控',true)).join('')+(reserves.length?'':'<p>該当なし。詳細設定で守備や投手起用を変更できます。</p>');
  const switches=selected?lineup.slots.filter(x=>x.pos!==selected&&(selected==='P'?at(x.pos).pitch:x.pos==='P'&&p.pitch&&(at('P').twoWay||Object.keys(at('P').positions).length))):[];
  if(switches.length)bench.insertAdjacentHTML('afterbegin','<small>出場中の二刀流・守備交換（打順維持）</small>'+switches.map(x=>line(at(x.pos),selected,POS_JP[x.pos],true)).join(''));
  for(const b of bench.querySelectorAll('[data-sub]'))if(b.dataset.sub===reserve46)b.classList.add('chosen46');
  grid.querySelectorAll('[data-slot]').forEach(b=>b.onclick=e=>{
   const pos=b.dataset.slot;
   if(reserve46){
    if(pos==='P'&&!s.players[reserve46].pitch){info.textContent='投手能力が必要です。別のスタメンを選択してください。';return}
    assign42(f,pos,reserve46);reserve46='';f.dispatchEvent(new Event('change'));return
   }
   if(e.target.closest('.pos-badge')){
    selected='';
    if(!guard||guard===pos){guard=guard?'':pos;refresh();return}
    const from=guard,p=at(from),q=at(pos);
    if((pos==='P'&&!p.pitch)||(from==='P'&&!q.pitch)){
     info.textContent='投手能力がある選手だけが登板できます。別の守備マークを選んでください。';return
    }
    assign42(f,from,q.id);assign42(f,pos,p.id);
    const x=el(from),y=el(pos);
    [x.value,y.value]=[y.value,x.value];x.dataset.previous=x.value;y.dataset.previous=y.value;
    guard='';f.dispatchEvent(new Event('change'));return
   }
   guard='';
   if(selected&&pos!==selected){
    const x=el(selected),y=el(pos);[x.value,y.value]=[y.value,x.value];x.dataset.previous=x.value;y.dataset.previous=y.value;selected='';
   }else selected=selected?'':pos;
   refresh();
  });
  bench.querySelectorAll('[data-sub]').forEach(b=>b.onclick=()=>{
   if(!selected){guard='';reserve46=reserve46===b.dataset.sub?'':b.dataset.sub;refresh();return}
   const id=b.dataset.sub;
   const onField=lineup.slots.find(x=>x.id===id);
   if(onField){
    guard=selected;
    grid.querySelector('[data-slot="'+onField.pos+'"] .pos-badge').click();
    return;
   }
   assign42(f,selected,id);
   selected='';f.dispatchEvent(new Event('change'));
  });
 }
 f.querySelector('#mode35').onclick=e=>{mode=mode==='skill'?'stats':'skill';e.target.textContent=mode==='skill'?'成績を見る':'能力を見る';refresh()};
 f.addEventListener('change',e=>{guard='';reserve46='';repin=e.target.matches('[data-rotation],[data-middle],#closer');refresh()});refresh();
}
import {initCareer,offers,worldLive,worldSetup,matchView,upcoming,analysis40,summerSize} from './school-engine.js?v=056';
const pastKey=KEY+':hall40';
const areaNames=['北海道','東北','関東','東京','北信越','東海','近畿','中国','四国','九州'];
function area40(id){
 const t=getSchool(id);
 return t.pref==='東京'?'東京':regionOf(id)==='関東・東京'?'関東':regionOf(id);
}
function medalRows(x){
 const h=x.history.slice();
 if(x.qualified&&['national','spring'].includes(x.phase)&&!h.some(y=>y.year===x.year&&y.season===x.season))
  h.push({year:x.year,season:x.season,qualified:true,school:x.selected,ownWins:x.log.filter(g=>g.winnerId===x.selected).length,champion:'開催中'});
 return h;
}
function counts40(rows){
 return ['winter','summer'].map(k=>{
  const h=rows.filter(x=>x.season===k);
  return [h.filter(x=>x.qualified||x.ownChampion).length,h.filter(x=>x.ownChampion).length];
 });
}
function brief(){
 const posts=s.posts,years=s.year-posts.at(-1).from+1;
 const [p,u]=counts40(medalRows(s).filter(x=>x.school===s.selected));
 return `<div class="brief40">監督${s.year}年目 · 赴任${years}年目　春 出場${p[0]} 優勝${p[1]}　夏 出場${u[0]} 優勝${u[1]}</div>`;
}
function archive(){
 const ps=[...s.graduates,...Object.values(s.players).filter(p=>p.team===s.selected||s.stats[p.id])];
 const best={};
 for(const p of ps){
  const st=p.stats??s.stats[p.id],b=st?.b??[],q=st?.p??[],v=p.score??playerScore(p);
  const values={'打率（30打数以上）':b[2]>=30?b[3]/b[2]:0,'本塁打':b[6],'安打':b[3],'打点':b[11],'盗塁':b[13],'勝利':q[11],'奪三振':q[7],'球速':p.pitch?.velocity,'総合能力':v,'二刀流（投打平均）':p.twoWay&&p.pitch?Math.round((AB.reduce((n,k)=>n+p.ratings[k],0)/7+((p.pitch.velocity-100)*2+p.pitch.control+p.pitch.stamina+p.pitch.break*4)/4)/2):0};
  for(const [k,n] of Object.entries(values))if(n>0&&(!best[k]||n>best[k].n))best[k]={n,name:p.name,positions:p.positions,pitch:!!p.pitch,school:p.school??p.team??s.selected,year:p.year??s.year};
 }
 return {id:s.careerId,history:medalRows(s),best,posts:s.posts,year:s.year,top:s.topFour,win:s.officialWins>0||s.log.some(g=>g.own&&g.winnerId===s.selected)};
}
function archives(current=true){
 const stored=JSON.parse(localStorage.getItem(pastKey)||'[]');
 return current&&s?[...stored.filter(x=>x.id!==s.careerId),archive()]:stored;
}
function preserve(extra=[]){
 const map=new Map([...extra,...archives()].map(x=>[x.id,x]));
 localStorage.setItem(pastKey,JSON.stringify([...map.values()]));
}
function hall40(){
 const all=archives(),rows=all.flatMap(r=>r.history),wins=rows.filter(h=>h.ownChampion&&h.season!=='autumn');
 const areas=new Set(wins.map(h=>area40(h.school))),prefs=new Set(wins.map(h=>getSchool(h.school).pref));
 const world=rows.flatMap(h=>h.international??[]);
 const streak=(season,year)=>all.some(r=>r.history.some(x=>x.ownChampion&&x.season==='summer'&&r.history.some(y=>y.ownChampion&&y.season===season&&y.school===x.school&&y.year===x.year+year)));
 const trophies=[
 ['公式戦初勝利',all.some(x=>x.win)||rows.some(h=>h.ownWins>0)],['甲子園出場',rows.some(h=>h.season!=='autumn'&&h.qualified)],['甲子園ベスト4',wins.length||all.some(x=>x.top)],
 ['春の王者',wins.some(h=>h.season==='winter')],['夏の王者',wins.some(h=>h.season==='summer')],['春夏連覇',streak('winter',-1)],['夏連覇',streak('summer',1)],
 ['弱小から頂点へ',wins.some(h=>getSchool(h.school).power<48)],['大学日本代表撃破',world.some(g=>g.won&&g.rival==='大学日本代表')],['世界制覇',world.some(g=>g.won&&g.rival==='アメリカ')],
 ['全10地区で甲子園優勝',areas.size===10],['47都道府県で甲子園優勝',prefs.size===47]];
 const best={};
 for(const a of all)for(const [k,v] of Object.entries(a.best))if(!best[k]||best[k].n<v.n)best[k]=v;
 const areaTable=(list,filter)=>'<table><tr><th>地域</th><th>春出場</th><th>優勝</th><th>夏出場</th><th>優勝</th></tr>'+list.map(n=>{
  const [p,u]=counts40(rows.filter(h=>filter(h.school)===n));
  return '<tr><td>'+esc(n)+(p[1]+u[1]?' 🏆':'')+'</td>'+[...p,...u].map(v=>'<td>'+v+'</td>').join('')+'</tr>';
 }).join('')+'</table>';
 popup('監督の記録室',`<div class="bar"><button id="cup40">トロフィー</button><button id="map40">全国制覇</button><button id="best40">歴代最高</button><button id="past40">全戦績</button></div><div id="hallContent"></div>`,d=>{
  const q=id=>d.querySelector('#'+id),show=html=>q('hallContent').innerHTML=html;
  q('cup40').onclick=()=>show('<h3>獲得 '+trophies.filter(x=>x[1]).length+' / '+trophies.length+'</h3>'+trophies.map(([n,v])=>'<div class="game">'+(v?'🏆 ':'◇ ')+n+'</div>').join(''));
  q('map40').onclick=()=>show('<h3>優勝 '+areas.size+' / 10地区　'+prefs.size+' / 47都道府県</h3><div class="scroll">'+areaTable(areaNames,area40)+'</div><details><summary>都道府県別</summary><div class="scroll">'+areaTable([...new Set(schools.map(t=>t.pref))],id=>getSchool(id).pref)+'</div></details>');
  q('best40').onclick=()=>show('<p>練習試合を含む在学通算</p>'+Object.entries(best).map(([k,v])=>`<div class="game"><small>${esc(k)}</small><br><b>${player49(v)}　${Number.isInteger(v.n)?v.n:v.n.toFixed(3)}</b>　${esc(getSchool(v.school)?.name)}・${v.year}年目</div>`).join(''));
  q('past40').onclick=()=>show(all.slice().reverse().map((r,i)=>`<details class="fold33" ${!i?'open':''}><summary>第${all.length-i}期　${r.year}年 ／ ${r.posts.map(p=>esc(getSchool(p.id).name)).join(' → ')}</summary>${r.history.slice().reverse().map(h=>`<div class="game">${h.year}年目 ${({summer:'夏',autumn:'秋',winter:'春'})[h.season]}　${esc(getSchool(h.school).name)}<br>${h.ownChampion?'優勝':h.qualified?'代表選出':'予選敗退'}・${h.ownWins}勝 ／ 優勝 ${esc(h.champion)}${h.international?worldResults(h.international):''}</div>`).join('')}</details>`).join('')||'まだ大会記録がありません');
  q('cup40').click();
 });
}
function march40(){
 const offers40=offers(s);
 const d=popup('3月末・監督の進路',`${marchReserve41()}<h3>来年度のオファー</h3>${offers40.map(t=>`<button data-offer="${t.id}">${esc(t.name)}　${prestige(s,t.id).label}</button>`).join('')||'今年はオファーがありません。'}<label>自由に赴任先を選ぶ<select id="job40">${options([[s.selected,'留任 ／ '+getSchool(s.selected).name],...schools.filter(t=>t.id!==s.selected).map(t=>[t.id,t.pref+' '+t.name+' '+prestige(s,t.id).label])],s.selected)}</select></label><p class="note">卒業と同時に異動します。前任校の部員と評判は残ります。監督の育成指示とコーチは異動先で設定してください。</p><button class="primary" id="sign40">この学校で4月を迎える</button>`);
 const pick=d.querySelector('#job40');
 d.querySelector("#sign40").insertAdjacentHTML("afterend",'<button id="retire55">監督勇退・戦歴を振り返る</button><small>セーブを残し、上映後も続投できます。</small>');d.querySelector("#retire55").onclick=credits55;
 d.querySelectorAll('[data-offer]').forEach(b=>b.onclick=()=>pick.value=b.dataset.offer);
 d.querySelector('#sign40').onclick=()=>{
  if(pick.value!==s.selected&&!confirm(getSchool(pick.value).name+'に赴任しますか？'))return;
  const old=s;
  try{s=structuredClone(old);const reserve=d.querySelector('#marchReserve');if(reserve)s.rebirthId=reserve.value;nextYear(s,pick.value);save();checkpoint=null;d.close();tab='home';render();graduation55(old.year,old.selected,()=>{if(eventConfig(s).effect!=='off'||ownRoster(s).some(p=>p.grade===1&&(p.country53||p.club53))){freshmen();if(eventConfig(s).effect!=='off')playEffect(eventConfig(s))}})}
  catch(e){s=old;alert(e.message)}
 };
}
function report40(){
 let view=s,m=upcoming(s);
 if(m)view=matchView(s,m);
 else if(worldStatus(s)&&!worldStatus(s).done){const ctx=worldSetup(s);view=ctx.view;m=ctx.match}
 if(!m)return '';
 const id=m.away===s.selected?m.home:m.away,t=view.teams.find(t=>t.id===id),a=analysis40(view,id),p=a.best;
 const former=s.posts.some(x=>x.id===id);
 const intro=m.stage.includes('壮行')?'大学代表の速球に振り遅れないで！ ':m.stage.includes('世界大会')?(t.name==='アメリカ'?'決勝です。最強の相手に挑みましょう！ ':a.pitch>a.hit?'投手力が高い相手。好球を待ちましょう。 ':'強打に注意。先頭打者を抑えましょう！ '):'';
 return text49(intro+(former?'前任校との対戦です！ ':'')+(s.rival?.other===p.id?'ライバルに注意！ ':'')+t.name+(t.fictional?'（架空）':'')+'　総合'+rank(a.power)+a.power+' ／ 打'+rank(a.hit)+' 投'+rank(a.pitch)+' 守'+rank(a.field)+' 走'+rank(a.speed)+'　注目は'+p.name+'（'+(p.pitch?p.pitch.velocity+'km/h':'ミート'+p.ratings.contact+'・パワー'+p.ratings.power)+'）です。',[p]);
}
function gaps40(){
 const members=ownRoster(s).filter(p=>p.active);
 return positions.filter(k=>!members.some(p=>k==='P'?p.pitch:p.positions[k]));
}
function controls44(id){
 const running=ownRoster(s).filter(p=>p.active&&p.convert);
 return '<div class="plans44"><div data-list></div><div class="bar"><button type="button" data-add>＋ まとめて選ぶ</button><button type="button" class="primary" id="'+id+'">コンバート開始</button></div>'+
 (running.length?'<b>習得中　'+running.length+'人</b>'+running.map(p=>'<div class="row44"><span>'+(p.convert.auto?'自動 ':'')+name48(p)+' → '+POS_JP[p.convert.pos]+'　残り'+p.convert.left+'週</span><button type="button" data-cancel="'+esc(p.id)+'">キャンセル</button></div>').join(''):'')+
 '<small>適性外の配置で自動開始。自動分は配置を外すと終了。手動指定が優先です。</small></div>';
}
function bind44(sel,pos,start,commit){
 const root=start.closest('.plans44'),list=root.querySelector('[data-list]'),add=root.querySelector('[data-add]');
 const plans=new Map();
 const valid=()=>sel.value&&pos.value&&!s.players[sel.value]?.convert&&!plans.has(sel.value);
 function draw(){
  list.innerHTML=plans.size?'<small>追加した選手だけが対象です。</small>'+[...plans].map(([id,k])=>'<div class="row44"><span>'+name48(s.players[id])+' → '+POS_JP[k]+'</span><button type="button" data-drop="'+esc(id)+'">外す</button></div>').join(''):'';
  list.querySelectorAll('[data-drop]').forEach(b=>b.onclick=()=>{plans.delete(b.dataset.drop);draw()});
  add.disabled=!valid();
  add.textContent=plans.size?'＋ リストに追加':'＋ まとめて選ぶ';
  start.disabled=!plans.size&&!valid();
  start.textContent=plans.size?plans.size+'人で開始':'コンバート開始';
 }
 add.onclick=()=>{if(valid()){plans.set(sel.value,pos.value);draw()}};
 sel.addEventListener('change',draw);pos.addEventListener('change',draw);draw();
 start.onclick=()=>commit(()=>startConversions(s,plans.size?[...plans].map(([id,pos])=>({id,pos})):[{id:sel.value,pos:pos.value}]));
 root.querySelectorAll('[data-cancel]').forEach(b=>b.onclick=()=>{
  const id=b.dataset.cancel,p=s.players[id];
  if(confirm(p.name+'のコンバートを中止しますか？ 進捗は消え、同じ配置の間は自動再開しません。'+(plans.size?'未開始のリストも閉じます。':'')))commit(()=>cancelConversion(s,id));
 });
}
function quick40(){
 const players=ownRoster(s).filter(p=>p.active&&!p.convert);
 const missing=gaps40();
 const d=popup('コンバート',`<p>${missing.length?'適性選手なし　'+missing.map(posBadge).join(' '):'すべての守備位置に適性選手がいます。'}</p>
 <label>追加する守備位置<select id="pos40">${options(positions.map(k=>[k,POS_JP[k]+(missing.includes(k)?'（不足）':'')]),missing[0]??'C')}</select></label>
 <label>候補選手（【現在の適性】名前）<select id="player40"></select></label><small>守備・肩力・捕球の合計順。4週間の練習で習得し、その間は練習効率が半分になります。</small>
 ${controls44('start40')}`);
 const pos=d.querySelector('#pos40'),sel=d.querySelector('#player40'),b=d.querySelector('#start40');
 const score=p=>p.ratings.field+p.ratings.arm+p.ratings.catch;
 const paint=preview42(sel);
 pos.onchange=()=>{sel.innerHTML=options(players.filter(p=>pos.value==='P'?!p.pitch:!p.positions[pos.value]).sort((a,b)=>score(b)-score(a)).map(p=>[p.id,candidate43(p)+' ／ 守'+p.ratings.field+' 肩'+p.ratings.arm+' 捕'+p.ratings.catch]),'');b.disabled=!sel.value;paint()};pos.onchange();
 bind44(sel,pos,b,fn=>act(()=>{fn();d.close()}));
}
function friendFilters(d,list){
 const region=d.querySelector('#friendArea'),sort=d.querySelector('#friendSort'),opp=d.querySelector('#opp34');
 const data=list.map(t=>({...t,r:area40(t.id),v:analysis40(s,t.id).power}));
 const refresh=()=>{
  const rows=data.filter(x=>!region.value||x.r===region.value).sort((a,b)=>sort.value==='up'?a.v-b.v:sort.value==='down'?b.v-a.v:areaNames.indexOf(a.r)-areaNames.indexOf(b.r));
  opp.innerHTML=options(rows.map(t=>[t.id,t.pref+'・'+t.name+'　戦力 '+rank(t.v)+t.v]),'');
 };
 region.onchange=sort.onchange=refresh;refresh();
}
function liveWorld40(){
 if(previewWorld50(liveWorld40))return;
 const old=s;
 if(!s.worldInput&&!confirm('やり直し不可の代表戦です。中断後も同じ球から再開します。'))return;
 if(!s.worldInput){try{s=structuredClone(old);s.worldInput=[];s.frozen40=structuredClone(s.lineups[s.selected]);save()}catch(e){s=old;alert(e.message);return}}
 checkpoint=null;
 const {view,match,gen}=worldLive({...s,lineups:{...s.lineups,[s.selected]:s.frozen40}});
 let current=gen.next();
 for(const input of s.worldInput)current=gen.next(input);
 const replay={started:false,next(cmd){
  if(!this.started){this.started=true;return current}
  const x=gen.next(cmd);
  if(!x.done){s.worldInput.push(cmd??{});localStorage.setItem(KEY+':pitches',JSON.stringify({id:s.careerId,serial:s.serial,year:s.year,input:s.worldInput}))}
  return x;
 }};
 app.innerHTML='<div id="sharedLive"></div>';document.body.classList.remove('practice-mode');
 disposeLive=mountLive(app.firstElementChild,{s:view,match,gen:replay,title:match.stage,onExit:()=>{save();disposeLive=null;render()},onFinish:g=>{
  const result=playWorld(s,g);delete s.frozen40;save();localStorage.removeItem(KEY+':pitches');disposeLive=null;showInternational(result);
 },onError:e=>alert(e.message)});
}
function assign42(f,pos,id){
 // A two-way starter can also have a saved field assignment.
 f.querySelectorAll('[data-field]').forEach(x=>{if(x.value===id)x.value=''});
 if(pos!=='P'){f.querySelector('[data-field="'+pos+'"]').value=id;return}
 const rot=[...f.querySelectorAll('[data-rotation]')],arr=rot.map(x=>x.value).filter(Boolean);
 const next=(s.starts[s.selected]??0)%(arr.length||1),old=arr.indexOf(id);
 if(old>=0)arr[old]=arr[next];
 arr[next]=id;rot.forEach((x,i)=>x.value=arr[i]??'');
 f.querySelectorAll('[data-middle],#closer').forEach(x=>{if(x.value===id)x.value=''});
}

function cell40(n,score=n){return '<td><i class="chip40 grade'+rank(score)+'">'+n+'</i></td>'}
function pitchPaint40(f){
 f.querySelectorAll('[data-rotation],[data-middle],#closer').forEach(x=>{
  let row=x.parentNode.querySelector('.pitch40');if(!row){row=document.createElement('div');row.className='pitch40';x.after(row)}
  const q=effective45(s.players[x.value])?.pitch;
  row.innerHTML=q?[[q.velocity,(q.velocity-100)*2],[q.control,q.control],[q.stamina,q.stamina],[q.break,q.break*4]].map(([n,v])=>'<i class="chip40 grade'+rank(v)+'">'+n+'</i>').join(''):'';
 });
}
function milestone40(springEntry=false){
 const h=s.history.at(-1),school=getSchool(s.selected).name,champion=h?.year===s.year&&h.season===s.season&&h.ownChampion&&['summerDone','done'].includes(s.phase);
 const entrance=springEntry||s.qualified&&['national','spring'].includes(s.phase);
 if(!champion&&!entrance)return [];
 const season=s.season==='summer'?'夏':'春',key=champion?'ownChampion':'qualified';
 const previous=s.history.filter(x=>x.school===s.selected&&x.season===s.season&&x.year<s.year&&x[key]);
 const repeat=champion&&previous.some(x=>x.year===s.year-1);
 const sweep=champion&&s.season==='summer'&&s.history.some(x=>x.school===s.selected&&x.season==='winter'&&x.year===s.year-1&&x.ownChampion);
 const title=repeat?'連覇達成！':champion?(previous.length?'全国制覇！':'初優勝！'):(previous.length?'甲子園出場！':'甲子園初出場！');
 const label=season+'の甲子園 ／ '+s.year+'年目';
 return (champion?[['pitch','最後の一球','マウンドに、全員の想いを託した。'],['circle','試合終了',s.last?.score.join(' − ')],['win',title,school],['flag','深紅の記憶',season+'の頂点に立った。'],['stadium',school,'通算'+(previous.length+1)+'度目の優勝']]:[['run','あの日から','グラウンドで重ねた日々。'],['circle','夢の舞台へ',school],['flag',title,season+'の代表に決定'],['stadium','甲子園',school+' ／ '+(previous.length+1)+'回目の出場']]).map(([photo,title,detail],i)=>({photo,title,detail,label,ms:champion?2100:2600,style:i===2?'rainbow':i<2?'dark':'gold',cue:i===0?'siren':i===2?'win':'pulse'})).concat(sweep?[shot55('flag',school+'　／　春の選抜・夏の甲子園','春夏連覇！','二つの季節を制した、ただ一校。','rainbow')]:[]);
}

if(s?.worldInput){
 let saved;
 try{saved=JSON.parse(localStorage.getItem(KEY+':pitches')||'null')}catch{alert('一時記録が読めないため最終保存時点から再開します')}
 if(saved?.id===s.careerId&&saved.year===s.year&&saved.serial===s.serial&&saved.input.length>=s.worldInput.length)s.worldInput=saved.input;
}
bindNames49(()=>s);install49();render();if('serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).catch(console.warn);

function homeNote41(){
 const active=ownRoster(s).filter(p=>p.active),f=active.find(p=>p.id===s.focusId);
 const p=f??active.sort((a,b)=>playerScore(b)-playerScore(a))[0];
 if(!p)return '';
 const rival=s.players[s.rival?.other];
 const messages=[];
 if(!s.players[s.inside]?.active||!f)messages.push('校内');
 if(!rival?.active||!s.rival?.manual||s.rival.actor!==p.id)messages.push('他校');
 const ability=p.pitch?p.pitch.velocity+'km/h・制球'+p.pitch.control:'ミート'+p.ratings.contact+'・パワー'+p.ratings.power;
 return '<br><b>'+(f?'自校注目　':'自校のおすすめ　')+name48(p)+' ／ '+esc(form(s,p).label)+'</b>　'+ability+
  (messages.length?'<br><span style="color:#91431e">'+messages.join('・')+'ライバル未指定。部室で選べます。</span>':'');
}
function marchReserve41(){
 const roster=ownRoster(s),grads=s.graduates.filter(p=>p.school===s.selected);
 const booked=[...roster,...grads].find(p=>p.id===s.rebirthId);
 if(booked)return '<p>転生予約済み　'+name48(booked)+'（所属校で卒業後に転生）</p>';
 const candidates=[...roster.filter(p=>p.grade===3),...grads.slice().reverse().filter(p=>!p.identity||!Object.values(s.players).some(a=>a.identity===p.identity&&a.grade!==3))];
 return `<div class="game"><b>${esc(manager(s).name)}「監督、転生の予約がまだですよ！」</b>
 <label>この春の転生選手<select id="marchReserve">${options([['','予約しない'],...candidates.map(p=>[p.id,p.name+' ／ '+(p.year?p.year+'年卒':'今春卒業')+'・総合'+(p.score??playerScore(p))])],'')}</select></label>
 <small>4月の確定時に反映。異動する場合は前任校へ入学します。</small></div>`;
}

function bonus45(name){
 return Object.entries(skills45[name]??{}).map(([k,n])=>skillNames[k]+'＋'+n).join('・');
}
function skillTags45(p){
 return (p.skills45??[]).map(n=>'<span class="skill45">'+esc(n)+'　'+bonus45(n)+'</span>').join('');
}
function skillsPage45(){
 const ps=ownRoster(s).filter(p=>p.skills45?.length);
 return '<p>異なる特殊能力の補正は加算され、120を超えて試合に反映されます。育成画面の上限は基礎値です。</p>'+
 '<h3>所持選手</h3>'+(ps.map(p=>'<div class="game"><b>'+name48(p)+'</b> '+skillTags45(p)+'</div>').join('')||'<p>まだ習得者はいません。</p>')+
 '<h3>特殊能力一覧</h3><p>試合、成長イベント、合宿で習得。夏の引退時に後輩へ、コーチからは個人指導で継承します。転生時はすべて持ち越します。</p>'+
 Object.keys(skills45).map(k=>'<div class="game"><b>'+k+'</b>　'+bonus45(k)+'</div>').join('');
}
function compact45(slots,starting){
 return '<div class="board45"><div class="row45 head45"><span>'+(starting?'打':'年')+'</span><span>守</span><span>選手</span><span>ミ</span><span>パ</span><span>走</span><span>肩</span><span>守</span><span>捕</span><span>眼</span></div>'+
 slots.map(({id,pos},i)=>{
  const p=effective45(s.players[id]);
  const tag=starting?'button':'div';
  return '<'+tag+' class="row45" '+(starting?'data-detail45="'+esc(id)+'"':'')+'><span>'+(starting?i+1:p.grade)+'</span>'+posBadge(pos)+'<b>'+name48(p)+(starting?' <small>'+p.grade+'年</small>':'')+'</b>'+AB.map(k=>chip42(p.ratings[k])).join('')+'</'+tag+'>'+
   (starting?'':'<div class="sub45">'+positions.filter(k=>fits42(p,k)).map(posBadge).join(' ')+'　打率 '+avg(metrics(s.stats[id]).avg)+(p.pitch?'　'+p.pitch.velocity+' km/h':'')+'</div>');
 }).join('')+'</div>';
}
function title46(p,b,q,m){
 const a=p.ratings,hr=b[6]||0,sb=b[13]||0,win=q[11]||0,k=q[7]||0,avg=m.avg??0,pa=b[1]||0;
 const rare=n=>['rare46','◆ RARE　'+n],legend=n=>['legend46','★ LEGEND　'+n],normal=n=>['',n];
 if(hr>=10&&win>=10)return legend('投打の覇者');
 if(hr>=20&&sb>=20)return legend('二十・二十の怪物');
 if(hr>=40)return legend('伝説の大砲');
 if(k>=200||win>=30)return legend('一世代の大エース');
 if(pa>=100&&avg>=.5)return legend('五割の奇跡');
 if((p.skills45?.length??0)>=8)return legend('八芸の達人');
 if(hr>=5&&win>=5)return rare('二刀流の旗手');
 if(p.pitch?.velocity>=160)return rare(p.throws==='L'?'音速の左腕':'音速の右腕');
 if((q[2]??0)>=90&&q[8]===0)return rare('不落の城');
 if(q[13]>=8)return rare('最後の砦');
 if(sb>=15&&!b[14])return rare('盗塁成功率100％');
 if(hr>=15)return rare('スタンドの支配者');
 if(k>=80)return rare('奪三振マシン');
 if(pa>=60&&avg>=.4)return rare('四割の職人');
 if((p.skills45?.length??0)>=5)return rare('技の継承者');
 if(!pa&&!q[0])return normal(p.twoWay?'眠れる二刀流':p.diamond?'磨かれる原石':'まだ見ぬ舞台');
 if(win>=8)return normal('勝利を呼ぶエース');
 if(q[13]>=2)return normal('守護神');
 if(k>=20)return normal('三振を奪う者');
 if(q[0]>=5&&q[1]===0)return normal('頼れる火消し役');
 if(hr>=5)return normal('長打の主役');
 if(b[11]>=15)return normal('勝負強い主砲');
 if(sb>=5)return normal('塁上の疾風');
 if(b[17]>=3)return normal('送りバント職人');
 if(pa>=20&&avg>=.33)return normal('安打の名手');
 if(b[7]>=5)return normal('選球眼の達人');
 if(p.pitch&&q[0])return normal('マウンドの挑戦者');
 if(a.field>=80)return normal('守りの要');
 return normal('積み重ねた一球');
}
function tactics46(){
 const menu=(k,title,opts)=>'<label>'+title+'<select id="t46'+k+'">'+options(opts,s.tactics46?.[k]??'normal')+'</select></label>';
 return '<section><h2>自動試合の采配</h2><div class="tactics46">'+
 menu('bunt','送りバント',[['normal','使わない'],['some','状況次第'],['often','積極的']])+
 menu('steal','盗塁',[['never','走らない'],['normal','標準'],['often','積極的']])+
 menu('swing','打撃',[['contact','ミート重視'],['normal','標準'],['power','強振重視']])+
 '</div><small>自校の高速試合と1球采配の自動進行に適用。無死・一死で三塁に走者がいないときに送りバントを検討します。</small><button id="save46">采配を保存</button></section>';
}
document.addEventListener('click',e=>{
 const tab=e.target.closest('[data-slide46]');
 if(!tab)return;
 const track=tab.parentElement.nextElementSibling.querySelector('.slide46');
 track.scrollTo({left:track.clientWidth*Number(tab.dataset.slide46),behavior:'smooth'});
});
document.addEventListener('scroll',e=>{
 const track=e.target;
 if(!track.classList?.contains('slide46'))return;
 const index=Math.round(track.scrollLeft/(track.clientWidth||1));
 track.parentElement.previousElementSibling.querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
},true);
function slide46(ps,external=false){
 const roster=ps.map(effective45);
 const line=(p,body)=>'<div class="line49">'+(p?'<small>'+p.grade+'</small><b>'+name48(p)+'</b>':body)+'</div>';
 const cells=items=>items.map(v=>'<span>'+v+'</span>').join('');
 const pages=[
  ['基本能力',['ミ','パ','走','肩','守','捕','眼'],p=>AB.map(k=>chip42(p.ratings[k])).join('')],
  ['投手能力',['球速','制球','スタ','変化'],p=>p.pitch?pitching42(p.pitch):cells(['—','—','—','—'])],
  ['守備適性',positions.map(k=>POS_JP[k]),p=>positions.map(k=>fits42(p,k)?posBadge(k):'<span>·</span>').join('')],
  ['特殊能力',[external?'特殊能力（横にスクロール）':'タップで詳細'],p=>external?'<div class="tags49">'+(skillTags45(p)||'未習得')+'</div>':'<button type="button" data-detail45="'+esc(p.id)+'">'+esc(p.skills45?.join('・')||'未習得')+'</button>']
 ];
 return '<div class="tabs49">'+pages.map(([title],i)=>'<button aria-pressed="'+(i===0)+'" data-slide46="'+i+'">'+title+'</button>').join('')+'</div><div class="sheet49"><div class="fixed49">'+line(null,'<small>年</small><b>選手</b>')+roster.map(p=>line(p)).join('')+'</div><div class="slide46">'+pages.map(([,labels,draw],i)=>'<div class="page49 page49-'+i+'" style="--count:'+labels.length+'">'+[cells(labels),...roster.map(draw)].map(body=>'<div class="line49">'+body+'</div>').join('')+'</div>').join('')+'</div></div>';
}
function team46(ps){
 if(!ps?.length)return '<small>対象選手なし</small>';
 return slide46(ps,true)+'<details><summary>投手のみ球速順で見る</summary>'+pitcherTable(ps)+'</details>';
}
function opponentPanel46(g){
 if(!g?.opponent46)return '';
 return '<details class="fold33"><summary>相手の選手能力 ／ '+esc(g.teamNames[g.teams[0]===s.selected?1:0])+'</summary>'+team46(g.opponent46)+'</details>';
}
function read46(){
 const data=JSON.parse(localStorage.getItem(KEY+':teams46')||'[]');
 if(!Array.isArray(data))throw Error('保存したチームの形式が不正です');
 return data;
}
function write46(data){
 localStorage.setItem(KEY+':teams46',JSON.stringify(data));
}
function shelf46(){
 let teams;
 try{teams=read46()}catch(e){alert(e.message);return}
 const d=popup('歴代チーム　'+teams.length+' / 10', '<p>現在の全学年を引退選手も含めて保存します。能力は特殊能力込み。初期化後もこの端末に残ります。</p><button id="keep46" class="primary" '+(teams.length>=10?'disabled':'')+'>現在のチームを保存</button>'+
 (teams.length===10?'<p>満員です。不要な記録を削除してから保存してください。</p>':'')+
 teams.map((t,i)=>'<details class="fold33"><summary>'+esc(t.title)+' ／ '+t.players.length+'人</summary><div data-team46="'+i+'"></div><button data-remove46="'+i+'">この記録を削除</button></details>').join(''));
 function update(next){
  try{write46(next);shelf46()}catch(e){alert('記録を保存できません。空き容量をご確認ください。'+e.message)}
 }
 d.querySelector('#keep46').onclick=()=>{
  if(teams.length>=10)return;
  const players=ownRoster(s).map(effective45).map(({name,grade,positions,ratings,pitch,skills45,bats,throws,trajectory,twoWay,role})=>({name,grade,positions,ratings,pitch,skills45,bats,throws,trajectory,twoWay,role}));
  update([{id:s.careerId+'-'+Date.now(),title:getSchool(s.selected).name+' '+dateLabel(s),players},...teams]);
 };
 d.querySelectorAll('[data-team46]').forEach(x=>x.parentElement.ontoggle=()=>{if(!x.innerHTML&&x.parentElement.open)x.innerHTML=team46(teams[+x.dataset.team46].players.map(p=>({...p,adjusted45:true})))});
 d.querySelectorAll('[data-remove46]').forEach(b=>b.onclick=()=>{
  const i=+b.dataset.remove46;
  if(confirm(teams[i].title+'の記録を削除しますか？'))update(teams.filter((_,j)=>i!==j));
 });
}

import {scouts48,research48,range48,reveal48,rarity48} from './school-engine.js?v=056';
function name48(p){return player49(p?.positions||p?.pitch||p?.pos?p:s?.players?.[p?.id]??p,p?.name)}
function paths48(){
 return s.destinations48?.length?'<details class="game"><summary>昨年度の候補の進学先</summary>'+s.destinations48.map(v=>'<p>'+name48(v)+'　'+v.rank+' ／ '+esc(getSchool(v.team).name)+'</p>').join('')+'</details>':'';
}
function art48(pos,premium=false){
 if(premium)return '<span aria-hidden="true" class="art48 legend53 '+(pos==='P'?'ace53':'slug53')+'"></span>';
 const x=pos==='C'||pos.endsWith('F'),y=pos!=='P'&&pos!=='C';
 return '<span aria-hidden="true" class="art48" style="background-position:'+(x?'99.5%':'0.5%')+' '+(y?'99.5%':'0.5%')+'"></span>';
}
function board48(index,flash=false){
 const a=scouts48(s),march=s.calendarWeek>=44,done=s.phase==='done'&&s.season==='winter';
 const j=a.open?a.pick:(index??Math.max(0,a.pick)),c=a.pool[j],ready=s.phase==='training'&&s.calendarWeek<trainingEnd(s)&&!s.pending;
 const keys=c.pos==='P'?['velocity','control','stamina','break']:AB;
 const pos=k=>k==='P'?'投手':k==='C'?'捕手':k.endsWith('F')?'外野手':k==='SS'?'遊撃手':POS_JP[k]+'塁手';
 const row=(x,i)=>`<button data-pool="${i}" aria-pressed="${i===j}">${art48(x.pos)}<span><b>${name48(x)}</b>　${pos(x.pos)}<br><small>${x.season}　${x.checked?'調査済':'未調査'}　才能 ${range48(x,'talent')}</small></span><em>${a.pick===i?'推薦':'›'}</em></button>`;
 const shown=a.final?a.choice:Number(!!a.again),mode=eventConfig(s).effect;
 const compare=a.again&&!a.final;
 const value=(d,key)=>d.pitch?.[key]??d.ratings[key];
 const card=(d,i)=>{
  const r=d.scoutRank,k=rarity48.indexOf(r);
  return `<article class="recruit48 rank${k}" data-rank="${r}">
   <div class="hero48">${art48(c.pos,k>=2)}<strong>${r}</strong></div>
   <h3>${['普通','優秀','原石','天才','怪物'][k]}${compare?'・'+(i?'再抽選':'初回'):'　'+name48(c)+' ／ '+pos(c.pos)}</h3>
   <div class="numbers48">${keys.map(key=>{
    const higher=compare&&value(d,key)>value(c.draws[1-i],key);
    return '<span'+(higher?' class="higher52"':'')+'>'+skillNames[key]+' <b>'+(higher?'▲':'')+value(d,key)+(key==='velocity'?' km/h':'')+'</b></span>';
   }).join('')}</div>
   ${d.beyond49?.length?'<div class="scout49"><b>予測突破！</b>'+d.beyond49.map(x=>skillNames[x.key]+' '+esc(x.estimate)+' → <strong>'+x.after+(x.key==='velocity'?' km/h':'')+'</strong>').join('<br>')+'</div>':''}
   ${a.final?'<b>入部決定</b>':'<button class="primary" data-admit="'+i+'">'+(a.again?(i?'再抽選':'初回')+'で':'')+'入部決定</button>'}</article>`;
 };
 let body='<section class="scout48"><small>'+dateLabel(s)+'　'+prestige(s).label+' ／ 推薦枠 1人</small>';
 if(!a.open){
  body+='<p>候補をタップして比較。3月の抽選まで変更できます。</p><div class="pool48">'+a.pool.map(row).join('')+'</div>'+
   '<h3>'+name48(c)+'　'+pos(c.pos)+' ／ 才能 '+range48(c,'talent')+'</h3><div class="numbers48">'+keys.map(k=>'<span>'+skillNames[k]+' <b>'+range48(c,k)+'</b></span>').join('')+'</div>'+
   '<div class="buttons48"><button id="check48" '+(!ready||c.checked?'disabled':'')+'>'+(c.checked?'調査済み':'追加調査・1週')+'</button><button id="pick48" class="primary">'+(a.pick===j?'推薦を解除':'推薦に指名')+'</button></div>'+
   '<small>夏と秋に各1人追加。練習期間中、各1回だけ練習の代わりに調査できます。どの候補も予測を超える可能性があります。才能は主な能力の上限の目安です。</small>';
  if(march&&a.pick>=0)body+='<button class="primary" id="draw48">'+name48(a.pool[a.pick])+' の抽選へ</button>';
  if(done&&a.pick<0)body+='<button id="skip48">推薦なしで監督の進路へ</button>';
 }else{
  body+='<h3>3月　スカウト結果</h3>'+(compare?'<div class="pair52">'+name48(c)+' ／ '+pos(c.pos)+'　<small>▲ 高い方</small></div>':'')+'<div class="compare48">'+(a.final?card(c.draws[a.choice],a.choice):c.draws.slice(0,a.again?2:1).map(card).join(''))+'</div>';
  if(!a.final&&!a.again)body+='<button id="again48" '+(!left('week')?'disabled':'')+'>再抽選は1回限り（1週戻ると共通・残り'+left('week')+'回）</button>';
  body+=mode==='off'?'<small>演出OFFです。設定から変更できます。</small>':matchMedia('(prefers-reduced-motion: reduce)').matches?'<small>端末の動きを減らす設定に合わせて静止画で表示しています。</small>':'<button id="replay481">演出をもう一度見る（消費なし）</button>';
  if(a.final&&done)body+='<button class="primary" id="go48">監督の進路へ</button>';
 }
 const d=popup('中学生スカウト',body+paths48()+'</section>');
 const target=flash&&mode!=='off'?d.querySelectorAll('.recruit48')[a.final?0:shown]:null;
 const files=new Set(Array.from(d.querySelectorAll('.art48'),el=>el.classList.contains('ace53')?'ace53':el.classList.contains('slug53')?'slug53':'scout52'));
 const section=d.querySelector('.scout48');
 if(target)target.classList.add('waiting52');
 let started=false;
 function start52(ok){
  if(!d.isConnected||!d.open)return;
  section.classList.toggle('loaded52',ok);
  section.classList.toggle('missing52',!ok);
  if(started||!target)return;
  if(document.hidden){
   document.addEventListener('visibilitychange',()=>start52(section.classList.contains('loaded52')),{once:true});
   return;
  }
  started=true;
  target.classList.remove('waiting52');
  const ur=target.dataset.rank==='UR';
  target.classList.add(ur&&mode==='full'?'prism48':'appear48');
  if(a.final)target.classList.add('signed481');
  try{playEffect(eventConfig(s),ur?'champion':'great')}catch(err){console.warn('抽選効果音',err)}
 }
 const timer=setTimeout(()=>start52(false),1500);
 Promise.all([...files].map(file=>{
  const photo=new Image();photo.src='./scenes/'+file+'.webp';
  return photo.decode().catch(()=>{section.classList.add('fail'+file)});
 })).then(()=>{clearTimeout(timer);start52(true)},()=>{clearTimeout(timer);start52(false)});
 const set=(id,fn)=>{const b=d.querySelector('#'+id);if(b)b.onclick=fn};
 function change(fn,next=j,show=false,research=false){
  const lastDay=s.days50?.at(-1);
  const before=structuredClone(s);
  try{fn();save();checkpoint=null;render();board48(next,show);if(research&&s.days50?.at(-1)!==lastDay)dayWindow501([s.days50.at(-1)],'調査結果へ')}
  catch(e){s=before;board48();alert(e.message)}
 }
 d.querySelectorAll('[data-pool]').forEach(b=>b.onclick=()=>board48(+b.dataset.pool));
 const active=d.querySelector('[aria-pressed=true]');
 if(active)active.parentNode.scrollTop=active.offsetTop-55;
 set('pick48',()=>change(()=>a.pick=a.pick===j?-1:j));
 set('check48',()=>{if(confirm('練習1週を使い、'+c.name+'を調査しますか？'))change(()=>research48(s,j),j,false,true)});
 set('draw48',()=>{if(confirm(a.pool[a.pick].name+'に推薦を確定しますか？'))change(()=>reveal48(s),a.pick,true)});
 set('again48',()=>{if(confirm('やり直し権を1回使いますか？ 初回の結果も選べます。'))change(()=>reveal48(s,true),a.pick,true)});
 d.querySelectorAll('[data-admit]').forEach(b=>b.onclick=()=>{if(!a.again||confirm('この結果で確定しますか？'))change(()=>{a.choice=+b.dataset.admit;a.final=true},a.pick,true)});
 set('skip48',()=>{if(confirm('全候補が他校に進学します。推薦を見送りますか？'))march40()});
 set('replay481',()=>board48(a.pick,true));
 set('go48',march40);
}

// An independent dialog keeps the result, undo and repeat buttons intact underneath.
function dayWindow501(events,back){
 const event=events?.find(e=>e.kind==='day50');
 const config=eventConfig(s);
 if(!event||config.effect==='off'||document.getElementById('day501'))return;
 const themes={
  '監督の個人指導':['bench','監督室'],
  'プロスカウト来校':['stadium','注目の逸材'],
  'マネージャーと自主練':['tee','放課後のグラウンド'],
  '仲間と居残り練習':['run','最後の一本'],
  'ライバルからの刺激':['pitch','好敵手'],
  'OBとの出会い':['sunset','先輩からの贈り物'],
  'プロの頂点へ':['draft55','OB速報'],
  'ミライとの遭遇':['mirai55','運命の分かれ道'],
  '中学生の視察':['bat','未来の仲間'],
  '対戦校との交流':['circle','試合のあとで']
 };
 const [photo,label]=themes[event.title]??['sunset','白球ドラマ'];
 const rare=event.title==='プロの頂点へ'||event.story.includes('特殊能力')||event.title==='ミライとの遭遇';
 const parts=event.story.split('。').filter(Boolean),gain=parts.length>1?parts.pop():'';
 const dialog=document.createElement('dialog');
 dialog.id='day501';
 dialog.setAttribute('aria-label','白球ドラマ');
 const extra=event.title==='マネージャーと自主練'?portrait(s.art??2,48):'';
 dialog.innerHTML='<div class="dialog-head"><h2>白球ドラマ</h2><button type="button" aria-label="閉じる">×</button></div><div class="dialog-body">'+
  banner({photo,label,title:event.title,detail:event.date,tone:rare?'prism':'gold'})+
  '<div class="person501">'+extra+player49(s.players[event.id],event.name)+'</div>'+
  '<p>'+esc(parts.join('。'))+'。</p>'+(gain?'<div class="gain501">'+esc(gain)+'</div>':'')+
  '<button type="button" class="primary">'+esc(back)+' ›</button></div>';
 dialog.querySelectorAll('button').forEach(b=>b.onclick=()=>dialog.close());
 dialog.onclose=()=>dialog.remove();
 document.body.append(dialog);
 try{dialog.showModal()}catch{dialog.remove();return}
 playEffect(config,rare?'champion':'great');
}

import {setup54,result54,clubs53,sign53,guests53,side53,match53,invite53} from './school-engine.js?v=056';
import {liveGame as live54} from './engine.js?v=050';
function exhibition53(){
 let shelf;
 try{shelf=read46()}catch(e){alert(e.message);return}
 const mine='h'+s.selected,keys=[mine,'w大学日本代表'],orders=[null,null];
 const labels=['先攻','後攻'],types=[['self','現在の自校'],['s','保存チーム'],['h','実在高校'],['w','大学・世界代表'],['f','ファンタジー'],['n','プロ野球OB']];
 const cats=['self','w'];
 const unique=a=>[...new Set(a)].map(x=>[x,x]);
 let control=0;
 function menu(){
  const d=popup('エキシビションマッチ',`<section class="arena53 arena54"><div id="panel0"></div><b>VS</b><div id="panel1"></div>
   <div class="bar"><label>指示する側 <select id="control54">${options([['0','先攻'],['1','後攻']],String(control))}</select></label></div>
   <div class="buttons48"><button class="primary" id="live54">1球指示</button><button id="start53">高速試合</button></div>
   <small id="hint54"></small></section>`);
  const q=id=>d.querySelector('#'+id);
  q('control54').onchange=e=>control=+e.target.value;
  function panel(i){
   const cat=cats[i],t=schools.find(t=>'h'+t.id===keys[i])||getSchool(s.selected),region=regionOf(t.id);
   const list=schools.filter(x=>regionOf(x.id)===region);
   const rows=cat==='self'?[[mine,getSchool(s.selected).name]]:cat==='s'?shelf.map((x,k)=>['s'+k,(k+1)+'　'+x.title]):cat==='h'?list.filter(x=>x.pref===t.pref).map(x=>['h'+x.id,x.name]):cat==='w'?guests53.map(n=>['w'+n,n]):clubs53(cat);
   const box=q('panel'+i);
   const sel=(id,label,arr,val)=>'<select id="'+id+i+'" aria-label="'+labels[i]+label+'">'+options(arr,val)+'</select>';
   box.className='side53';
   box.innerHTML='<div class="cat54"><small>'+labels[i]+'</small>'+sel('cat54','カテゴリ',types,cat)+'</div>'+
    (cat==='h'?'<div class="buttons48">'+sel('area54','地方',unique(schools.map(x=>regionOf(x.id))),region)+sel('pref54','都道府県',unique(list.map(x=>x.pref)),t.pref)+'</div>':'')+
    (rows.length?sel('side53','チーム',rows,keys[i])+'<button id="edit54'+i+'">'+(orders[i]?'設定済み　':'')+'打順・先発を組む</button><details><summary>選手能力を見る</summary><div></div></details>':'<p>記録室でチームを保存してください。</p>');
   function change(key){orders[i]=null;keys[i]=key;panel(i)}
   q('cat54'+i).onchange=e=>{
    const c=cats[i]=e.target.value;
    change(c==='self'?mine:c==='s'?(shelf.length?'s0':''):c==='h'?'h'+(schools.find(x=>x.pref===getSchool(s.selected).pref&&x.id!==s.selected)||schools[0]).id:c==='w'?'w'+guests53[0]:clubs53(c)[0][0]);
   };
   if(cat==='h'){
    q('area54'+i).onchange=e=>change('h'+schools.find(x=>regionOf(x.id)===e.target.value).id);
    q('pref54'+i).onchange=e=>change('h'+list.find(x=>x.pref===e.target.value).id);
   }
   if(rows.length){
    q('side53'+i).onchange=e=>change(e.target.value);
    q('edit54'+i).onclick=()=>edit(i);
    const fold=box.querySelector('details');
    fold.ontoggle=()=>{if(fold.open)fold.querySelector('div').innerHTML=team46(side53(s,keys[i],shelf).ps.map(p=>({...p,adjusted45:true})))};
   }
   const reason=!keys.every(Boolean)?'両チームを選択してください':keys[0]===keys[1]?'別のチームを選んでください':'日程・通算成績に影響なし。中断時は試合の最初から。';
   q('hint54').textContent=reason;
   q('live54').disabled=q('start53').disabled=!keys.every(Boolean)||keys[0]===keys[1];
  }
  panel(0);panel(1);
  q('live54').onclick=()=>play(true);
  q('start53').onclick=()=>play(false);
 }
 function edit(i){
  const pair=keys.slice();
  if(!pair[1-i]||pair[1-i]===pair[i])pair[1-i]=pair[i]===mine?'w大学日本代表':mine;
  const setup=setup54(s,...pair,shelf,0),pool=Object.values(setup.v.players).filter(p=>p.team==='ex'+i);
  const base=setup.slots[i];
  let slots=structuredClone(orders[i]||base),first=null;
  const d=popup(labels[i]+'・オーダー',`<div class="order54"><b>${esc(setup.sides[i].name)}</b><div class="buttons48"><button id="reset54">自動編成</button><button class="primary" id="ok54">決定して戻る</button></div><small id="msg54"></small><div id="rows54"></div></div>`);
  const msg=d.querySelector('#msg54'),rows=d.querySelector('#rows54');
  const get=id=>setup.v.players[id];
  function draw(note=''){
   msg.textContent=note||(first?'交換する相手をタップ。再タップで解除':'名前を2人タップで打順・控え交代。守備記号同士で守備交換。');
   const row=(p,j=-1)=>{
    const k=slots[j]?.pos,miss=k&&!fits42(p,k);
    return `<div class="row54 ${first?.id===p.id?'pick54':''}"><b>${j<0?'':j+1}</b>${k?'<button data-pos54="'+j+'">'+posBadge(k)+(miss?'⚠':'')+'</button>':'<small>'+(p.pitch?'投':POS_JP[Object.keys(p.positions)[0]]||'野')+'</small>'}<button data-id54="${p.id}">${name48(p)}</button>${AB.map(k=>chip42(p.ratings[k])).join('')}</div>`;
   };
   const bench=pool.filter(p=>!slots.some(x=>x.id===p.id));
   rows.innerHTML='<div class="row54"><b>順</b><b>守</b><b>選手</b><b>ミ</b><b>パ</b><b>走</b><b>肩</b><b>守</b><b>捕</b><b>眼</b></div>'+slots.map((x,j)=>row(get(x.id),j)).join('')+'<small>控え　⚠ 適性外</small>'+bench.map(p=>row(p)).join('')+'<details><summary>投手能力</summary>'+pitcherTable(pool.map(p=>({...p,grade:p.grade||'–'})))+'</details>';
  }
  rows.onclick=e=>{
   const b=e.target.closest('button');if(!b)return;
   const field=b.hasAttribute('data-pos54'),id=field?slots[+b.dataset.pos54].id:b.dataset.id54;
   if(!first||field!==first.field){first={field,id};draw();return}
   const x=slots.find(a=>a.id===first.id),y=slots.find(a=>a.id===id);
   const old=first.id;first=null;
   if(id===old)return draw();
   const previous=structuredClone(slots);
   if(x&&y){
    if(field)[x.pos,y.pos]=[y.pos,x.pos];
    else {const m=slots.indexOf(x),n=slots.indexOf(y);[slots[m],slots[n]]=[y,x]}
   }else if(x||y)(x||y).id=x?id:old;
   else return draw('控えとスタメンを1人ずつ選んでください');
   if(!get(slots.find(a=>a.pos==='P').id).pitch){
    slots=previous;return draw('先発には投手能力のある選手を選んでください');
   }
   draw();
  };
  d.querySelector('#reset54').onclick=()=>{slots=structuredClone(base);first=null;draw()};
  d.querySelector('#ok54').onclick=()=>{orders[i]=slots;menu()};
  d.onclose=()=>{if(!document.querySelector('#uiDialog'))menu()};
  draw();
 }
 function finish({g,country,offer},live){
  const last=s.exchange53,prior=s.offer53;
   const detail=boxScore(g);
   const newWin=offer?sign53(s,offer):invite53(s,country);
   if(newWin){
    try{save()}catch(e){s.exchange53=last;s.offer53=prior;throw e}
    if(checkpoint?.before?.year===s.year)Object.assign(checkpoint.before,{exchange53:s.exchange53,offer53:s.offer53});
   }
   const text=!newWin?'':offer?'<p class="letter53">✦ '+esc(g.teamNames[1-g.winner])+'から届いた手紙<br>「もし高校時代に戻れるなら、次はあなたのチームで！」<br><small>翌春、対戦した選手が転生します。球団枠は全勝利球団から年1人。</small></p>':'<p class="letter53">✦ '+esc(country)+'から届いた手紙<br>「来年の春、監督のもとで野球がしたいです」<br><small>海外からの留学希望あり。複数の国から届いた場合は年1人を抽選。</small></p>';
   const result=popup('エキシビション・試合終了','<div class="bar"><button id="again53">再戦</button><button id="choose53">チーム変更</button></div>'+text+detail);
  result.querySelector('#again53').onclick=()=>play(live);
  result.querySelector('#choose53').onclick=menu;
 }
 function play(live){
  const seed=Math.floor(Math.random()*4294967296);
  try{
   if(!live)return finish(match53(s,...keys,shelf,seed,orders),false);
   const {v,match,sides}=setup54(s,...keys,shelf,seed,orders,control);
   document.querySelector('#uiDialog')?.remove();
   app.innerHTML='<div id="sharedLive"></div>';
   document.body.classList.remove('practice-mode');
   disposeLive=mountLive(app.firstElementChild,{s:v,match,gen:live54(v,match,0),title:'EX・'+labels[control],
    onExit:()=>{disposeLive=null;render();menu()},
    onFinish:g=>{disposeLive=null;render();try{finish(result54(g,sides),true)}catch(e){alert(e.message);menu()}},
    onError:e=>alert(e.message)});
  }catch(e){alert('エキシビション　'+e.message);if(live){disposeLive?.();disposeLive=null;render();menu()}}
 }
 menu();
}
import {graduates55,pro55,morale55} from './school-engine.js?v=056';

function shot55(photo,label,title,detail,style='gold'){
 return {photo,label,title,detail,style,ms:2400,cue:style==='rainbow'?'win':'pulse'};
}
function cuts55(frames,next){
 const config=eventConfig(s);
 if(!frames.length||config.effect==='off')return next();
 reel({...config,effect:'full'},()=>frames,()=>next());
}
function before55(next,m=upcoming(s)){
 if(!m)return next();
 const id=m.away===s.selected?m.home:m.away;
 const frames=[],pair=rivalInfo(s);
 if(pair&&pair.other.team===id)frames.push(shot55('rival55','宿命の対決　／　'+getSchool(id).name,'好敵手、再び',pair.actor.name+'　VS　'+pair.other.name,'fire'));
 if(['spring','national'].includes(s.phase)&&s.bracket?.length===2)frames.push(shot55('stadium',m.stage.split('・')[0]+'　決勝','頂点まで、あと一勝',getSchool(s.selected).name+'　対　'+getSchool(id).name));
 cuts55(frames,next);
}
function graduation55(year,id,next){
 const rows=graduates55(s,year,id).sort((a,b)=>Number(pro55(b))-Number(pro55(a))||b.score-a.score);
 const pros=rows.filter(pro55),name=getSchool(id).name;
 const show=()=>{
  const d=popup('卒業生の進路　／　'+year+'年目',
   '<div class="class55"><h3>'+esc(name)+'　卒業 '+rows.length+'人</h3>'+
   (pros.length?'<div class="letter53">プロ入り '+pros.length+'人　／　母校の士気上昇！<br>全員の練習効率＋10％（4週）</div>':'')+
   rows.map(p=>'<div class="grad55 '+(pro55(p)?'pro55':'')+'">'+name48(p)+'<small>総合 '+p.score+'</small><b>'+esc(job(p))+'</b></div>').join('')+
   '<button class="primary" id="spring55">新年度へ</button></div>');
  d.querySelector('#spring55').onclick=()=>d.close();
  d.addEventListener('close',next,{once:true});
 };
 cuts55(pros.map(p=>shot55('draft55',name+'　／　ドラフト会議','指名の瞬間',p.name+'　プロ入り決定！','rainbow')),show);
}

function credits55(){
 const d=document.createElement('dialog');
 d.className='credits55';
 const [spring,summer]=counts40(s.history);
 const page=(title,text)=>'<section><small>'+esc(title)+'</small><h2>'+esc(text)+'</h2></section>';
 let html=page('甲子園 CHRONICLE','監督勇退')+page('監督生活 '+s.year+'年',getSchool(s.selected).name);
 const rows=s.history;
 s.posts.forEach((post,i)=>{
  const last=(s.posts[i+1]?.from??s.year+1)-1;
  const record=rows.filter(h=>h.school===post.id&&h.year>=post.from&&h.year<=last);
  const wins=record.reduce((n,h)=>n+(h.ownWins||0),0);
  html+=page(post.from+'年目 ～ '+last+'年目　／　公式戦 '+wins+'勝',getSchool(post.id).name);
  for(const h of record){
   if(h.season!=="autumn"&&(h.qualified||h.ownChampion))html+='<p>'+h.year+'年目　'+(h.season==='winter'?'春':'夏')+'の甲子園　'+(h.ownChampion?'<b>優勝</b>':'出場')+'</p>';
   if(h.international?.some(x=>x.rival==='アメリカ'&&x.won))html+='<p><b>世界制覇</b></p>';
  }
 });
 html+=page('春の甲子園',spring[0]+'回出場　'+spring[1]+'回優勝')+page('夏の甲子園',summer[0]+'回出場　'+summer[1]+'回優勝');
 const pros=s.graduates.filter(pro55);
 if(pros.length)html+=page('プロへ巣立った選手たち',pros.length+'人')+pros.map(x=>'<p>'+esc(x.name)+'　'+esc((x.titles55??[]).map(a=>a.award).join('・'))+'</p>').join('');
 html+=page('最後のノックを終えて','ありがとう、監督。');
 d.innerHTML='<div class="screen55"><div>'+html+'</div></div><button>スキップ　≫</button>';
 document.body.append(d);
 d.onclose=()=>d.remove();
 d.showModal();
 const screen=d.firstChild,roll=screen.firstChild,b=d.querySelector('button');
 b.onclick=()=>d.close();
 if(matchMedia('(prefers-reduced-motion: reduce)').matches||!roll.animate){
  screen.style.overflow='auto';b.textContent='閉じる';return;
 }
 const distance=roll.offsetHeight+screen.clientHeight;
 const anim=roll.animate([{transform:'translateY('+screen.clientHeight+'px)'},{transform:'translateY(-100%)'}],{duration:distance*17,fill:'both'});
 anim.onfinish=()=>d.close();
 screen.onclick=()=>{if(anim.playState==='running')anim.pause();else anim.play()};
}

import {results56} from './school-engine.js?v=056';
function notice56(from,next=()=>{}){
 if(!from||from===s.phase)return next();
 const autumn=from==='autumnLocal'&&s.phase==='regional'&&Object.values(s.local).some(ids=>ids.includes(s.selected));
 const summer=from==='local'&&s.phase==='national'&&s.qualified;
 const selection=from==='regional'&&s.phase==='training'&&s.springField?.includes(s.selected);
 const spring=selection||(s.phase==='spring'&&s.qualified&&s.springNotice56!==s.year);
 const win=['spring','national'].includes(from)&&['summerDone','done'].includes(s.phase)&&s.champion===s.selected;
 if(!autumn&&!summer&&!spring&&!win)return next();
 const school=getSchool(s.selected),config=eventConfig(s);
 const clips=autumn?[]:milestone40(spring);
 const title=autumn?'秋の地区大会進出！':win?(clips.length>5?'春夏連覇！':'甲子園優勝！'):summer?'夏の甲子園出場決定！':'春の選抜出場決定！';
 const msg=autumn?'監督、やりましたね！ 次は地区大会です。みんなで春の甲子園を目指しましょう！':
  win?'監督、やりましたね！ 私たち、日本一です！ この景色、一生忘れません。':
  summer?'監督、やりましたね！ みんなで甲子園に行けるんですね！':
  '監督、選抜の出場が決まりました！ あの秋、最後まで頑張ってよかったですね。';
 const record=win||selection;
 const before=record?prestige({...s,history:s.history.slice(0,-1)}):null;
 const after=prestige(s);
 function congratulate(skipped=false){
  const d=popup(title,(config.effect==='off'?'':banner({photo:autumn?'circle':win?'win':'flag',label:school.name,title:autumn?regionOf(s.selected)+'地区大会':win?'全国制覇':spring?'春の選抜':'夏の甲子園',detail:dateLabel(s),tone:win?'prism':'gold'}))+
   '<div class="manager56">'+portrait(s.art??2,56)+'<div><b>'+esc(manager(s).name)+'</b><br>'+msg+'</div></div>'+
   (record?'<p>学校評判　'+before.label+' '+before.score+' → <b>'+after.label+' '+after.score+'</b></p>':'')+
   '<button class="primary" id="next56">次へ</button>');
  if(selection){s.springNotice56=s.year;try{save()}catch(e){d.querySelector('.dialog-body').append('通知の既読状態を保存できませんでした。')}}
  d.querySelector('#next56').onclick=()=>d.close();
  d.addEventListener('close',()=>next(skipped),{once:true});
 }
 if(autumn||config.effect==='off'||matchMedia('(prefers-reduced-motion: reduce)').matches)return congratulate();
 reel({...config,effect:'full'},()=>config.effect==='full'?clips:clips.filter(x=>x.style==='rainbow'),congratulate);
}
