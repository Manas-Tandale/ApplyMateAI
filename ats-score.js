// @ts-nocheck
const lines = t => String(t || "").split("\n").map(x => x.trim()).filter(x => x && x !== "None");
// Text under Projects, Experience or Internship headings: proof that a skill was actually used.
function workText(t) {
    let on = false;
    return String(t).split("\n").filter(l => {
        const h = l.trim().replace(/:$/, "");
        if (/^((academic|personal|key|work|professional|relevant) )?(projects?|experience|internships?)( experience)?$/i.test(h)) {
            on = true;
            return false;
        }
        if (/^((technical|professional|key|soft) )?(skills|education|profile summary|summary|objective|certifications?|achievements|relevant coursework|coursework|extracurricular activities|languages|interests)$/i.test(h))
            on = false;
        return on;
    }).join("\n");
}
function scoreText(t, asked, jd, job) {
    const found = asked.filter(x => has(t, x)), fix = [], need = new Set(asked), jl = String(jd).split("\n"), low = t.toLowerCase();
    const rx = x => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    for (let k = 0; k < 3; k++)
        asked.forEach(a => asked.forEach(b => { if (a !== b && new RegExp(rx(a) + ",?\\s+or\\s+" + rx(b), "i").test(jd) && (!need.has(a) || !need.has(b) || found.includes(a) || found.includes(b)))
            [a, b].forEach(x => { if (!found.includes(x))
                need.delete(x); }); }));
    const opt = /preferred|nice to have|good to have|bonus|a plus/i, w = x => /communication|teamwork|problem|analytical/i.test(x) || jl.filter(l => has(l, x)).every(l => opt.test(l)) ? .5 : 1;
    const work = workText(t), listed = [];
    let total = 0, got = 0, miss = [];
    need.forEach(x => {
        total += w(x);
        if (!found.includes(x))
            miss.push(x);
        else if (has(work, x) || /communication|teamwork|problem|analytical/i.test(x))
            got += w(x);
        else {
            got += w(x) * .6;
            listed.push(x);
        }
    });
    const skill = Math.round(45 * got / (total || 1));
    if (miss.length)
        fix.push("Missing keywords: " + miss.join(", ") + ". Add only the ones you really know.");
    if (listed.length)
        fix.push("Listed but not shown in any project or experience: " + listed.join(", ") + ". If you have used them, say where.");
    const tw = String(job || "").replace(/^sample:\s*/i, "").split(/,| at |@| [-–|] /)[0].toLowerCase().match(/[a-z]{3,}/g) || [], title = tw.length ? Math.round(10 * tw.filter(x => low.includes(x)).length / tw.length) : 10;
    if (title < 10)
        fix.push("Use the exact job title in your profile summary.");
    const skip = "about their there which while with will have this that from looking candidate required preferred knowledge good experience company location salary apply".split(" ");
    const words = [...new Set((String(jd).toLowerCase().match(/[a-z]{5,}/g) || []).filter(x => !skip.includes(x)))], word = words.length ? Math.round(10 * Math.min(1, words.filter(x => low.includes(x.slice(0, 6))).length / words.length / .8)) : 0;
    if (word < 8)
        fix.push("Describe your work using more of the job description's wording.");
    let sec = 0;
    [["Profile summary", /(summary|objective)/i], ["Skills", /skills/i], ["Education", /education/i], ["Projects or Experience", /(projects|experience|internship)/i]].forEach(([n, x]) => x.test(t) ? sec += 3 : fix.push("Add a clear " + n + " heading."));
    const contact = (/\S+@\S+\.\S+/.test(t) ? 3 : 0) + (/\d[\d\s-]{8,}\d/.test(t) ? 3 : 0) + (/linkedin|github/i.test(t) ? 2 : 0);
    if (contact < 8)
        fix.push("Include email, phone and a LinkedIn or GitHub link.");
    const pts = t.split("\n").filter(l => /^\s*[-•]/.test(l)), result = Math.round(5 * Math.min(1, pts.filter(l => /\d/.test(l)).length / 3));
    if (result < 5)
        fix.push("Add true numbers to at least 3 bullet points.");
    const verb = Math.round(5 * Math.min(1, (low.match(/\b(built|developed|designed|created|implemented|analy[sz]ed|led|improved|tested|managed|automated|integrated|deployed|optimi[sz]ed|organi[sz]ed|collected|cleaned|presented|wrote)\b/g) || []).length / 5));
    if (verb < 5)
        fix.push("Start bullet points with action verbs such as Built, Designed or Tested.");
    const n = wc(t), len = n >= 400 && n <= 450 ? 5 : n >= 300 && n <= 600 ? 3 : 1;
    if (len < 5)
        fix.push(`Length is ${n} words. Aim for 400 to 450.`);
    const stuffed = found.filter(x => (low.match(new RegExp("(?<![a-z0-9])" + x.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "(?![a-z0-9+])", "g")) || []).length > 8);
    if (stuffed.length)
        fix.push("Repeated too often: " + stuffed.join(", ") + ".");
    const parts = `Keywords ${skill}/45, Job title ${title}/10, Job wording ${word}/10, Sections ${sec}/12, Contact ${contact}/8, Results ${result}/5, Action verbs ${verb}/5, Length ${len}/5`;
    return { score: Math.min(95, Math.max(0, skill + title + word + sec + contact + result + verb + len - (stuffed.length ? 5 : 0))), found, fix: [parts, ...fix] };
}
const bars = p => `<div class="bars">${[...String(p).matchAll(/([A-Za-z ]+) (\d+)\/(\d+)/g)].map(([, l, a, b]) => `<label>${l.trim()}<span>${a}/${b}</span><progress max="${b}" value="${a}"></progress></label>`).join("")}</div>`;
const URLRE = /(https?:\/\/[^\s|,]+|(?:www\.)?[\w-]+(?:\.[\w-]+)*\.(?:com|io|in|org|dev|app|net|me|ai)\b(?:\/[^\s|,]*)?)/i;
const STATES = "Andhra Pradesh,Arunachal Pradesh,Assam,Bihar,Chhattisgarh,Goa,Gujarat,Haryana,Himachal Pradesh,Jharkhand,Karnataka,Kerala,Madhya Pradesh,Maharashtra,Manipur,Meghalaya,Mizoram,Nagaland,Odisha,Punjab,Rajasthan,Sikkim,Tamil Nadu,Telangana,Tripura,Uttar Pradesh,Uttarakhand,West Bengal,Andaman and Nicobar Islands,Chandigarh,Dadra and Nagar Haveli and Daman and Diu,Delhi,Jammu and Kashmir,Ladakh,Lakshadweep,Puducherry".split(",");
const phone = p => { const d = String(p || "").replace(/\D/g, ""); return d.length === 10 || (d.length === 11 && d[0] === "0") || (d.length === 12 && d.startsWith("91")) ? "+91 " + d.slice(-10) : p || ""; };
const CFG = { exp: ["Experience", [["t", "Job role"], ["u", "Company"], ["s", "Start"], ["e", "End"], ["b", "What you did, one point per line"]]], projects: ["Project", [["t", "Project title"], ["u", "Tools used (e.g. Python, SQL)"], ["s", "Start (e.g. Jan 2025)"], ["e", "End (e.g. Mar 2025 or Present)"], ["l", "Live link"], ["g", "GitHub link"], ["b", "What you did, one point per line (add true numbers, e.g. tested with 40 students)"]]], quals: ["Certification", [["t", "Certificate name"], ["l", "Certificate link"]]], achievements: ["Achievement", [["t", "Achievement"], ["l", "Proof link"]]] };
const url = v => { v = String(v || "").replace(/[\s|,]/g, ""); return v && !/^https?:\/\//i.test(v) ? "https://" + v : v; };
const clean = v => String(v || "").replace(/[|\n]/g, " ").trim();
function unpack(k, text) {
    if (text === "None")
        text = "";
    if (k === "quals" || k === "achievements")
        return lines(text).map(x => { const m = x.match(URLRE), l = m ? m[0] : ""; return { t: x.replace(l, "").replace(/[\s|:–-]+$/, ""), l }; });
    return entries(text).map(({ h, b }) => { const { p, date } = parts(h), o = { t: p.shift() || "", l: "", g: "", b: b.join("\n") }, u = []; p.forEach(x => { if (k === "projects" && URLRE.test(x))
        o[/github\.com/i.test(x) ? "g" : "l"] = x;
    else
        u.push(x); }); o.u = u.join(", "); [o.s, o.e] = date.split(/\s+[–-]\s+/); return o; });
}
function pack(k, o) {
    if (!Object.values(o).some(v => clean(v)))
        return "";
    const t = clean(o.t) || CFG[k][0];
    if (k === "quals" || k === "achievements")
        return [t, url(o.l)].filter(Boolean).join(" | ");
    return [[t, clean(o.u), url(o.l), url(o.g), [o.s, o.e].map(clean).filter(Boolean).join(" – ")].filter(Boolean).join(" | "), ...lines(o.b).map(x => "- " + x.replace(/^[-•]\s*/, ""))].join("\n");
}
function editor(id, k) {
    const ta = $(id);
    if (!ta)
        return;
    const [name, f] = CFG[k], box = document.createElement("div");
    let items = unpack(k, ta.value);
    if (!items.length)
        items = [{}];
    const draw = () => {
        box.innerHTML = `<h3>${k === "exp" ? "Work experience" : name + "s"}</h3>` + items.map((o, i) => `<fieldset><legend>${name} ${i + 1}</legend>${f.map(([x, l]) => `<label>${l}${x === "b" ? `<textarea rows="3" data-i="${i}" data-f="${x}">${esc(o[x] || "")}</textarea>` : `<input data-i="${i}" data-f="${x}" value="${esc(o[x] || "")}">`}</label>`).join("")}<button type="button" class="chip" data-x="${i}">Remove</button></fieldset>`).join("") + `<button type="button" class="chip" data-add>+ Add another ${name.toLowerCase()}</button>`;
        box.querySelectorAll("[data-f]").forEach(i => { const f = i.dataset.f; i.dataset.v = { t: "words", u: k === "projects" ? "list" : "words", s: "when", e: "when", l: "url", g: "github", b: "words" }[f]; if (f === "s" || f === "e")
            pick(i, f === "e" ? ["Present", ...MONTHS] : MONTHS); });
    };
    const sync = () => ta.value = items.map(o => pack(k, o)).filter(Boolean).join("\n");
    box.oninput = e => { if (!e.target.dataset.f)
        return; items[e.target.dataset.i][e.target.dataset.f] = e.target.value; sync(); };
    box.onclick = e => { const d = e.target.dataset; if (d.x !== undefined)
        items.splice(+d.x, 1);
    else if (d.add !== undefined)
        items.push({});
    else
        return; sync(); draw(); };
    draw();
    const lab = ta.closest("label");
    lab.hidden = true;
    lab.after(box);
}
