// @ts-nocheck
function app() {
    db.history.forEach(h => h.score = Math.min(95, h.score));
    signed = true;
    regGo = null;
    nav(view);
    root.innerHTML = `<div class="app"><aside><strong>${LOGO}</strong><nav>${[["home", "Home"], ["profile", "Profile"], ["history", "History (" + db.history.length + ")"], ["new", "ATS checker"], ["edit", "Edit resume"], ["news", "Notifications" + (unread().length ? " (" + unread().length + ")" : "")], ["out", "Sign out"]].map(([k, l]) => `<button data-v="${k}" ${k === view ? 'aria-current="page"' : ""}>${l}</button>`).join("")}</nav><a class="xd" href="applymate-extension.zip" download>${localStorage.getItem("applymateExt") ? "✓ Downloaded" : "⤓ Get extension"}</a></aside><main id="main"></main></div>`;
    root.querySelectorAll("[data-v]").forEach(b => b.onclick = async () => { if (b.dataset.v === "out") {
        if (b.textContent !== "Confirm sign out") {
            b.textContent = "Confirm sign out";
            setTimeout(() => { b.textContent = "Sign out"; }, 4000);
            return;
        }
        draft = null;
        window.editText = "";
        await Promise.race([save(), new Promise(r => setTimeout(r, 3000))]);
        if (auth)
            await auth.signOut();
        view = "home";
        signed = false;
        welcome();
    }
    else {
        view = b.dataset.v;
        app();
    } });
    pages[view]();
    if (!cloudOk)
        $("main").insertAdjacentHTML("afterbegin", '<p class="card">Your online data could not be loaded. Changes are saved only in this browser for now.</p>');
}
const pages = {
    edit() {
        $("main").innerHTML = `<h2>Edit resume</h2><div class="card"><p>Upload your resume (PDF or TXT) or paste it below. The download uses the ApplyMate layout, not your original design.</p>
<label>Resume file<input type="file" id="ef" accept=".pdf,.txt"></label>
<label>Resume text<textarea id="et" rows="20"></textarea></label>
<label>What should AI change? (optional)<input id="ei" placeholder="Example: make my summary shorter"></label>
<p><button id="ea">Edit with AI</button> <button id="eu" class="chip" hidden>Undo AI edit</button> <button id="ed">Download PDF</button></p><p id="em" role="status"></p></div><div class="card"><h3>Preview</h3><div id="ec"></div><div id="ep" class="cv"></div></div>`;
        const box = $("et"), msg = $("em");
        let before = "";
        box.value = window.editText || "";
        let timer;
        const show = () => { clearTimeout(timer); timer = setTimeout(() => renderCV($("ep"), box.value), 400); };
        box.oninput = () => { window.editText = box.value; show(); };
        show();
        $("ef").onchange = async () => {
            const f = $("ef").files[0];
            if (!f)
                return;
            try {
                box.value = window.editText = (await read(f)).trim();
                show();
                msg.textContent = box.value ? "Check the text, then edit it." : "No text was found. A scanned PDF cannot be read.";
            }
            catch (e) {
                msg.textContent = "This file could not be read.";
            }
        };
        $("ea").onclick = async () => {
            const what = $("ei").value.trim(), old = box.value;
            if (!old.trim() || !what) {
                msg.textContent = "Add your resume and say what to change.";
                return;
            }
            $("ea").disabled = true;
            msg.textContent = "Editing…";
            try {
                const r = await askAI(`Edit this resume as the user asks. Keep the same plain text layout and headings. Do not invent facts, numbers, skills or experience. Return JSON {"resume": "..."}.\nRequest: ${what}\nResume:\n${old}`);
                if (typeof r.resume !== "string" || !r.resume.trim())
                    throw new Error("empty");
                before = old;
                box.value = window.editText = r.resume;
                $("eu").hidden = false;
                msg.textContent = "Done. See the changes and preview below.";
                show();
                const a = old.split("\n"), b = r.resume.split("\n"), line = (x, c, m) => `<p class="${c}">${m} ${esc(x)}</p>`;
                $("ec").innerHTML = "<strong>What changed</strong>" + a.filter(x => x.trim() && !b.includes(x)).map(x => line(x, "cut", "−")).join("") + b.filter(x => x.trim() && !a.includes(x)).map(x => line(x, "add", "+")).join("");
            }
            catch (e) {
                msg.textContent = "AI could not edit it right now. You can still edit by hand.";
            }
            $("ea").disabled = false;
        };
        $("eu").onclick = () => { box.value = window.editText = before; $("eu").hidden = true; $("ec").innerHTML = ""; show(); };
        $("ed").onclick = () => {
            if (box.value.trim())
                pdf(box.value, db.name);
            else
                msg.textContent = "Add your resume first.";
        };
    },
    news() {
        const seen = db.seen || 0, list = UPDATES.filter(u => !(db.gone || []).includes(u.id));
        $("main").innerHTML = `<h2>Notifications</h2>` + (list.map(u => `<div class="card note"><button class="chip x" data-x="${u.id}" aria-label="Remove notification">✕</button><h3>${esc(u.title)}${u.id > seen ? ' <span class="tag">New</span>' : ""}</h3><p>${esc(u.text)}</p><small>${esc(u.date)}</small></div>`).join("") || "<p>No notifications.</p>");
        db.seen = Math.max(0, ...UPDATES.map(u => u.id));
        save();
        root.querySelector("[data-v=news]").textContent = "Notifications";
        $("main").querySelectorAll(".note .x").forEach(b => b.onclick = () => {
            (db.gone = db.gone || []).push(+b.dataset.x);
            save();
            b.closest(".note").remove();
            if (!$("main").querySelector(".note"))
                $("main").insertAdjacentHTML("beforeend", "<p>No notifications.</p>");
        });
    },
    home() {
        old();
        const best = Math.max(0, ...db.history.map(h => h.score)), miss = missingFields(), pc = Math.round(100 * (F.length - miss.length) / F.length), latest = unread()[0], news = latest && ((db.told || 0) < latest.id || window.toldId === latest.id) ? latest : null, got = !!localStorage.getItem("applymateExt") && news?.id === 8;
        const Q = ["Describe a project you are proud of.", "What did you learn from a recent mistake?", "How do you learn a new skill?", "Tell me about working in a team.", "Why should we hire you?"], q = Q[new Date().getDate() % Q.length];
        const steps = [["Complete your profile", pc === 100], ["Add a job", !!draft || db.history.length > 0], ["Get your resume", (!!draft && !draft.loading) || db.history.length > 0], ["Practise interviews", db.history.some(h => Object.values(h.done || {}).some(Boolean))]];
        $("main").innerHTML = `<div class="hh pop"><div><p class="eyebrow">YOUR CAREER WORKSPACE</p><h1>Welcome, <em>${esc(db.name.split(" ")[0])}.</em><br>Let’s land your next interview.</h1><p>Add a job description and get a resume made for that role, with its ATS score.</p><button id="go1">Create my resume</button> <button class="ghost" data-go="new">Score a resume</button></div><div class="ring" style="--p:${pc}"><span>${pc}%<small>Profile strength</small></span></div></div>
${news ? `<div class="card"><strong>New update: ${esc(news.title)}</strong><p>${esc(got ? "The extension is available and you have already downloaded it." : news.text)}</p><button id="nv" class="chip">See all notifications</button></div>` : ""}
<ol class="path">${steps.map(([t, ok], n) => `<li class="${ok ? "ok" : ""}"><b>${ok ? "✓" : n + 1}</b><span>${t}<small>${["Your details, once", "Paste the description", "Tailored and scored", "Prepare with confidence"][n]}</small></span></li>`).join("")}</ol>
<div class="kpis">${[[db.history.length, "Applications checked", "history"], [best, "Top ATS score", "history"], [miss.length, "Profile details missing", "profile"]].map(([n, l, v]) => `<button class="kpi" data-go="${v}"><strong>${n}</strong>${l}</button>`).join("")}</div>
${miss.length ? `<div class="card"><h3>Complete your profile</h3><progress max="100" value="${pc}"></progress><p>${miss.map(m => `<span class="tag">${esc(m)}</span>`).join("")}</p><button id="cp" class="chip">Add now</button></div>` : ""}
<div class="card" id="nf"></div>
<h2>Explore</h2><div class="tiles">${[["new", "Score your resume", "Check it against a job description."], ["edit", "Edit your resume", "Change it with AI and preview it."], ["history", "Interview practice", "Open a past job and prepare its questions."], ["profile", "Your profile", "Keep your details up to date."]].map(([v, h, t]) => `<button class="card tile go" data-go="${v}"><h3>${h}</h3><p>${t}</p></button>`).join("")}</div>`;
        $("main").querySelectorAll("[data-go]").forEach(b => b.onclick = () => { view = b.dataset.go; app(); });
        $("go1").onclick = () => { $("nf").scrollIntoView({ behavior: "smooth" }); $("mj").focus({ preventScroll: true }); };
        make($("nf"));
        if (news && window.toldId !== news.id) {
            window.toldId = news.id;
            db.told = news.id;
            save();
            popup(news.title, got ? "The extension is available and you have already downloaded it." : news.text);
        }
        if ($("nv"))
            $("nv").onclick = () => { view = "news"; app(); };
        if ($("cp"))
            $("cp").onclick = () => { view = "profile"; app(); pages.profile(true); };
        if (!db.city) {
            $("nf").insertAdjacentHTML("beforebegin", `<div class="card" id="cc"><label>Which city are you in?<input id="ci"></label><button id="cs">Save city</button></div>`);
            $("cs").onclick = () => { const v = $("ci").value.trim(); if (!v)
                return; db.city = v; save(); app(); };
        }
    },
    profile(edit, keys) {
        old();
        if (edit === true) {
            nav("edit", { k: keys });
            $("main").innerHTML = `<div class="card"><h2>Edit ${keys ? "section" : "profile"}</h2>${F.filter(([k]) => !keys || keys.includes(k)).map(([k, l]) => ["exp", "projects", "quals", "achievements", "leadership"].includes(k) ? `<label>${l}<textarea id="r_${k}" rows="5" placeholder="${k === "projects" ? "Name | Tools | link | Jan 2025 - Mar 2025&#10;- What you did" : k === "exp" ? "Company - Role | Jun 2025 - Aug 2025&#10;- What you did" : ""}">${esc(db[k] || "")}</textarea></label>` : `<label>${l}<input id="r_${k}" value="${esc(db[k] || "")}"></label>`).join("")}<div id="sb"><button id="rb">Save changes</button> <button id="rc" class="chip">Cancel</button></div></div>`;
            editors("r_", db);
            $("rb").onclick = () => { const no = invalid($("main")); if (no.length) {
                no[0].scrollIntoView({ block: "center" });
                return;
            } F.forEach(([k]) => { if ($("r_" + k))
                db[k] = $("r_" + k).value.trim(); }); save(); window.history.back(); };
            $("rc").onclick = () => window.history.back();
            return;
        }
        const linkRow = (l, v) => v ? `<div class="info"><span>${l}</span><a href="${esc(href(v))}" target="_blank" rel="noopener">Open ${l}</a></div>` : row(l, v);
        const show = (k, v) => unpack(k, v || "").map(o => `<div class="info"><strong>${esc(o.t)}</strong><span>${esc([o.u, [o.s, o.e].filter(Boolean).join(" – ")].filter(Boolean).join(" · "))} ${["l", "g"].filter(x => o[x]).map(x => `<a href="${esc(href(o[x]))}" target="_blank" rel="noopener">${x === "g" ? "GitHub" : k === "projects" ? "Live link" : "View"}</a>`).join(" ")}</span></div>`).join("") || "<p>Not added</p>";
        const row = (l, v) => `<div class="info"><span>${l}</span><strong>${esc(v || "Not added")}</strong></div>`;
        const K = { Education: "degree,branch,college,edustart,year,cgpa", Skills: "skills,coursework", "Work experience": "exp", Projects: "projects", Certifications: "quals", Achievements: "achievements", Activities: "leadership", Links: "linkedin,github,portfolio" };
        const card = (t, b, c = "") => `<section class="card ${c}"><button class="chip pen" data-e="${K[t]}" aria-label="Edit ${t}"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 20l1-4L16 5l3 3L8 19z"/></svg></button><h3>${t}</h3>${b}</section>`;
        const pc = Math.round(100 * (F.length - missingFields().length) / F.length);
        $("main").innerHTML = `<div class="hero ph"><div class="avatar">${esc((db.name || "?")[0].toUpperCase())}</div><div><h2>${esc(db.name)}</h2><p>${esc([db.branch, db.college].filter(Boolean).join(", "))}</p><p>${esc([db.remail, phone(db.phone), [db.city, db.state].filter(Boolean).join(", ")].filter(Boolean).join(" | "))}</p><p>Profile strength ${pc}%</p><progress max="100" value="${pc}"></progress></div>${db.remail ? "" : '<button class="chip" data-e="remail">+ Add email ID</button>'}<button id="ed">Edit profile</button></div>
<div class="pgrid">${card("Education", row("Degree", db.degree) + row("Branch", db.branch) + row("College", db.college) + row("Passing year", db.year) + row("CGPA", db.cgpa))}
${card("Skills", list(db.skills).map(x => `<span class="tag">${esc(x)}</span>`).join("") || "<p>Not added</p>")}
${card("Work experience", show("exp", db.exp), "wide")}${card("Projects", show("projects", db.projects), "wide")}
${card("Certifications", show("quals", db.quals))}${card("Achievements", show("achievements", db.achievements))}
${card("Activities", row("Leadership", db.leadership))}${card("Links", linkRow("LinkedIn", db.linkedin) + linkRow("GitHub", db.github) + linkRow("Portfolio", db.portfolio))}</div>`;
        $("main").querySelector(".pgrid").insertAdjacentHTML("beforebegin", `<div class="card"><h3>Update from your resume</h3><div id="imp"></div></div>`);
        resumePicker($("imp"), data => {
            const box = $("imp");
            box.innerHTML = `<p>Check what was found. Saving replaces these details in your profile.</p>${F.filter(([k]) => data[k]).map(([k, l]) => `<div class="info"><span>${l}</span><strong style="white-space:pre-line">${esc(data[k])}</strong></div>`).join("")}<p><button id="is">Save to profile</button> <button id="ic" class="chip">Cancel</button></p>`;
            $("is").onclick = () => { Object.assign(db, data); save(); app(); };
            $("ic").onclick = () => app();
        });
        $("ed").onclick = () => pages.profile(true);
        $("main").querySelectorAll("[data-e]").forEach(b => b.onclick = () => pages.profile(true, b.dataset.e.split(",")));
    },
    history() {
        const H = db.history, sc = H.map(h => h.score);
        $("main").innerHTML = `<div class="hero"><h2>Application history</h2><p>Every job you have checked, newest first.</p></div>` + (H.length ? `<div class="kpis">${[[H.length, "Jobs checked"], [Math.max(...sc), "Best score"], [Math.round(sc.reduce((a, b) => a + b, 0) / H.length), "Average score"]].map(([n, l]) => `<div class="kpi"><strong>${n}</strong>${l}</div>`).join("")}</div>` + H.map((h, i) => `<div class="hrow"><button class="row" data-i="${i}"><b class="badge">${h.score}</b><span><strong>${esc(h.job)}</strong><small>Checked on ${esc(h.date)}</small><progress max="100" value="${h.score}"></progress></span></button><button class="chip" data-del="${i}">Delete</button></div>`).join("") : `<div class="card"><p>No entries yet. Open the ATS checker to add your first job.</p></div>`);
        document.querySelectorAll("[data-del]").forEach(b => b.onclick = () => { if (b.textContent === "Delete") {
            b.textContent = "Confirm delete";
            return;
        } db.history.splice(+b.dataset.del, 1); save(); app(); });
        document.querySelectorAll("[data-i]").forEach(b => b.onclick = () => detail(db.history[b.dataset.i]));
    },
    new(el = $("main")) {
        el.innerHTML = `<h2>Check a new job</h2><label>① Job title and company<input id="j" placeholder="Frontend Intern, Acme"></label><label>② Job description<textarea id="d" rows="7" placeholder="Paste it here and watch the skills appear"></textarea></label><button id="sm" class="chip">Try a sample</button><div id="live" aria-live="polite"></div><label class="drop" id="dz">③ <span id="fn">Drop your resume here or tap to choose (PDF or TXT)</span><input id="f" type="file" accept=".pdf,.txt"></label><button id="b">Check my score </button><p id="m" aria-live="polite"></p>`;
        const live = () => {
            const a = pool().filter(x => has($("d").value, x)), mine = list(db.skills).map(x => x.toLowerCase()), n = a.filter(x => mine.includes(x.toLowerCase())).length;
            $("live").innerHTML = a.length ? `<p><strong>Your profile has ${n} of ${a.length} skills spotted</strong></p><progress max="${a.length}" value="${n}"></progress><p>${a.map(x => mine.includes(x.toLowerCase()) ? `<span class="tag">${esc(x)}</span>` : `<span class="tag miss">${esc(x)}</span>`).join("")}</p>` : "";
        };
        $("d").oninput = live;
        $("sm").onclick = () => { $("j").value = "Sample: Frontend Intern"; $("d").value = "We need an intern with React, JavaScript, HTML, CSS, Git and teamwork."; live(); };
        const name = () => { const f = $("f").files[0]; if (f)
            $("fn").textContent = f.name; };
        $("f").onchange = name;
        const z = $("dz");
        z.ondragover = e => { e.preventDefault(); z.classList.add("over"); };
        z.ondragleave = () => z.classList.remove("over");
        z.ondrop = e => { e.preventDefault(); z.classList.remove("over"); $("f").files = e.dataTransfer.files; name(); };
        $("b").onclick = check;
    }
};
async function resumeLinks(f) {
    if (!/\.pdf$/i.test(f.name))
        return [];
    const d = await pdfjsLib.getDocument({ data: await f.arrayBuffer(), isEvalSupported: false }).promise, out = [];
    for (let i = 1; i <= d.numPages; i++)
        (await (await d.getPage(i)).getAnnotations()).forEach(a => a.url && out.push(a.url));
    return out;
}
async function fromResume(f) {
    const text = (await read(f)).trim();
    if (!text)
        throw new Error("No text found. A scanned PDF cannot be read.");
    const links = await resumeLinks(f);
    const r = await askAI(`Copy details from this resume into JSON. Use only what is written there, never invent. Use "" or [] when missing.
Shape: {"name":"","phone":"","city":"","state":"","degree":"","branch":"","college":"","edustart":"YYYY","year":"YYYY, the course end year","cgpa":"","skills":[],"coursework":[],"linkedin":"","github":"","portfolio":"","leadership":[],"exp":[{"t":"role","u":"company","s":"Mon YYYY","e":"Mon YYYY or Present","b":["point"]}],"projects":[{"t":"title","u":"tools","s":"","e":"","l":"live link","g":"GitHub link","b":["point"]}],"quals":[{"t":"certificate","l":""}],"achievements":[{"t":"","l":""}]}
Write degree like B.Tech, B.E., BBA, B.Com, BCA or MBA. Write phone as 10 digits without the country code.
Links in the file: ${links.join(" ")}
Resume:
${text.slice(0, 20000)}`);
    const out = {}, str = v => Array.isArray(v) ? v.join(", ") : String(v || "").trim();
    ["name", "phone", "city", "state", "degree", "branch", "college", "edustart", "year", "cgpa", "skills", "coursework", "linkedin", "github", "portfolio"].forEach(k => { if (str(r[k]))
        out[k] = str(r[k]); });
    if (str(r.leadership))
        out.leadership = [].concat(r.leadership).join("\n");
    ["exp", "projects", "quals", "achievements"].forEach(k => {
        const v = [].concat(r[k] || []).filter(o => o && o.t).map(o => pack(k, Object.assign(Object.assign({}, o), { b: [].concat(o.b || []).join("\n") }))).join("\n");
        if (v)
            out[k] = v;
    });
    if (!Object.keys(out).length)
        throw new Error("No details found in this resume.");
    return out;
}
function resumePicker(box, done) {
    box.innerHTML = `<label>Your resume (PDF or TXT)<input type="file" accept=".pdf,.txt"></label><p><small>The resume text is sent to Google’s AI to read your details.</small></p><p role="status"></p>`;
    const input = box.querySelector("input"), msg = box.querySelector('[role="status"]');
    input.onchange = async () => {
        if (!input.files[0])
            return;
        input.disabled = true;
        msg.textContent = "Reading your resume…";
        try {
            const data = await fromResume(input.files[0]);
            if (box.isConnected)
                done(data);
        }
        catch (e) {
            console.warn(e);
            msg.textContent = "Could not read your resume. Try again or fill in the details yourself.";
            input.disabled = false;
            input.value = "";
        }
    };
}
async function read(f) {
    if (!/\.pdf$/i.test(f.name))
        return f.text();
    const d = await pdfjsLib.getDocument({ data: await f.arrayBuffer(), isEvalSupported: false }).promise;
    let t = "";
    for (let i = 1; i <= d.numPages; i++) {
        const c = await (await d.getPage(i)).getTextContent();
        let y;
        for (const x of c.items) {
            const v = x.transform[5];
            if (y !== undefined && Math.abs(v - y) > 2)
                t += "\n";
            t += x.str + (x.str.endsWith(" ") ? "" : " ");
            y = v;
        }
        t += "\n";
    }
    return t;
}
async function check() {
    const m = $("m"), job = $("j").value.trim(), jd = $("d").value, f = $("f").files[0], asked = pool().filter(s => has(jd, s));
    if (!job || !f) {
        m.textContent = "Add the job title and choose a resume file.";
        return;
    }
    if (!asked.length) {
        m.textContent = "The description needs at least one skill we recognise, such as Python or SQL.";
        return;
    }
    let t;
    try {
        t = await read(f);
    }
    catch (e) {
        m.textContent = "This file could not be read. Try another PDF or TXT.";
        return;
    }
    if (t.trim().length < 50) {
        m.textContent = "Almost no text found. Use a text PDF, not a scanned image.";
        return;
    }
    const { score, found, fix } = scoreText(t, asked, jd, job);
    const h = { text: t, fix, job, score, date: new Date().toLocaleDateString("en-IN"), asked, found };
    db.history.unshift(h);
    save();
    view = "history";
    app();
    detail(h);
}
function detail(h) {
    nav("detail", { i: db.history.indexOf(h) });
    const learn = h.asked.filter(s => !has(evidence(), s)), add = h.asked.filter(s => !h.found.includes(s) && has(evidence(), s));
    const faq = h.faq ? h.faq.map(x => [x.q, x.a]) : [["Tell me about yourself.", "Give your studies, one strong project and why this role interests you."], ["Why do you want this job?", "Link two points from the job description to your own work."], ...h.asked.map(s => [`How have you used ${s}?`, `Describe one real task with ${s}: the problem, what you did and the result. If you have not used it, say how you are learning it.`])];
    $("main").innerHTML = `<h2>${esc(h.job)}</h2><div class="card"><div class="ring" style="--p:${h.score}">${h.score}</div><p style="text-align:center">Estimated ATS score (highest possible: 95)</p>${h.fix ? bars(h.fix[0]) + "<ul>" + h.fix.slice(1).map(x => `<li>${esc(x)}</li>`).join("") + "</ul>" : ""}</div>
<div class="card"><h3>Skills to learn</h3>${learn.map(x => `<label style="display:block"><input type="checkbox" data-s="${esc(x)}" ${(db.learned || {})[x] ? "checked" : ""}>I have learnt ${esc(x)}</label>${courses(x)}`).join("") || "<p>No new skills found for this job.</p>"}${add.length ? `<p>In your profile but missing from this resume: ${esc(add.join(", "))}</p>` : ""}</div>
<h3>Frequently asked interview questions</h3><p id="pt"></p><progress id="pp" max="${faq.length}" value="0"></progress>${faq.map(([q, a], i) => `<details class="card"><summary>${esc(q)}</summary><p>${esc(a)}</p><label><input type="checkbox" data-q="${i}" ${(h.done || {})[i] ? "checked" : ""}>I practised this</label></details>`).join("")}`;
    let v = 0;
    const t = setInterval(() => { v = Math.min(h.score, v + 3); if ($("sp"))
        $("sp").value = v; if (v >= h.score)
        clearInterval(t); }, 20);
    const count = () => { const n = Object.values(h.done || {}).filter(Boolean).length; $("pp").value = n; $("pt").textContent = `Practised ${n} of ${faq.length}`; };
    count();
    document.querySelectorAll("[data-q]").forEach(c => c.onchange = () => { (h.done = h.done || {})[c.dataset.q] = c.checked; save(); count(); });
    $("main").querySelector(".card").insertAdjacentHTML("afterend", `<div class="card"><h3>Your resume</h3><div id="hv" class="cv">${h.text ? "" : "<p>The resume was not saved for this older check.</p>"}</div></div>`);
    if (h.text) {
        renderCV($("hv"), h.text);
        $("hv").insertAdjacentHTML("afterend", '<p><button id="he">Edit this resume</button></p>');
        $("he").onclick = () => { window.editText = h.text; view = "edit"; app(); scrollTo(0, 0); };
        const b = document.createElement("button");
        b.textContent = "Download this resume (PDF)";
        b.onclick = () => pdf(h.text, db.name + " " + h.job);
        const n = wc(h.text);
        $("main").querySelector(".card").append(b);
    }
    document.querySelectorAll("[data-s]").forEach(c => c.onchange = () => { (db.learned = db.learned || {})[c.dataset.s] = c.checked; (db.steps = db.steps || {})[c.dataset.s] = [c.checked, c.checked, c.checked]; save(); });
}
window.history.replaceState({ v: "welcome" }, "");
welcome();

