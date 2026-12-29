// @ts-nocheck
// Start page only: a slow wave of evenly spaced dots behind the headline, in the site's blues
(() => {
    const root = document.getElementById("root"), calm = matchMedia("(prefers-reduced-motion:reduce)");
    function add() {
        const h = root.querySelector(".lp header");
        if (!h || h.querySelector(".dots"))
            return;
        const c = document.createElement("canvas");
        c.className = "dots";
        c.setAttribute("aria-hidden", "true");
        h.prepend(c);
        const g = c.getContext("2d");
        let W = 0, H = 0, seen = true, frame = 0;
        const paint = t => {
            g.clearRect(0, 0, W, H);
            const small = W < 600, cols = small ? 34 : 70, rows = small ? 14 : 22, s = t / 2600;
            for (let r = 0; r < rows; r++) {
                const z = r / (rows - 1);
                for (let i = 0; i < cols; i++) {
                    const u = i / (cols - 1) - .5, wave = Math.sin(u * 7 + s + z * 3) * .6 + Math.sin(u * 13 - s * 1.4 + z * 5) * .4, x = W / 2 + u * W * (1.05 + z * .7), y = H * (.2 + z * .68) + wave * H * .06 * (.4 + z), clear = Math.min(1, .3 + Math.abs(x - W / 2) / (W * .38));
                    g.globalAlpha = (.1 + z * .55) * clear * (.55 + .225 * (wave + 1));
                    g.fillStyle = wave > .35 ? "#FDBA74" : "#F97316";
                    g.beginPath();
                    g.arc(x, y, .6 + z * 1.5, 0, 7);
                    g.fill();
                }
            }
        };
        const loop = t => { frame = 0; if (!c.isConnected) {
            ro.disconnect();
            io.disconnect();
            return;
        } paint(t); if (seen && !calm.matches)
            frame = requestAnimationFrame(loop); };
        const wake = () => { if (!frame)
            frame = requestAnimationFrame(loop); };
        const ro = new ResizeObserver(() => { const d = Math.min(devicePixelRatio || 1, 2); W = h.clientWidth; H = h.clientHeight; c.width = W * d; c.height = H * d; g.setTransform(d, 0, 0, d, 0, 0); wake(); });
        const io = new IntersectionObserver(e => { seen = e[0].isIntersecting; if (seen)
            wake(); });
        ro.observe(h);
        io.observe(h);
    }
    new MutationObserver(add).observe(root, { childList: true, subtree: true });
    add();
})();

