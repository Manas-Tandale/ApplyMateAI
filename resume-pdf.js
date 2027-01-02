// @ts-nocheck
const href = u => /^https?:/i.test(u) ? u : "https://" + u;
const HEADS = "PROFILE SUMMARY,SUMMARY,OBJECTIVE,CAREER OBJECTIVE,RELEVANT COURSEWORK,EXPERIENCE,WORK EXPERIENCE,INTERNSHIPS,PROJECTS,TECHNICAL SKILLS,SKILLS,EDUCATION,ACHIEVEMENTS,AWARDS,CERTIFICATIONS,COURSES,EXTRACURRICULAR ACTIVITIES,LEADERSHIP,HOBBIES,INTERESTS,LANGUAGES,LANGUAGES KNOWN,STRENGTHS,PUBLICATIONS,VOLUNTEERING,POSITIONS OF RESPONSIBILITY,DECLARATION,PERSONAL DETAILS".split(",");
function tidy(text) {
    let sec = "", blank = false, first = false;
    const out = [], titles = [db.exp, db.projects].flatMap(t => entries(t).map(e => e.h.split("|")[0].trim()));
    String(text).split("\n").forEach((raw, i) => {
        let l = raw.trim().replace(/\s+/g, " ");
        if (i < 3) {
            out.push(l);
            return;
        }
        if (!l) {
            blank = true;
            return;
        }
        const up = l.replace(/\s*:$/, "").toUpperCase();
        if (HEADS.includes(up) || (blank && /^[A-Z][A-Z &\/-]{3,}$/.test(l) && !/EXPERIENCE|PROJECTS/.test(sec))) {
            sec = up;
            out.push("", up);
            blank = false;
            first = true;
            return;
        }
        const b = l.match(/^(?:[•●▪*]|[-–—](?=\s))\s*(.*)$/);
        if (b)
            l = "- " + b[1];
        else if (/EXPERIENCE|INTERNSHIPS|PROJECTS/.test(sec)) {
            if (!(first || blank || l.includes("|") || titles.includes(l)))
                l = "- " + l;
        }
        else if (sec && !/EDUCATION|SKILLS|COURSEWORK|SUMMARY/.test(sec))
            l = "- " + l;
        blank = false;
        first = false;
        out.push(l);
    });
    return out.join("\n");
}
const isHead = l => /^[A-Z \/]{4,}$/.test(l);
const title = l => l.toLowerCase().replace(/\b\w/g, c => c.toUpperCase());
const isDate = t => /(19|20)\d\d|present/i.test(t) && !URLRE.test(t);
function parts(l) { const p = l.split("|").map(x => x.trim()).filter(Boolean), date = p.length > 1 && isDate(p[p.length - 1]) ? p.pop() : ""; return { p, date }; }
function makeDoc(text, tone) {
    const rows = reorder(tidy(String(own(text)).replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/₹/g, "Rs ").replace(/[^\x20-\x7e\xa0-\xff\n–—•]/g, "")).split("\n"));
    if (TPL().table)
        return tableDoc(rows, tone);
    if (TPL().side || TPL().band || (TPL().photo && db.photo) || TPL().logoPic)
        return sideDoc(rows, tone);
    const draw = (k, g = 0) => {
        const doc = new jspdf.jsPDF({ unit: "pt", format: "a4" }), L = 40, R = 555;
        let y = 46, sec = "";
        doc.hot = [];
        const skillText = (full, x) => {
            const marks = [];
            let at = 0;
            if (tone && /SKILLS/.test(sec))
                full.split(",").forEach(part => { const n = part.trim(), t = tone(n); if (t)
                    marks.push({ a: at + part.indexOf(n), n, t }); at += part.length + 1; });
            let from = 0;
            doc.splitTextToSize(full, R - x).forEach(q => {
                if (!marks.length)
                    doc.text(q, x, y);
                else {
                    const s = Math.max(0, full.indexOf(q.trim(), from)) - (q.length - q.trimStart().length), e = s + q.length;
                    from = Math.max(0, s) + q.trim().length;
                    let i = 0;
                    const put = (j, c) => { if (j > i) {
                        doc.setTextColor(...c);
                        doc.text(q.slice(i, j), x + doc.getTextWidth(q.slice(0, i)), y);
                        i = j;
                    } };
                    marks.forEach(m => { const a = Math.max(0, m.a - s), b = Math.min(q.length, m.a + m.n.length - s); if (b <= a || m.a >= e)
                        return; put(a, [0, 0, 0]); doc.hot.push({ p: doc.internal.getCurrentPageInfo().pageNumber, x: x + doc.getTextWidth(q.slice(0, a)), y, w: doc.getTextWidth(q.slice(a, b)), k: m.n, t: m.t, h: 12.5 * k }); put(b, [0, 0, 0]); });
                    put(q.length, [0, 0, 0]);
                    doc.setTextColor(0);
                }
                down(13.8);
            });
        };
        const font = (st, sz) => { doc.setFont(TPL().font, st); doc.setFontSize(sz * k); doc.setTextColor(0); };
        const down = h => { y += h * k; if (y > 810) {
            doc.addPage();
            y = 46;
        } };
        const link = (t, x, u) => { doc.setTextColor(0, 0, 180); doc.textWithLink(t, x, y, { url: href(u) }); return doc.getTextWidth(t); };
        const centre = (l, sz) => {
            font("normal", sz);
            const seg = l.split("|").map(x => x.trim()), gap = "   |   ";
            let x = 297.5 - doc.getTextWidth(seg.map(s => s.replace(/^https?:\/\//, "")).join(gap)) / 2;
            x = TPL().align === "left" ? L : Math.max(L, x);
            seg.forEach((s, i) => { const t = s.replace(/^https?:\/\//, ""), w = doc.getTextWidth(t); if (x + w > R) {
                down(12);
                x = L;
            } font("normal", sz); if (s.includes("@")) {
                doc.setTextColor(0, 0, 180);
                doc.textWithLink(t, x, y, { url: "mailto:" + s });
            }
            else if (URLRE.test(s))
                link(t, x, s);
            else
                doc.text(t, x, y); x += w; if (i < seg.length - 1) {
                font("normal", sz);
                doc.text(gap, x, y);
                x += doc.getTextWidth(gap);
            } });
        };
        rows.forEach((l, i) => {
            if (!l)
                return;
            if (i === 0) {
                font("bold", 20);
                doc.setTextColor(TPL().ink || "#000000");
                doc.text(TPL().keepCase ? title(l) : l.toUpperCase().split(" ").join("  "), TPL().align === "left" ? L : 297.5, y, { align: TPL().align });
                down(18);
            }
            else if (i < 3) {
                centre(l, 10.5);
                down(14);
            }
            else if (isHead(l)) {
                sec = l;
                y += g;
                down(10);
                font("bold", 12);
                const t = TPL(), head = (t.names || {})[l] || title(l);
                doc.setTextColor(t.color || "#000000");
                doc.text(t.upper ? head.toUpperCase() : head, L, y);
                down(3);
                doc.setDrawColor(t.line || "#5a5a5a");
                if (t.line !== "")
                    doc.line(L, y, R, y);
                down(16);
            }
            else if (l.startsWith("- ")) {
                const s = l.slice(2), m = s.match(URLRE), t = m ? s.replace(m[0], "").replace(/[\s|:–-]+$/, "") : s;
                font("normal", 10.5);
                const w = doc.splitTextToSize(t, R - L - 48), keys = new Set(pool().filter(x => !x.includes(" ")).map(x => x.toLowerCase()));
                doc.text("•", L + 12, y);
                w.forEach((q, j) => { font("normal", 10.5); doc.text(q, L + 22, y); if (m && j === w.length - 1) {
                    const x = L + 28 + doc.getTextWidth(q);
                    if (x < R - 30)
                        link("View", x, m[0]);
                    else {
                        down(12.5);
                        link("View", L + 22, m[0]);
                    }
                } down(12.5); });
            }
            else if (/^[\w \/]+: /.test(l)) {
                const n = l.indexOf(":") + 1;
                font("bold", 10.5);
                doc.text(l.slice(0, n), L + 12, y);
                const x = L + 16 + doc.getTextWidth(l.slice(0, n));
                font("normal", 10.5);
                skillText(l.slice(n + 1), x);
            }
            else if (/SKILLS|SUMMARY|COURSEWORK/.test(sec)) {
                font("normal", 10.5);
                skillText(l, L + 12);
            }
            else {
                const { p, date } = parts(l);
                let x = L;
                font("bold", 10.5);
                const dw = date ? doc.getTextWidth(date) + 10 : 0;
                if (date) {
                    doc.setTextColor(TPL().ink || "#000000");
                    doc.text(date, R, y, { align: "right" });
                    doc.setTextColor(0);
                }
                p.forEach((s, j) => { const url = j > 0 && URLRE.test(s), t = url ? (/github/i.test(s) ? "GitHub Repository" : "Live Link") : s; const deg = sec === "EDUCATION" && !date && p.length === 1; font(deg ? "italic" : j === 0 ? "bold" : j === 1 && !url ? "italic" : "normal", 10.5); if (j && TPL().ink) doc.setTextColor(TPL().ink); const w = doc.getTextWidth((j ? " | " : "") + t); if (x + w > R - dw) {
                    down(12);
                    x = L;
                } if (j) {
                    doc.text(" | ", x, y);
                    x += doc.getTextWidth(" | ");
                } if (url)
                    x += link(t, x, s);
                else {
                    let z = "";
                    doc.splitTextToSize(t, R - dw - x).forEach((q, n) => { if (n) {
                        down(12);
                        x = L;
                    } doc.text(q, x, y); z = q; });
                    x += doc.getTextWidth(z);
                } });
                down(13.5);
            }
        });
        doc.endY = y;
        return doc;
    };
    let k = 1, doc = draw(k);
    while (doc.getNumberOfPages() > 1 && k > 0.7) {
        k -= 0.02;
        doc = draw(k);
    }
    if (doc.getNumberOfPages() === 1) {
        const g = Math.min(30, Math.max(0, (795 - doc.endY) / (rows.filter(isHead).length || 1))), n = draw(k, g);
        if (n.getNumberOfPages() === 1)
            doc = n;
    }
    return doc;
}
const pdf = (text, name) => makeDoc(text).save((name || "resume").replace(/[^a-z0-9]+/gi, "_") + ".pdf");
let pvRun = 0, pvTimer;
async function showPDF(el, tone) {
    const run = ++pvRun;
    if (!window.pdfjsLib || !el.isConnected || !$("rt"))
        return;
    try {
        const made = makeDoc($("rt").value, tone), doc = await pdfjsLib.getDocument({ data: made.output("arraybuffer"), isEvalSupported: false, standardFontDataUrl: "https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/standard_fonts/" }).promise, pages = [];
        for (let n = 1; n <= doc.numPages; n++) {
            const page = await doc.getPage(n), vp = page.getViewport({ scale: 2 }), wrap = document.createElement("div"), c = document.createElement("canvas");
            wrap.className = "pg";
            c.width = vp.width;
            c.height = vp.height;
            c.setAttribute("aria-label", "Resume page " + n);
            wrap.append(c);
            await page.render({ canvasContext: c.getContext("2d"), viewport: vp }).promise;
            (await page.getAnnotations()).filter(a => a.url).forEach(a => { const [x1, y1, x2, y2] = vp.convertToViewportRectangle(a.rect), l = document.createElement("a"); l.href = a.url; l.target = "_blank"; l.rel = "noopener"; l.setAttribute("aria-label", a.url); l.style.cssText = `left:${Math.min(x1, x2) / vp.width * 100}%;top:${Math.min(y1, y2) / vp.height * 100}%;width:${Math.abs(x2 - x1) / vp.width * 100}%;height:${Math.abs(y2 - y1) / vp.height * 100}%`; wrap.append(l); });
            made.hot.filter(h => h.p === n).forEach(h => { const b = document.createElement("span"), W = made.internal.pageSize.getWidth(), H = made.internal.pageSize.getHeight(); b.className = "hot" + (h.t === "done" ? " done" : ""); b.dataset.k = h.k; b.tabIndex = 0; b.setAttribute("role", "button"); b.setAttribute("aria-pressed", h.t === "done"); b.setAttribute("aria-label", h.k); b.style.cssText = `left:${h.x / W * 100}%;top:${(h.y - h.h * .76) / H * 100}%;width:${h.w / W * 100}%;height:${h.h / H * 100}%`; wrap.append(b); });
            pages.push(wrap);
        }
        if (run === pvRun && el.isConnected) {
            el.classList.add("sheets");
            const f = el.contains(document.activeElement) && document.activeElement.dataset.k;
            el.replaceChildren(...pages);
            if (f) {
                const t = el.querySelector(`[data-k="${CSS.escape(f)}"]`);
                if (t)
                    t.focus({ preventScroll: true });
            }
        }
    }
    catch (e) {
        console.warn(e);
    }
}
function own(t) { return String(t); }
