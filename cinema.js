import {player49,gameName49,text49} from './names49.js?v=049';
import {esc} from './chronicle-ui.js?v=050';
import {gameHighlight,rankEvents,skillLabels} from './chronicle-events.js?v=050';

const frame=(photo,label,title,detail,ms=1050,style='fire',cue='hit')=>
  ({photo,label,title,detail,ms,style,cue});

function soundtrack(config) {
  let ctx;
  if(config.sound) {
    try {
      ctx=new (window.AudioContext||window.webkitAudioContext)();
      ctx.resume().catch(()=>{});
    } catch {}
  }
  function note(from,to,at,length,volume,type='sine') {
    const o=ctx.createOscillator(),g=ctx.createGain();
    o.type=type;
    o.frequency.setValueAtTime(from,at);
    o.frequency.exponentialRampToValueAtTime(to,at+length);
    g.gain.setValueAtTime(.0001,at);
    g.gain.exponentialRampToValueAtTime(volume,at+.01);
    g.gain.exponentialRampToValueAtTime(.0001,at+length);
    o.connect(g).connect(ctx.destination);
    o.start(at);o.stop(at+length);
  }
  return {
    play(cue){
      try {
        if(config.vibration && ['hit','win','rush'].includes(cue)) navigator.vibrate?.(cue==='win'?[50,45,70]:25);
        if(!ctx)return;
        const t=ctx.currentTime;
        if(cue==='siren')note(280,870,t,1.25,.09,'triangle');
        if(cue==='tick')note(580,340,t,.085,.03);
        if(cue==='hit'||cue==='rush'||cue==='win'){
          note(195,38,t,.35,.18);
          note(1800,120,t,.1,.075,'triangle');
        }
        if(cue==='pulse')for(const d of [0,.17,.55,.72])note(108,47,t+d,.21,.16);
        const melody={win:[392,523,659,784,659,784,1047,1047],rush:[440,554,659,880],sad:[392,330,294,262]}[cue];
        melody?.forEach((n,i)=>note(n,n,t+i*(cue==='sad'?.32:.112),cue==='sad'?.82:.38,.065,'triangle'));
      }catch{}
    },
    close(){try{ctx?.close().catch(()=>{});if(config.vibration)navigator.vibrate?.(0);}catch{}}
  };
}

// The game has already saved the result. Exactly one exit leads back to the main UI.
export function reel(config,build,done) {
  if(config.effect!=='full')return done();
  let timer,guard,sound,dialog,closed=false;
  function finish(skipped=false){
    if(closed)return;
    closed=true;
    clearTimeout(timer);clearTimeout(guard);
    sound?.close();
    dialog?.remove();
    done(skipped===true);
  }
  try{
    const frames=build();
    if(!frames.length)return finish();
    dialog=document.createElement('dialog');
    dialog.className='reel';
    dialog.setAttribute('aria-label','ハイライト演出');
    dialog.innerHTML='<div class="film"></div><button type="button">タップでスキップ　≫</button>';
    const film=dialog.firstElementChild;
    dialog.onclick=()=>finish(true);
    dialog.oncancel=e=>{e.preventDefault();finish(true);};
    dialog.onclose=finish;
    document.body.append(dialog);
    dialog.showModal();
    sound=soundtrack(config);
    const total=frames.reduce((n,f)=>n+f.ms,0);
    guard=setTimeout(finish,total+1800);
    let index=0;
    const sparks=Array.from({length:42},(_,i)=>`<i style="left:${i*37%100}%;animation-delay:${i*17%410}ms;--drift:${(i%7-3)*26}px"></i>`).join('');
    function next(){
      if(closed)return;
      if(index===frames.length)return finish();
      const f=frames[index++];
      film.innerHTML=`<div class="shot ${f.style}" data-photo="${f.photo}" style="--duration:${f.ms}ms">
        <img alt="" src="scenes/${f.photo}.webp">
        <div class="rays"></div><div class="embers">${sparks}</div>
        <div class="caption"><span>${text49(f.label)}</span>
        <strong class="${f.title.length>6?'long':''}">${text49(f.title)}</strong>
        <div>${text49(f.detail)}</div></div>${f.board??''}
        <div class="timebar"></div></div>`;
      sound.play(f.cue);
      timer=setTimeout(()=>{try{next();}catch(e){console.warn(e);finish();}},f.ms);
    }
    next();
  }catch(e){console.warn(e);if(closed)throw e;finish();}
}

