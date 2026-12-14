import {player49,gameName49,text49} from './names49.js?v=049';
import {eventConfig, gameHighlight, playEffect, rankEvents, skillLabels} from './chronicle-events.js?v=050';

const escapeHTML = value => String(value ?? '').replace(/[&<>"']/g, c =>
  ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[c]));

function scene(photo, label, title, detail, tone = 'gold') {
  return {photo, label, title, detail, tone};
}

export function banner({photo, label, title, detail, tone}) {
  const sparks = tone === 'quiet' ? '' : Array.from({length: photo === 'flag' ? 52 : 22}, (_, i) =>
    `<i style="--x:${(i*37)%100}%;--delay:${(i*73)%530}ms;--drift:${(i%5-2)*22}px"></i>`).join('');
  return `<div class="kc-scene kc-${tone}" data-shot="${photo}">
    <img src="scenes/${photo}.webp" alt="">
    <div class="kc-sparks" aria-hidden="true">${sparks}</div>
    <div class="kc-copy"><span>${text49(label)}</span>
      <strong>${text49(title)}</strong><b>${text49(detail)}</b>
    </div>
  </div>`;
}

function streakScene(p, period) {
  const title = p.streak === 1 ? '成長期突入' : `${p.streak}週連続！`;
  const label = period ? '期間内の最長成長期' : '成長期  /  期待値 ×1.6';
  return scene('pitch', label, title, p.name, p.streak >= 3 ? 'prism' : 'blue');
}

function awakening(e) {
  return scene('bat', '潜在能力アップ', '才能開花',
    `${e.name}　${skillLabels[e.key]}上限 ${e.before} → ${e.after}`, 'prism');
}

function talent(e) {
  return scene('stadium', '新入部員  /  1年', '天才現る', e.name, 'prism');
}

export function rookieBanner(s) {
  return eventConfig(s).effect === 'full' ? banner(talent(s.lastGrowthEvents[0])) : '';
}

export function trainingBanner(r, s) {
  if (eventConfig(s).effect !== 'full') return '';
  const events = r.events ?? [];
  const life = events.find(e=>e.kind==='limit') ?? events.find(e=>e.kind==='turn');
  if (life?.kind==='limit') return banner(scene('bat','壁を越えた日','限界突破',life.name+'　'+skillLabels[life.key]+'上限 '+life.before+' → '+life.after,'prism'));
  const rare = events.find(e => e.kind === 'awakening');
  if (rare) return banner(awakening(rare));
  const trait = events.find(e=>e.kind==='trait');
  if (trait) return banner(scene(['仲間思い','ムードメーカー'].includes(trait.trait)?'bench':'sunset',
    '性格イベント / '+trait.name,trait.trait,trait.story+'　'+skillLabels[trait.key]+' ＋'+(trait.after-trait.before),'gold'));
  const peak = (r.phases ?? []).reduce((best, p) => p.streak > (best?.streak ?? 0) ? p : best, null);
  if (peak?.streak >= 2) return banner(streakScene(peak, r.weeks > 1));
  const great = events.filter(e => e.kind === 'great').length;
  if (great) return banner(scene('bench', 'チーム練習', '練習大成功',
    r.weeks > 1 ? `${r.weeks}週間で${great}回発生` : '今週の成長期待値 ×2.5'));
  if (peak) return banner(streakScene(peak, r.weeks > 1));
  if (life) return banner(scene('sunset','成長の転機',life.name,life.story+' / '+skillLabels[life.key]+' +1','gold'));
  const rank = rankEvents(r).sort((a,b) => b.after - a.after)[0];
  if (!rank) return '';
  const pitching = ['control','stamina'].includes(rank.key);
  return banner(scene(pitching ? 'pitch' : 'bat', '能力ランクアップ',
    `${skillLabels[rank.key]}上昇`, `${rank.name}　${rank.before} → ${rank.after}`, 'blue'));
}

// Use only the runs from this play, including after a half-inning switch.
export function scoringPlay(code, runs, margin, first = false) {
  const before = margin - runs;
  const lead = first ? '先制' : before < 0 && margin > 0 ? '逆転' : margin === 0 ? '同点' :
    before === 0 ? '勝ち越し' : '';
  if (code === 4) {
    const hit = ['','ソロ弾','２ラン','３ラン','満塁弾'][runs] ?? '本塁打';
    return scene('bat', 'HOME RUN', lead + hit, '', runs === 4 ? 'prism' : 'gold');
  }
  return scene('bench', 'SCORE', lead ? lead + '！' : '得点！', `＋${runs}点`, 'blue');
}

export function liveCut(host, config, z, s, side) {
  const strikeout = z.code === 7 && s.players[z.pit]?.team === s.selected;
  const attack = z.runs > 0 && s.players[z.bat]?.team === s.selected;
  if (!strikeout && !attack) return;
  const shot = strikeout ? scene('pitch', 'STRIKE OUT', '奪三振！', '', 'blue')
    : scoringPlay(z.code, z.runs, z.score[side] - z.score[1-side], z.score[0] + z.score[1] === z.runs);
  const name = s.players[strikeout ? z.pit : z.bat].name;
  shot.detail = strikeout ? name : `${name}　＋${z.runs}点`;
  // A sibling survives the next pitch's repaint and leaves all controls accessible.
  host.parentNode.querySelector('.kc-live')?.remove();
  const cut = document.createElement('div');
  cut.className = 'kc-live';
  cut.innerHTML = banner(shot);
  host.after(cut);
  setTimeout(() => cut.remove(), 1450);
  playEffect(config, strikeout ? 'pitch' : 'great');
}

