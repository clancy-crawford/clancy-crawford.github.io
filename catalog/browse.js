const form = document.querySelector(".find-projects");
const featuredGroup = document.querySelector("#feature-group");
const collectionGroup = document.querySelector("#collection-group");
const featuredList = featuredGroup.querySelector(".feature-grid");
const collection = collectionGroup.querySelector(".full-list");
const sort = document.querySelector("#sort");
const search = document.querySelector("#query");
const normalize = text => text.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
const entries = [...document.querySelectorAll("[data-record]")].map(node => {
  const data = JSON.parse(node.dataset.record);
  const words = normalize([node.textContent, data.title, ...data.discipline, ...data.area, ...data.tools, ...data.type, ...data.topics, ...data.courses, ...data.courses.map(c => c.replaceAll(" ", ""))].join(" "));
  return {node, data, words, tokens: new Set(words.split(" "))};
});

function compare(a, b) {
  if (sort.value === "alpha") return a.title.localeCompare(b.title);
  if (sort.value === "featured" && (a.rank || b.rank)) return (a.rank || Infinity) - (b.rank || Infinity);
  if (sort.value === "featured" && a.labOrder !== b.labOrder) return b.labOrder - a.labOrder;
  if (!a.date || !b.date) return Number(!a.date) - Number(!b.date);
  return sort.value === "oldest" ? a.date.localeCompare(b.date) : b.date.localeCompare(a.date);
}

const mode = document.querySelector("#mode");
const value = document.querySelector("#value");
const valueLabel = document.querySelector("#value-label");

function showCategory() {
  const category = mode.value;
  const isFilter = category !== "all" && category !== "search";
  search.value = "";
  search.closest("label").hidden = category !== "search";
  valueLabel.hidden = !isFilter;
  value.replaceChildren(new Option("All", ""));
  if (isFilter) {
    document.querySelector("#value-name").textContent = mode.selectedOptions[0].textContent;
    const counts = new Map();
    for (const {data} of entries) {
      for (const tag of new Set(data[category])) counts.set(tag, (counts.get(tag) || 0) + 1);
    }
    for (const tag of [...counts.keys()].sort((a,b) => a.localeCompare(b))) {
      value.add(new Option(tag + " (" + counts.get(tag) + ")", tag));
    }
  }
  update();
}

function update() {
  const terms = normalize(search.value).split(" ").filter(Boolean);
  const tag = valueLabel.hidden ? "" : value.value;
  let total = 0, featured = 0;
  for (const {node, data, words, tokens} of entries.sort((a,b) => compare(a.data,b.data))) {
    const inFeatured = Boolean(data.rank && sort.value === "featured");
    (inFeatured ? featuredList : collection).append(node);
    node.hidden = !terms.every(term => term.length <= 3 ? tokens.has(term) : words.includes(term)) || (tag !== "" && !data[mode.value].includes(tag));
    if (!node.hidden) {
      total++;
      if (inFeatured) featured++;
    }
  }
  featuredGroup.hidden = !featured;
  collectionGroup.hidden = total === featured;
  document.querySelector("#matches").textContent = total ? total + (total === 1 ? " matching project" : " matching projects") : "No projects match. Try a course code or tool name, or choose Reset all to return to every project.";
}
form.hidden = false;
form.addEventListener("submit",event => event.preventDefault());
mode.addEventListener("change",showCategory);
value.addEventListener("change",update);
sort.addEventListener("change",update);
search.addEventListener("input",update);
form.addEventListener("reset",() => setTimeout(showCategory,0));
showCategory();

// Keep each expanded entry attached to its record as the catalog is sorted.
function setExpanded(button, expanded) {
  const panel = document.getElementById(button.getAttribute("aria-controls"));
  button.setAttribute("aria-expanded", String(expanded));
  button.textContent = expanded ? "Show less ↑" : "Explore My Work →";
  panel.hidden = !expanded;
  const active = panel.querySelector("[data-figure]:not([hidden])");
  if (active) showCardFigure(panel, expanded ? Number(active.dataset.figure) : 0);
  if (!expanded) panel.querySelectorAll("video").forEach(video => video.pause());
}

for (const button of collection.querySelectorAll(".review-toggle")) {
  setExpanded(button, false);
  const close = document.createElement("button");
  close.type = "button";
  close.className = "review-close";
  close.textContent = "Collapse project ↑";
  close.onclick = () => {
    setExpanded(button, false);
    button.focus({preventScroll:true});
    button.closest("article").scrollIntoView({block:"nearest",behavior:"instant"});
  };
  document.getElementById(button.getAttribute("aria-controls")).append(close);
  button.addEventListener("click", () => {
    setExpanded(button, button.getAttribute("aria-expanded") !== "true");
  });
}

function openLinkedEntry() {
  const card = document.getElementById(location.hash.slice(1));
  if (!card?.matches(".reviewed-entry")) return;
  const button = card.querySelector(".review-toggle");
  if (button) setExpanded(button, true);
  card.scrollIntoView({block: "start"});
}
window.addEventListener("hashchange", openLinkedEntry);
window.addEventListener("load", openLinkedEntry);


function showCardFigure(panel, index) {
  const picker = panel.closest("article").querySelector(".media-controls select");
  picker.selectedIndex = index;
  picker.dispatchEvent(new Event("change"));
}