const drills={
  contact:['tee','芯で捉えろ！'],power:['tee','振り抜け！'],speed:['run','走り切れ！'],
  arm:['pitch','送球練習'],field:['dive','食らいつけ！'],catch:['dive','一球に集中'],
  eye:['tee','見極めろ！'],pitch:['pitch','全力投球！'],all:['run','全員、前へ！'],auto:['circle','集中練習！']
};
export function practiceReel(r,focus) {
  const [photo,line]=drills[r.focus]??drills.all;
  const frames=[frame('circle',r.date,'練習開始',focus+'　／　'+(r.weeks??1)+'週間',740,'cool','siren'),
    frame(photo,focus,line,'',850,'fire','hit')];
  const peak=(r.phases??[]).reduce((a,p)=>p.streak>(a?.streak??0)?p:a,null);
  const events=r.events??[];
  const rare=events.find(e=>e.kind==='limit')??events.find(e=>e.kind==='awakening');
  const great=events.some(e=>e.kind==='great');
  const rank=rankEvents(r).sort((a,b)=>b.after-a.after)[0];
  const changed=r.players.filter(p=>p.changes.some(c=>c.delta>0)).length;
  frames.push(frame('sunset',peak?.streak>1?'成長期の行方':focus,rare?'この気配は…':peak?.streak>1?'続くか…？':'練習終了',peak?.name??'',850,'dark','pulse'));
  if(peak?.streak>1){
    if(peak.streak>=4)frames.push(frame('sunset','成長期','まだだ…！',peak.name,640,'dark','pulse'));
    frames.push(frame('pitch',peak.name+' ／ '+(r.weeks>1?'期間内最長':'成長期'),peak.streak+'週連続！','成長期待値 ×1.6',1220,peak.streak>=4?'rainbow':'fire','rush'));
  } else if(peak) frames.push(frame('pitch','成長期待値 ×1.6','成長期突入！',peak.name,980,'fire','rush'));
  if(great)frames.push(frame('bench','チーム全体','練習大成功！',r.weeks>1?'期間中 '+events.filter(e=>e.kind==='great').length+'回':'成長期待値 ×2.5',1000,'gold','rush'));
  if(rare)frames.push(frame('bat',rare.name,rare.kind==='limit'?'限界突破！':'才能開花！',skillLabels[rare.key]+' 上限 '+rare.before+' → '+rare.after,1550,'rainbow','win'));
  if(!peak&&!great&&!rare)frames.push(rank?
    frame(photo,rank.name,'ランク上昇！',skillLabels[rank.key]+' '+rank.before+' → '+rank.after,950,'gold','rush'):
    frame('circle','練習の成果',changed+'人成長',r.players.length+'人が参加',770,'cool','tick'));
  return frames;
}

export function opening(names,stage){
  return [frame('stadium',stage,'決戦',names.join('　VS　'),1180,'cool','siren'),frame('circle','試合開始','プレイボール！','',750,'fire','hit')];
}

function board(g,i,n){
  const cells=Array.from({length:n},(_,j)=>j);
  return `<div class="broadcast" style="--n:${n}"><div>回</div>${cells.map(j=>'<div>'+(j+1)+'</div>').join('')}<b>計</b>`+
    g.innings.map((row,k)=>`<span>${esc(g.teamNames[k])}</span>`+cells.map(j=>`<div class="${j===i?'lit':''}">${j>i?'':row[j]??'×'}</div>`).join('')+
    `<b>${row.slice(0,i+1).reduce((a,b)=>a+b,0)}</b>`).join('')+'</div>';
}

