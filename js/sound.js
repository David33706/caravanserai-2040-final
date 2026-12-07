// Sound: every room has its own background sound, made live in the browser
// with the Web Audio API. There are no recordings and no audio files,
// so nothing extra is downloaded on a slow connection.
// Sound is off until the visitor turns it on. The choice is remembered.

const Sound = (() => {
    const KEY = "caravanserai-sound";
    const VOL = "caravanserai-volume";

    const SCENES = {
        gate: { en: "Night wind and crickets outside the gate", uz: "Darvoza tashqarisida tungi shamol va chigirtkalar", parts: ["wind", "crickets"] },
        courtyard: { en: "Wind in the courtyard, water in the pool", uz: "Hovlida shamol, hovuzda suv", parts: ["wind", "water"] },
        loom: { en: "A loom working in the next room", uz: "Qo‘shni xonada ishlayotgan dastgoh", parts: ["wind", "loom"] },
        dye: { en: "Dye pots bubbling over a fire", uz: "Olov ustida qaynayotgan bo‘yoq qozonlari", parts: ["fire", "bubbles"] },
        table: { en: "Guests talking, cups on the tablecloth", uz: "Mehmonlar suhbati, dasturxondagi piyolalar", parts: ["murmur", "cups"] },
        map: { en: "Desert wind and a caravan bell", uz: "Cho‘l shamoli va karvon qo‘ng‘irog‘i", parts: ["wind", "bell"] },
        weave: { en: "Your loom, slow and steady", uz: "Sizning dastgohingiz, sekin va bir maromda", parts: ["loomSlow", "wind"] },
        began: { en: "A quiet evening wind", uz: "Sokin oqshom shamoli", parts: ["wind"] },
    };

    let ctx = null;
    let master = null;
    let noise = null;
    let timers = [];
    let on = false;
    let volume = 0.6;

    const store = {
        get(k, d) {
            try { return localStorage.getItem(k) ?? d; } catch { return d; }
        },
        set(k, v) {
            try { localStorage.setItem(k, v); } catch { /* blocked */ }
        },
    };

    function scene() {
        return SCENES[document.body.dataset.sound] || SCENES.began;
    }

    function makeNoise() {
        const buf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
        const d = buf.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
        return buf;
    }

    function noiseSource() {
        const s = ctx.createBufferSource();
        s.buffer = noise;
        s.loop = true;
        s.start(0, Math.random() * 1.5);
        return s;
    }

    function every(min, max, fn) {
        let stop = false;
        const tick = () => {
            if (stop) return;
            fn();
            timers.push(setTimeout(tick, min + Math.random() * (max - min)));
        };
        timers.push(setTimeout(tick, Math.random() * max));
    }

    function env(gainNode, peak, attack, decay) {
        const t = ctx.currentTime;
        gainNode.gain.setValueAtTime(0.0001, t);
        gainNode.gain.exponentialRampToValueAtTime(peak, t + attack);
        gainNode.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay);
    }

    function tone(freq, type, peak, attack, decay, dest = master) {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = type;
        o.frequency.value = freq;
        o.connect(g).connect(dest);
        env(g, peak, attack, decay);
        o.start();
        o.stop(ctx.currentTime + attack + decay + 0.05);
        return o;
    }

    function burst(freq, q, peak, decay) {
        const s = ctx.createBufferSource();
        s.buffer = noise;
        const f = ctx.createBiquadFilter();
        f.type = "bandpass";
        f.frequency.value = freq;
        f.Q.value = q;
        const g = ctx.createGain();
        s.connect(f).connect(g).connect(master);
        env(g, peak, 0.004, decay);
        s.start(0, Math.random());
        s.stop(ctx.currentTime + decay + 0.05);
    }

    // ----- the building blocks of each room -----

    const PARTS = {
        wind() {
            const f = ctx.createBiquadFilter();
            f.type = "lowpass";
            f.frequency.value = 420;
            const lfo = ctx.createOscillator();
            const depth = ctx.createGain();
            lfo.frequency.value = 0.07;
            depth.gain.value = 260;
            lfo.connect(depth).connect(f.frequency);
            const g = ctx.createGain();
            g.gain.value = 0.16;
            noiseSource().connect(f).connect(g).connect(master);
            lfo.start();
        },
        water() {
            const f = ctx.createBiquadFilter();
            f.type = "highpass";
            f.frequency.value = 2400;
            const g = ctx.createGain();
            g.gain.value = 0.025;
            noiseSource().connect(f).connect(g).connect(master);
            every(120, 600, () => tone(900 + Math.random() * 900, "sine", 0.02, 0.005, 0.08));
        },
        crickets() {
            every(900, 2200, () => {
                const n = 3 + Math.floor(Math.random() * 3);
                for (let i = 0; i < n; i++) {
                    setTimeout(() => tone(4300 + Math.random() * 200, "sine", 0.018, 0.003, 0.04), i * 55);
                }
            });
        },
        loom() {
            every(850, 1100, () => {
                burst(1700, 2, 0.32, 0.06);
                tone(110, "sine", 0.25, 0.004, 0.12);
                setTimeout(() => burst(900, 1.5, 0.18, 0.08), 260);
            });
        },
        loomSlow() {
            every(1500, 1900, () => {
                burst(1500, 2, 0.25, 0.07);
                tone(95, "sine", 0.22, 0.004, 0.15);
            });
        },
        fire() {
            const f = ctx.createBiquadFilter();
            f.type = "lowpass";
            f.frequency.value = 600;
            const g = ctx.createGain();
            g.gain.value = 0.12;
            noiseSource().connect(f).connect(g).connect(master);
            every(60, 500, () => burst(3000, 1, 0.05 + Math.random() * 0.06, 0.012));
        },
        bubbles() {
            every(90, 520, bubble);
        },
        murmur() {
            [320, 520, 780].forEach((hz, i) => {
                const f = ctx.createBiquadFilter();
                f.type = "bandpass";
                f.frequency.value = hz;
                f.Q.value = 1.2;
                const g = ctx.createGain();
                g.gain.value = 0.05;
                const lfo = ctx.createOscillator();
                const d = ctx.createGain();
                lfo.frequency.value = 0.3 + i * 0.17;
                d.gain.value = 0.04;
                lfo.connect(d).connect(g.gain);
                noiseSource().connect(f).connect(g).connect(master);
                lfo.start();
            });
        },
        cups() {
            every(1800, 5200, () => {
                const base = 2100 + Math.random() * 600;
                tone(base, "sine", 0.05, 0.002, 0.5);
                tone(base * 2.7, "sine", 0.02, 0.002, 0.25);
            });
        },
        bell() {
            every(2600, 4200, () => {
                tone(520, "sine", 0.09, 0.005, 1.6);
                tone(1352, "sine", 0.035, 0.005, 0.9);
                tone(780, "triangle", 0.03, 0.005, 1.1);
            });
        },
    };

    function bubble() {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        const start = 250 + Math.random() * 250;
        o.type = "sine";
        o.frequency.setValueAtTime(start, ctx.currentTime);
        o.frequency.exponentialRampToValueAtTime(start * 3, ctx.currentTime + 0.07);
        o.connect(g).connect(master);
        env(g, 0.06, 0.005, 0.08);
        o.start();
        o.stop(ctx.currentTime + 0.12);
    }

    function start() {
        if (!ctx) {
            const AC = window.AudioContext || window.webkitAudioContext;
            if (!AC) return;
            ctx = new AC();
            master = ctx.createGain();
            master.gain.value = volume;
            master.connect(ctx.destination);
            noise = makeNoise();
            scene().parts.forEach((p) => PARTS[p] && PARTS[p]());
        }
        ctx.resume();
    }

    function stopAll() {
        if (ctx) ctx.suspend();
    }

    function setOn(value) {
        on = value;
        store.set(KEY, on ? "on" : "off");
        const btn = document.querySelector(".sound-dock button");
        if (btn) {
            btn.setAttribute("aria-pressed", String(on));
            btn.querySelectorAll(".bi").forEach((s) => {
                s.textContent = s.lang === "uz" ? (on ? "Ovoz yoniq" : "Ovoz o‘chiq") : (on ? "Sound on" : "Sound off");
            });
        }
        document.querySelectorAll("[data-sound-toggle]").forEach((b) => {
            b.setAttribute("aria-pressed", String((b.dataset.soundToggle === "on") === on));
        });
        if (on) start();
        else stopAll();
    }

    // little sounds that rooms can ask for (a dip in the dye, a beat of the loom)
    function event(name) {
        if (!on || !ctx) return;
        if (name === "dip") for (let i = 0; i < 9; i++) setTimeout(bubble, i * 45);
        if (name === "beat") {
            burst(1600, 2, 0.3, 0.07);
            tone(100, "sine", 0.25, 0.004, 0.14);
        }
        if (name === "chime") tone(660, "sine", 0.08, 0.005, 1.2);
    }

    function buildDock() {
        const s = scene();
        const dock = document.createElement("div");
        dock.className = "sound-dock";
        dock.setAttribute("role", "group");
        dock.setAttribute("aria-label", "Sound");
        dock.innerHTML = `
            <button type="button" aria-pressed="false">
                <span aria-hidden="true">♪</span>
                <span class="bi" lang="en">Sound off</span><span class="bi" lang="uz">Ovoz o‘chiq</span>
            </button>
            <label class="visually-hidden" for="vol">Volume</label>
            <input id="vol" type="range" min="0" max="1" step="0.05" value="${volume}">
            <span class="what"><span class="bi" lang="en">${s.en}</span><span class="bi" lang="uz">${s.uz}</span></span>`;
        document.body.append(dock);
        dock.querySelector("button").addEventListener("click", () => setOn(!on));
        dock.querySelector("input").addEventListener("input", (e) => {
            volume = Number(e.target.value);
            store.set(VOL, String(volume));
            if (master) master.gain.value = volume;
        });
    }

    document.addEventListener("DOMContentLoaded", () => {
        volume = Number(store.get(VOL, "0.6"));
        buildDock();
        document.querySelectorAll("[data-sound-toggle]").forEach((b) => {
            b.addEventListener("click", () => setOn(b.dataset.soundToggle === "on"));
        });
        if (store.get(KEY, "off") === "on") {
            setOn(true);
            // browsers only allow sound after a click or key press, so start on the first one
            const wake = () => {
                start();
                window.removeEventListener("pointerdown", wake);
                window.removeEventListener("keydown", wake);
            };
            window.addEventListener("pointerdown", wake);
            window.addEventListener("keydown", wake);
        }
    });

    return { event, isOn: () => on };
})();
