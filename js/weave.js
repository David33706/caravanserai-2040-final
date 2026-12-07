// Weaving Room: a p5.js sketch that turns the visitor's threads into an ikat-like cloth.
// The whole design fits in the link (#m=eye&d=5&n=Name&t=room:hex,room:hex),
// so a pattern can be shared without any server.

const HOUSE = [
    { room: "loom", color: "#9e1f3d" },
    { room: "table", color: "#e0a83a" },
    { room: "map", color: "#2f8f9d" },
];

const state = { motif: "eye", density: 5, name: "", threads: [] };

function readHash() {
    const h = new URLSearchParams(location.hash.slice(1));
    if (!h.has("t")) return false;
    state.motif = ["eye", "comb", "almond"].includes(h.get("m")) ? h.get("m") : "eye";
    state.density = Math.min(9, Math.max(3, Number(h.get("d")) || 5));
    state.name = (h.get("n") || "").slice(0, 30);
    state.threads = h.get("t").split(",").map((s) => {
        const [room, color] = s.split(":");
        return { room, color: "#" + color };
    }).filter((t) => Caravan.ROOMS[t.room] && /^#[0-9a-f]{6}$/i.test(t.color));
    return state.threads.length > 0;
}

function hashFor() {
    const t = state.threads.map((x) => `${x.room}:${x.color.slice(1)}`).join(",");
    const p = new URLSearchParams({ m: state.motif, d: state.density, n: state.name, t });
    return location.origin + location.pathname + "#" + p.toString();
}

new p5((p) => {
    const W = 600;
    const H = 760;

    p.setup = () => {
        const c = p.createCanvas(W, H);
        c.parent("weave-canvas");
        p.noLoop();
        p.pixelDensity(2);

        if (!readHash()) {
            state.threads = Caravan.read();
        }
        if (state.threads.length < 2) {
            document.getElementById("few").hidden = false;
            state.threads = state.threads.concat(HOUSE.filter((h) => !state.threads.some((t) => t.room === h.room)));
        }

        wire();
        refresh();
    };

    function lang() {
        return Caravan.getLang() === "uz" ? "uz" : "en";
    }

    // a soft-edged motif, like ikat where the dyed threads never quite line up
    function motif(cx, cy, s, col) {
        const c = p.color(col);
        for (let k = 0; k < 4; k++) {
            const j = (k - 1.5) * 1.6;
            c.setAlpha(k === 0 ? 255 : 90);
            p.fill(c);
            p.push();
            p.translate(cx + j, cy);
            if (state.motif === "eye") {
                p.quad(0, -s, s * 0.6, 0, 0, s, -s * 0.6, 0);
                p.fill(255, 255, 255, k === 0 ? 220 : 60);
                p.quad(0, -s * 0.4, s * 0.25, 0, 0, s * 0.4, -s * 0.25, 0);
            } else if (state.motif === "comb") {
                p.rect(-s * 0.6, -s * 0.2, s * 1.2, s * 0.3);
                for (let i = -2; i <= 2; i++) p.rect(i * s * 0.24 - 3, s * 0.1, 6, s * 0.7);
            } else {
                // two cubic curves traced point by point (p5 2.x changed bezierVertex)
                const curves = [
                    [[0, -s], [s * 0.8, -s * 0.4], [s * 0.5, s * 0.6], [0, s]],
                    [[0, s], [-s * 0.7, s * 0.4], [-s * 0.2, -s * 0.5], [0, -s]],
                ];
                p.beginShape();
                curves.forEach(([a, b, c, d]) => {
                    for (let i = 0; i <= 16; i++) {
                        const t = i / 16, u = 1 - t;
                        p.vertex(
                            u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0],
                            u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]
                        );
                    }
                });
                p.endShape(p.CLOSE);
            }
            p.pop();
        }
    }

    p.draw = () => {
        const n = state.threads.length;
        p.background("#1f1b3d");
        p.noStroke();

        // warp stripes, one per thread
        const stripe = W / n;
        state.threads.forEach((t, i) => {
            const c = p.color(t.color);
            c.setAlpha(60);
            p.fill(c);
            p.rect(i * stripe, 0, stripe, H - 90);
        });

        // motif grid
        const cols = state.density;
        const cell = W / cols;
        const rows = Math.floor((H - 90) / cell);
        for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
                const t = state.threads[(r + c) % n];
                const off = r % 2 ? cell / 2 : 0;
                motif((c * cell + off + cell / 2) % W, r * cell + cell / 2, cell * 0.42, t.color);
            }
        }

        // the signature band: who made it, and which rooms gave each thread
        p.fill("#f6efe2");
        p.rect(0, H - 90, W, 90);
        p.fill("#1f1b3d");
        p.textFont("Georgia");
        p.textSize(22);
        const who = state.name || (lang() === "uz" ? "Ismsiz mehmon" : "A guest with no name");
        p.text((lang() === "uz" ? "To‘qidi: " : "Woven by ") + who, 20, H - 55);
        p.textSize(13);
        const rooms = state.threads.map((t) => Caravan.ROOMS[t.room][lang()]).join(" · ");
        p.text((lang() === "uz" ? "Iplar: " : "Threads from: ") + rooms + " · Caravanserai 2040", 20, H - 28);

        p.describe(`A woven pattern of ${state.motif} motifs in ${n} colors, signed by ${who}.`);
    };

    function refresh() {
        drawOrder();
        document.querySelectorAll("[data-motif]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.motif === state.motif)));
        document.getElementById("density").value = state.density;
        document.getElementById("maker").value = state.name;
        p.redraw();
    }

    function drawOrder() {
        const ol = document.getElementById("order");
        ol.innerHTML = "";
        state.threads.forEach((t, i) => {
            const li = document.createElement("li");
            li.style.setProperty("--c", t.color);
            const r = Caravan.ROOMS[t.room];
            li.innerHTML = `<span class="c" aria-hidden="true"></span>
                <span class="from"><span class="bi" lang="en">${r.en}</span><span class="bi" lang="uz">${r.uz}</span></span>
                <button type="button" data-move="-1" aria-label="Move ${r.en} up" ${i === 0 ? "disabled" : ""}>↑</button>
                <button type="button" data-move="1" aria-label="Move ${r.en} down" ${i === state.threads.length - 1 ? "disabled" : ""}>↓</button>`;
            li.querySelectorAll("[data-move]").forEach((b) => {
                b.addEventListener("click", () => {
                    const j = i + Number(b.dataset.move);
                    [state.threads[i], state.threads[j]] = [state.threads[j], state.threads[i]];
                    Sound.event("beat");
                    refresh();
                    const again = ol.children[j].querySelector(`[data-move="${b.dataset.move}"]`);
                    (again && !again.disabled ? again : ol.children[j].querySelector("button:not(:disabled)")).focus();
                });
            });
            ol.append(li);
        });
    }

    function wire() {
        document.querySelectorAll("[data-motif]").forEach((b) => {
            b.addEventListener("click", () => {
                state.motif = b.dataset.motif;
                Sound.event("beat");
                refresh();
            });
        });
        document.getElementById("density").addEventListener("input", (e) => {
            state.density = Number(e.target.value);
            p.redraw();
        });
        document.getElementById("maker").addEventListener("input", (e) => {
            state.name = e.target.value.slice(0, 30);
            p.redraw();
        });
        document.querySelectorAll("[data-set-lang]").forEach((b) => b.addEventListener("click", () => p.redraw()));
        document.getElementById("save").addEventListener("click", () => {
            p.saveCanvas("caravanserai-weave", "png");
            Sound.event("chime");
        });
        document.getElementById("share").addEventListener("click", async () => {
            const url = hashFor();
            history.replaceState(null, "", url);
            const note = document.getElementById("share-note");
            try {
                await navigator.clipboard.writeText(url);
                note.textContent = lang() === "uz" ? "Havola nusxalandi." : "Link copied.";
            } catch {
                note.textContent = url;
            }
        });
    }
});
