// 52 Builds: renders everything from builds.json
(async () => {
  let data;
  try {
    data = await (await fetch("builds.json", { cache: "no-cache" })).json();
  } catch (e) {
    document.getElementById("log").textContent = "Couldn't load builds.json. Preview the site through a local server (see README).";
    return;
  }

  // ---- Helpers
  const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const DAY = 864e5;
  const wkStart = n => new Date(START.getFullYear(), START.getMonth(), START.getDate() + (n - 1) * 7);
  const fmt = d => d.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
  const START = new Date(data.start + "T00:00:00");
  const { builds, backlog, rules } = data;
  const byWeek = Object.fromEntries(builds.map(b => [b.week, b]));
  const now = new Date();
  const cur = Math.max(1, Math.min(52, Math.floor((now - START) / DAY / 7) + 1));
  const shipped = w => byWeek[w]?.status === "shipped";
  const joker = w => byWeek[w]?.status === "joker";

  // ---- Stats
  const nShipped = builds.filter(b => b.status === "shipped").length;
  document.getElementById("sShipped").textContent = nShipped + " / 52";
  let streak = 0, w = shipped(cur) ? cur : cur - 1;
  while (w >= 1 && (shipped(w) || joker(w))) { if (shipped(w)) streak++; w--; }
  document.getElementById("sStreak").textContent = streak;
  document.getElementById("sStreakL").textContent = "week streak";
  const deadline = new Date(wkStart(cur).getTime() + 7 * DAY - 1000);
  const tick = () => {
    const ms = deadline - new Date();
    const el = document.getElementById("sDue"), lab = document.getElementById("sDueL");
    if (shipped(cur)) { el.textContent = "Done"; lab.textContent = "week " + cur + " is stamped"; return; }
    if (ms <= 0) { el.textContent = "0h"; lab.textContent = "week " + cur + " is due"; return; }
    const d = Math.floor(ms / DAY), h = Math.floor(ms % DAY / 36e5), m = Math.floor(ms % 36e5 / 6e4);
    el.textContent = d > 0 ? d + "d " + h + "h" : h + "h " + m + "m";
    lab.textContent = "until week " + cur + " is due";
  };
  tick(); setInterval(tick, 30000);
  document.getElementById("today").textContent = now.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

  // ---- Card
  let g = "";
  for (let q = 0; q < 4; q++) {
    for (let i = 1; i <= 13; i++) {
      const n = q * 13 + i, b = byWeek[n];
      let cls = n > cur ? "future" : n === cur ? "now" : (shipped(n) || joker(n) ? "" : "missed");
      if (shipped(n)) cls += " done";
      if (b && b.status !== "joker") cls += " has";
      const label = "Week " + n + ", " + fmt(wkStart(n)) + (b ? ": " + b.title + " (" + (b.status === "shipped" ? "shipped" : b.status === "joker" ? "joker week" : "in progress") + ")" : "");
      g += '<button class="slot ' + cls + '" data-w="' + n + '" aria-label="' + esc(label) + '"' + (b && b.status !== "joker" ? "" : ' tabindex="-1"') + '>'
        + '<span class="n">' + n + '</span><span class="d">' + fmt(wkStart(n)) + '</span>'
        + (joker(n) ? '<span class="j">J</span>' : "") + '</button>';
    }
  }
  const grid = document.getElementById("grid");
  grid.innerHTML = g;
  grid.addEventListener("click", e => {
    const s = e.target.closest(".slot.has"); if (!s) return;
    location.hash = "week-" + s.dataset.w;
  });

  // ---- Log
  const field = (label, v, full) => '<div' + (full ? ' class="full"' : '') + '><dt>' + label + '</dt><dd' + (v ? "" : ' class="empty"') + '>' + (v ? esc(v) : "Filled in on ship day") + '</dd></div>';
  const media = b => {
    const m = b.media || {}, shape = m.shape === "phone" ? "phone" : "wide";
    if (!m.src) return '<figure class="media"><div class="frame ' + shape + ' empty">Demo GIF coming soon</div></figure>';
    const el = /\.(mp4|webm)$/i.test(m.src)
      ? '<video src="' + esc(m.src) + '" autoplay muted loop playsinline aria-label="' + esc(m.alt || "") + '"></video>'
      : '<img src="' + esc(m.src) + '" alt="' + esc(m.alt || "") + '" loading="lazy">';
    return '<figure class="media"><div class="frame ' + shape + '">' + el + '</div>' + (m.alt ? '<figcaption class="cap">' + esc(m.alt) + '</figcaption>' : '') + '</figure>';
  };
  document.getElementById("log").innerHTML = builds.filter(b => b.status !== "joker").sort((a, b) => b.week - a.week).map(b => {
    const s = wkStart(b.week), e = new Date(s.getTime() + 6 * DAY);
    return '<article class="entry" id="week-' + b.week + '">'
      + '<div class="side"><div class="wk">' + String(b.week).padStart(2, "0") + '</div>'
      + '<span class="chip' + (b.status === "shipped" ? " ship" : "") + '">' + (b.status === "shipped" ? "Shipped" : "In progress") + '</span>'
      + '<div class="meta">' + fmt(s) + " – " + fmt(e) + '</div></div>'
      + '<div class="body"><h3>' + esc(b.title) + '</h3><p class="sum">' + esc(b.summary) + '</p>'
      + media(b)
      + '<dl class="fields">' + field("The problem", b.problem) + field("How I built it", b.approach)
      + field("Where the AI went wrong", b.wrong) + field("Lesson for next time", b.lesson) + '</dl>'
      + '<div class="foot">'
      + '<div><span>Built with </span>' + esc(b.tools.join(", ")) + '</div>'
      + '<div><span>Time </span>' + (b.time ? esc(b.time) : "–") + '</div>'
      + b.links.map(l => '<a href="' + esc(l.url) + '">' + esc(l.label) + ' →</a>').join("")
      + '</div></div>'
      + '</article>';
  }).join("");

  // Videos inserted via innerHTML don't always autoplay: force muted playback.
  document.querySelectorAll("#log video").forEach(v => { v.muted = true; v.play().catch(() => {}); });

  document.getElementById("backlog").innerHTML = backlog.length === 0 ? '<li class="none">Nothing queued yet. Next week\'s idea goes here.</li>' : backlog.map(b => '<li><b>' + esc(b.title) + (b.platform ? ' <span class="tag">' + esc(b.platform) + '</span>' : '') + '</b>' + esc(b.note) + '</li>').join("");
  document.getElementById("rules").innerHTML = rules.map(r => '<li>' + esc(r) + '</li>').join("");
})();
