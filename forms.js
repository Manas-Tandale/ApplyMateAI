// @ts-nocheck
const CITY = "Visakhapatnam,Vijayawada,Guntur,Tirupati;Itanagar,Naharlagun;Guwahati,Silchar,Jorhat;Patna,Gaya,Muzaffarpur,Bhagalpur;Raipur,Bhilai,Bilaspur;Panaji,Margao,Ponda;Ahmedabad,Surat,Vadodara,Rajkot,Gandhinagar;Gurugram,Faridabad,Kurukshetra,Hisar;Shimla,Hamirpur,Solan;Ranchi,Jamshedpur,Dhanbad;Bengaluru,Mysuru,Mangaluru,Hubballi,Belagavi;Thiruvananthapuram,Kochi,Kozhikode,Thrissur;Indore,Bhopal,Gwalior,Jabalpur;Pune,Pimpri-Chinchwad,Mumbai,Navi Mumbai,Thane,Nagpur,Nashik,Chhatrapati Sambhajinagar,Kolhapur,Solapur,Sangli,Amravati,Nanded;Imphal;Shillong;Aizawl;Kohima,Dimapur;Bhubaneswar,Cuttack,Rourkela;Ludhiana,Amritsar,Jalandhar,Patiala,Mohali;Jaipur,Jodhpur,Udaipur,Kota;Gangtok;Chennai,Coimbatore,Madurai,Tiruchirappalli,Salem;Hyderabad,Warangal;Agartala;Lucknow,Kanpur,Noida,Ghaziabad,Agra,Varanasi,Prayagraj;Dehradun,Roorkee,Haridwar;Kolkata,Durgapur,Siliguri;Sri Vijaya Puram;Chandigarh;Daman,Silvassa;New Delhi,Delhi;Srinagar,Jammu;Leh,Kargil;Kavaratti;Puducherry,Karaikal".split(";");
const COLLEGE = { "Pune": "PCCOE&R|PCCOE|COEP Technological University|Pune Institute of Computer Technology|Vishwakarma Institute of Technology|MIT World Peace University|AISSMS College of Engineering|Cummins College of Engineering for Women|Sinhgad College of Engineering|D. Y. Patil College of Engineering, Akurdi", "Pimpri-Chinchwad": "PCCOE&R|PCCOE|D. Y. Patil College of Engineering, Akurdi", "Mumbai": "IIT Bombay|VJTI|Sardar Patel Institute of Technology|D. J. Sanghvi College of Engineering|Thadomal Shahani Engineering College", "Navi Mumbai": "Ramrao Adik Institute of Technology|Terna Engineering College", "Thane": "A. P. Shah Institute of Technology", "Nagpur": "VNIT Nagpur|Shri Ramdeobaba College of Engineering|Yeshwantrao Chavan College of Engineering", "Nashik": "K. K. Wagh Institute of Engineering|Sandip Institute of Technology", "Chhatrapati Sambhajinagar": "Government College of Engineering|MIT Aurangabad", "Kolhapur": "KIT College of Engineering", "Solapur": "Walchand Institute of Technology", "Sangli": "Walchand College of Engineering", "Amravati": "Government College of Engineering Amravati", "Nanded": "SGGS Institute of Engineering and Technology", "Bengaluru": "RV College of Engineering|BMS College of Engineering|PES University|MS Ramaiah Institute of Technology", "Chennai": "IIT Madras|College of Engineering Guindy|SSN College of Engineering", "Hyderabad": "IIT Hyderabad|IIIT Hyderabad|JNTUH College of Engineering", "New Delhi": "IIT Delhi|Delhi Technological University|NSUT|IIIT Delhi", "Delhi": "IIT Delhi|Delhi Technological University|NSUT|IIIT Delhi", "Kolkata": "Jadavpur University|Heritage Institute of Technology", "Ahmedabad": "L. D. College of Engineering|Nirma University", "Surat": "SVNIT Surat", "Jaipur": "MNIT Jaipur", "Indore": "IIT Indore|SGSITS", "Bhopal": "MANIT Bhopal", "Kanpur": "IIT Kanpur|HBTU Kanpur", "Patna": "IIT Patna|NIT Patna", "Guwahati": "IIT Guwahati", "Warangal": "NIT Warangal", "Tiruchirappalli": "NIT Tiruchirappalli", "Coimbatore": "PSG College of Technology|Coimbatore Institute of Technology", "Roorkee": "IIT Roorkee", "Kozhikode": "NIT Calicut", "Mangaluru": "NIT Karnataka, Surathkal" };
const DEGREES = "B.Tech,B.E.,B.Sc,B.Sc (Computer Science),B.Sc (IT),BCA,BBA,BMS,B.Com,BA,B.Arch,B.Pharm,B.Des,BHM,LLB,MBBS,BDS,B.Ed,Diploma,M.Tech,M.E.,M.Sc,MCA,MBA,M.Com,MA,M.Pharm,PhD".split(",");
const BRANCHES = "Computer Engineering,Computer Science and Engineering (CSE),Information Technology (IT),Artificial Intelligence and Data Science,Artificial Intelligence and Machine Learning,Computer Science and Business Systems,Cyber Security,Data Science,Internet of Things,Electronics and Telecommunication,Electronics and Communication,Electrical Engineering,Electrical and Electronics,Instrumentation,Mechanical Engineering,Mechatronics,Robotics and Automation,Automobile Engineering,Production Engineering,Industrial Engineering,Civil Engineering,Chemical Engineering,Biotechnology,Biomedical Engineering,Aerospace Engineering,Aeronautical Engineering,Marine Engineering,Mining Engineering,Metallurgical Engineering,Petroleum Engineering,Textile Engineering,Agricultural Engineering,Food Technology,Environmental Engineering,Polymer Engineering,Computer Applications,Finance,Marketing,Human Resources,Commerce,General".split(",");
const YEARS = Array.from({ length: 18 }, (_, i) => String(2015 + i)), MON = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ");
const MONTHS = Array.from({ length: (new Date().getFullYear() - 2013) * 12 }, (_, i) => MON[11 - i % 12] + " " + (new Date().getFullYear() + 1 - Math.floor(i / 12)));
const recommend = g => [...(/civil/i.test(g) ? "AutoCAD,STAAD.Pro,Revit,Surveying,Estimation" : /mechanic|chemical/i.test(g) ? "AutoCAD,SolidWorks,CATIA,ANSYS,MATLAB,Excel" : /electr/i.test(g) ? "C,C++,Embedded Systems,Arduino,MATLAB,IoT,VLSI,PCB Design" : /data|artificial|machine/i.test(g) ? "Python,SQL,Machine Learning,Pandas,NumPy,Statistics,Power BI,Git" : "C,C++,Java,Python,DSA,SQL,HTML,CSS,JavaScript,React,Node.js,Git,DBMS,OOP").split(","), "Communication", "Teamwork", "Problem Solving"];
const isUrl = v => /^(https?:\/\/)?([\w-]+\.)+[a-z]{2,}(:\d+)?([\/?#]\S*)?$/i.test(v);
const RULES = { email: v => /^[\w.+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/.test(v), name: v => /^[A-Za-z][A-Za-z .'-]{1,59}$/.test(v), place: v => /^[A-Za-z][A-Za-z .()&-]{1,59}$/.test(v), college: v => /^(?=.*[A-Za-z])[\w .,&'()\/-]{2,100}$/.test(v), words: v => /[A-Za-z]/.test(v), list: v => list(v).every(x => /^(?=.*[A-Za-z])[\w+#.\/&() -]{1,40}$/.test(x)), phone: v => /^(\+?91[ -]?)?[6-9]\d{4}[ -]?\d{5}$/.test(v), cgpa: v => /^(10(\.0{1,2})?|\d(\.\d{1,2})?)$/.test(v), when: v => /^(((Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]* )?(19|20)\d\d|Present)$/i.test(v), url: isUrl, linkedin: v => isUrl(v) && /linkedin\.com\//i.test(v), github: v => isUrl(v) && /github\.com\//i.test(v) };
const RULE_OF = { remail: "email", name: "name", city: "place", degree: "place", branch: "place", college: "college", edustart: "when", year: "when", skills: "list", coursework: "list", phone: "phone", cgpa: "cgpa", portfolio: "url", linkedin: "linkedin", github: "github", leadership: "words" };
const when = (v, end) => { if (/present/i.test(v))
    return 1e9; const y = v.match(/\d{4}/), m = MON.indexOf(v.slice(0, 3)); return y ? y[0] * 12 + (m < 0 ? (end ? 11 : 0) : m) : 0; };
function bad(el) {
    const v = el.value.trim(), f = el.dataset.f, set = el.closest("fieldset");
    if (!v)
        return f === "t" && [...set.querySelectorAll("[data-f]")].some(x => x.value.trim());
    if (!RULES[el.dataset.v](v))
        return true;
    const from = f === "e" ? set.querySelector('[data-f="s"]') : /_year$/.test(el.id) ? $(el.id.replace(/year$/, "edustart")) : null;
    return !!(from && from.value && when(v, true) < when(from.value));
}
function mark(el, no) { const m = el.nextElementSibling; if (m && m.className === "err")
    m.remove(); el.setAttribute("aria-invalid", no); if (no)
    el.insertAdjacentHTML("afterend", `<small class="err">${el.dataset.v === "email" ? "Enter an email like name@gmail.com" : el.dataset.v === "phone" ? "Enter a 10-digit mobile number" : "Enter a valid value"}</small>`); }
const invalid = box => [...box.querySelectorAll("[data-v]")].filter(el => { const no = bad(el); mark(el, no); return no; });
root.addEventListener("input", e => { const t = e.target, r = t.dataset.v; if (!r)
    return; const strip = { phone: /[^\d+ -]/g, cgpa: /[^\d.]/g, name: /\d/g }[r]; if (strip)
    t.value = t.value.replace(strip, ""); if (t.getAttribute("aria-invalid") === "true")
    mark(t, bad(t)); });
root.addEventListener("change", e => { if (e.target.dataset.v)
    mark(e.target, bad(e.target)); });
const branchesFor = d => {
    const L = s => s.split(",");
    if (/^(B\.Tech|B\.E\.|M\.Tech|M\.E\.|Diploma)$/.test(d)) {
        const other = L("Computer Applications,Finance,Marketing,Human Resources,Commerce,General");
        return BRANCHES.filter(b => !other.includes(b));
    }
    const map = [
        [/^(BBA|BMS|MBA)$/, "General Management,Finance,Marketing,Human Resources,Operations,International Business,Business Analytics,Entrepreneurship,Supply Chain Management"],
        [/^(B\.Com|M\.Com)$/, "Accounting and Finance,Banking and Insurance,Taxation,Financial Markets,Computer Applications,General"],
        [/^(BCA|MCA)$/, "Computer Applications,Software Development,Data Science,Cloud Computing,Cyber Security,General"],
        [/^(B\.Sc|M\.Sc)$/, "Physics,Chemistry,Mathematics,Statistics,Biology,Biotechnology,Microbiology,Computer Science,Information Technology,General"],
        [/^B\.Sc \((Computer Science|IT)\)$/, "Computer Science,Information Technology,Data Science,Cyber Security,General"],
        [/^(BA|MA)$/, "English,Economics,Psychology,History,Political Science,Sociology,Journalism and Mass Communication,General"],
        [/^(B\.Pharm|M\.Pharm)$/, "Pharmacy,Pharmaceutics,Pharmacology,Pharmaceutical Chemistry,Pharmacognosy"],
        [/^B\.Des$/, "Graphic Design,UI/UX Design,Fashion Design,Product Design,Interior Design"],
        [/^B\.Arch$/, "Architecture"], [/^BHM$/, "Hotel Management"], [/^LLB$/, "Law,Corporate Law,Criminal Law"],
        [/^MBBS$/, "Medicine"], [/^BDS$/, "Dentistry"], [/^B\.Ed$/, "Education,Science Education,Language Education"]
    ];
    const hit = map.find(([re]) => re.test(d));
    return hit ? L(hit[1]) : BRANCHES;
};
function pick(input, options) {
    const sel = document.createElement("select");
    input.before(sel);
    const fill = opts => { const v = input.value; sel.innerHTML = `<option value="">Select</option>` + opts.map(o => `<option>${esc(o)}</option>`).join("") + `<option value="_custom">Custom (type your own)</option>`; sel.value = opts.includes(v) ? v : v ? "_custom" : ""; input.hidden = sel.value !== "_custom"; };
    sel.onchange = () => { const own = sel.value === "_custom"; input.value = own ? "" : sel.value; input.hidden = !own; mark(input, false); if (own)
        input.focus(); input.dispatchEvent(new Event("input", { bubbles: true })); sel.dispatchEvent(new Event("picked")); };
    fill(options);
    return { sel, fill };
}
const editors = (p, ctx = {}) => {
    Object.keys(CFG).forEach(k => editor(p + k, k));
    const el = k => $(p + k), val = k => el(k) ? el(k).value : ctx[k] || "";
    Object.entries(RULE_OF).forEach(([k, r]) => { if (el(k))
        el(k).dataset.v = r; });
    const cities = () => (CITY[STATES.indexOf(val("state"))] || "").split(",").filter(Boolean), colleges = () => (COLLEGE[val("city")] || "").split("|").filter(Boolean);
    const st = el("state") && pick(el("state"), STATES), ci = el("city") && pick(el("city"), cities()), co = el("college") && pick(el("college"), colleges());
    const reset = (k, dd, opts) => { if (dd) {
        el(k).value = "";
        dd.fill(opts());
    } };
    if (st)
        st.sel.addEventListener("picked", () => { reset("city", ci, cities); reset("college", co, colleges); });
    if (ci)
        ci.sel.addEventListener("picked", () => reset("college", co, colleges));
    const dg = el("degree") && pick(el("degree"), DEGREES);
    const br = el("branch") && pick(el("branch"), branchesFor(val("degree") || db.degree || ""));
    const yearLabels = () => {
        const d = val("degree") || db.degree || "Course";
        [["edustart", " start year"], ["year", " end year"]].forEach(([k, t]) => {
            const n = el(k) && el(k).closest("label");
            if (n && n.firstChild.nodeType === 3)
                n.firstChild.textContent = d + t;
        });
    };
    if (dg)
        dg.sel.addEventListener("picked", () => { reset("branch", br, () => branchesFor(val("degree"))); yearLabels(); });
    if (el("edustart"))
        pick(el("edustart"), YEARS);
    if (el("year"))
        pick(el("year"), [...YEARS, "Present"]);
    yearLabels();
    const sk = el("skills");
    if (sk && p === "r_") {
        const box = document.createElement("div");
        const draw = () => { const have = list(sk.value).map(x => x.toLowerCase()); box.innerHTML = `<p>Recommended skills: tap to add or remove</p>` + recommend(val("branch")).map(x => `<button type="button" class="chip" data-r="${esc(x)}" aria-pressed="${have.includes(x.toLowerCase())}">${esc(x)}</button>`).join(""); };
        box.onclick = e => { const x = e.target.dataset.r; if (!x)
            return; const l = list(sk.value), rest = l.filter(y => y.toLowerCase() !== x.toLowerCase()); sk.value = (rest.length < l.length ? rest : [...l, x]).join(", "); draw(); };
        sk.addEventListener("input", draw);
        if (el("branch"))
            el("branch").addEventListener("input", draw);
        draw();
        sk.closest("label").after(box);
    }
};
