// Courtyard: light up the rooms already visited and show the threads carried.

document.addEventListener("DOMContentLoaded", () => {
    const threads = Caravan.read();

    document.querySelectorAll(".plan-room[data-room]").forEach((a) => {
        const t = threads.find((x) => x.room === a.dataset.room);
        const state = a.querySelector(".state");
        if (t) {
            a.classList.add("visited");
            a.style.setProperty("--thread", t.color);
            state.innerHTML = '<span class="bi" lang="en">Thread taken</span><span class="bi" lang="uz">Ip olingan</span>';
        } else {
            state.innerHTML = '<span class="bi" lang="en">Not yet visited</span><span class="bi" lang="uz">Hali kirilmagan</span>';
        }
    });

    const tray = document.querySelector(".tray");
    const total = Object.keys(Caravan.ROOMS).length;
    for (let i = 0; i < total; i++) {
        const li = document.createElement("li");
        const t = threads[i];
        if (t) {
            li.style.setProperty("--c", t.color);
            li.setAttribute("aria-label", Caravan.ROOMS[t.room].en);
        } else {
            li.className = "empty";
            li.setAttribute("aria-label", "empty");
        }
        tray.append(li);
    }

    document.getElementById("count-en").textContent = `${threads.length} of ${total} threads`;
    document.getElementById("count-uz").textContent = `${total} ta ipdan ${threads.length} tasi`;
});
