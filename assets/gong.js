// Gong-Website. Ohne JavaScript bleibt alles lesbar, hier kommt nur Bewegung und Komfort dazu
const all = (s, f) => document.querySelectorAll(s).forEach(f), ua = navigator.userAgent, calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const apple = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
if (/Android/.test(ua)) document.body.classList.add("android");
else if (/TikTok|musical_ly|Bytedance|Instagram|FBAN|FBAV|Snapchat/i.test(ua)) document.body.classList.add("inapp");
const toast = text => { document.querySelector(".toast")?.remove(); const t = Object.assign(document.createElement("div"), { className: "toast", textContent: text }); t.setAttribute("role", "status"); document.body.append(t); setTimeout(() => t.remove(), 2600); };

// Auftauchen beim Runterscrollen. Wer hochscrollt, sieht es rückwärts
const seen = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle("in", e.isIntersecting || e.boundingClientRect.top < 0)), { rootMargin: "0px 0px -12% 0px" });
all(".rv", e => seen.observe(e));

// Die Glocke. Der Ton entsteht im Browser und nur, wenn jemand sie antippt
let audio;
const sound = () => {
  try {
    audio ||= new AudioContext(); audio.resume();
    const now = audio.currentTime, out = audio.createGain(); out.gain.value = 0.16; out.connect(audio.destination);
    [[523, 1, 2.6], [659, 0.5, 2], [1049, 0.45, 1.5], [1571, 0.25, 0.9], [2210, 0.12, 0.5]].forEach(([f, v, t]) => {
      const o = audio.createOscillator(), g = audio.createGain(); o.frequency.value = f;
      g.gain.setValueAtTime(0, now); g.gain.linearRampToValueAtTime(v, now + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, now + t);
      o.connect(g).connect(out); o.start(now); o.stop(now + t);
    });
  } catch (e) {}
};
const swing = b => { b.classList.remove("swing"); void b.getBoundingClientRect(); b.classList.add("swing"); };
all(".ring", b => {
  b.addEventListener("click", () => { swing(b); sound(); });
  new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { o.disconnect(); setTimeout(() => swing(b), 350); } }, { threshold: 0.8 }).observe(b);
});

// Der Schultag läuft von selbst wie eine Story: Ist ein Balken voll, kommt die nächste Uhrzeit. Antippen springt dorthin
const day = document.querySelector(".day");
if (day) {
  const stage = day.querySelector(".stage"), capts = [...day.querySelectorAll(".capt")], pics = [...day.querySelectorAll(".shots .pic")];
  const clock = day.querySelector(".clock"), small = day.querySelector(".bar span"), times = capts.map(c => c.dataset.t);
  clock.innerHTML = [..."00:00"].map(c => c === ":" ? "<span>:</span>" : `<span class="reel"><span>${[..."0123456789"].map(n => `<i>${n}</i>`).join("")}</span></span>`).join("");
  const reels = [...clock.querySelectorAll(".reel>span")];
  const picks = [...day.querySelectorAll("[data-z]")], halt = day.querySelector(".halt");
  let ist = 0, sichtbar = false, stopp = false;
  const go = i => {
    ist = i; picks.forEach((b, k) => { b.setAttribute("aria-pressed", k === i); b.classList.toggle("da", k < i); });
    stage.dataset.s = i + 1; small.textContent = times[i];
    [...times[i].replace(":", "")].forEach((n, k) => { reels[k].style.transform = `translateY(${-10 * n}%)`; });
    capts.forEach((c, k) => { c.classList.toggle("on", k === i); c.classList.toggle("past", k < i); });
    pics.forEach((p, k) => p.classList.toggle("on", k === i));
  };
  go(0);
  // Der Kopf nimmt die Farbe der Fläche an, über der er gerade steht
  const top = document.querySelector(".top"), hero = document.querySelector(".hero"), over = new Set([hero]);
  const tone = () => { if (over.has(day)) top.dataset.tone = stage.dataset.s; else if (over.has(hero)) top.dataset.tone = "0"; else delete top.dataset.tone; };
  const head = new IntersectionObserver(es => { es.forEach(e => over[e.isIntersecting ? "add" : "delete"](e.target)); tone(); }, { rootMargin: "-32px 0px -88% 0px" });
  head.observe(hero); head.observe(day); tone();
  const lauf = () => stage.classList.toggle("run", sichtbar && !stopp && !document.hidden);
  const zu = i => { if (i !== ist) { go(i); return tone(); } const b = picks[i]; b.setAttribute("aria-pressed", "false"); void b.offsetWidth; b.setAttribute("aria-pressed", "true"); };
  picks.forEach((b, k) => { b.addEventListener("click", () => zu(k)); b.addEventListener("animationend", () => { if (k === ist) zu((k + 1) % picks.length); }); });
  halt.addEventListener("click", () => { stopp = !stopp; halt.setAttribute("aria-pressed", stopp); halt.setAttribute("aria-label", stopp ? "Weiter" : "Anhalten"); lauf(); });
  // Läuft nur, solange man es sieht
  new IntersectionObserver(es => { sichtbar = es.at(-1).isIntersecting; lauf(); }, { threshold: 0.4 }).observe(stage);
  document.addEventListener("visibilitychange", lauf);
}

// Links wie hilfe/#android öffnen gleich die passende Antwort
const open = () => { const d = location.hash.length > 1 && document.getElementById(decodeURIComponent(location.hash.slice(1))); if (d && d.tagName === "DETAILS") { d.open = true; d.scrollIntoView(); } };
addEventListener("hashchange", open); all('a[href^="#"]', a => a.addEventListener("click", () => setTimeout(open))); open();

// Gong läuft nur auf iPhone und iPad, sonst gibt es statt der Datei einen Hinweis
if (!apple) all("[data-dl]", a => a.addEventListener("click", e => { e.preventDefault(); toast("Öffne diese Seite auf deinem iPhone"); }));
all("[data-share]", b => b.addEventListener("click", async () => {
  const url = "https://gong-app.de/", text = "Unser Stundenplan als Widget, mit Ausfällen und Countdown bis Schluss";
  try { if (navigator.share) return await navigator.share({ title: "Gong", text, url }); await navigator.clipboard.writeText(`${text}: ${url}`); toast("Link kopiert"); } catch (e) {}
}));

// Text aus einem Feld kopieren
all("[data-kopie]", b => b.addEventListener("click", async () => {
  const e = document.getElementById(b.dataset.kopie);
  try { await navigator.clipboard.writeText(e.textContent); toast("Kopiert"); } catch (x) { getSelection().selectAllChildren(e); toast("Bitte den markierten Text kopieren"); }
}));

// Menü auf dem Handy: ein Tipp daneben schließt es
const menu = document.querySelector(".menu");
if (menu) { document.addEventListener("click", e => { if (menu.open && !menu.contains(e.target)) menu.open = false; }); document.addEventListener("keydown", e => { if (e.key === "Escape") menu.open = false; }); }
