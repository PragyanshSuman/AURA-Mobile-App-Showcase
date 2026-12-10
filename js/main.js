/* Aura website — interactions. No frameworks, no trackers, no network calls. */
(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /* ---------------- header, menu, reveal ---------------- */
  const head = $(".site-head");
  const onScroll = () => head && head.classList.toggle("scrolled", scrollY > 10);
  addEventListener("scroll", onScroll, { passive: true }); onScroll();
  const menuBtn = $(".menu-btn"), nav = $(".nav");
  if (menuBtn && nav) {
    menuBtn.addEventListener("click", () => { const o = nav.classList.toggle("open"); menuBtn.setAttribute("aria-expanded", o); });
    $$("a", nav).forEach((a) => a.addEventListener("click", () => { nav.classList.remove("open"); menuBtn.setAttribute("aria-expanded", "false"); }));
  }
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px" });
  $$(".reveal").forEach((el) => io.observe(el));

  // Active section in nav
  const navLinks = $$('.nav a[href^="#"]');
  if (navLinks.length) {
    const map = new Map(navLinks.map((a) => [a.getAttribute("href").slice(1), a]));
    const so = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) { navLinks.forEach((a) => a.classList.remove("active")); map.get(e.target.id)?.classList.add("active"); }
    }), { rootMargin: "-45% 0px -50% 0px" });
    map.forEach((_, id) => { const s = document.getElementById(id); if (s) so.observe(s); });
  }

  /* ---------------- tabs ---------------- */
  $$("[data-tabs]").forEach((group) => {
    const btns = $$('[role="tab"]', group);
    btns.forEach((b) => b.addEventListener("click", () => {
      btns.forEach((x) => { x.setAttribute("aria-selected", x === b); const p = document.getElementById(x.getAttribute("aria-controls")); if (p) p.hidden = x !== b; });
    }));
  });

  /* ---------------- lightbox ---------------- */
  const lb = $(".lightbox");
  if (lb) {
    $$("[data-zoom]").forEach((f) => f.addEventListener("click", () => {
      const img = $("img", f); $("img", lb).src = img.src; $("img", lb).alt = img.alt; $("p", lb).textContent = $("figcaption", f)?.textContent || img.alt;
      lb.classList.add("open");
    }));
    lb.addEventListener("click", () => lb.classList.remove("open"));
    addEventListener("keydown", (e) => { if (e.key === "Escape") lb.classList.remove("open"); });
  }

  /* ---------------- generated covers (cloth, gilt, three period styles) ---------------- */
  const CLOTHS = ["#2f4858", "#6b2d3c", "#33553f", "#5b4a2e", "#3d3b6e", "#2e5a6b", "#6a3f5e", "#4a4a4a", "#5a2a1e", "#23404f"];
  const STYLES = ["victorian", "label", "nouveau"];
  const hash = (s) => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const coverHTML = (title, author, extra = "") => {
    const h = hash(title + author); const style = STYLES[h % 3]; const cloth = CLOTHS[(h >>> 3) % CLOTHS.length];
    return `<div class="cover ${style} ${extra}" style="--cloth:${cloth}" role="img" aria-label="${esc(title)} by ${esc(author)}"><span class="t">${esc(title)}</span>${style === "label" ? '<span class="bands"></span>' : ""}<span class="a">${esc(author)}</span></div>`;
  };
  $$("[data-cover]").forEach((el) => { el.outerHTML = coverHTML(el.dataset.cover, el.dataset.author || ""); });

  const CLASSICS = [
    ["Pride and Prejudice", "Jane Austen", "Romance · Classic"], ["Alice's Adventures in Wonderland", "Lewis Carroll", "Children's · Adventure"],
    ["Frankenstein", "Mary Shelley", "Gothic · Sci-Fi"], ["The Adventures of Sherlock Holmes", "Arthur Conan Doyle", "Mystery"],
    ["The Great Gatsby", "F. Scott Fitzgerald", "Classic · Romance"], ["Moby Dick", "Herman Melville", "Adventure"], ["Dracula", "Bram Stoker", "Gothic"],
    ["Jane Eyre", "Charlotte Brontë", "Romance · Gothic"], ["A Tale of Two Cities", "Charles Dickens", "Classic"], ["The Picture of Dorian Gray", "Oscar Wilde", "Gothic"],
    ["Wuthering Heights", "Emily Brontë", "Romance · Gothic"], ["Crime and Punishment", "Fyodor Dostoyevsky", "Classic · Mystery"],
    ["The Count of Monte Cristo", "Alexandre Dumas", "Adventure"], ["Leaves of Grass", "Walt Whitman", "Poetry"], ["The Odyssey", "Homer", "Adventure · Poetry"],
    ["The Time Machine", "H. G. Wells", "Sci-Fi"], ["The War of the Worlds", "H. G. Wells", "Sci-Fi"], ["Twenty Thousand Leagues Under the Sea", "Jules Verne", "Sci-Fi · Adventure"],
    ["Around the World in Eighty Days", "Jules Verne", "Adventure"], ["Treasure Island", "Robert Louis Stevenson", "Adventure"],
    ["Strange Case of Dr Jekyll and Mr Hyde", "Robert Louis Stevenson", "Gothic · Mystery"], ["The Hound of the Baskervilles", "Arthur Conan Doyle", "Mystery"],
    ["The Moonstone", "Wilkie Collins", "Mystery"], ["The Yellow Wallpaper", "Charlotte Perkins Gilman", "Gothic"], ["Emma", "Jane Austen", "Romance"],
    ["Sense and Sensibility", "Jane Austen", "Romance"], ["Great Expectations", "Charles Dickens", "Classic"], ["Adventures of Huckleberry Finn", "Mark Twain", "Adventure"],
    ["The Adventures of Tom Sawyer", "Mark Twain", "Adventure"], ["Peter Pan", "J. M. Barrie", "Children's"], ["The Wonderful Wizard of Oz", "L. Frank Baum", "Children's"],
    ["Don Quixote", "Miguel de Cervantes", "Adventure"], ["Heart of Darkness", "Joseph Conrad", "Classic"], ["Metamorphosis", "Franz Kafka", "Classic"],
    ["War and Peace", "Leo Tolstoy", "Classic"], ["Romeo and Juliet", "William Shakespeare", "Drama · Romance"], ["Hamlet", "William Shakespeare", "Drama"],
    ["The Republic", "Plato", "Philosophy"], ["The Prince", "Niccolò Machiavelli", "Philosophy"],
  ];
  const mq = $("#classics-track");
  if (mq) {
    const one = CLASSICS.map(([t, a, g]) => `<figure style="width:132px;flex-shrink:0">${coverHTML(t, a)}<figcaption style="text-align:left;margin-top:10px"><span style="color:var(--cream);font-size:13px;display:block;line-height:1.3">${esc(t)}</span>${esc(g)}</figcaption></figure>`).join("");
    mq.innerHTML = one + one.replaceAll('role="img"', 'aria-hidden="true"');
  }
  const cc = $("#classics-count"); if (cc) cc.textContent = CLASSICS.length;

  /* ---------------- live greeting + quote of the day (as on the Home screen) ---------------- */
  const QUOTES = [
    ["So many books, so little time.", "Frank Zappa"], ["A reader lives a thousand lives before he dies.", "George R. R. Martin"],
    ["There is no friend as loyal as a book.", "Ernest Hemingway"], ["Books are a uniquely portable magic.", "Stephen King"],
    ["I have always imagined that Paradise will be a kind of library.", "Jorge Luis Borges"], ["Once you learn to read, you will be forever free.", "Frederick Douglass"],
    ["A room without books is like a body without a soul.", "Marcus Tullius Cicero"], ["Reading is to the mind what exercise is to the body.", "Joseph Addison"],
    ["We read to know we are not alone.", "William Nicholson"], ["Think before you speak. Read before you think.", "Fran Lebowitz"],
    ["Today a reader, tomorrow a leader.", "Margaret Fuller"], ["The more that you read, the more things you will know.", "Dr. Seuss"],
  ];
  const now = new Date();
  const doy = Math.floor((now - new Date(now.getFullYear(), 0, 0)) / 864e5);
  const [qt, qa] = QUOTES[doy % QUOTES.length];
  $$("[data-quote]").forEach((el) => (el.innerHTML = `“${esc(qt)}”<cite>— ${esc(qa)}</cite>`));
  const hr = now.getHours();
  const greet = hr < 5 ? "Still up reading?" : hr < 12 ? "Good morning" : hr < 17 ? "Good afternoon" : hr < 22 ? "Good evening" : "Good night";
  $$("[data-greeting]").forEach((el) => (el.textContent = greet));

  /* ---------------- reader demo: themes, type, presets ---------------- */
  const THEMES = {
    Paper: { pg: "#F6F1E6", tx: "#1E1C19", sc: "#5A544B", ac: "#1F57A3", chrome: "#FFFDF8", rule: "#D3C9B7", dark: false },
    Sepia: { pg: "#F0E2C8", tx: "#38291B", sc: "#66523C", ac: "#8A3A0E", chrome: "#FCF4E5", rule: "#D6C09C", dark: false },
    Cream: { pg: "#FBF5E6", tx: "#1A1A1A", sc: "#524F48", ac: "#1B58A0", chrome: "#FFFFFF", rule: "#DCD2BA", dark: false },
    Night: { pg: "#1A1B1E", tx: "#E3DED5", sc: "#ADA89E", ac: "#9CC3F0", chrome: "#2B2D33", rule: "#3C3F46", dark: true },
    Black: { pg: "#000000", tx: "#D9D4CB", sc: "#A19C93", ac: "#9CC3F0", chrome: "#1C1C1F", rule: "#2C2C30", dark: true },
    Contrast: { pg: "#000000", tx: "#FFFFFF", sc: "#EDEDED", ac: "#FFE34D", chrome: "#121212", rule: "#BDBDBD", dark: true },
  };
  const demo = $("#reader-demo");
  if (demo) {
    const spread = $(".spread", demo);
    const pages = $$(".pg", demo);
    const sw = $("#theme-swatches");
    sw.innerHTML = Object.entries(THEMES).map(([n, t]) =>
      `<button class="theme-sw" aria-pressed="${n === "Paper"}" data-theme="${n}" style="background:${t.pg};color:${t.tx}"><span class="lines"><i style="background:${t.tx}"></i><i style="background:${t.tx}"></i><i style="background:${t.ac}"></i></span>${n}</button>`).join("");
    const setTheme = (n) => {
      const t = THEMES[n];
      for (const [k, v] of Object.entries({ pg: t.pg, tx: t.tx, sc: t.sc, ac: t.ac, chrome: t.chrome, rule: t.rule })) demo.style.setProperty("--" + k, v);
      demo.style.setProperty("--hl", t.dark ? "rgba(240,228,66,.42)" : "rgba(240,228,66,.38)");
      spread.classList.toggle("dark", t.dark);
      $$(".theme-sw", sw).forEach((b) => b.setAttribute("aria-pressed", b.dataset.theme === n));
    };
    sw.addEventListener("click", (e) => { const b = e.target.closest(".theme-sw"); if (b) setTheme(b.dataset.theme); });

    const size = $("#ctl-size"), lh = $("#ctl-lh"), sizeOut = $("#size-out");
    const applyType = () => { demo.style.setProperty("--fs", size.value + "px"); demo.style.setProperty("--lh", lh.value); sizeOut.textContent = Math.round(size.value * 1.15) + " pt"; };
    size.addEventListener("input", applyType); lh.addEventListener("input", applyType);
    $$("[data-font]").forEach((b) => b.addEventListener("click", () => {
      $$("[data-font]").forEach((x) => x.setAttribute("aria-pressed", x === b)); pages.forEach((p) => p.classList.toggle("sans", b.dataset.font === "sans"));
    }));
    $("#ctl-justify").addEventListener("change", (e) => pages.forEach((p) => (p.style.textAlign = e.target.checked ? "justify" : "left")));
    $("#ctl-hyph").addEventListener("change", (e) => pages.forEach((p) => (p.style.hyphens = e.target.checked ? "auto" : "manual")));
    $("#ctl-texture").addEventListener("change", (e) => spread.classList.toggle("notex", !e.target.checked));

    // Bionic-style emphasis: embolden the first part of each word.
    const originals = pages.map((p) => p.innerHTML);
    const bionic = (html) => html.replace(/>([^<]+)</g, (m, txt) => ">" + txt.replace(/([A-Za-zÀ-ɏ’']+)/g, (w) => { const k = Math.ceil(w.length * 0.45); return `<b>${w.slice(0, k)}</b>${w.slice(k)}`; }) + "<");
    const bion = $("#ctl-bionic");
    bion.addEventListener("change", () => pages.forEach((p, i) => { p.innerHTML = bion.checked ? bionic(originals[i]) : originals[i]; p.classList.toggle("bionic", bion.checked); }));

    // Focus: dim all but the current paragraph
    const focus = $("#ctl-focus");
    focus.addEventListener("change", () => pages.forEach((p) => p.classList.toggle("focus", focus.checked)));
    demo.addEventListener("click", (e) => { const p = e.target.closest(".pg p"); if (p && focus.checked) { $$(".pg p", demo).forEach((x) => x.classList.toggle("cur", x === p)); } });

    // Presets set several things at once, as in Settings → Reading preset.
    const PRESETS = {
      Comfortable: { theme: "Paper", fs: 15.5, lh: 1.62, font: "serif", bionic: false, focus: false },
      "Dyslexia-friendly": { theme: "Cream", fs: 17, lh: 1.9, font: "sans", bionic: true, focus: false },
      "Low vision": { theme: "Contrast", fs: 21, lh: 1.7, font: "sans", bionic: false, focus: false },
      Focus: { theme: "Sepia", fs: 16, lh: 1.7, font: "serif", bionic: false, focus: true },
    };
    $$("[data-preset]").forEach((b) => b.addEventListener("click", () => {
      $$("[data-preset]").forEach((x) => x.setAttribute("aria-pressed", x === b));
      const p = PRESETS[b.dataset.preset];
      setTheme(p.theme); size.value = p.fs; lh.value = p.lh; applyType();
      $(`[data-font="${p.font}"]`).click();
      if (bion.checked !== p.bionic) { bion.checked = p.bionic; bion.dispatchEvent(new Event("change")); }
      if (focus.checked !== p.focus) { focus.checked = p.focus; focus.dispatchEvent(new Event("change")); }
      if (p.focus) $$(".pg p", demo)[1]?.classList.add("cur");
    }));

    // Ribbon bookmark
    const ribbon = $(".ribbon", demo);
    $("#ctl-ribbon").addEventListener("click", (e) => { const on = ribbon.classList.toggle("on"); e.currentTarget.setAttribute("aria-pressed", on); });

    // Read aloud with word sync
    let speakTimer = null;
    const aloud = $("#ctl-aloud");
    aloud.addEventListener("click", () => {
      if (speakTimer) { clearInterval(speakTimer); speakTimer = null; $$(".spoken", demo).forEach((s) => s.replaceWith(...s.childNodes)); aloud.setAttribute("aria-pressed", "false"); aloud.lastChild.textContent = " Read aloud"; return; }
      aloud.setAttribute("aria-pressed", "true"); aloud.lastChild.textContent = " Stop";
      const p = $$(".pg p", demo)[0];
      const words = []; const walker = document.createTreeWalker(p, NodeFilter.SHOW_TEXT);
      const texts = []; while (walker.nextNode()) texts.push(walker.currentNode);
      texts.forEach((tn) => {
        const frag = document.createDocumentFragment();
        tn.textContent.split(/(\s+)/).forEach((part) => { if (/\S/.test(part)) { const s = document.createElement("span"); s.textContent = part; s.dataset.w = 1; frag.appendChild(s); words.push(s); } else frag.appendChild(document.createTextNode(part)); });
        tn.replaceWith(frag);
      });
      let i = 0;
      speakTimer = setInterval(() => {
        words.forEach((w) => w.classList.remove("spoken"));
        if (i >= words.length) { aloud.click(); return; }
        words[i++].classList.add("spoken");
      }, 260);
    });

    // Highlight by press-pause-drag, with a 5-second undo toast
    const toast = $("#hl-toast");
    let toastTimer;
    demo.addEventListener("mouseup", () => {
      const sel = getSelection(); if (!sel || sel.isCollapsed) return;
      const r = sel.getRangeAt(0); if (!demo.contains(r.commonAncestorContainer) || r.toString().trim().length < 2) return;
      if (r.startContainer !== r.endContainer) return; // keep the demo simple: within one run of text
      const m = document.createElement("mark"); try { r.surroundContents(m); } catch { return; }
      sel.removeAllRanges();
      toast.hidden = false; toast.querySelector("button").onclick = () => { m.replaceWith(...m.childNodes); toast.hidden = true; };
      clearTimeout(toastTimer); toastTimer = setTimeout(() => (toast.hidden = true), 5000);
    });
    $$("[data-hl]").forEach((b) => b.addEventListener("click", () => {
      $$("[data-hl]").forEach((x) => x.classList.toggle("on", x === b)); demo.style.setProperty("--hl", b.dataset.hl);
    }));
  }

  /* ---------------- page curl: a leaf rolled around a cylinder that follows the pointer ---------------- */
  const stage = $("#curl-stage");
  if (stage) {
    const cv = $("canvas", stage), ctx = cv.getContext("2d"); const hint = $(".curl-hint", stage);
    let W, H, dpr;
    const PAGES = [
      { title: "Chapter I", body: "It is a truth universally acknowledged, that a single man in possession of a good fortune, must be in want of a wife.\n\nHowever little known the feelings or views of such a man may be on his first entering a neighbourhood, this truth is so well fixed in the minds of the surrounding families, that he is considered the rightful property of some one or other of their daughters." },
      { title: "", body: "“My dear Mr. Bennet,” said his lady to him one day, “have you heard that Netherfield Park is let at last?”\n\nMr. Bennet replied that he had not.\n\n“But it is,” returned she; “for Mrs. Long has just been here, and she told me all about it.”" },
      { title: "", body: "Mr. Bennet made no answer.\n\n“Do you not want to know who has taken it?” cried his wife impatiently.\n\n“You want to tell me, and I have no objection to hearing it.”\n\nThis was invitation enough." },
      { title: "Chapter II", body: "Mr. Bennet was among the earliest of those who waited on Mr. Bingley. He had always intended to visit him, though to the last always assuring his wife that he should not go." },
      { title: "Chapter III", body: "Not all that Mrs. Bennet, however, with the assistance of her five daughters, could ask on the subject, was sufficient to draw from her husband any satisfactory description of Mr. Bingley." },
    ];
    let idx = 0;
    const pageCache = new Map();
    const paperTile = (() => { const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d"); const id = g.createImageData(128, 128);
      for (let i = 0; i < id.data.length; i += 4) { const n = 240 + Math.random() * 15; id.data[i] = n; id.data[i + 1] = n - 6; id.data[i + 2] = n - 18; id.data[i + 3] = 255; } g.putImageData(id, 0, 0); return c; })();
    const renderPage = (i, w, h) => {
      const key = i + ":" + w + ":" + h; if (pageCache.has(key)) return pageCache.get(key);
      const c = document.createElement("canvas"); c.width = w * dpr; c.height = h * dpr; const g = c.getContext("2d"); g.scale(dpr, dpr);
      if (i >= PAGES.length || i < 0) { g.fillStyle = "#efe6d4"; g.fillRect(0, 0, w, h); g.fillStyle = "#b9ab90"; g.font = `italic 500 ${w * .06}px Cormorant, Georgia, serif`; g.textAlign = "center"; g.fillText("⁂", w / 2, h / 2); pageCache.set(key, c); return c; }
      g.fillStyle = g.createPattern(paperTile, "repeat"); g.fillRect(0, 0, w, h);
      const vg = g.createRadialGradient(w / 2, h / 2, h * .3, w / 2, h / 2, h * .85); vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(90,60,20,.16)"); g.fillStyle = vg; g.fillRect(0, 0, w, h);
      const pad = w * .1; let y = pad * 1.2; const fs = Math.max(11, w * .042);
      g.fillStyle = "#5a544b"; g.font = `500 ${fs * .62}px Inter, sans-serif`; g.textAlign = "left";
      g.fillText("PRIDE AND PREJUDICE", pad, y); g.textAlign = "right"; g.fillText(String(i + 1), w - pad, y); g.textAlign = "left"; y += fs * 2;
      if (PAGES[i].title) { g.fillStyle = "#1f57a3"; g.font = `600 ${fs * 1.6}px Cormorant, Georgia, serif`; g.fillText(PAGES[i].title, pad, y); y += fs * 2.2; }
      g.fillStyle = "#1e1c19"; g.font = `${fs}px Georgia, serif`;
      const maxW = w - pad * 2;
      for (const para of PAGES[i].body.split("\n\n")) {
        const words = para.split(" "); let line = "";
        for (const wd of words) { const t = line ? line + " " + wd : wd; if (g.measureText(t).width > maxW) { g.fillText(line, pad, y); y += fs * 1.55; line = wd; } else line = t; }
        g.fillText(line, pad, y); y += fs * 2.1;
      }
      pageCache.set(key, c); return c;
    };
    const resize = () => { dpr = Math.min(devicePixelRatio || 1, 2); const r = stage.getBoundingClientRect(); W = r.width; H = r.height; cv.width = W * dpr; cv.height = H * dpr; pageCache.clear(); draw(); };
    // Geometry: page rect on the right half (single page centred), finger x controls the fold line.
    let fx = null, fy = 0, anim = null;
    const pageRect = () => { const ph = H * .86, pw = Math.min(ph * .7, W * .44); return { x: W / 2, y: (H - ph) / 2, w: pw, h: ph }; };
    function draw() {
      if (!W) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
      const P = pageRect();
      // left page (previous) and book edges
      const L = { x: P.x - P.w, y: P.y, w: P.w, h: P.h };
      ctx.save(); ctx.shadowColor = "rgba(0,0,0,.6)"; ctx.shadowBlur = 40; ctx.shadowOffsetY = 18; ctx.fillStyle = "#e9dfcb"; ctx.fillRect(L.x - 6, L.y - 2, L.w * 2 + 12, L.h + 4); ctx.restore();
      for (let k = 0; k < 6; k++) { ctx.fillStyle = k % 2 ? "#d8ccb3" : "#efe6d2"; ctx.fillRect(L.x - 6 + k, L.y - 2 + k * .3, 1, L.h + 4 - k * .6); ctx.fillRect(P.x + P.w + 5 - k, P.y - 2 + k * .3, 1, P.h + 4 - k * .6); }
      ctx.drawImage(renderPage(idx - 1, L.w, L.h), L.x, L.y, L.w, L.h);
      // the page underneath (next)
      ctx.drawImage(renderPage(idx + 1, P.w, P.h), P.x, P.y, P.w, P.h);
      // gutter
      const gg = ctx.createLinearGradient(P.x - 40, 0, P.x + 40, 0); gg.addColorStop(0, "rgba(0,0,0,0)"); gg.addColorStop(.48, "rgba(0,0,0,.18)"); gg.addColorStop(.5, "rgba(0,0,0,.32)"); gg.addColorStop(.52, "rgba(0,0,0,.14)"); gg.addColorStop(.62, "rgba(255,255,255,.08)"); gg.addColorStop(1, "rgba(0,0,0,0)");
      const front = renderPage(idx, P.w, P.h);
      if (fx == null) { ctx.drawImage(front, P.x, P.y, P.w, P.h); ctx.fillStyle = gg; ctx.fillRect(P.x - 40, P.y, 80, P.h); return; }
      // Fold: the part of the page right of the fold line rolls over. Fold line is perpendicular to the drag vector from corner.
      const cx = P.x + P.w, cy = fy < P.y + P.h / 2 ? P.y : P.y + P.h; // grabbed corner
      const tx = Math.max(P.x - P.w, Math.min(cx, fx)), ty = fy;
      const mx = (cx + tx) / 2, my = (cy + ty) / 2; let ang = Math.atan2(ty - cy, tx - cx);
      const nx = Math.cos(ang), ny = Math.sin(ang);
      // visible front = half-plane where (p - m)·n >= 0 ... front side (toward spine)
      ctx.save(); ctx.beginPath();
      const big = 4000; const px = -ny, py = nx; // fold direction
      ctx.moveTo(mx + px * big, my + py * big); ctx.lineTo(mx - px * big, my - py * big); ctx.lineTo(mx - px * big + nx * big, my - py * big + ny * big); ctx.lineTo(mx + px * big + nx * big, my + py * big + ny * big); ctx.closePath();
      ctx.rect(P.x, P.y, P.w, P.h); ctx.clip("evenodd");
      ctx.beginPath(); ctx.rect(P.x, P.y, P.w, P.h); ctx.clip();
      ctx.drawImage(front, P.x, P.y, P.w, P.h);
      // shading near the fold on the flat part (curvature)
      const sh = ctx.createLinearGradient(mx, my, mx + nx * 60, my + ny * 60); sh.addColorStop(0, "rgba(0,0,0,.28)"); sh.addColorStop(1, "rgba(0,0,0,0)"); ctx.fillStyle = sh; ctx.fillRect(P.x, P.y, P.w, P.h);
      ctx.restore();
      // shadow cast on page below
      ctx.save(); ctx.beginPath(); ctx.rect(P.x, P.y, P.w, P.h); ctx.clip();
      const cs = ctx.createLinearGradient(mx, my, mx - nx * 70, my - ny * 70); cs.addColorStop(0, "rgba(0,0,0,.45)"); cs.addColorStop(1, "rgba(0,0,0,0)");
      ctx.beginPath(); ctx.moveTo(mx + px * big, my + py * big); ctx.lineTo(mx - px * big, my - py * big); ctx.lineTo(mx - px * big - nx * big, my - py * big - ny * big); ctx.lineTo(mx + px * big - nx * big, my + py * big - ny * big); ctx.closePath(); ctx.fillStyle = cs; ctx.fill(); ctx.restore();
      // back of the leaf: reflect the cut-off region across the fold line
      ctx.save();
      ctx.beginPath(); ctx.moveTo(mx + px * big, my + py * big); ctx.lineTo(mx - px * big, my - py * big); ctx.lineTo(mx - px * big - nx * big, my - py * big - ny * big); ctx.lineTo(mx + px * big - nx * big, my + py * big - ny * big); ctx.closePath(); ctx.clip();
      // reflection matrix across the line through m with direction p
      const a = px * px - py * py, b = 2 * px * py; // reflection: [a b; b -a]
      ctx.transform(a, b, b, -a, mx - a * mx - b * my, my - b * mx + a * my);
      ctx.beginPath(); ctx.rect(P.x, P.y, P.w, P.h); ctx.clip();
      ctx.fillStyle = "#efe7d6"; ctx.fillRect(P.x, P.y, P.w, P.h);
      ctx.globalAlpha = .12; ctx.save(); ctx.translate(P.x * 2 + P.w, 0); ctx.scale(-1, 1); ctx.drawImage(front, P.x, P.y, P.w, P.h); ctx.restore(); ctx.globalAlpha = 1; // text faintly mirrored through
      const bs = ctx.createLinearGradient(mx, my, mx + nx * 90, my + ny * 90); bs.addColorStop(0, "rgba(255,255,255,.35)"); bs.addColorStop(.25, "rgba(0,0,0,0)"); bs.addColorStop(1, "rgba(0,0,0,.18)"); ctx.fillStyle = bs; ctx.fillRect(P.x - 400, P.y - 400, P.w + 800, P.h + 800);
      ctx.restore();
      ctx.fillStyle = gg; ctx.fillRect(P.x - 40, P.y, 80, P.h);
    }
    const local = (e) => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    let dragging = false;
    const settle = (toX, done) => { // critically damped spring toward target
      cancelAnimationFrame(anim); let v = 0; const k = 170, c = 2 * Math.sqrt(k); let last = performance.now();
      const step = (t) => { const dt = Math.min(.032, (t - last) / 1000); last = t; const a = -k * (fx - toX) - c * v; v += a * dt; fx += v * dt; draw();
        if (Math.abs(fx - toX) < .5 && Math.abs(v) < 5) { done(); draw(); return; } anim = requestAnimationFrame(step); };
      if (reduceMotion) { done(); draw(); return; } anim = requestAnimationFrame(step);
    };
    stage.addEventListener("pointerdown", (e) => { const [x, y] = local(e); const P = pageRect(); if (x < P.x) { if (idx > 0) { idx--; draw(); } return; } dragging = true; stage.setPointerCapture(e.pointerId); cancelAnimationFrame(anim); fx = x; fy = Math.min(Math.max(y, P.y + 4), P.y + P.h - 4); if (hint) hint.style.opacity = 0; draw(); });
    stage.addEventListener("pointermove", (e) => { if (!dragging) return; const [x, y] = local(e); fx = x; fy = y; draw(); });
    const end = () => { if (!dragging) return; dragging = false; const P = pageRect();
      if (fx < P.x + P.w * .62 && idx < PAGES.length - 1) settle(P.x - P.w, () => { idx++; fx = null; }); else settle(P.x + P.w, () => { fx = null; }); };
    stage.addEventListener("pointerup", end); stage.addEventListener("pointercancel", end);
    stage.addEventListener("keydown", (e) => { if (e.key === "ArrowRight" && idx < PAGES.length - 1) { idx++; draw(); } if (e.key === "ArrowLeft" && idx > 0) { idx--; draw(); } });
    new ResizeObserver(resize).observe(stage);
    document.fonts?.ready.then(() => { pageCache.clear(); draw(); });
  }

  /* ---------------- Story Companion demo: spoiler-gated, extractive, cited ---------------- */
  const BOOK = [
    { ch: "Chapter 1", text: "It is a truth universally acknowledged, that a single man in possession of a good fortune, must be in want of a wife." },
    { ch: "Chapter 1", text: "“My dear Mr. Bennet,” said his lady to him one day, “have you heard that Netherfield Park is let at last?” Mr. Bennet replied that he had not." },
    { ch: "Chapter 1", text: "“Why, my dear, you must know, Mrs. Long says that Netherfield is taken by a young man of large fortune from the north of England.” “What is his name?” “Bingley.”" },
    { ch: "Chapter 1", text: "“Is he married or single?” “Oh! Single, my dear, to be sure! A single man of large fortune; four or five thousand a year. What a fine thing for our girls!”" },
    { ch: "Chapter 2", text: "Mr. Bennet was among the earliest of those who waited on Mr. Bingley. He had always intended to visit him, though to the last always assuring his wife that he should not go." },
    { ch: "Chapter 2", text: "Mrs. Bennet was delighted; Elizabeth and Jane laughed, and the whole family talked of nothing but the ball at Meryton." },
    { ch: "Chapter 3", text: "Mr. Bingley was good-looking and gentlemanlike; he had a pleasant countenance, and easy, unaffected manners. His friend Mr. Darcy soon drew the attention of the room by his fine, tall person and noble mien." },
    { ch: "Chapter 3", text: "Elizabeth Bennet had been obliged, by the scarcity of gentlemen, to sit down for two dances; and Mr. Darcy had been standing near enough for her to hear him talk with Mr. Bingley." },
    { ch: "Chapter 3", text: "“She is tolerable, but not handsome enough to tempt me,” said Darcy; and Elizabeth remained with no very cordial feelings toward him." },
  ];
  const ENTITIES = [
    { id: "mrbennet", name: "Mr. Bennet", kind: "Character", al: ["Mr. Bennet"] },
    { id: "mrsbennet", name: "Mrs. Bennet", kind: "Character", al: ["Mrs. Bennet", "his lady", "his wife"] },
    { id: "bingley", name: "Mr. Bingley", kind: "Character", al: ["Mr. Bingley", "Bingley"] },
    { id: "darcy", name: "Mr. Darcy", kind: "Character", al: ["Mr. Darcy", "Darcy"] },
    { id: "elizabeth", name: "Elizabeth", kind: "Character", al: ["Elizabeth Bennet", "Elizabeth"] },
    { id: "jane", name: "Jane", kind: "Character", al: ["Jane"] },
    { id: "netherfield", name: "Netherfield Park", kind: "Place", al: ["Netherfield Park", "Netherfield"] },
    { id: "meryton", name: "Meryton", kind: "Place", al: ["Meryton"] },
    { id: "mrslong", name: "Mrs. Long", kind: "Character", al: ["Mrs. Long"] },
  ];
  const comp = $("#companion");
  if (comp) {
    const bookEl = $(".comp-book-text", comp), out = $(".comp-out", comp), prog = $("#comp-progress"), progOut = $("#comp-progress-out");
    let read = 5; let dial = "Strict";
    const mentions = (e, upto) => BOOK.slice(0, upto).map((p, i) => ({ i, hit: e.al.some((a) => new RegExp("\\b" + a.replace(".", "\\.") + "\\b").test(p.text)) })).filter((x) => x.hit).map((x) => x.i);
    const firstAt = (e) => BOOK.findIndex((p) => e.al.some((a) => p.text.includes(a)));
    const linkify = (t) => { let s = esc(t); ENTITIES.forEach((e) => { e.al.slice().sort((a, b) => b.length - a.length).forEach((a) => { s = s.replace(new RegExp("(?<![\\w>])" + a.replace(".", "\\.") + "(?![\\w<])", "g"), `<span class="name" data-ent="${e.id}" tabindex="0" role="button">${a}</span>`); }); }); return s; };
    const renderBook = () => {
      let html = ""; let lastCh = "";
      BOOK.forEach((p, i) => {
        if (i === read) html += `<div class="you-are-here">You are here · page ${i + 1}</div>`;
        if (p.ch !== lastCh && i < read) { html += `<p style="font:600 11px/1 Inter,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#8a3a0e;margin-top:${i ? 14 : 0}px">${p.ch}</p>`; }
        lastCh = p.ch;
        html += `<p class="${i >= read ? "unread" : ""}" aria-hidden="${i >= read}">${i < read ? linkify(p.text) : esc(p.text)}</p>`;
      });
      bookEl.innerHTML = html; progOut.textContent = `Up to ${Math.round((read / BOOK.length) * 100)}% · ${BOOK[Math.max(0, read - 1)].ch}`;
    };
    const cite = (i) => `<span class="cite" data-cite="${i}" title="${esc(BOOK[i].text)}">p. ${i + 1} · ${BOOK[i].ch}</span>`;
    const scope = () => (dial === "Off" ? BOOK.length : read);
    const sentences = (upto) => { const out = []; BOOK.slice(0, upto).forEach((p, i) => p.text.split(/(?<=[.!?”])\s+(?=[“A-Z])/).forEach((s) => out.push({ s, i }))); return out; };
    const say = (html, cls = "") => { out.innerHTML = `<div class="answer ${cls}">${html}</div>`; };

    const whoIs = (id) => {
      const e = ENTITIES.find((x) => x.id === id); const m = mentions(e, scope());
      if (!m.length) {
        const later = firstAt(e) >= read;
        say(`<h5>Who is ${esc(e.name)}?</h5><p class="q">You haven't met ${esc(e.name)} yet.</p><p class="muted" style="font-size:14px;margin:0">Aura only knows the pages you've read.${dial === "Light hints" && later ? " <b style='color:var(--gold-pale)'>Appears again later in the book.</b>" : ""}</p>`, "refuse"); return;
      }
      const sents = sentences(scope()).filter((x) => e.al.some((a) => x.s.includes(a)));
      const seen = ENTITIES.filter((o) => o !== e && o.kind === "Character" && m.some((i) => o.al.some((a) => BOOK[i].text.includes(a)))).map((o) => o.name);
      const laterHint = dial === "Light hints" && BOOK.slice(read).some((p) => e.al.some((a) => p.text.includes(a)));
      say(`<h5>${e.kind} · ${m.length} mention${m.length === 1 ? "" : "s"} so far</h5><p class="q">${esc(e.name)}</p>
        <h5 style="margin-top:12px">Earlier, the book said</h5><ul>${sents.slice(0, 3).map((x) => `<li>“${esc(x.s)}” ${cite(x.i)}</li>`).join("")}</ul>
        ${seen.length ? `<h5 style="margin-top:12px">Seen with</h5><p class="muted" style="margin:0;font-size:14px">${seen.map(esc).join(" · ")}</p>` : ""}
        ${laterHint ? `<p style="margin:10px 0 0;font-size:13px;color:var(--gold-pale)">Appears again later in the book.</p>` : ""}`);
    };
    const STOP = new Set("a an the is was were of to in on and or what who whom why how did does do he she it they his her their about at for with by from that this has have had be been i you me my your tell".split(" "));
    const toks = (s) => s.toLowerCase().replace(/[^a-z\s']/g, " ").split(/\s+/).filter((w) => w && !STOP.has(w)).map((w) => w.replace(/'s$/, "").replace(/(ing|ed|es|s)$/, ""));
    const ask = (q) => {
      const qt = toks(q); if (!qt.length) return;
      const docs = sentences(scope()); const N = docs.length; const dt = docs.map((d) => toks(d.s));
      const avg = dt.reduce((a, d) => a + d.length, 0) / Math.max(1, N);
      const df = (t) => dt.filter((d) => d.includes(t)).length;
      const scored = docs.map((d, k) => { let sc = 0; qt.forEach((t) => { const f = dt[k].filter((x) => x === t).length; if (!f) return; const idf = Math.log(1 + (N - df(t) + .5) / (df(t) + .5)); sc += idf * (f * 2.2) / (f + 1.2 * (.25 + .75 * dt[k].length / avg)); }); return { ...d, sc }; }).sort((a, b) => b.sc - a.sc);
      const best = scored.filter((x) => x.sc > 0.9).slice(0, 2);
      if (!best.length) {
        const ahead = dial !== "Off" && BOOK.slice(read).some((p) => qt.some((t) => toks(p.text).includes(t)));
        say(`<h5>Ask the book</h5><p class="q">The book hasn't said that yet — at least, not in the pages you've read.</p><p class="muted" style="font-size:14px;margin:0">Aura answers with sentences from the book and shows where each came from. If the book hasn't said it yet, Aura says so.${ahead && dial === "Light hints" ? " <b style='color:var(--gold-pale)'>It does come up later.</b>" : ""}</p>`, "refuse"); return;
      }
      say(`<h5>In the book's own words</h5>${best.map((b) => `<p class="q" style="font-size:18px">“${esc(b.s)}”</p>${cite(b.i)}`).join("<div style='height:10px'></div>")}`);
    };
    const recap = () => {
      if (read < 1) { say(`<p class="q">Read a little first — the recap uses only pages you've reached.</p>`, "refuse"); return; }
      const chs = [...new Set(BOOK.slice(0, scope()).map((p) => p.ch))];
      const items = chs.map((c) => { const idxs = BOOK.map((p, i) => (p.ch === c && i < scope() ? i : -1)).filter((i) => i >= 0); const pick = idxs.reduce((a, i) => (ENTITIES.filter((e) => e.al.some((x) => BOOK[i].text.includes(x))).length > ENTITIES.filter((e) => e.al.some((x) => BOOK[a].text.includes(x))).length ? i : a), idxs[0]); const s = BOOK[pick].text.split(/(?<=[.!?”])\s+(?=[“A-Z])/)[0]; return `<li><b style="color:var(--cream)">${c}.</b> “${esc(s)}” ${cite(pick)}</li>`; });
      say(`<h5>Previously in this book</h5><p class="muted" style="margin:0 0 6px;font-size:13.5px">Sized to the gap — a short recap after a day, a fuller one after a month. Built only from pages you've read.</p><ul>${items.join("")}</ul>`);
    };
    const EVENTS = [[1, "Netherfield Park is let at last"], [2, "A young man of large fortune — Bingley — takes Netherfield"], [4, "Mr. Bennet calls on Mr. Bingley"], [5, "The family talks of the ball at Meryton"], [6, "Mr. Darcy draws the attention of the room"], [8, "Darcy calls Elizabeth “tolerable”"]];
    const timeline = () => { const ev = EVENTS.filter(([i]) => i < scope()); say(`<h5>Timeline · events in story order, up to your page</h5>${ev.length ? `<ul class="timeline" style="margin-top:12px">${ev.map(([i, t]) => `<li><b>${BOOK[i].ch} · p. ${i + 1}</b>${esc(t)}</li>`).join("")}</ul>` : "<p class='muted'>Nothing yet.</p>"}`); };
    const charMap = () => {
      const met = ENTITIES.filter((e) => e.kind === "Character" && mentions(e, scope()).length);
      if (met.length < 3) { say(`<h5>Character map</h5><p class="q">The map appears once you've met a few characters.</p>`, "refuse"); return; }
      const cx = 160, cy = 120, R = 88; const pos = met.map((e, k) => [cx + R * Math.cos((k / met.length) * Math.PI * 2 - Math.PI / 2), cy + R * Math.sin((k / met.length) * Math.PI * 2 - Math.PI / 2)]);
      let lines = ""; met.forEach((a, i) => met.forEach((b, j) => { if (j <= i) return; const w = BOOK.slice(0, scope()).filter((p) => a.al.some((x) => p.text.includes(x)) && b.al.some((x) => p.text.includes(x))).length; if (w) lines += `<line x1="${pos[i][0]}" y1="${pos[i][1]}" x2="${pos[j][0]}" y2="${pos[j][1]}" stroke-width="${w * 1.6}"/>`; }));
      const nodes = met.map((e, k) => `<g class="node"><circle cx="${pos[k][0]}" cy="${pos[k][1]}" r="${10 + mentions(e, scope()).length * 2}"/><text x="${pos[k][0]}" y="${pos[k][1] + 30 + mentions(e, scope()).length * 2}" text-anchor="middle">${esc(e.name)}</text></g>`).join("");
      say(`<h5>Character map · relationships so far</h5><div class="map"><svg viewBox="0 0 320 250" role="img" aria-label="Character map">${lines}${nodes}</svg></div><p class="muted" style="font-size:13px;margin:0">Grows as you read. People you haven't met don't exist here yet.</p>`);
    };
    const explain = () => {
      const p = BOOK[Math.max(0, read - 1)];
      const ents = ENTITIES.filter((e) => e.al.some((a) => p.text.includes(a)));
      const rel = sentences(read - 1).filter((x) => ents.some((e) => e.al.some((a) => x.s.includes(a)))).slice(-2);
      say(`<h5>Explain this</h5><p class="q" style="font-size:17px">“${esc(p.text.slice(0, 120))}…”</p><h5 style="margin-top:12px">Related passages</h5>${rel.length ? `<ul>${rel.map((r) => `<li>“${esc(r.s)}” ${cite(r.i)}</li>`).join("")}</ul>` : `<p class="muted" style="margin:0;font-size:14px">Nothing earlier in the book connects to this passage yet.</p>`}`);
    };

    prog.max = BOOK.length; prog.value = read;
    prog.addEventListener("input", () => { read = +prog.value; renderBook(); });
    $$(".dial button", comp).forEach((b) => b.addEventListener("click", () => { dial = b.textContent.trim(); $$(".dial button", comp).forEach((x) => x.setAttribute("aria-pressed", x === b)); $("#dial-note").textContent = { Strict: "Only what you've read.", "Light hints": "Still only what you've read, but cards may say a character appears again later.", Off: "Spoilers off: using the whole book. For rereads and study." }[dial]; }));
    comp.addEventListener("click", (e) => {
      const n = e.target.closest("[data-ent]"); if (n) whoIs(n.dataset.ent);
      const c = e.target.closest("[data-cite]"); if (c) { const p = $$(".comp-book-text p:not([style])", comp)[+c.dataset.cite]; if (p && !p.classList.contains("unread")) { p.scrollIntoView({ block: "nearest", behavior: "smooth" }); p.animate([{ background: "rgba(240,228,66,.5)" }, { background: "transparent" }], 1400); } }
      const a = e.target.closest("[data-act]"); if (a) ({ recap, timeline, map: charMap, explain }[a.dataset.act])();
      const s = e.target.closest("[data-ask]"); if (s) { $("#ask-input").value = s.dataset.ask; ask(s.dataset.ask); }
    });
    comp.addEventListener("keydown", (e) => { if (e.key === "Enter" && e.target.matches("[data-ent]")) whoIs(e.target.dataset.ent); });
    $("#ask-form").addEventListener("submit", (e) => { e.preventDefault(); ask($("#ask-input").value); });
    $("#wind-back").addEventListener("click", () => { read = Math.max(1, read - 2); prog.value = read; renderBook(); say(`<h5>Wind back</h5><p class="q">Wound back to page ${read}.</p><p class="muted" style="margin:0;font-size:14px">Rereading after a break? The companion forgets everything past this page until you read it again.</p>`); });
    renderBook();
    say(`<h5>Companion</h5><p class="q">Tap a blue name in the book, ask a question, or open a recap.</p><p class="muted" style="margin:0;font-size:14px">Then drag “How far you've read” and watch the answers change.</p>`);
  }

  /* ---------------- dictionary demo ---------------- */
  const DICT = {
    let: { pos: "verb", fit: "grant use or occupation of under a term of contract", ex: "“Netherfield Park is let at last”", why: "In this sentence", other: ["make it possible through a specific action or lack of action", "actively cause something to happen", "leave unchanged"], syn: ["rent", "lease", "hire"], web: [["To give use of, as of a house or land, for a compensation; to lease.", true], ["To leave; to relinquish; to abandon. (Obs.)", false], ["To retard; to hinder; to impede; to oppose. (Archaic)", false]], earlier: [] },
    countenance: { pos: "noun", fit: "the appearance conveyed by a person's face", ex: "“he had a pleasant countenance”", why: "In this sentence", other: ["formal and explicit approval", "the human face"], syn: ["expression", "look", "aspect", "face"], web: [["Appearance or expression of the face; look; aspect; mien.", true], ["Approving or encouraging aspect of face; favor; support.", false]], earlier: [] },
    mien: { pos: "noun", fit: "dignified manner or conduct", ex: "“his fine, tall person and noble mien”", why: "In this sentence", other: [], syn: ["bearing", "demeanor", "air", "manner"], web: [["Aspect; air; manner; demeanor; carriage; bearing.", true]], earlier: [] },
    tolerable: { pos: "adjective", fit: "capable of being borne or endured; fairly good", ex: "“She is tolerable, but not handsome enough”", why: "Most common meaning", other: ["passably good"], syn: ["bearable", "endurable", "passable", "adequate"], web: [["Moderately good or agreeable; not contemptible; passable.", true], ["Capable of being borne or endured; supportable.", false]], earlier: [] },
    fortune: { pos: "noun", fit: "a large amount of wealth or prosperity", ex: "“a single man in possession of a good fortune”", why: "In this sentence", other: ["an unknown and unpredictable phenomenon that leads to a favorable outcome", "your overall circumstances or condition in life"], syn: ["wealth", "riches", "luck"], web: [["The good or ill that befalls man; luck; chance.", false], ["Wealth; large possessions; large estate; riches.", true]], earlier: ["“…a young man of large fortune from the north of England.” — p. 3", "“A single man of large fortune; four or five thousand a year.” — p. 4"] },
    waited: { lemma: "wait", pos: "verb", fit: "to call upon or pay a visit to someone (wait on)", ex: "“those who waited on Mr. Bingley”", why: "In this sentence", other: ["stay in one place and anticipate or expect something", "serve as a waiter or waitress"], syn: ["call on", "visit", "attend"], web: [["To wait on: to attend, as a servant; to visit on business or for ceremony.", true], ["To stay or rest in expectation; to remain stationary till the arrival of some person or event.", false]], earlier: [] },
  };
  const dictEl = $("#dict-card");
  if (dictEl) {
    const show = (w) => {
      const d = DICT[w]; if (!d) return;
      $$("[data-word]").forEach((x) => x.classList.toggle("on", x.dataset.word === w));
      dictEl.innerHTML = `<div><span class="word">${esc(d.lemma || w)}</span><span class="pos">${d.pos}</span>${d.lemma ? `<span style="font-size:12.5px;color:#5a544b;margin-left:8px">from “${esc(w)}”</span>` : ""}</div>
        <h6>${d.why === "In this sentence" ? "IN THIS SENTENCE" : "MOST COMMON MEANING"}</h6><p>${esc(d.fit)}</p><p class="ex">${esc(d.ex)}</p>
        <div class="syn">${d.syn.map((s) => `<span>${esc(s)}</span>`).join("")}</div>
        ${d.other.length ? `<h6>OTHER MEANINGS</h6>${d.other.map((o, i) => `<p>${i + 1}. ${esc(o)}</p>`).join("")}` : ""}
        <h6>IN OLDER BOOKS · WEBSTER'S 1913</h6>${d.web.map(([t, f]) => `<div class="web"><p>${esc(t)}${f ? '<span class="fits">FITS HERE</span>' : ""}</p></div>`).join("")}
        ${d.earlier.length ? `<h6>EARLIER IN THIS BOOK</h6>${d.earlier.map((e) => `<p class="ex">${esc(e)}</p>`).join("")}` : ""}
        <div class="actions"><span>Save word</span><span>Translate</span><span>Copy</span></div>`;
    };
    $$("[data-word]").forEach((x) => { x.addEventListener("click", () => show(x.dataset.word)); x.addEventListener("keydown", (e) => { if (e.key === "Enter") show(x.dataset.word); }); });
    show("let");
  }

  /* ---------------- the librarian (barn owl): typo-tolerant, no AI ---------------- */
  const CATALOG = [
    { t: "Pride and Prejudice", a: "Jane Austen", where: "the “Reading” bookcase, second shelf", subj: ["marriage", "ball", "netherfield", "darcy"] },
    { t: "Emma", a: "Jane Austen", where: "the “Austen & friends” bookcase, top shelf", subj: ["matchmaking", "highbury"] },
    { t: "Sense and Sensibility", a: "Jane Austen", where: "the “Austen & friends” bookcase, top shelf", subj: ["sisters", "inheritance"] },
    { t: "Frankenstein", a: "Mary Shelley", where: "the “Gothic” bookcase by the fireplace", subj: ["creature", "science", "monster", "arctic"] },
    { t: "Dracula", a: "Bram Stoker", where: "the “Gothic” bookcase by the fireplace", subj: ["vampire", "transylvania", "garlic"] },
    { t: "Moby Dick", a: "Herman Melville", where: "the “Finished” bookcase, bottom shelf", subj: ["whale", "sea", "ahab", "ship"] },
    { t: "The Odyssey", a: "Homer", where: "the “Poetry” bookcase, beside the globe", subj: ["sea", "ithaca", "voyage", "cyclops"] },
    { t: "Twenty Thousand Leagues Under the Sea", a: "Jules Verne", where: "the “Sci-Fi” bookcase, third shelf", subj: ["submarine", "sea", "nautilus"] },
    { t: "The Hound of the Baskervilles", a: "Arthur Conan Doyle", where: "the “Mystery” bookcase, near the ladder", subj: ["hound", "moor", "detective"] },
    { t: "The Adventures of Sherlock Holmes", a: "Arthur Conan Doyle", where: "the “Mystery” bookcase, near the ladder", subj: ["detective", "watson", "baker street"] },
    { t: "Thesis draft — chapter 2.docx", a: "You", where: "the archive cabinet, drawer 1·3 “Thesis”", subj: ["thesis", "methods", "results"], doc: true },
    { t: "Lease agreement.pdf", a: "You", where: "the archive cabinet, drawer 2·1 “Home”", subj: ["rent", "lease", "deposit"], doc: true },
    { t: "Lecture notes — Romantic poets.md", a: "You", where: "the archive cabinet, drawer 1·4 “Literature”", subj: ["byron", "keats", "shelley", "poetry"], doc: true },
  ];
  const lev = (a, b) => { const m = a.length, n = b.length; if (!m) return n; if (!n) return m; const d = Array.from({ length: m + 1 }, (_, i) => [i]); for (let j = 1; j <= n; j++) d[0][j] = j; for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); return d[m][n]; };
  const FILLER = new Set("where is are the my a an find me please can you could show what whats what's do i have any anything book books by written wrote about mentions mention that which something on of in for to tell".split(" "));
  const fuzzyHas = (hay, word) => hay.split(/[^a-z]+/).some((w) => w && (w === word || (word.length > 3 && lev(w, word) <= (word.length > 6 ? 2 : 1))));
  const owlLog = $("#owl-log");
  if (owlLog) {
    const add = (html, who) => { const d = document.createElement("div"); d.className = "bubble " + who; d.innerHTML = html; owlLog.appendChild(d); owlLog.scrollTop = owlLog.scrollHeight; };
    const answer = (q) => {
      const raw = q.toLowerCase().replace(/[’']/g, "'");
      const words = raw.replace(/[^a-z\s]/g, " ").split(/\s+/).filter((w) => w && !FILLER.has(w));
      const byMode = /\bby\b|wrote|written/.test(raw), aboutMode = /about|mention/.test(raw);
      if (!words.length) return add("“Tell me a title, an author or a subject, and I'll find it.”", "owl");
      let hits;
      if (byMode) hits = CATALOG.filter((b) => words.every((w) => fuzzyHas(b.a.toLowerCase(), w)));
      else if (aboutMode) hits = CATALOG.filter((b) => words.some((w) => b.subj.some((s) => fuzzyHas(s, w))));
      else hits = CATALOG.filter((b) => words.every((w) => fuzzyHas((b.t + " " + b.a).toLowerCase(), w) || b.subj.some((s) => fuzzyHas(s, w))));
      if (!hits.length) hits = CATALOG.map((b) => ({ b, s: words.filter((w) => fuzzyHas((b.t + " " + b.a + " " + b.subj.join(" ")).toLowerCase(), w)).length })).filter((x) => x.s).sort((x, y) => y.s - x.s).slice(0, 2).map((x) => x.b);
      if (!hits.length) return add("“I've looked on every shelf and in every drawer, and nothing mentions that. Perhaps it hasn't arrived yet?”", "owl");
      const first = hits[0];
      const intro = byMode ? `By ${esc(first.a)}, I have ${hits.length}:` : aboutMode ? `${hits.length === 1 ? "One" : hits.length} ${hits.length === 1 ? "mentions" : "mention"} that:` : hits.length > 1 ? "I found these:" : "Here it is.";
      add(`“${intro}”${hits.slice(0, 4).map((h) => `<span class="where">${h.doc ? "🗂" : "📖"} <b>${esc(h.t)}</b> — ${esc(h.where)}</span>`).join("")}<span class="where" style="color:var(--muted)">🦉 flies over and perches on ${hits.length > 1 ? "the first one" : "it"} while you walk there · “Open at this passage”</span>`, "owl");
    };
    const ask = (q) => { if (!q.trim()) return; add(esc(q), "me"); setTimeout(() => answer(q), 380); };
    $("#owl-form").addEventListener("submit", (e) => { e.preventDefault(); const i = $("#owl-input"); ask(i.value); i.value = ""; });
    $$("[data-owl]").forEach((b) => b.addEventListener("click", () => ask(b.dataset.owl)));
  }

  /* ---------------- the owl's exam: Leitner spacing ---------------- */
  const QUIZ = [
    { kind: "Fill the gap", text: "It is a truth universally acknowledged, that a single man in possession of a good ____, must be in want of a wife.", opts: ["fortune", "temper", "library", "horse"], a: 0 },
    { kind: "Which book?", text: "“Call me Ishmael.”", opts: ["Moby Dick", "The Odyssey", "Treasure Island", "Dracula"], a: 0 },
    { kind: "Fill the gap", text: "“Beware; for I am ____, and therefore powerful.”", opts: ["fearless", "alone", "cursed", "awake"], a: 0 },
    { kind: "Which book?", text: "“It was the best of times, it was the worst of times…”", opts: ["Great Expectations", "A Tale of Two Cities", "Jane Eyre", "Emma"], a: 1 },
  ];
  const qz = $("#quiz");
  if (qz) {
    let qi = 0; const boxes = [3, 2, 1, 0];
    const render = () => {
      const q = QUIZ[qi % QUIZ.length];
      $(".qkind", qz).textContent = q.kind + " · from your own highlights";
      $(".qcard", qz).innerHTML = esc(q.text).replace("____", '<span class="gap">?</span>');
      $(".opts", qz).innerHTML = q.opts.map((o, i) => `<button data-i="${i}">${esc(o)}</button>`).join("");
      $(".leitner", qz).innerHTML = ["10 min", "1 day", "3 days", "Weeks"].map((l, i) => `<span><b>${boxes[i]}</b>${l}</span>`).join("");
    };
    qz.addEventListener("click", (e) => {
      const b = e.target.closest(".opts button"); if (!b || $(".opts .right, .opts .wrong", qz)) return;
      const q = QUIZ[qi % QUIZ.length]; const ok = +b.dataset.i === q.a;
      b.classList.add(ok ? "right" : "wrong"); if (!ok) $$(".opts button", qz)[q.a].classList.add("right");
      const owl = $("#quiz-owl"); owl.animate(ok ? [{ transform: "translateY(0)" }, { transform: "translateY(-14px)" }, { transform: "translateY(0)" }] : [{ transform: "rotate(0)" }, { transform: "rotate(-12deg)" }, { transform: "rotate(12deg)" }, { transform: "rotate(0)" }], { duration: 520, easing: "ease-out" });
      $(".qfeed", qz).textContent = ok ? "The owl hops. Known cards drift out toward weeks." : "The owl shakes its head. Missed cards come back in ten minutes.";
      if (ok) { boxes[3]++; boxes[2] = Math.max(0, boxes[2] - 1); } else boxes[0]++;
      setTimeout(() => { qi++; $(".qfeed", qz).textContent = ""; render(); }, 1700);
    });
    render();
  }

  /* ---------------- reading room: time of day + weather over the room ---------------- */
  const room = $("#room-view");
  const room2d = () => {
    const img = $("img", room); const fx = $("canvas", room); const g = fx.getContext("2d"); const label = $(".tod-label", room);
    let weather = ($("[data-wx][aria-pressed=true]", room.parentElement) || {}).dataset?.wx || "Clear", tod = ($("[data-tod][aria-pressed=true]", room.parentElement) || {}).dataset?.tod || "Night", drops = [], flash = 0, raf;
    const TOD = { Day: "brightness(1.18) saturate(1.05) hue-rotate(-6deg)", "Golden hour": "brightness(1.05) saturate(1.25) sepia(.25)", Night: "none" };
    const apply = () => {
      const wx = weather === "Clear" ? "" : weather === "Fog" ? " contrast(.85) brightness(.95)" : " saturate(.75) brightness(.88)";
      img.style.filter = (TOD[tod] === "none" ? "" : TOD[tod]) + wx;
      label.textContent = `${tod} · ${weather}`;
      drops = []; const n = weather === "Rain" || weather === "Thunderstorm" ? 260 : weather === "Snow" ? 160 : 0;
      for (let i = 0; i < n; i++) drops.push({ x: Math.random(), y: Math.random(), v: .5 + Math.random() * .8, r: Math.random() });
    };
    const loop = () => {
      const W = fx.width = fx.clientWidth * 1, H = fx.height = fx.clientHeight * 1; g.clearRect(0, 0, W, H);
      if (weather === "Fog") { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, "rgba(200,205,210,.32)"); gr.addColorStop(1, "rgba(200,205,210,.08)"); g.fillStyle = gr; g.fillRect(0, 0, W, H); }
      if (weather === "Snow") { g.fillStyle = "rgba(255,255,255,.85)"; drops.forEach((d) => { d.y += d.v * .0016; d.x += Math.sin(d.y * 20 + d.r * 6) * .0006; if (d.y > 1) d.y = 0; g.beginPath(); g.arc(d.x * W, d.y * H, 1 + d.r * 2, 0, 7); g.fill(); });
        const fr = g.createRadialGradient(0, 0, 0, 0, 0, W * .25); fr.addColorStop(0, "rgba(230,240,255,.35)"); fr.addColorStop(1, "rgba(230,240,255,0)"); g.fillStyle = fr; g.fillRect(0, 0, W, H); }
      if (weather === "Rain" || weather === "Thunderstorm") { g.strokeStyle = "rgba(190,210,230,.35)"; g.lineWidth = 1; g.beginPath(); drops.forEach((d) => { d.y += d.v * .02; if (d.y > 1) { d.y = 0; d.x = Math.random(); } g.moveTo(d.x * W, d.y * H); g.lineTo(d.x * W - 3, d.y * H + 14 + d.r * 10); }); g.stroke(); }
      if (weather === "Thunderstorm" && Math.random() < .004) flash = 1;
      if (flash > 0) { g.fillStyle = `rgba(220,230,255,${flash * .55})`; g.fillRect(0, 0, W, H); flash -= .05; }
      raf = requestAnimationFrame(loop);
    };
    $$("[data-tod]", room.parentElement).forEach((b) => b.addEventListener("click", () => { tod = b.dataset.tod; $$("[data-tod]").forEach((x) => x.setAttribute("aria-pressed", x === b)); apply(); }));
    $$("[data-wx]", room.parentElement).forEach((b) => b.addEventListener("click", () => { weather = b.dataset.wx; $$("[data-wx]").forEach((x) => x.setAttribute("aria-pressed", x === b)); apply(); }));
    const vis = new IntersectionObserver(([e]) => { cancelAnimationFrame(raf); if (e.isIntersecting && !reduceMotion) loop(); });
    vis.observe(room); apply();
  };
  if (room) { if (room.dataset.live) room.addEventListener("room3d:fail", room2d, { once: true }); else room2d(); }

  /* ---------------- the secret room ---------------- */
  const door = $("#secret-door");
  if (door) {
    const go = () => { door.classList.toggle("open"); door.setAttribute("aria-pressed", door.classList.contains("open")); };
    door.addEventListener("click", go); door.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } });
    $$(".shelf", door).forEach((s, k) => { s.innerHTML = Array.from({ length: 9 }, (_, i) => `<i class="${k === 2 && i === 6 ? "crimson" : ""}" style="height:${62 + ((i * 37 + k * 13) % 34)}%;background:${CLOTHS[(i + k * 3) % CLOTHS.length]}"></i>`).join(""); });
  }

  /* ---------------- feature index search ---------------- */
  const fs = $("#feature-search");
  if (fs) {
    fs.addEventListener("input", () => {
      const q = fs.value.trim().toLowerCase();
      $$(".index-group").forEach((grp) => {
        let any = false;
        $$("li", grp).forEach((li) => { const hit = !q || li.textContent.toLowerCase().includes(q); li.classList.toggle("hidden-by-search", !hit); any ||= hit; });
        grp.classList.toggle("hidden-by-search", !any);
      });
    });
    const links = $$(".index-nav a");
    const so = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) links.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === "#" + e.target.id)); }), { rootMargin: "-30% 0px -60% 0px" });
    $$(".index-group").forEach((g) => so.observe(g));
  }

  const yr = $("#year"); if (yr) yr.textContent = new Date().getFullYear();
})();