// The complete documentation remains in reading order without JavaScript.
for (const group of document.querySelectorAll(".command-guide, .lab-panels, #experimental-aerodynamics .review-content")) {
  const panels = [...group.querySelectorAll("[data-choice]")];
  const controls = document.createElement("div");
  controls.className = "choice-controls";
  group.classList.add("choices-ready");
  controls.setAttribute("role","group");
  controls.setAttribute("aria-label",group.matches(".command-guide") ? "MATLAB command guide" : group.matches(".lab-panels") ? "Thrust measurement topic" : "Wind tunnel experiment");
  panels[0].before(controls);
  const buttons = panels.map((panel,i) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "research-work-button";
    button.textContent = panel.dataset.choice;
    panel.id = group.closest("article").id + "-choice-" + i;
    button.setAttribute("aria-controls",panel.id);
    button.onclick = () => select(i);
    controls.append(button);
    return button;
  });
  function select(index) {
    const selected = panels[index];
    if (selected.hasAttribute("data-figure") && !group.closest("[hidden]")) {
      showCardFigure(group, Number(selected.dataset.figure));
    }
    panels.forEach((panel,i) => {
      panel.hidden = index !== i;
      buttons[i].classList.toggle("active",i === index);
      buttons[i].setAttribute("aria-pressed",String(i === index));
    });
  }
  select(0);
}

const lab = document.querySelector(".euler-lab");
const step = lab.querySelector("select");
// Decennial observations supplied with GroupODE3.py, in millions.
const observations = [2555,3040,3708,4454,5276,6079,6922,7753];
const years = 2020 - 1950, initial = observations[0], capacity = 12000, rate = 0.026;
const logistic = t => capacity / (1 + (capacity/initial - 1) * Math.exp(-rate*t));
const chart = lab.querySelector(".population-chart");

function drawPopulation(points) {
  const width = Math.max(235, Math.round(chart.clientWidth));
  const compact = width < 510;
  const [population, error] = chart.querySelectorAll("svg");
  const errors = points.map(([t,p]) => [t,Math.abs(p-logistic(t))]);
  const maxError = Math.max(...errors.map(pair => pair[1]));
  const ceiling = Math.ceil(maxError / 2) * 2;
  const x = t => 46 + (width-68)*t/years;
  const dates = compact ? [0,20,40,70] : [0,10,20,30,40,50,60,70];
  function axes(svg,height,ticks) {
    svg.setAttribute("viewBox","0 0 "+width+" "+height);
    const y = p => height-26 - (height-40)*(p-ticks[0])/(ticks.at(-1)-ticks[0]);
    let markup = ticks.map(p =>
      '<path class="gridline" d="M46 '+y(p)+'H'+x(years)+'"/><text x="39" y="'+(y(p)+4)+'" text-anchor="end">'+p.toLocaleString("en-US")+'</text>'
    ).join("");
    markup += dates.map(t => '<text x="'+x(t)+'" y="'+(height-6)+'" text-anchor="middle">'+(1950+t)+'</text>').join("");
    const line = (data,cls) => '<polyline class="'+cls+'" points="'+data.map(([t,p])=>x(t)+","+y(p)).join(" ")+'"/>';
    return {markup,line,y};
  }
  const plot = axes(population,compact ? 200 : 240,[2000,3500,5000,6500,8000]);
  const exactCurve = Array.from({length:281},(_,i)=>[i/4,logistic(i/4)]);
  population.innerHTML = plot.markup + plot.line(exactCurve,"exact") + plot.line(points,"approx") +
    observations.map((p,i)=>'<circle cx="'+x(i*10)+'" cy="'+plot.y(p)+'" r="4"><title>'+(1950+i*10)+' · '+p+' million</title></circle>').join("");
  const detail = axes(error,115,[0,ceiling/2,ceiling]);
  error.innerHTML = detail.markup + detail.line(errors,"residual");
  population.setAttribute("aria-label","Population in millions, 1950 to 2020. Euler step "+step.value+" years. Historical observations by decade: "+observations.join(", "));
  error.setAttribute("aria-label","Absolute Euler error over time, peaking at "+maxError.toFixed(3)+" million.");
}

function compareEuler() {
  const h = Number(step.value);
  let p = initial;
  const points = [[0,p]];
  for (let i = 1; i <= Math.round(years/h); i++) {
    p += h * rate * p * (1 - p/capacity);
    points.push([i*h,p]);
  }
  const exact = logistic(years);
  drawPopulation(points);
  const results = [p,exact,Math.abs(p-exact)];
  lab.querySelectorAll("dd").forEach((field,i) => {
    field.textContent = results[i].toLocaleString("en-US",{minimumFractionDigits:3,maximumFractionDigits:3}) + " million";
  });
}
step.onchange = compareEuler;
lab.querySelector("button").onclick = () => {
  step.value = "1";
  compareEuler();
};
compareEuler();
lab.hidden = false;
// Redraw at the actual card width on expansion and viewport changes.
let plotWidth = 0;
new ResizeObserver(([entry]) => {
  const width = entry.contentRect.width;
  if (width && width !== plotWidth) {
    plotWidth = width;
    compareEuler();
  }
}).observe(chart);
