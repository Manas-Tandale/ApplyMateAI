// @ts-nocheck
(() => {
    const q = new URLSearchParams(location.search), code = q.get("oobCode"), mode = q.get("mode");
    if (!code || !window.firebase)
        return;
    const a = firebase.auth(), d = document.createElement("div");
    d.id = "rp";
    document.body.append(d);
    const show = (h, b) => d.innerHTML = `<div><svg viewBox="0 0 48 48"><rect x="10" y="21" width="28" height="20" rx="4"/><path d="M16 21v-6a8 8 0 0116 0v6"/></svg><h2>${h}</h2>${b}</div>`;
    const home = (h, t) => { show(h, `<p>${t}</p><button id="rh">Go to login</button>`); d.querySelector("#rh").onclick = () => location.href = location.pathname + "#login"; };
    const bad = () => home("This link has expired", "Choose Forgot password on the login page to get a new one.");
    if (mode !== "resetPassword") {
        a.applyActionCode(code).then(() => home("Done", "Your email is updated. You can log in now."), bad);
        return;
    }
    show("One moment", "");
    a.verifyPasswordResetCode(code).then(() => {
        show("Set a new password", '<input id="p1" type="password" placeholder="New password" autocomplete="new-password"><input id="p2" type="password" placeholder="Type it again" autocomplete="new-password"><p id="pm" aria-live="polite"></p><button id="ps">Save password</button>');
        const $q = x => d.querySelector(x);
        $q("#ps").onclick = async () => {
            const p = $q("#p1").value, m = t => $q("#pm").textContent = t;
            if (p.length < 8 || !/[a-z]/i.test(p) || !/\d/.test(p))
                return m("Use at least 8 characters with a letter and a number.");
            if (p !== $q("#p2").value)
                return m("The two passwords don’t match.");
            try {
                await a.confirmPasswordReset(code, p);
                home("Password changed", "Log in with your new password.");
            }
            catch (e) {
                m(e.message);
            }
        };
    }, bad);
})();