// Motion: scroll progress, card spotlight, reveal on scroll
(() => {
  const bar = document.createElement("div"); bar.id = "fxbar"; document.body.append(bar);
  const progress = () => { const max = document.documentElement.scrollHeight - innerHeight; bar.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`; };
  addEventListener("scroll", progress, { passive: true }); addEventListener("resize", progress);
  addEventListener("pointermove", e => {
    const c = e.target.closest?.(".card,.tile,.kpi"); if (!c) return;
    const r = c.getBoundingClientRect(); c.style.setProperty("--mx", e.clientX - r.left + "px"); c.style.setProperty("--my", e.clientY - r.top + "px");
  });
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || !window.IntersectionObserver) return;
  const seen = new WeakSet();
  const io = new IntersectionObserver(list => list.forEach(x => {
    if (!x.isIntersecting) return;
    io.unobserve(x.target); x.target.style.opacity = "";
    x.target.animate([{ opacity: 0, translate: "0 32px" }, { opacity: 1, translate: "0 0" }], { duration: 600, easing: "cubic-bezier(.2,.7,.2,1)" });
  }), { threshold: .08 });
  const scan = () => { progress(); document.querySelectorAll(".step3,.tile,.kpi,.card").forEach(el => {
    if (seen.has(el)) return; seen.add(el);
    if (el.getBoundingClientRect().top > innerHeight) { el.style.opacity = "0"; io.observe(el); }
  }); };
  new MutationObserver(scan).observe(document.getElementById("root"), { childList: true, subtree: true }); scan();
})();

// Home page: one screen at a time, with a morphing sphere and live previews
(() => {
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const bars = w => w.map((x, i) => `<i style="--w:${x}%;--d:${i * .18}s"></i>`).join("");
  const win = (title, body) => `<div class="win" aria-hidden="true"><div class="top"><s></s><s></s><s></s><span>${title}</span></div>${body}</div>`;
  const shots = {
    resume: win("Your resume", `<b>Asha Sharma</b><small>PROFILE SUMMARY</small>${bars([95, 80])}<small>SKILLS</small><p><em>Python</em><em>SQL</em><em>React</em></p><small>PROJECTS</small>${bars([90, 70, 85])}`),
    home: win("Home screen", `<p class="nav">Home · Profile · History · ATS checker</p><b>Hi Asha, ready for your next job?</b><p><em class="solid">Build my resume</em><em>Check a resume</em></p><div class="tiles"><u></u><u></u><u></u></div>`),
    edit: win("Edit resume", `<small>WHAT SHOULD AI CHANGE?</small><p class="type">Make my summary shorter</p>${bars([100, 75, 55])}<p><em class="solid">Edit with AI</em><em>Download PDF</em></p>`),
    steps: win("How to make a resume", `<ol><li>Fill your profile</li><li>Paste the job description</li><li>Generate your resume</li><li>Download the PDF</li></ol>`),
    score: win("Estimated ATS score", `<div class="dial"><span></span></div><small>SKILLS</small><p><em>Python ✓</em><em>SQL ✓</em><em class="miss">Docker</em></p>`)
  };
  const page = (h, em, items, shot, fx) => `<section class="lpx pg" data-fx="${fx}"><div class="txt"><h2>${h}<em>${em}</em></h2>${items.map(([t, d]) => `<div class="box"><b>${t}</b><p>${d}</p></div>`).join("")}</div>${shots[shot]}</section>`;
  const html = `<section class="lpx pg hero0" data-fx="pop"><h2>ApplyMate AI</h2></section>`
    + `<section class="lpx pg hero1" data-fx="pop"><h2>Welcome to ApplyMate AI<em>your job application partner.</em></h2></section>`
    + page("What ApplyMate AI", "does.", [["Tailored resumes", "Builds a resume around the job description you paste."], ["Estimated ATS score", "Shows how well your resume matches the job."], ["Preparation", "Points out missing skills and gives practice questions."]], "resume", "right")
    + page("Who should", "use it.", [["Students", "Applying for internships and first jobs."], ["Fresh graduates", "Turning projects and coursework into a clear resume."], ["Job seekers", "Sending applications for different roles."]], "home", "up")
    + page("Its major", "features.", [["Resume builder and import", "Make a resume for each job, or fill your profile from an old one."], ["Edit resume", "Change your own resume by hand or with AI."], ["ATS checker and history", "Check a resume and return to earlier jobs."]], "edit", "left")
    + page("How it helps", "job seekers.", [["Saves typing", "Enter your details once and reuse them."], ["Shows the way", "Follow four steps from profile to PDF."], ["Gets you ready", "Practise before the interview call."]], "steps", "pop")
    + page("Why choose", "ApplyMate AI.", [["One place", "Resume, score, learning and interview practice together."], ["Made for each job", "Not one general resume for every application."], ["Honest", "The score is an estimate, and you check every detail."]], "score", "right");

  let stop = null;
  const start = (lp, head, foot) => {
    const off = new AbortController(), on = (t, f, o = {}) => addEventListener(t, f, { ...o, signal: off.signal });
    head.insertAdjacentHTML("beforebegin", html);
    head.classList.add("pg", "last"); head.dataset.fx = "up";
    lp.append(head); head.append(foot);
    const pages = [...lp.querySelectorAll(":scope > .pg")];
    const c = document.createElement("canvas"); c.id = "fxorb"; c.setAttribute("aria-hidden", "true"); lp.append(c);
    let at = 0, lock = 0, y0 = null;
    const show = n => { at = n; pages.forEach((p, i) => p.classList.toggle("on", i === n)); pages[n].scrollTop = 0; };
    const move = dir => {
      const p = pages[at], n = at + dir;
      if (Date.now() < lock || n < 0 || n >= pages.length) return;
      if (dir > 0 ? p.scrollTop + p.clientHeight < p.scrollHeight - 4 : p.scrollTop > 4) return;
      lock = Date.now() + 900; show(n);
    };
    on("wheel", e => { if (Math.abs(e.deltaY) > 10) move(Math.sign(e.deltaY)); }, { passive: true });
    on("touchstart", e => y0 = e.touches[0].clientY, { passive: true });
    on("touchend", e => { const d = y0 - e.changedTouches[0].clientY; if (Math.abs(d) > 50) move(Math.sign(d)); }, { passive: true });
    on("keydown", e => {
      if (["ArrowDown", "PageDown"].includes(e.key)) move(1);
      if (["ArrowUp", "PageUp"].includes(e.key)) move(-1);
    });
    pages.forEach((p, i) => p.addEventListener("focusin", () => { if (i !== at) show(i); }));
    show(0);

    const g = c.getContext("2d"), N = 1500;
    const pts = Array.from({ length: N }, (_, i) => { const y = 1 - 2 * (i + .5) / N, r = Math.sqrt(1 - y * y), a = i * 2.39996; return [Math.cos(a) * r, y, Math.sin(a) * r]; });
    const goal = (W, H) => at === 0 ? [W / 2, H / 2, Math.max(W, H) * .52]
      : at === 1 ? [W / 2, H * .36, Math.min(W, H) * .33]
      : at === pages.length - 1 ? [W / 2, 0, Math.min(W * .4, H * .26)]
      : [0, H / 2, Math.min(W * .2, H * .42)];
    let cur = null;
    const draw = t => {
      if (off.signal.aborted) return;
      const W = innerWidth, H = innerHeight;
      if (c.width !== W || c.height !== H) { c.width = W; c.height = H; }
      const to = goal(W, H);
      cur = cur && !still ? cur.map((v, i) => v + (to[i] - v) * .07) : to;
      const bounce = still ? 0 : Math.sin(t / 420) * cur[2] * .06, a = still ? 0 : t / 2600, T = still ? 0 : t / 600;
      g.clearRect(0, 0, W, H);
      for (const [x, y, z] of pts) {
        const X = x * Math.cos(a) - z * Math.sin(a), Z = x * Math.sin(a) + z * Math.cos(a), d = (Z + 1) / 2;
        const w = cur[2] * (1 + .14 * Math.sin(4 * y + T) + .1 * Math.sin(5 * x + T * 1.3) + .06 * Math.sin(7 * z - T * .8));
        g.globalAlpha = (at === 0 ? .2 : .3) + .65 * d; g.fillStyle = d > .75 ? "#FDBA74" : "#F97316";
        g.fillRect(cur[0] + X * w, cur[1] + bounce + y * w, 2 + 3 * d, 2 + 3 * d);
      }
      requestAnimationFrame(draw);
    };
    requestAnimationFrame(draw);
    return () => off.abort();
  };

  const add = () => {
    const lp = document.querySelector("#root .lp"), head = lp && lp.querySelector(":scope > header"), foot = lp && lp.querySelector(":scope > footer");
    if (lp && lp.querySelector(":scope > .lpx")) return;
    if (stop) { stop(); stop = null; }
    document.documentElement.classList.toggle("story", !!(head && foot));
    if (head && foot) { scrollTo(0, 0); stop = start(lp, head, foot); }
  };
  new MutationObserver(add).observe(document.getElementById("root"), { childList: true }); add();
})();
