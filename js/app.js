/* Révision Academy — logique de l'application (séances, progression, mises à jour). */
// ---------- État et sauvegarde ----------
const KEY = "ai-fluency-quiz-v1";
let boxes = {};          // id -> {b: niveau 0..2, s: dernière séance}
let filter = null;       // thème sélectionné ou null
let session = null;      // séance en cours
function load(){ try{ const d = JSON.parse(localStorage.getItem(KEY)); if(d && d.boxes) boxes = d.boxes; }catch(e){} }
function save(){ try{ localStorage.setItem(KEY, JSON.stringify({boxes})); }catch(e){} }
const box = id => (boxes[id] ? boxes[id].b : 0);
const $ = id => document.getElementById(id);
const shuffle = a => { a = a.slice(); for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; };

// ---------- Accueil ----------
function renderHome(){
  const all = MCQ.concat(OPEN);
  $("total").textContent = all.length;
  $("mastered").textContent = all.filter(q => box(q.id) >= 2).length;
  const ul = $("themes"); ul.textContent = "";
  Object.keys(THEMES).forEach(k => {
    const qs = all.filter(q => q.t === k), ok = qs.filter(q => box(q.id) >= 2).length;
    const li = document.createElement("li"), b = document.createElement("button");
    b.setAttribute("aria-pressed", String(filter === k));
    const name = document.createElement("span"); name.textContent = THEMES[k];
    const n = document.createElement("span"); n.className = "n"; n.textContent = ok + " / " + qs.length;
    const bar = document.createElement("span"); bar.className = "bar";
    const fill = document.createElement("i"); fill.style.width = (qs.length ? 100*ok/qs.length : 0) + "%"; bar.appendChild(fill);
    b.append(name, n, bar);
    b.addEventListener("click", () => { filter = (filter === k ? null : k); renderHome(); });
    li.appendChild(b); ul.appendChild(li);
  });
  $("filterHint").textContent = filter ? "Thème sélectionné : " + THEMES[filter] + ". Touchez-le à nouveau pour tout travailler." : "Touchez un thème pour ne travailler que celui-là.";
}
function show(id){ ["home","play","end"].forEach(s => $(s).hidden = (s !== id)); window.scrollTo(0,0); }

