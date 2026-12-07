// Map Room: cities on the road. Each one is a keyboard-usable button.
// The cities you open are joined by a solid line: the road you walked.
// Positions are rough longitude/latitude, not exact geography.

const CITIES = [
    { id: "istanbul", x: 58, y: 150, en: "Istanbul", uz: "Istanbul",
        then: { en: "Where the road met the sea and silk went on to Europe by ship.", uz: "Yo‘l dengizga yetgan, ipak kemada Yevropaga ketgan joy." },
        now: { en: "In 2040 its caravanserai keeps carpet knots, each one signed by the family that tied it.", uz: "2040-yilda bu yerdagi karvonsaroy gilam tugunlarini saqlaydi, har birida uni tukkan oila imzosi bor." } },
    { id: "tabriz", x: 257, y: 216, en: "Tabriz", uz: "Tabriz",
        then: { en: "A huge covered bazaar, still standing, grew here around the trade.", uz: "Savdo atrofida bu yerda ulkan yopiq bozor qurilgan, u hali ham turibdi." },
        now: { en: "Rug weavers lend their patterns to the apprentice one season at a time, then take them back.", uz: "Gilamdo‘zlar naqshlarini shogirdga bir mavsumga beradi, keyin qaytarib oladi." } },
    { id: "merv", x: 389, y: 225, en: "Merv", uz: "Marv",
        then: { en: "Once one of the largest cities in the world. Now mostly ruins in the sand.", uz: "Bir paytlar dunyodagi eng katta shaharlardan biri. Hozir asosan qum ichidagi xarobalar." },
        now: { en: "Nobody is left to ask, so the guild keeps Merv’s patterns in trust.", uz: "So‘raydigan hech kim qolmagan, shuning uchun uyushma Marv naqshlarini omonatda saqlaydi." } },
    { id: "khiva", x: 370, y: 141, en: "Khiva", uz: "Xiva",
        then: { en: "A walled city where caravans rested before crossing the desert.", uz: "Karvonlar cho‘lni kesib o‘tishdan oldin dam olgan devorli shahar." },
        now: { en: "Woodcarvers record each door they carve, with the carver’s name cut into the frame.", uz: "Yog‘och o‘ymakorlari har bir eshikni yozib qo‘yadi, ramkasiga ustaning ismi o‘yiladi." } },
    { id: "bukhara", x: 408, y: 176, en: "Bukhara", uz: "Buxoro",
        then: { en: "Home of this caravanserai. Its ikat was traded as far as Russia and India.", uz: "Bu karvonsaroyning uyi. Uning atlas-adrasi Rossiya va Hindistongacha borgan." },
        now: { en: "You are here. The gate is open all night.", uz: "Siz shu yerdasiz. Darvoza tun bo‘yi ochiq." } },
    { id: "samarkand", x: 437, y: 199, en: "Samarkand", uz: "Samarqand",
        then: { en: "Paper making came west through here in the 8th century.", uz: "Qog‘oz yasash VIII asrda shu yerdan g‘arbga o‘tgan." },
        now: { en: "Paper makers teach the apprentice by hand, and it credits each sheet.", uz: "Qog‘ozgarlar shogirdni qo‘lda o‘rgatadi, u har varaqda ularni eslaydi." } },
    { id: "margilan", x: 485, y: 161, en: "Margilan", uz: "Marg‘ilon",
        then: { en: "The silk town of the Fergana Valley. Ikat is still woven here today.", uz: "Farg‘ona vodiysining ipak shahri. Atlas bugun ham shu yerda to‘qiladi." },
        now: { en: "The weavers’ guild meets here. Gulnora wove Cloud Eye here this year.", uz: "To‘quvchilar uyushmasi shu yerda yig‘iladi. Gulnora bu yil Bulut ko‘zni shu yerda to‘qidi." } },
    { id: "kashgar", x: 523, y: 183, en: "Kashgar", uz: "Qashqar",
        then: { en: "Where the roads around the Taklamakan desert met again.", uz: "Taklamakon cho‘li atrofidagi yo‘llar yana qo‘shilgan joy." },
        now: { en: "Musicians keep their tunes here and decide who may play them.", uz: "Sozandalar kuylarini shu yerda saqlaydi va kim chalishini o‘zlari hal qiladi." } },
    { id: "dunhuang", x: 685, y: 170, en: "Dunhuang", uz: "Dunxuan",
        then: { en: "Caves full of painted walls and a hidden library of old manuscripts.", uz: "Bo‘yalgan devorli g‘orlar va qadimiy qo‘lyozmalarning yashirin kutubxonasi." },
        now: { en: "Restorers share every repair they make, with notes on what they changed.", uz: "Ta’mirchilar har bir ta’mirini nima o‘zgartirganini yozib ulashadi." } },
    { id: "xian", x: 808, y: 297, en: "Xi’an", uz: "Sian",
        then: { en: "Old Chang’an, the eastern end of the road for many caravans.", uz: "Qadimgi Chang‘an, ko‘p karvonlar uchun yo‘lning sharqiy uchi." },
        now: { en: "Silk farms open their logbooks to the guild, cocoon by cocoon.", uz: "Ipak fermalari daftarlarini uyushmaga pilla-pilla ochadi." } },
    { id: "kunshan", x: 922, y: 361, en: "Kunshan", uz: "Kunshan",
        then: { en: "Not an old Silk Road city. A new stop, because people from the road study here.", uz: "Eski Ipak yo‘li shahri emas. Yangi bekat, chunki yo‘l bo‘yidan kelganlar shu yerda o‘qiydi." },
        now: { en: "Nodira joins the dasturxon from her dorm here on Friday nights.", uz: "Nodira juma oqshomlari shu yerdagi yotoqxonasidan dasturxonga qo‘shiladi." } },
];

