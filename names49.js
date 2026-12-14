// Only trusted position codes define the palette. Never interpret saved names as HTML.
const safe=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let state=()=>null;
export function bindNames49(get){state=get}
export function palette49(p){
 const has=k=>p?.positions?.[k]||p?.pos===k;
 return [(p?.pitch||has('P'))&&'#ff9297',has('C')&&'#94ccff',['1B','2B','3B','SS'].some(has)&&'#ffe175',['LF','CF','RF'].some(has)&&'#87e6aa'].filter(Boolean)
}
export function player49(p,label=p?.name){
 const colors=palette49(p);
 if(!colors.length)return safe(label);
 const stops=colors.map((v,i)=>v+' '+i*100/colors.length+'% '+(i+1)*100/colors.length+'%');
 return '<span class="name48" style="background:linear-gradient(110deg,'+stops.join(',')+')">'+safe(label)+'</span>';
}
export function gameName49(g,id){
 const p=g.opponent46?.find(x=>x.id===id)??state()?.players?.[id];
 return player49(p,g.names[id]??'—');
}
export function text49(text,players){
 const s=state();
 if(!text||(!s&&!players))return safe(text);
 const group=players??Object.values(s.players).filter(p=>p.team===s.selected);
 const str=String(text);
 const match=group.find(p=>p?.name&&str.includes(p.name));
 if(!match)return safe(text);
 const n=str.indexOf(match.name);
 return safe(str.slice(0,n))+player49(match)+safe(str.slice(n+match.name.length));
}
const selector='select:is(#editPlayer,#focus32,#inside32,#outside32,#coachPick,#careerPick,#convertId,#operationPick,#player40,#rebirthPick,#marchReserve,#closer,#cuChange,[data-middle],[data-rotation])';
function label49(sel,opt){
 if(!opt)return '候補なし';
 const s=state(),id=opt.value;
 const p=sel.rows49?.[opt.index]??sel.live49?.[id]??s?.players[id]??(id?s?.graduates.find(g=>g.id===id):null);
 return p?text49(opt.text,[p]):safe(opt.text);
}
function choose49(sel){
 const d=document.createElement('dialog');
 d.className='choose49';
 d.innerHTML='<div class="dialog-head"><h2>選手を選択</h2><button type="button">×</button></div><div class="dialog-body"><input placeholder="候補の表示内容で検索" aria-label="候補を検索"><div class="choices49"></div></div>';
 document.body.append(d);
 d.onclose=()=>d.remove();
 d.querySelector('button').onclick=()=>d.close();
 const search=d.querySelector('input'),list=d.querySelector('.choices49'),all=Array.from(sel.options);
 const norm=t=>t.replace(/\s/g,'').toLowerCase();
 function render(){
  const term=norm(search.value);
  const rows=all.filter(o=>!o.hidden&&(!term||norm(o.text).includes(term)));
  list.replaceChildren();
  let start=0;
  function more(){
   for(const opt of rows.slice(start,start+50)){
    const b=document.createElement('button');
    b.type='button';b.disabled=opt.disabled;
    b.setAttribute('aria-pressed',String(opt.selected));
    b.innerHTML=label49(sel,opt);
    b.onclick=()=>{
     d.close();
     if(!sel.isConnected||!sel.contains(opt))return;
     sel.selectedIndex=opt.index;
     sel.dispatchEvent(new Event('change',{bubbles:true}));
    };
    list.append(b);
   }
   start+=50;
   if(start<rows.length){
    const b=document.createElement('button');b.textContent='続きを表示（残り'+(rows.length-start)+'人）';
    b.onclick=()=>{b.remove();more()};list.append(b)
   }
  }
  more();if(!rows.length)list.textContent='該当する選手がいません';
 }
 search.hidden=all.length<10;search.oninput=render;render();d.showModal();
}
export function install49(){
 function sync(sel){
  if(!sel.isConnected)return;
  let b=sel.button49;
  if(!b?.isConnected){
   b=document.createElement('button');sel.button49=b;b.type='button';b.className='select49';
   b.setAttribute('aria-haspopup','dialog');b.onclick=()=>choose49(sel);
   sel.after(b);sel.classList.add('source49');
  }
  const disabled=sel.disabled||!sel.options.length;if(b.disabled!==disabled)b.disabled=disabled;
  const html=label49(sel,sel.options[sel.selectedIndex]);
  if(b.innerHTML!==html)b.innerHTML=html;
 }
 function scan(root){
  if(root.matches(selector))sync(root);
  else if(!root.matches('option,.name48,.select49'))root.querySelectorAll(selector).forEach(sync);
 }
 scan(document.body);
 new MutationObserver(changes=>{
  for(const m of changes){
   if(m.target.matches(selector)){sync(m.target);continue}
   for(const el of m.addedNodes)if(el.nodeType===1)scan(el);
  }
 }).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['disabled']});
 document.addEventListener('change',()=>queueMicrotask(()=>document.querySelectorAll(selector).forEach(sync)),true);
}
