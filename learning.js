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
                    g.fillStyle = wave > .35 ? "#8FB4FF" : "#4C7BF3";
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

// Home page: more about ApplyMate, shown while scrolling
(() => {
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const sec = (h, em, p, body) => `<section class="lpx"><h2>${h}<em>${em}</em></h2><p>${p}</p>${body}</section>`;
  const box = (t, v, extra) => `<div class="box"><b>${t}<span>${v}</span></b>${extra}</div>`;
  const html = `<section class="lpx"><canvas id="fxorb" width="720" height="720" aria-hidden="true"></canvas><h2>Meet ApplyMate<em>your job application partner.</em></h2></section>`
    + sec("How you use it,", "from start to finish.", "Four steps for every job you apply to.", `<div class="rows">${[["1. Sign up", "Create your account with email, Google, LinkedIn or GitHub."], ["2. Fill your profile", "Add education, skills, projects and experience once."], ["3. Add a job", "Paste the job description to get a resume made for it."], ["4. Download and prepare", "Save the PDF, learn missing skills and practise questions."]].map(([t, d]) => box(t, "", `<p>${d}</p>`)).join("")}</div>`)
    + sec("Know what your score", "is made of.", "The estimated score checks these parts of your resume. It is not an employer’s system.", `<div class="rows">${[["Keywords", 45], ["Sections", 12], ["Job title", 10], ["Job wording", 10], ["Contact details", 8], ["Results", 5], ["Action verbs", 5], ["Length", 5]].map(([t, n]) => box(t, n + " marks", `<i style="--w:${n / 45 * 100}%"></i>`)).join("")}</div>`)
    + sec("Questions you may have,", "answered.", "", [["Do I enter my details every time?", "No. Fill your profile once and reuse it for each job."], ["What happens to skills I don’t have?", "They are shown in red so you can learn them. You can list them as currently learning."], ["Can I see old applications?", "Yes. History keeps the jobs you checked."], ["Can I download my resume?", "Yes, as a PDF."]].map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join(""));

  const orb = c => {
    const g = c.getContext("2d"), N = 900;
    const pts = Array.from({ length: N }, (_, i) => { const y = 1 - 2 * (i + .5) / N, r = Math.sqrt(1 - y * y), a = i * 2.39996; return [Math.cos(a) * r, y, Math.sin(a) * r]; });
    let shown = false;
    new IntersectionObserver(e => shown = e[0].isIntersecting).observe(c);
    const draw = t => {
      if (!c.isConnected) return;
      if (shown || still) {
        g.clearRect(0, 0, 720, 720); g.fillStyle = "#5B8DEF";
        const a = still ? 0 : t / 4000;
        for (const [x, y, z] of pts) {
          const X = x * Math.cos(a) - z * Math.sin(a), Z = x * Math.sin(a) + z * Math.cos(a), w = 280 * (1 + .1 * Math.sin(5 * y + t / 700));
          g.globalAlpha = .25 + .35 * (Z + 1); g.fillRect(360 + X * w, 360 + y * w, 3, 3);
        }
      }
      if (!still) requestAnimationFrame(draw);
    };
    draw(0);
  };

  const add = () => {
    const foot = document.querySelector("#root .lp > footer");
    if (!foot || foot.parentNode.querySelector(".lpx")) return;
    foot.insertAdjacentHTML("beforebegin", html);
    orb(document.getElementById("fxorb"));
    if (still || !window.IntersectionObserver) return;
    const io = new IntersectionObserver(list => list.forEach(x => {
      if (!x.isIntersecting) return;
      io.unobserve(x.target); x.target.style.opacity = "";
      x.target.animate([{ opacity: 0, translate: "0 40px", filter: "blur(8px)" }, { opacity: 1, translate: "0 0", filter: "blur(0)" }], { duration: 800, easing: "ease-out" });
      x.target.querySelector("i")?.animate([{ scale: "0 1" }, { scale: "1 1" }], { duration: 1200, easing: "ease-out" });
    }), { threshold: .15 });
    foot.parentNode.querySelectorAll(".lpx h2,.lpx>p,.lpx .box,.lpx details").forEach(el => { el.style.opacity = "0"; io.observe(el); });
  };
  new MutationObserver(add).observe(document.getElementById("root"), { childList: true }); add();
})();
