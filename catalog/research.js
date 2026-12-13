function openTopicFromHash() {
  const target = location.hash.slice(1);
  for (const button of document.querySelectorAll("[data-research-target]")) {
    if (button.dataset.researchTarget === target) {
      button.click();
      if (target === "orbital") document.getElementById("orbital").scrollIntoView();
    }
  }
}
window.addEventListener("DOMContentLoaded", openTopicFromHash);
window.addEventListener("hashchange", openTopicFromHash);

for (const deck of document.querySelectorAll("[data-deck]")) {
  const buttons = deck.querySelectorAll("button");
  const link = deck.querySelector("a");
  const image = link.querySelector("img");
  const count = Number(deck.dataset.count);
  let number = 1;
  let picker;
  if (deck.closest("#orbital")) {
    picker = document.createElement("select");
    picker.setAttribute("aria-label","Choose presentation slide");
    for (let i = 1; i <= count; i++) picker.add(new Option("Slide " + i + " of " + count,i));
    picker.onchange = () => show(Number(picker.value));
    deck.querySelector("[aria-live]").after(picker);
    deck.addEventListener("keydown",event => {
      if (event.target === picker) return;
      const target = {ArrowLeft:number-1, ArrowRight:number+1, Home:1, End:count}[event.key];
      if (target !== undefined) {
        event.preventDefault();
        show(target);
        link.focus({preventScroll:true});
      }
    });
  }
  function show(n) {
    number = Math.max(1, Math.min(count, n));
    if (picker) picker.value = String(number);
    link.href = image.src = deck.dataset.deck + "/slide-" + String(number).padStart(2,"0") + ".webp";
    image.alt = "Presentation slide " + number + " of " + count;
    deck.querySelector("[aria-live]").textContent = "Slide " + number + " of " + count;
    buttons[0].disabled = number === 1;
    buttons[1].disabled = number === count;
  }
  buttons[0].addEventListener("click", () => show(number - 1));
  buttons[1].addEventListener("click", () => show(number + 1));
  show(1);
}
for (const button of document.querySelectorAll("[data-office]")) {
  button.addEventListener("click", () => {
    const frame = document.createElement("iframe");
    frame.title = "Aviation accident research presentation";
    frame.src = button.dataset.office;
    button.replaceWith(frame);
  });
}
for (const viewer of document.querySelectorAll(".reading-deck")) {
  const slides = [...viewer.querySelectorAll("[data-reading-slide]")];
  const [previous, next] = viewer.querySelectorAll("button");
  let index = 0;
  function show(i) {
    slides[index].hidden = true;
    index = Math.max(0, Math.min(i, slides.length - 1));
    slides[index].hidden = false;
    previous.disabled = index === 0;
    next.disabled = index === slides.length - 1;
    viewer.querySelector("[aria-live]").textContent = "Slide " + (index + 1) + " of " + slides.length;
  }
  previous.addEventListener("click", () => show(index - 1));
  next.addEventListener("click", () => show(index + 1));
}