async function renderCV(el, text) {
    if (!el || !window.pdfjsLib) return;
    const run = el.run = (el.run || 0) + 1;
    if (!text.trim()) { el.replaceChildren(); return; }
    try {
        const doc = await pdfjsLib.getDocument({ data: makeDoc(text).output("arraybuffer"), isEvalSupported: false, standardFontDataUrl: "https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/standard_fonts/" }).promise, pages = [];
        for (let n = 1; n <= doc.numPages; n++) {
            const page = await doc.getPage(n), vp = page.getViewport({ scale: 2 }), c = document.createElement("canvas");
            c.width = vp.width; c.height = vp.height;
            await page.render({ canvasContext: c.getContext("2d"), viewport: vp }).promise;
            pages.push(c);
        }
        if (el.run === run) el.replaceChildren(...pages);
    } catch (e) { el.textContent = "Preview could not be shown."; }
}

document.addEventListener("click", e => {
    const a = e.target.closest("a.xd");
    if (!a || a.closest(".xsteps"))
        return;
    e.preventDefault();
    const d = document.createElement("dialog");
    d.className = "xsteps";
    d.innerHTML = `<h3>Install the ApplyMate extension</h3><ol><li>Open <b>Downloads</b>, right-click <b>applymate-extension.zip</b>, choose <b>Extract All</b> and click <b>Extract</b>.</li><li>In Chrome, type <b>chrome://extensions</b> in the address bar and press Enter.</li><li>Turn on <b>Developer mode</b> (top right).</li><li>Click <b>Load unpacked</b>.</li><li>Select the folder that contains <b>manifest.json</b>. It may look empty, which is normal.</li><li>ApplyMate opens by itself. Sign in, check your skills in Profile and wait a few seconds.</li><li>Open a job on LinkedIn, Naukri, Indeed, Internshala, Unstop, Glassdoor, Foundit or Wellfound.</li></ol><p>Keep the extracted folder. Deleting or moving it stops the extension.</p><div class="xfoot"><button type="button">Close</button><a class="xd" href="applymate-extension.zip" download>⤓ Download extension</a></div>`;
    d.querySelector("a").onclick = ev => {
        try { localStorage.setItem("applymateExt", "1"); } catch (x) { }
        a.textContent = ev.currentTarget.textContent = "✓ Downloaded";
    };
    d.querySelector("button").onclick = () => d.remove();
    d.onclose = () => d.remove();
    document.body.append(d);
    d.showModal();
});
