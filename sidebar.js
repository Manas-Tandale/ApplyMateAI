// @ts-nocheck
(() => {
    let y0 = 0, t;
    const bar = on => document.querySelector("aside")?.classList.toggle("off", !on && scrollY > 100);
    const wake = () => { bar(true); clearTimeout(t); if (matchMedia("(hover:hover)").matches)
        t = setTimeout(() => { const a = document.querySelector("aside"); if (a && !a.matches(":hover,:focus-within"))
            bar(false); }, 3000); };
    addEventListener("mousemove", wake);
    addEventListener("keydown", wake);
    addEventListener("scroll", () => { const y = scrollY; if (y > y0 + 4 && y > 80) {
        clearTimeout(t);
        bar(false);
    }
    else if (y < y0 - 4)
        wake(); y0 = y; }, { passive: true });
    const dirty = e => { if (e.type === "input" || e.target.closest("[data-r],[data-x],[data-add]"))
        $("sb")?.classList.add("on"); };
    root.addEventListener("input", dirty);
    root.addEventListener("click", dirty);
})();