// ---------- Séance ----------
function pick(pool, n){
  // priorité aux questions les moins acquises, puis aux moins récemment vues
  const ranked = shuffle(pool).sort((a,b) => box(a.id) - box(b.id) || ((boxes[a.id]||{}).s||0) - ((boxes[b.id]||{}).s||0));
  return shuffle(ranked.slice(0, n));
}
function start(kind){
  const pool = (kind === "open" ? OPEN : MCQ).filter(q => !filter || q.t === filter);
  const list = pick(pool.length ? pool : (kind === "open" ? OPEN : MCQ), kind === "open" ? 3 : 10);
  session = {kind, list, i:0, good:0, missed:[], stamp:Date.now()};
  show("play"); renderQ();
}
function renderQ(){
  const q = session.list[session.i];
  $("pos").textContent = "Question " + (session.i+1) + " sur " + session.list.length;
  $("lesson").textContent = THEMES[q.t];
  $("qText").textContent = q.q;
  $("fb").hidden = true; $("next").hidden = true; $("rate").hidden = true;
  const opts = $("opts"); opts.textContent = "";
  const isOpen = session.kind === "open";
  $("openBox").hidden = !isOpen; opts.hidden = isOpen;
  if(isOpen) return;
  shuffle(q.o.map((text,i) => ({text, right: i===0}))).forEach(o => {
    const b = document.createElement("button"); b.className = "opt"; b.textContent = o.text;
    b.addEventListener("click", () => answer(q, o, b));
    opts.appendChild(b);
  });
}
function grade(q, level){ // level : 0 raté, 1 partiel, 2 réussi
  const cur = box(q.id);
  boxes[q.id] = {b: level === 2 ? Math.min(2, cur+1) : level === 1 ? Math.min(cur,1) : 0, s: session.stamp};
  if(level === 2) session.good++; else session.missed.push(q);
  save();
}
function answer(q, o, btn){
  [...$("opts").children].forEach(b => { b.disabled = true; if(b.textContent === q.o[0]) b.classList.add("ok"); });
  if(!o.right) btn.classList.add("ko");
  grade(q, o.right ? 2 : 0);
  feedback(o.right ? "Bonne réponse." : "Ce n'est pas ça.", o.right, [q.e], q.l);
  $("next").hidden = false; $("next").focus();
}
function feedback(title, ok, lines, lesson){
  const fb = $("fb"); fb.textContent = ""; fb.className = "fb " + (ok === null ? "" : ok ? "ok" : "ko");
  const s = document.createElement("strong"); s.textContent = title; fb.appendChild(s);
  if(lines.length === 1){ const p = document.createElement("p"); p.textContent = lines[0]; fb.appendChild(p); }
  else { const ul = document.createElement("ul"); ul.className = "expected"; lines.forEach(t => { const li = document.createElement("li"); li.textContent = t; ul.appendChild(li); }); fb.appendChild(ul); }
  const sm = document.createElement("small"); sm.textContent = "À revoir dans le cours : " + lesson; fb.appendChild(sm);
  fb.hidden = false;
}
$("reveal").addEventListener("click", () => {
  const q = session.list[session.i];
  $("openBox").hidden = true;
  feedback("Éléments attendus", null, q.a, q.l);
  $("rate").hidden = false;
});
$("rate").addEventListener("click", e => {
  const b = e.target.closest("button"); if(!b) return;
  grade(session.list[session.i], Number(b.dataset.r)); advance();
});
$("next").addEventListener("click", advance);
function advance(){
  session.i++;
  if(session.i < session.list.length) renderQ(); else finish();
}
function finish(){
  const n = session.list.length, g = session.good;
  $("endScore").textContent = g + " / " + n;
  $("endLabel").textContent = session.kind === "open" ? "défis réussis" : "bonnes réponses";
  $("endMsg").textContent = g === n ? "Séance sans faute. Ces questions reviendront moins souvent."
    : g >= n*0.7 ? "Solide. Les points ci-dessous reviendront en priorité à la prochaine séance."
    : "Il reste du travail sur ce thème. Relisez les leçons indiquées, puis relancez une séance.";
  const ul = $("missed"); ul.textContent = "";
  session.missed.forEach(q => {
    const li = document.createElement("li"), b = document.createElement("b"), s = document.createElement("span");
    b.textContent = q.q; s.textContent = (q.o ? q.o[0] + " " : "") + "(" + q.l + ")";
    li.append(b, s); ul.appendChild(li);
  });
  const kind = session.kind; session = null; lastKind = kind;
  renderHome(); show("end");
}
let lastKind = "mcq";
$("startQuiz").addEventListener("click", () => start("mcq"));
$("startOpen").addEventListener("click", () => start("open"));
$("again").addEventListener("click", () => start(lastKind));
$("backHome").addEventListener("click", () => show("home"));
$("quit").addEventListener("click", () => { session = null; renderHome(); show("home"); });

// Remise à zéro en deux temps (pas de boîte de dialogue du navigateur)
let armed = false;
$("reset").addEventListener("click", () => {
  if(!armed){ armed = true; $("reset").textContent = "Confirmer : effacer toute ma progression"; setTimeout(() => { armed = false; $("reset").textContent = "Remettre ma progression à zéro"; }, 4000); return; }
  boxes = {}; save(); armed = false; $("reset").textContent = "Remettre ma progression à zéro"; renderHome();
});

load(); renderHome();

// ---------- Fonctionnement hors ligne et mises à jour ----------
if ('serviceWorker' in navigator) {
  let demande = false;
  const proposer = sw => {
    $("maj").hidden = false;
    $("majBtn").onclick = () => { demande = true; sw.postMessage('activer'); };
  };
  navigator.serviceWorker.register('sw.js').then(reg => {
    if (reg.waiting && navigator.serviceWorker.controller) proposer(reg.waiting);
    reg.addEventListener('updatefound', () => {
      const sw = reg.installing;
      sw.addEventListener('statechange', () => {
        if (sw.state === 'installed' && navigator.serviceWorker.controller) proposer(sw);
      });
    });
  }).catch(() => { /* sans service worker, l'application fonctionne quand même en ligne */ });
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (demande) location.reload(); });
}
