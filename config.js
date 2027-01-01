// @ts-nocheck
// Paste your Firebase web config here. While apiKey is empty the page runs in demo mode.
const firebaseConfig = { apiKey: "AIzaSyAsXOCjlYpyWUNz3-bDfeZM7v8Npu7GWFE", authDomain: "applymateai-de1c0.firebaseapp.com", projectId: "applymateai-de1c0", appId: "1:749971957413:web:1983c539de023450d24f4c" };
if (window.pdfjsLib)
    pdfjsLib.GlobalWorkerOptions.workerSrc = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
const auth = firebaseConfig.apiKey && window.firebase ? (firebase.initializeApp(firebaseConfig), firebase.auth()) : null;
const isIn = u => !!u;
const prov = id => { const a = firebase.auth, p = id === "google.com" ? new a.GoogleAuthProvider() : id === "github.com" ? new a.GithubAuthProvider() : new a.OAuthProvider(id); if (id === "oidc.linkedin") {
    p.addScope("profile");
    p.addScope("email");
}
else
    p.setCustomParameters({ prompt: "select_account" }); return p; };
const SK = ["React", "JavaScript", "TypeScript", "HTML", "CSS", "Node.js", "Python", "Java", "C++", "SQL", "MongoDB", "Git", "REST API", "Docker", "AWS", "Linux", "Figma", "Django", "Machine Learning", "Excel", "Power BI", "Communication", "Teamwork", "MySQL", "PostgreSQL", "Pandas", "NumPy", "Tableau", "Pivot Tables", "VLOOKUP", "Statistics", "Probability", "Data Visualization", "Database Management", "Data Collection", "Data Cleaning", "Data Analysis", "Dashboards", "Data Reporting", "Problem Solving", "Analytical Skills", "DSA", "DBMS", "OOP"];
const $ = i => document.getElementById(i), root = $("root");
const DARK = "image2.png", LIGHT = "image3.png", LOGO = `<picture><source srcset="${DARK}" media="(prefers-color-scheme: dark)"><img class="logo" src="${DARK}" alt="ApplyMate AI"></picture>`;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
SK.push("Responsive Design", "UI/UX", "Developer Tools", "Data Structures", "Algorithms", "DBMS", "OOP", "Problem Solving");
const ALIAS = { "git": ["github"], "data collection": ["collect data"], "data cleaning": ["clean and organize", "cleaning data"], "data analysis": ["data analytics", "analyze data", "analyzing data"], "data reporting": ["create reports", "generate reports", "reporting analyst"], "dashboards": ["dashboard"], "analytical skills": ["analytical"], "responsive design": ["responsive web", "responsive website", "responsive websites"], "ui/ux": ["ui ux"], "developer tools": ["devtools"], "problem solving": ["problem-solving"], "react": ["reactjs", "react.js"], "node.js": ["nodejs", "node js"], "rest api": ["restful api", "restful apis"], "mongodb": ["mongo db"], "html": ["html5"], "css": ["css3"] };
ALIAS.dbms = [...(ALIAS.dbms || []), "relational database", "relational databases"];
const has = (t, w) => [w, ...(ALIAS[String(w).toLowerCase()] || [])].some(x => hasOne(t, x));
const hasOne = (t, w) => new RegExp("(^|[^a-z0-9])" + w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "s?(?![a-z0-9+])", "i").test(t);
const list = t => String(t || "").split(",").map(x => x.trim()).filter(Boolean);
const pool = () => [...new Map([...SK, ...list(db.skills)].map(x => [x.toLowerCase(), x])).values()];
// Extra skills looked for in job descriptions when building a resume.
const MORE = "GitHub,GitLab,Object-Oriented Programming,C#,.NET,ASP.NET,PHP,Kotlin,Ruby,Rust,Golang,Scala,MATLAB,Angular,Vue.js,Next.js,Express.js,Spring Boot,Flask,FastAPI,Bootstrap,Tailwind CSS,jQuery,Redux,GraphQL,Firebase,Redis,Oracle,Azure,Google Cloud,Kubernetes,Jenkins,CI/CD,Postman,Jira,Agile,Scrum,Android,iOS,Flutter,React Native,TensorFlow,PyTorch,Scikit-learn,Deep Learning,NLP,Computer Vision,Cybersecurity,Cloud Computing,Unit Testing,Debugging,Selenium,Leadership,Time Management,Critical Thinking,Presentation Skills,Attention to Detail,Adaptability,Collaboration,Microsoft Office,PowerPoint,AutoCAD,SolidWorks".split(",");
const skillKey = s => { let k = String(s).toLowerCase().replace(/[-\s]+/g, " ").trim(); for (const [m, a] of Object.entries(ALIAS))
    if (a.includes(k))
        k = m; return k.replace(/(?<=[a-z]{2})s$/, ""); };
const NOISE = /^(front[- ]?end|back[- ]?end|full[- ]?stack)( (web )?(developer|development|engineer))?$|developer$|engineer$|intern$|projects?$|^web applications?$|degree|bachelor|master|computer science|information technology|^it$|internship|experience|graduat|engineering field/i;
const addSkills = (...l) => { const m = new Map(); l.flat().flatMap(x => /^data structures (and|&) algorithms$/i.test(String(x).trim()) ? ["Data Structures", "Algorithms"] : [x]).forEach(x => { x = String(x).replace(/,/g, " ").trim().replace(/\s+(skills?|concepts?)$/i, ""); if (x && !NOISE.test(x) && !m.has(skillKey(x)))
    m.set(skillKey(x), x); }); return [...m.values()]; };
let db = { name: "", email: "", phone: "", skills: "", history: [] }, view = "home", code = "";
try {
    db = JSON.parse(localStorage.getItem("applymate")) || db;
}
catch (e) { }
const fs = auth ? firebase.firestore() : null;
let cloudOk = true;
let draft = null;
const save = () => {
    delete db["draft"];
    try {
        localStorage.setItem("applymate", JSON.stringify(db));
    }
    catch (e) { }
    if (cloudOk && fs && auth.currentUser)
        return fs.collection("users").doc(auth.currentUser.uid).set(JSON.parse(JSON.stringify(db))).catch(e => console.error(e));
};
