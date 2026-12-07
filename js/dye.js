// Dyers' Yard: a p5.js sketch. A white thread hangs over a pot.
// Each dip moves its color part of the way toward the dye.
// Indigo is special: it comes out of the pot green and turns blue in the air.

const DYES = {
    madder: { color: "#9e1f3d", en: "Madder root gives the red of the old robes. Dyers boiled the dried roots for hours.", uz: "Ro‘yan ildizi eski choponlardagi qizil rangni beradi. Bo‘yoqchilar quritilgan ildizni soatlab qaynatgan." },
    indigo: { color: "#2b3a7a", en: "Watch the thread as it comes out. Indigo is green in the pot and turns blue only when air touches it.", uz: "Ip chiqqanda qarang. Indigo qozonda yashil, havo tekkandagina ko‘k bo‘ladi." },
    pomegranate: { color: "#c99a2e", en: "Pomegranate peel gives a warm yellow. Nothing from the fruit was wasted.", uz: "Anor po‘chog‘i iliq sariq rang beradi. Mevadan hech narsa isrof qilinmagan." },
    walnut: { color: "#5a3b22", en: "Green walnut husks give brown. They stain the dyers’ hands for weeks.", uz: "Yashil yong‘oq po‘chog‘i jigarrang beradi. U bo‘yoqchilar qo‘lini haftalab bo‘yab yuradi." },
};
const INDIGO_WET = "#3f7a4a";

new p5((p) => {
    let dye = "madder";
    let thread;
    let shown;
    let dips = 0;
    let lift = 0;      // 0 = hanging above the pot, 1 = all the way in
    let dipping = false;
    let airTime = 0;   // frames since indigo left the pot

    const gift = document.querySelector(".thread-gift");
    const takeBtn = gift.querySelector("[data-take]");
    const fact = document.getElementById("fact");

    function lang() {
        return Caravan.getLang() === "uz" ? "uz" : "en";
    }

    function hex(c) {
        return "#" + [p.red(c), p.green(c), p.blue(c)].map((v) => Math.round(v).toString(16).padStart(2, "0")).join("");
    }

    function setFact() {
        fact.textContent = DYES[dye][lang()];
    }

    p.setup = () => {
        const c = p.createCanvas(640, 480);
        c.parent("dye-canvas");
        thread = p.color("#f6efe2");
        shown = thread;
        setFact();
        p.describe("A white thread hangs over a steaming dye pot. Each dip changes the thread’s color toward the chosen dye.");

        document.querySelectorAll(".dye-choice").forEach((b) => {
            b.addEventListener("click", () => {
                dye = b.dataset.dye;
                document.querySelectorAll(".dye-choice").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
                setFact();
            });
        });
        document.getElementById("dip").addEventListener("click", () => {
            if (!dipping) dipping = true;
        });
        document.getElementById("fresh").addEventListener("click", () => {
            thread = p.color("#f6efe2");
            shown = thread;
            dips = 0;
            takeBtn.disabled = true;
        });
        document.querySelectorAll("[data-set-lang]").forEach((b) => b.addEventListener("click", setFact));
    };

    function finishDip() {
        dips++;
        const target = p.color(DYES[dye].color);
        thread = p.lerpColor(thread, target, 0.45);
        airTime = 0;
        // indigo leaves the pot green; draw() lets the air turn it blue
        shown = dye === "indigo" ? p.lerpColor(thread, p.color(INDIGO_WET), 0.7) : thread;
        Sound.event("dip");
        const h = hex(thread);
        gift.dataset.color = h;
        gift.style.setProperty("--thread", h);
        takeBtn.disabled = false;
    }

    p.draw = () => {
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        p.background("#efe6d4");

        if (dipping) {
            lift += reduce ? 1 : 0.04;
            if (lift >= 1) {
                lift = 1;
                dipping = false;
                finishDip();
            }
        } else if (lift > 0) {
            lift = Math.max(0, lift - (reduce ? 1 : 0.03));
        }

        // the air slowly turns wet indigo blue
        if (!dipping && airTime < 240) {
            airTime++;
            shown = p.lerpColor(shown, thread, reduce ? 1 : 0.025);
        }

        const potY = 330;
        // steam
        p.noFill();
        p.stroke(255, 255, 255, 120);
        p.strokeWeight(3);
        for (let i = 0; i < 3; i++) {
            const x = 250 + i * 70;
            p.beginShape();
            for (let y = potY - 10; y > potY - 120; y -= 10) {
                p.vertex(x + Math.sin(y * 0.06 + p.frameCount * 0.04 + i) * 8, y);
            }
            p.endShape();
        }

        // the pole and the hanging thread
        const bottom = 210 + lift * 150;
        p.stroke("#5d5468");
        p.strokeWeight(8);
        p.line(170, 60, 470, 60);
        p.stroke(shown);
        p.strokeWeight(14);
        p.line(320, 60, 320, bottom);

        // the pot
        p.noStroke();
        p.fill("#3a2f22");
        p.rect(200, potY, 240, 120, 0, 0, 40, 40);
        p.fill(dye === "indigo" ? INDIGO_WET : DYES[dye].color);
        p.ellipse(320, potY, 240, 40);
        p.fill("#2a2233");
        p.rect(185, potY - 6, 270, 12, 6);

        // fire
        p.fill("#e0a83a");
        for (let i = 0; i < 5; i++) {
            const h = 20 + Math.sin(p.frameCount * 0.2 + i * 2) * 8;
            p.triangle(230 + i * 45, 470, 250 + i * 45, 470 - h, 270 + i * 45, 470);
        }

        p.fill("#2a2233");
        p.textFont("Manrope");
        p.textSize(16);
        p.text(lang() === "uz" ? `Botirishlar: ${dips}` : `Dips: ${dips}`, 24, 34);
    };
});
