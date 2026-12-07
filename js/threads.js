// Threads: what the visitor carries from room to room.
// Saved in localStorage, so it stays on the visitor's own device only.
// If storage is blocked (private window), the site still works, it just forgets.

const Caravan = (() => {
    const KEY = "caravanserai-threads";
    const LANG = "caravanserai-lang";

    const ROOMS = {
        loom: { en: "Loom Room", uz: "To‘quv xonasi" },
        dye: { en: "Dyers’ Yard", uz: "Bo‘yoqchilar hovlisi" },
        table: { en: "Dasturxon", uz: "Dasturxon" },
        map: { en: "Map Room", uz: "Xarita xonasi" },
        began: { en: "Where it began", uz: "Boshlanishi" },
    };

    function read() {
        try {
            const list = JSON.parse(localStorage.getItem(KEY) || "[]");
            return Array.isArray(list) ? list : [];
        } catch {
            return [];
        }
    }

    function write(list) {
        try {
            localStorage.setItem(KEY, JSON.stringify(list));
        } catch {
            /* storage blocked: nothing to do */
        }
    }

    // one thread per room; taking it again replaces the color but keeps its place
    function take(room, color) {
        const list = read();
        const found = list.find((t) => t.room === room);
        if (found) found.color = color;
        else list.push({ room, color });
        write(list);
        return list;
    }

    function has(room) {
        return read().some((t) => t.room === room);
    }

    function clear() {
        write([]);
    }

    function getLang() {
        try {
            return localStorage.getItem(LANG) || "en";
        } catch {
            return "en";
        }
    }

    function setLang(lang) {
        try {
            localStorage.setItem(LANG, lang);
        } catch {
            /* storage blocked */
        }
        applyLang(lang);
    }

    function applyLang(lang = getLang()) {
        document.documentElement.dataset.lang = lang;
        document.querySelectorAll("[data-set-lang]").forEach((b) => {
            b.setAttribute("aria-pressed", String(b.dataset.setLang === lang));
        });
    }

    // the "take the thread" box at the end of a room
    function wireGift() {
        const gift = document.querySelector(".thread-gift");
        if (!gift) return;
        const room = gift.dataset.room;
        const btn = gift.querySelector("[data-take]");
        const status = gift.querySelector(".status");

        const show = () => {
            const t = read().find((x) => x.room === room);
            if (t) {
                gift.style.setProperty("--thread", t.color);
                status.hidden = false;
                btn.querySelectorAll(".bi").forEach((s) => {
                    s.textContent = s.lang === "uz" ? "Ip olingan ✓" : "Thread taken ✓";
                });
            }
        };

        btn.addEventListener("click", () => {
            const color = gift.dataset.color || getComputedStyle(gift).getPropertyValue("--thread").trim();
            if (!color) return;
            take(room, color);
            show();
            document.dispatchEvent(new CustomEvent("thread-taken", { detail: { room, color } }));
        });

        show();
    }

    applyLang();

    document.addEventListener("DOMContentLoaded", () => {
        applyLang();
        document.querySelectorAll("[data-set-lang]").forEach((b) => {
            b.addEventListener("click", () => setLang(b.dataset.setLang));
        });
        wireGift();
    });

    return { read, take, has, clear, ROOMS, getLang, setLang };
})();
