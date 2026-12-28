// @ts-nocheck
// AI setup: paste your reCAPTCHA Enterprise site key (used by Firebase App Check).
const RECAPTCHA_SITE_KEY = "6Le2SVAuAAAAAGWKNMFNaZ7kLliaIlQeCcWxmhsS";
const AI_MODELS = ["gemini-3.5-flash-lite", "gemini-3.8-flash", "gemini-4-hydrogen"];
let aiSetup;
function loadAI() {
    return aiSetup || (aiSetup = (async () => {
        const V = "https://www.gstatic.com/firebasejs/13.5.0/";
        const [a, c, g] = await Promise.all(["app", "app-check", "ai"].map(n => import(V + "firebase-" + n + ".js")));
        const fa = a.initializeApp(firebaseConfig, "ai");
        if (RECAPTCHA_SITE_KEY)
            c.initializeAppCheck(fa, { provider: new c.ReCaptchaEnterpriseProvider(RECAPTCHA_SITE_KEY), isTokenAutoRefreshEnabled: true });
        return { g, ai: g.getAI(fa, { backend: new g.GoogleAIBackend() }) };
    })().catch(e => { aiSetup = null; throw e; }));
}
async function askAI(prompt) {
    const { g, ai } = await loadAI();
    let last;
    for (const name of AI_MODELS) {
        let timer;
        try {
            const cfg = { responseMimeType: "application/json" };
            if (!name.includes("lite"))
                cfg.thinkingConfig = { thinkingLevel: "LOW" };
            const res = await Promise.race([g.getGenerativeModel(ai, { model: name, generationConfig: cfg }).generateContent(prompt), new Promise((_, no) => timer = setTimeout(() => no(new Error("The AI took too long.")), 30000))]);
            return JSON.parse(res.response.text());
        }
        catch (e) {
            console.warn(name, e);
            last = e;
        }
        finally {
            clearTimeout(timer);
        }
    }
    throw last;
}
