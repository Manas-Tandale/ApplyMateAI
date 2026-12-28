// @ts-nocheck
// Privacy, Terms, sign-up consent, account deletion and local data clean-up
(() => {
    const CONTACT = "aiapplymate@gmail.com", q = i => document.getElementById(i);
    const PAGES = { privacy: ["Privacy Policy", [["What we collect", "Email, name, phone, city, education, skills, projects, experience, certificates, links and your job application history. If you sign in with Google, LinkedIn or GitHub, they share your name and email with us."], ["Why", "To sign you in, build resumes, estimate ATS scores and suggest skills to learn."], ["Who processes it", "Google Firebase stores your account and data. Google's AI receives resume details and job descriptions to write your resume."], ["Your choices", "You can edit your details or delete your account from Profile. We do not sell your data."], ["Contact", "For questions or complaints: " + CONTACT]]],
        terms: ["Terms and Conditions", [["Eligibility", "You must be 18 or older."], ["Your information", "Give only true details and check every resume before sending it. You are responsible for what you submit."], ["Estimates", "ATS scores and match advice are estimates. They do not guarantee an interview or a job."], ["Fair use", "Do not misuse, attack or overload the service, or enter another person's data without permission."], ["Changes", "The service and these terms may change. Contact: " + CONTACT]]] };
    function show(k) { const [t, list] = PAGES[k], o = document.createElement("div"); o.id = "legal"; o.innerHTML = `<div class="card"><h2>${t}</h2><p>Last updated: 27 December 2026</p>${list.map(([h, p]) => `<h3>${h}</h3><p>${p}</p>`).join("")}<button type="button">Close</button></div>`; o.querySelector("button").onclick = () => o.remove(); document.body.append(o); }
    const foot = document.createElement("footer");
    foot.id = "lf";
    foot.innerHTML = '<button type="button">Privacy Policy</button><button type="button">Terms and Conditions</button>';
    [...foot.children].forEach((b, i) => b.onclick = () => show(i ? "terms" : "privacy"));
    document.body.append(foot);
    async function remove(btn, msg) {
        if (!auth || !auth.currentUser) {
            msg.textContent = "Log in again to delete your account.";
            return;
        }
        const u0 = auth.currentUser, social = !u0.providerData.some(p => p.providerId === "password"), pw = social ? "" : q("delpw").value;
        if (!social && !pw) {
            msg.textContent = "Enter your password to confirm.";
            return;
        }
        btn.disabled = true;
        msg.textContent = "Deleting...";
        try {
            const u = auth.currentUser;
            await (social ? u.reauthenticateWithPopup(prov(u.providerData[0].providerId)) : u.reauthenticateWithCredential(firebase.auth.EmailAuthProvider.credential(u.email, pw)));
            if (fs)
                await fs.collection("users").doc(u.uid).delete();
            await u.delete();
            localStorage.removeItem("applymate");
            location.reload();
        }
        catch (e) {
            btn.disabled = false;
            msg.textContent = "Could not delete: " + e.message;
        }
    }
    function hooks() {
        const go = q("go");
        if (go && go.textContent === "Sign up" && !q("ag"))
            go.insertAdjacentHTML("beforebegin", '<label><input type="checkbox" id="ag"> I am 18 or older, agree to the Terms and have read the Privacy Policy (links below)</label>');
        const ed = q("ed");
        if (ed && !q("del")) {
            q("main").insertAdjacentHTML("beforeend", '<details id="del"><summary>Delete my account</summary><p>This permanently removes your login, profile and history.</p>' + (auth && auth.currentUser && !auth.currentUser.providerData.some(p => p.providerId === "password") ? "" : '<label>Password<input type="password" id="delpw"></label>') + '<button type="button">Delete account</button><p></p></details>');
            const box = q("del"), b = box.querySelector("button"), m = box.lastElementChild;
            b.onclick = () => { if (b.textContent === "Delete account") {
                b.textContent = "Confirm: delete permanently";
                return;
            } remove(b, m); };
        }
    }
    new MutationObserver(hooks).observe(q("root"), { childList: true, subtree: true });
    hooks();
    const blocked = e => { const go = q("go"); if (go && go.textContent === "Sign up" && q("ag") && !q("ag").checked) {
        e.preventDefault();
        e.stopImmediatePropagation();
        q("m").textContent = "Tick the box to agree before signing up.";
    } };
    document.addEventListener("click", e => { if (e.target.id === "go")
        blocked(e); }, true);
    document.addEventListener("keydown", e => { if (e.key === "Enter" && ["e", "pw"].includes(e.target.id))
        blocked(e); }, true);
    let wasIn = false;
    if (auth)
        auth.onAuthStateChanged(u => { if (isIn(u))
            wasIn = true;
        else if (!u && wasIn) {
            wasIn = false;
            if (cloudOk && fs) {
                localStorage.removeItem("applymate");
                db = { name: "", email: "", phone: "", skills: "", history: [] };
            }
        } });
})();