function bestPlay(g, side) {
  let totalRuns = 0, margin = 0, best = null, priority = 0;
  for (const [inn, half, , , batter, , code, runs] of g.events) {
    totalRuns += runs;
    margin += half === side ? runs : -runs;
    if (!runs || half !== side) continue;
    const walkoff = half === 1 && inn >= 9 && margin > 0 && margin <= runs;
    const value = walkoff ? 6 : runs === 4 && code === 4 ? 5 :
      margin > 0 && margin < runs ? 4 : code === 4 ? 3 : margin === runs ? 2 : 1;
    if (value < priority) continue;
    priority = value;
    best = scoringPlay(code, runs, margin, totalRuns === runs);
    if (walkoff) best.title = code === 4 ? 'サヨナラ弾' : 'サヨナラ！';
    best.detail = `${inn}回${half ? '裏' : '表'}　${g.names[g.participants[batter]]}　＋${runs}点`;
    best.walkoff = walkoff;
  }
  return best;
}

export function isFinal(s) {
  // Live play commits before the bracket advances, so use the match's own stage.
  return /甲子園・残り2校$/.test(s.last?.stage);
}

export function matchBanner(g, s) {
  const {won, best} = gameHighlight(g, s.selected);
  const side = g.teams.indexOf(s.selected);
  const play = bestPlay(g, side);
  const stage = s.last.stage;
  const final = isFinal(s);
  const label = final ? stage.split('・')[0] + ' 決勝' : stage;
  const score = `${g.teamNames[side]}　${g.score[side]} − ${g.score[1-side]}　${g.teamNames[1-side]}`;
  let shot;
  if (!won) shot = scene('sunset', label, final ? '準優勝' : '試合終了', score, 'quiet');
  else if (final) shot = scene('flag', label, '全国制覇', score, 'prism');
  else if (play?.walkoff) shot = scene('bench', label, 'サヨナラ勝ち', score);
  else if (!g.score[1-side]) shot = scene('pitch', label, '完封勝利', score, 'blue');
  else shot = scene('bench', label, '勝利！', score);
  let html = banner(shot);
  if (play) html += `<div class="kc-line"><b>${escapeHTML(play.title)}</b> ${text49(play.detail)}</div>`;
  if (best) {
    const {b,p,id} = best;
    const stats = [b[1] && `${b[3]}安打 ${b[6]}本塁打 ${b[11]}打点`,
      p[0] && `${Math.floor(p[2]/3)}.${p[2]%3}回 ${p[7]}奪三振 ${p[8]}失点`].filter(Boolean);
    html += `<div class="kc-line"><b>${won ? 'MVP' : '注目選手'}</b> ${gameName49(g,id)}　${stats.join(' ／ ')}</div>`;
  }
  return html;
}

export function preview(popup, config) {
  const shots = [
    scene('bat','壁を越えた日','限界突破','青葉 悠　パワー上限 90 → 96','prism'),
    scene('sunset','性格イベント / 青葉 悠','負けず嫌い','先発を目指して居残り練習　パワー ＋2','gold'),
    awakening({name:'青葉 悠',key:'power',before:85,after:90}),
    streakScene({name:'夏目 蓮',streak:5},false),
    {...scoringPlay(4,4,1),detail:'8回裏　青葉 悠　＋4点'},
    scene('pitch','STRIKE OUT','奪三振！','夏目 蓮','blue'),
    scene('bench','夏予選 決勝','サヨナラ勝ち','青空　4 − 3　白波'),
    talent({name:'朝日 翔'}),
    scene('sunset','夏の甲子園 準決勝','試合終了','青空　2 − 3　南風','quiet'),
    scene('flag','夏の甲子園 決勝','全国制覇','青空　7 − 4　白波','prism')
  ];
  const d = popup('演出サンプル', `<div id="kcDemo" aria-live="polite"></div>
    <div class="kc-choices">${shots.map((shot,i) => `<button data-sample="${i}">${shot.title}</button>`).join('')}</div>
    <p class="note">架空の試合・選手によるサンプルです。選び直すと再生できます。</p>`);
  function show(i) {
    d.querySelector('#kcDemo').innerHTML = banner(shots[i]);
    d.querySelectorAll('[data-sample]').forEach(b => b.setAttribute('aria-pressed', Number(b.dataset.sample) === i));
    if (shots[i].tone !== 'quiet') playEffect(config, shots[i].photo === 'flag' ? 'champion' : 'great');
  }
  d.querySelectorAll('[data-sample]').forEach(b => b.onclick = () => show(Number(b.dataset.sample)));
  show(0);
}
