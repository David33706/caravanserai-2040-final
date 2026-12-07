// Dasturxon: pick a seat, hear that guest's story.

document.addEventListener("DOMContentLoaded", () => {
    const seats = document.querySelectorAll(".seat");
    seats.forEach((seat) => {
        seat.addEventListener("click", () => {
            seats.forEach((s) => s.setAttribute("aria-pressed", String(s === seat)));
            document.querySelectorAll(".story article").forEach((a) => {
                a.hidden = a.id !== seat.dataset.story;
            });
            document.getElementById("hint").hidden = true;
            Sound.event("chime");
        });
    });
});