// hand-placed labels where cities sit close together
const LABEL = {
    khiva: [-14, -8, "end"],
    bukhara: [-14, 22, "end"],
    merv: [0, 30, "middle"],
    samarkand: [8, 30, "start"],
    margilan: [0, -16, "middle"],
    kashgar: [14, 5, "start"],
};

document.addEventListener("DOMContentLoaded", () => {
    const NS = "http://www.w3.org/2000/svg";
    const svg = document.querySelector(".map-svg svg");
    const group = svg.querySelector(".cities");
    const walked = [];

    svg.querySelector(".route-line").setAttribute("points", CITIES.map((c) => `${c.x},${c.y}`).join(" "));

    const bi = (o) => `<span class="bi" lang="en">${o.en}</span><span class="bi" lang="uz">${o.uz}</span>`;

    function open(city, g) {
        group.querySelectorAll(".city").forEach((x) => x.setAttribute("aria-pressed", String(x === g)));
        if (!walked.includes(city)) walked.push(city);
        svg.querySelector(".walked").setAttribute("points", walked.map((c) => `${c.x},${c.y}`).join(" "));
        document.getElementById("c-eyebrow").innerHTML = bi({ en: "In 2040", uz: "2040-yilda" });
        document.getElementById("c-name").innerHTML = bi(city);
        document.getElementById("c-now").innerHTML = bi(city.now);
        const then = document.getElementById("c-then");
        then.hidden = false;
        then.innerHTML = bi({ en: "Long ago: " + city.then.en, uz: "Qadimda: " + city.then.uz });
        document.getElementById("c-count").innerHTML = bi({
            en: `${walked.length} of ${CITIES.length} stops visited`,
            uz: `${CITIES.length} ta bekatdan ${walked.length} tasi ko‘rildi`,
        });
        Sound.event("chime");
    }

    CITIES.forEach((city, i) => {
        const g = document.createElementNS(NS, "g");
        g.setAttribute("class", "city");
        g.setAttribute("role", "button");
        g.setAttribute("tabindex", "0");
        g.setAttribute("aria-pressed", "false");
        g.setAttribute("aria-label", city.en);
        const [dx, dy, anchor] = LABEL[city.id] || [0, i % 2 ? 28 : -16, "middle"];
        g.innerHTML = `<circle cx="${city.x}" cy="${city.y}" r="8"></circle>
            <text x="${city.x + dx}" y="${city.y + dy}" text-anchor="${anchor}">${city.en}</text>`;
        g.addEventListener("click", () => open(city, g));
        g.addEventListener("keydown", (e) => {
            if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                open(city, g);
            }
        });
        group.append(g);
    });
});