export function gameReel(g,s,fast) {
  const side=g.teams.indexOf(s.selected),stage=s.last.stage;
  const won=g.winner===side,final=/甲子園・残り2校$/.test(stage);
  const score=g.teamNames[0]+'　'+g.score.join(' − ')+'　'+g.teamNames[1];
  const frames=fast?opening(g.teamNames,stage):[];
  if(fast){
    const n=Math.max(...g.innings.map(row=>row.length));
    let margin=0,total=0;
    const hits=[];
    for(const [inn,half,,,batter,,code,runs] of g.events){
      const prev=margin;
      total+=runs;
      margin+=half===side?runs:-runs;
      if(!runs||half!==side)continue;
      const reverse=prev<0&&margin>0;
      const walk=inn>=9&&half===1&&prev<=0&&margin>0;
      const title=walk?'サヨナラ！':code===4?(reverse?'逆転':'')+(runs===4?'満塁弾！':'本塁打！'):reverse?'逆転！':margin===0?'同点！':total===runs?'先制！':prev===0?'勝ち越し！':'追加点！';
      hits.push({inn,title,detail:g.names[g.participants[batter]]+'　＋'+runs+'点',weight:walk?6:reverse?5:code===4?4:runs});
    }
    const selected=hits.sort((a,b)=>b.weight-a.weight).slice(0,2);
    for(let i=0;i<n;i++){
      const shot=frame('stadium',stage,(i+1)+'回',i===8?'9回の攻防':'',390,'inning','tick');
      shot.board=board(g,i,Math.max(9,i+1));
      frames.push(shot);
      const hit=selected.find(h=>h.inn===i+1);
      if(hit)frames.push(frame('bat',(i+1)+'回'+(side?'裏':'表'),hit.title,hit.detail,870,'gold','rush'));
    }
  }
  frames.push(frame('stadium',stage,'試合終了','',780,'dark','siren'));
  const worldFinal=stage==='世界大会・決勝', sendoff=stage==='大学日本代表・壮行試合';
  const championship=won&&(final||worldFinal);
  frames.push(frame(championship?'flag':won?'win':'loss',stage,championship?(worldFinal?'世界制覇！':'全国制覇！'):won?'勝利！':sendoff?'世界大会へ':(worldFinal||final)?'準優勝':'敗退',score,championship?2300:1500,championship?'rainbow':won?'gold':'quiet',won?'win':'sad'));
  const best=gameHighlight(g,s.selected)?.best;
  if(won&&best)frames.push(frame(best.p[2]&&best.p[7]>=best.b[3]?'pitch':'bat','この試合の MVP',g.names[best.id],best.p[2]&&best.p[7]>=best.b[3]?best.p[7]+'奪三振 ／ '+best.p[8]+'失点':best.b[3]+'安打 ／ '+best.b[11]+'打点',1220,'gold','rush'));
  if(won&&final&&s.season==='summer')frames.push(frame('flag','日本代表に選出','世界への招待状','大学日本代表との壮行試合へ',1900,'prism','rush'));
  if(s.season==='summer'&&!sendoff&&stage!=='練習試合'&&(!won||worldFinal)){
    const seniors=Object.values(s.players).filter(p=>p.grade===3&&p.team===s.selected);
    const star=seniors.sort((a,b)=>impact(b)-impact(a))[0];
    function impact(p){const st=s.stats[p.id];return st?st.b[3]+st.p[7]+st.b[6]*3:0;}
    if(star){
      const st=s.stats[star.id];
      const detail=st?star.name+'　通算 '+st.b[3]+'安打・'+st.b[6]+'本塁打・'+st.p[7]+'奪三振':star.name;
      frames.push(frame('sunset',s.year+'年目 ／ 3年生の夏',championship?'頂点の夏':'最後の夏',detail,2100,'quiet','sad'));
    }
  }
  return frames;
}
