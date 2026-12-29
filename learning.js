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

// Home page: full-screen intro, one page per topic, then Get started
(() => {
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const page = (h, em, items) => `<section class="lpx pg"><h2>${h}<em>${em}</em></h2><div class="rows">${items.map(([t, d]) => `<div class="box"><b>${t}</b><p>${d}</p></div>`).join("")}</div><span class="down" aria-hidden="true">↓</span></section>`;
  const intro = `<section class="lpx pg intro"><canvas id="fxorb" width="720" height="720" aria-hidden="true"></canvas><h2>Welcome to ApplyMate AI<em>your job application partner.</em></h2><p>Scroll down to explore</p><span class="down" aria-hidden="true">↓</span></section>`;
  const topics = page("What ApplyMate AI", "does.", [["Tailored resumes", "Builds a resume around the job description you paste."], ["Estimated ATS score", "Shows how well your resume matches the job."], ["Preparation", "Points out missing skills and gives practice questions."]])
    + page("Who should", "use it.", [["Students", "Applying for internships and first jobs."], ["Fresh graduates", "Turning projects and coursework into a clear resume."], ["Job seekers", "Sending applications for different roles."]])
    + page("Its major", "features.", [["Resume builder", "A resume for each job, ready as a PDF."], ["Resume import", "Fill your profile from an older resume."], ["Edit resume", "Change your own resume by hand or with AI."], ["ATS checker", "Compare a resume with a job."], ["History", "Return to jobs you checked."], ["Learning help", "See the skills you still need."]])
    + page("How it helps", "job seekers.", [["Saves typing", "Enter your details once and reuse them."], ["Shows the gaps", "Know what the job asks that your resume lacks."], ["Gets you ready", "Practise before the interview call."]])
    + page("Why choose", "ApplyMate AI.", [["One place", "Resume, score, learning and interview practice together."], ["Made for each job", "Not one general resume for every application."], ["Honest", "The score is an estimate, and you check every detail before sending."]]);

  const orb = c => {
    const g = c.getContext("2d"), N = 1400;
    const pts = Array.from({ length: N }, (_, i) => { const y = 1 - 2 * (i + .5) / N, r = Math.sqrt(1 - y * y), a = i * 2.39996; return [Math.cos(a) * r, y, Math.sin(a) * r]; });
    let shown = true;
    if (window.IntersectionObserver) new IntersectionObserver(e => shown = e[0].isIntersecting).observe(c);
    const draw = t => {
      if (!c.isConnected) return;
      if (shown) {
        g.clearRect(0, 0, 720, 720);
        const a = still ? 0 : t / 2500;
        for (const [x, y, z] of pts) {
          const X = x * Math.cos(a) - z * Math.sin(a), Z = x * Math.sin(a) + z * Math.cos(a), w = 290 * (1 + .12 * Math.sin(5 * y + t / 500)), d = (Z + 1) / 2;
          g.globalAlpha = .35 + .65 * d; g.fillStyle = d > .75 ? "#FDBA74" : "#F97316";
          g.fillRect(360 + X * w, 360 + y * w, 3 + 3 * d, 3 + 3 * d);
        }
      }
      if (!still) requestAnimationFrame(draw);
    };
    draw(0);
  };

  const add = () => {
    const lp = document.querySelector("#root .lp"), head = lp && lp.querySelector(":scope > header"), foot = lp && lp.querySelector(":scope > footer");
    document.documentElement.classList.toggle("story", !!head);
    if (!head || !foot || lp.querySelector(".lpx")) return;
    head.insertAdjacentHTML("beforebegin", intro + topics);
    head.classList.add("pg", "last");
    foot.before(head);
    orb(document.getElementById("fxorb"));
    if (still || !window.IntersectionObserver) return;
    const io = new IntersectionObserver(list => list.forEach(x => {
      if (!x.isIntersecting) return;
      x.target.querySelectorAll("h2,.box").forEach((el, i) => el.animate([{ opacity: 0, translate: "0 50px", filter: "blur(8px)" }, { opacity: 1, translate: "0 0", filter: "blur(0)" }], { duration: 700, delay: i * 90, easing: "ease-out", fill: "backwards" }));
    }), { threshold: .4 });
    lp.querySelectorAll(".lpx").forEach(el => io.observe(el));
  };
  new MutationObserver(add).observe(document.getElementById("root"), { childList: true }); add();
})();
