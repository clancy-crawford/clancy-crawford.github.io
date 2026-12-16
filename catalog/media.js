(()=>{
// Keep the original image links usable without scripting.
for (const gallery of document.querySelectorAll(".media-browser")) {
  const views = [...gallery.querySelectorAll(".media-view")];
  const bar = document.createElement("div");
  bar.className = "media-controls";
  gallery.append(bar);
  const captions = views.map(view => view.querySelector("img").alt);
  if (views.length === 1) {
    bar.textContent = captions[0];
    continue;
  }
  bar.innerHTML = '<button type="button" aria-label="Previous image">←</button><label><span aria-live="polite"></span><select aria-label="Choose image"></select></label><button type="button" aria-label="Next image">→</button>';
  const picker = bar.querySelector("select");
  const [prev,next] = bar.querySelectorAll("button");
  captions.forEach((caption,i) => picker.add(new Option((i+1)+" / "+views.length+" · "+caption,i)));
  let current = 0;
  function show(index) {
    const moveFocus = views[current] === document.activeElement;
    current = (index + views.length) % views.length;
    views.forEach((view,i) => view.hidden = i !== current);
    picker.selectedIndex = current;
    bar.querySelector("span").textContent = picker.selectedOptions[0].text;
    if (moveFocus) views[current].focus({preventScroll:true});
  }
  picker.onchange = () => show(picker.selectedIndex);
  prev.onclick = () => show(current-1);
  next.onclick = () => show(current+1);
  gallery.addEventListener("keydown", event => {
    if (event.target === picker) return;
    const index = {ArrowLeft:current-1, ArrowRight:current+1, Home:0, End:views.length-1}[event.key];
    if (index !== undefined) {
      event.preventDefault();
      show(index);
    }
  });
  let start;
  gallery.addEventListener("touchstart", event => {
    start = event.touches.length === 1 && event.target.closest(".media-view") ? event.touches[0] : null;
  }, {passive:true});
  gallery.addEventListener("touchend", event => {
    if (!start) return;
    const end = event.changedTouches[0];
    const dx = end.clientX - start.clientX;
    if (Math.abs(dx) > Math.max(40, Math.abs(end.clientY-start.clientY)*1.5)) {
      if (event.cancelable) event.preventDefault();
      show(current + (dx < 0 ? 1 : -1));
    }
    start = null;
  });
  show(0);
}

// Download the renderer and the report only on first expansion.
async function mountReport(frame) {
  const template = frame.querySelector("template");
  const source = (frame.querySelector("a[download]") || frame.closest(".resume-file").querySelector("a[download]")).href;
  const panel = document.createElement("div");
  panel.setAttribute("aria-live","polite");
  panel.textContent = "Loading report…";
  frame.append(panel);
  function fallback() {
    panel.remove();
    template.replaceWith(template.content.cloneNode(true));
  }
  try {
    const pdf = await import("./pdfjs/pdf.min.mjs");
    const base = new URL("catalog/pdfjs/", document.baseURI);
    pdf.GlobalWorkerOptions.workerSrc = new URL("pdf.worker.min.mjs",base).href;
    const doc = await pdf.getDocument({
      url:source, standardFontDataUrl:base+"standard_fonts/", wasmUrl:base+"wasm/",
      isEvalSupported:false
    }).promise;
    panel.removeAttribute("aria-live");
    panel.innerHTML = '<div class="deck-bar pdf-tools"><button type="button" aria-label="Previous page">←</button><select aria-label="Report page"></select><button type="button" aria-label="Next page">→</button><select aria-label="Report zoom"><option value="1">Fit width</option><option value="1.25">125%</option><option value="1.5">150%</option><option value="2">200%</option></select></div><div class="pdf-paper" tabindex="0" role="region" aria-label="Report page"></div>';
    const [prev,next] = panel.querySelectorAll("button");
    const [pages,zoom] = panel.querySelectorAll("select");
    const paper = panel.querySelector(".pdf-paper");
    for(let n=1;n<=doc.numPages;n++) pages.add(new Option("Page "+n+" of "+doc.numPages,n));
    let revision=0, lastWidth=0, task;
    async function draw() {
      const width = paper.clientWidth;
      if(!width) return;
      lastWidth = width;
      const id = ++revision, n = Number(pages.value);
      prev.disabled = n===1;
      next.disabled = n===doc.numPages;
      task?.cancel();
      try {
        const page = await doc.getPage(n);
        if(id!==revision) return;
        const canvas = document.createElement("canvas");
        const target = width * Number(zoom.value);
        const scale = Math.min(3200,target*Math.max(1.5,devicePixelRatio))/page.getViewport({scale:1}).width;
        const viewport = page.getViewport({scale});
        canvas.width = Math.ceil(viewport.width);
        canvas.height = Math.ceil(viewport.height);
        canvas.style.width = target+"px";
        canvas.setAttribute("role","img");
        canvas.setAttribute("aria-label",pages.selectedOptions[0].text);
        task = page.render({canvasContext:canvas.getContext("2d"),viewport});
        await task.promise;
        if(id!==revision) return;
        task = null;
        paper.replaceChildren(canvas);
        paper.scrollTo(0,0);
      } catch(error) {
        if(id===revision) fallback();
      }
    }
    pages.onchange = zoom.onchange = draw;
    prev.onclick = () => {pages.selectedIndex--;draw()};
    next.onclick = () => {pages.selectedIndex++;draw()};
    new ResizeObserver(()=>{ if(paper.clientWidth!==lastWidth) draw(); }).observe(paper);
    draw();
  } catch(error) { fallback(); }
}

// Dedicated and Research pages share the same rendered pages.
for (const section of document.querySelectorAll("details.document-section")) {
  const key = section.dataset.presentation;
  if (key) {
    const content = section.querySelector(".deck-content");
    const viewer = document.createElement("div");
    viewer.className = "original-deck";
    viewer.dataset.total = section.dataset.total;
    viewer.dataset.slides = "Projects/Rendered/"+key;
    viewer.setAttribute("role","group");
    viewer.setAttribute("aria-label", section.querySelector("summary").firstChild.textContent.trim());
    viewer.innerHTML = '<a class="slide-stage" data-enlarge><img alt=""></a><div class="deck-bar"><button type="button" aria-label="Previous slide">←</button><select aria-label="Select slide"></select><button type="button" aria-label="Next slide">→</button></div>';
    content.prepend(viewer);
  }
  const loadReport = () => {
    const frame = section.querySelector(".report-frame");
    if (section.open && frame && !frame.dataset.started) {
      frame.dataset.started = "true";
      mountReport(frame);
    }
  };
  section.addEventListener("toggle", loadReport);
  const followAnchor = () => {
    if (!location.hash) return;
    const target = document.getElementById(location.hash.slice(1));
    if (target && (section.contains(target) || (target.id === "presentation" && target === section.parentElement))) {
      section.open = true;
      loadReport();
    }
  };
  followAnchor();
  window.addEventListener("hashchange", followAnchor);
}

const groups = new WeakMap();
function swipe(surface, advance) {
  let start;
  surface.addEventListener("touchstart",e => {
    start = e.touches.length === 1 ? e.touches[0] : null;
  }, {passive:true});
  surface.addEventListener("touchend",e => {
    if (!start) return;
    const end = e.changedTouches[0], dx = end.clientX-start.clientX;
    if (Math.abs(dx) > Math.max(45,Math.abs(end.clientY-start.clientY)*1.5)) {
      if (e.cancelable) e.preventDefault();
      advance(dx < 0 ? 1 : -1);
    }
    start = null;
  });
}

for (const deck of document.querySelectorAll(".original-deck, #orbital .deck, [data-presentation-viewer]")) {
  const stage = deck.querySelector("a");
  const count = Number(deck.dataset.total || deck.dataset.count || 20);
  const title = deck.getAttribute("aria-label") || deck.querySelector("h3")?.textContent || "Presentation";
  const slides = Array.from({length:count},(_,i)=>{
    const item = document.createElement("a");
    item.href = deck.dataset.slides ? deck.dataset.slides+"/"+(i+1)+".webp" :
      (deck.dataset.deck || "Projects/Cislunar/cdr-slides")+"/slide-"+String(i+1).padStart(2,"0")+".webp";
    const version = deck.closest("[data-slide-version]")?.dataset.slideVersion;
    if (version) item.search = "?v=" + encodeURIComponent(version);
    item.title = title+" · Slide "+(i+1);
    return item;
  });
  stage.dataset.enlarge = "";
  groups.set(stage,slides);
  const [prev,next] = deck.querySelectorAll("button");
  if (!deck.dataset.slides) {
    if (deck.hasAttribute("data-presentation-viewer")) {
      const selector = document.createElement("select");
      selector.setAttribute("aria-label","Choose conceptual design slide");
      slides.forEach((item,i)=>selector.add(new Option("Slide "+(i+1)+" of "+count,i)));
      const status = deck.querySelector("[data-slide-status]");
      status.after(selector);
      selector.onkeydown=e=>e.stopPropagation();
      selector.onchange=()=>{
        const target=selector.selectedIndex;
        const current=slides.findIndex(item=>item.href===stage.href);
        for(let i=0;i<Math.abs(target-current);i++) (target>current?next:prev).click();
      };
      new MutationObserver(()=>selector.selectedIndex=slides.findIndex(item=>item.href===stage.href))
        .observe(stage,{attributes:true,attributeFilter:["href"]});
    }
    stage.classList.add("zoom-link");
    swipe(stage,delta=>(delta>0?next:prev).click());
    continue;
  }
  const select = deck.querySelector("select");
  slides.forEach((_,i)=>select.add(new Option("Slide "+(i+1)+" of "+count,i)));
  let current = 0;
  function show(index) {
    current = Math.max(0,Math.min(count-1,index));
    select.selectedIndex = current;
    prev.disabled = current===0;
    next.disabled = current===count-1;
    stage.href = stage.firstElementChild.src = slides[current].href;
    stage.firstElementChild.alt = slides[current].title;
  }
  select.onchange = ()=>show(select.selectedIndex);
  prev.onclick = ()=>show(current-1);
  next.onclick = ()=>show(current+1);
  deck.onkeydown = e=>{
    if (e.target===select) return;
    const n = {ArrowLeft:current-1,ArrowRight:current+1,Home:0,End:count-1}[e.key];
    if (n!==undefined) { e.preventDefault();show(n);stage.focus({preventScroll:true}); }
  };
  swipe(stage,delta=>show(current+delta));
  const section = deck.closest("details");
  function loadSlides() {
    if (!section.open || stage.hasAttribute("href")) return;
    show(0);
    section.removeEventListener("toggle",loadSlides);
  }
  section.addEventListener("toggle",loadSlides);
  loadSlides();
}

for (const img of document.querySelectorAll("main img, .hero-media img, img.hero-media")) {
  if (img.closest(".media-browser, .original-deck, .deck, [data-presentation-viewer], .qr-block") || /qr|icon|logo/i.test(img.getAttribute("src"))) continue;
  let link = img.closest("a");
  if (!link || !/\.(webp|svg|png|jpe?g)$/i.test(link.pathname)) {
    const button=document.createElement("button");
    button.type="button";
    button.className="zoom-trigger";
    button.textContent="⤢";
    button.setAttribute("aria-label","Enlarge "+img.alt);
    const host=link || img.parentElement;
    host.classList.add("zoom-host");
    const target=document.createElement("a");
    target.href=img.src; target.title=img.alt;
    button.onclick=e=>{e.preventDefault();openViewer(target,[target]);};
    if (link) { link.parentElement.classList.add("zoom-host");link.after(button); }
    else host.append(button);
    continue;
  }
  link.dataset.enlarge="";
  link.classList.add("zoom-link");
}
for (const host of document.querySelectorAll(".milestones-media, .ll-cad, .ma-pair, .review-gallery, .ma442, #plots, .media-browser")) {
  const links=[...host.querySelectorAll("a[data-enlarge]")];
  links.forEach(link=>groups.set(link,links));
}
const viewer = document.createElement("dialog");
viewer.className = "figure-viewer";
viewer.setAttribute("aria-labelledby","figure-caption");
viewer.innerHTML = '<header><span id="figure-caption" aria-live="polite"></span><a target="_blank" rel="noopener">Full size</a><button type="button" autofocus>Close ×</button></header><img alt=""><div class="media-controls"><button type="button" aria-label="Previous image">← Previous</button><button type="button" aria-label="Next image">Next →</button></div>';
document.body.append(viewer);
const viewerControls = viewer.querySelector(".media-controls");
const [closeViewer,previousImage,nextImage] = viewer.querySelectorAll("button");
let sequence = [], position = 0;
function displayImage(index) {
  position = (index + sequence.length) % sequence.length;
  const link = sequence[position];
  chooseImage.selectedIndex = position;
  const img = viewer.querySelector("img");
  img.src = viewer.querySelector("a").href = link.href;
  img.alt = link.title || link.querySelector("img")?.alt || link.closest("figcaption")?.textContent || link.textContent;
  const counter = sequence.length > 1 ? (position+1)+" / "+sequence.length+" · " : "";
  viewer.querySelector("span").textContent = counter + img.alt;
}
previousImage.onclick = () => displayImage(position-1);
nextImage.onclick = () => displayImage(position+1);
closeViewer.onclick = () => viewer.close();
viewer.onclick = event => { if (event.target === viewer) viewer.close(); };
viewer.addEventListener("keydown",event => {
  if (sequence.length < 2 || event.target === chooseImage) return;
  const index = {ArrowLeft:position-1,ArrowRight:position+1,Home:0,End:sequence.length-1}[event.key];
  if (index !== undefined) {
    event.preventDefault();
    displayImage(index);
  }
});
document.addEventListener("click",event => {
  const link = event.target.closest("a[data-enlarge], .review-gallery a");
  if (!link || !viewer.showModal || event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  const links = groups.get(link) || [...(link.closest("article")?.querySelectorAll(".media-view") || [])];
  openViewer(link,links);
});
const chooseImage = document.createElement("select");
chooseImage.setAttribute("aria-label","Choose enlarged image");
viewerControls.insertBefore(chooseImage,nextImage);
chooseImage.onchange=()=>displayImage(chooseImage.selectedIndex);
swipe(viewer.querySelector("img"),delta=>displayImage(position+delta));
function openViewer(link,links) {
  const start = links.findIndex(item=>item.href===link.href);
  sequence = start<0 ? [link] : links;
  viewerControls.hidden=sequence.length<2;
  chooseImage.replaceChildren(...sequence.map((item,i)=>new Option((i+1)+" / "+sequence.length,i)));
  displayImage(Math.max(0,start));
  viewer.showModal();
}
})();
