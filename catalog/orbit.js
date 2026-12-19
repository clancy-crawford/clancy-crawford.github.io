(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const rocket = document.querySelector('.flight-top');
  if (rocket) {
    rocket.insertAdjacentHTML('beforeend', `<svg aria-hidden="true" class="reading-ring" viewBox="0 0 60 60">
      <defs><linearGradient id="progress-rose" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#ffa2c1"/><stop offset="1" stop-color="#ffdf98"/></linearGradient></defs>
      <g fill="none" stroke-width="2"><circle cx="30" cy="30" r="28" stroke="#ffdaeb40"/>
      <circle cx="30" cy="30" r="28" pathLength="100" stroke="url(#progress-rose)" stroke-dasharray="100" transform="rotate(-90 30 30)"/></g></svg>`);
    const arc = rocket.querySelector('.reading-ring circle:last-child');
    let pending = false;
    function refresh() {
      pending = false;
      if (!rocket.hidden && !rocket.classList.contains('blast')) {
        rocket.style.removeProperty('visibility');
        const box=rocket.getBoundingClientRect();
        if(box.width){
          const avoid='img,video,canvas,iframe,object,embed,a,button,select,input,summary,.original-deck,.media-browser,.pdf-paper,figure,[data-presentation-viewer],.bench svg';
          const overlaps=[.08,.5,.92].some(x=>[.08,.5,.92].some(y=>
            document.elementsFromPoint(box.x+x*box.width,box.y+y*box.height)
              .some(e=>!rocket.contains(e)&&e.closest(avoid))));
          if(overlaps && !rocket.matches(':focus-visible'))rocket.style.visibility='hidden';
        }
      }
      const range = document.documentElement.scrollHeight - innerHeight;
      const ratio = range <= 0 ? 0 : scrollY >= range - 1 ? 1 : Math.max(0,scrollY/range);
      arc.setAttribute('stroke-dashoffset',100*(1-ratio));
    }
    function schedule(){if (!pending){pending=true;requestAnimationFrame(refresh)}}
    new ResizeObserver(schedule).observe(document.body);
    addEventListener('scroll',schedule,{passive:true});
    addEventListener('resize',schedule);
    new MutationObserver(schedule).observe(rocket,{attributes:true,attributeFilter:['hidden','class']});
    document.addEventListener('toggle',schedule,true);
    refresh();
  }

  const accents = {
    'cislunar-transportation':['2 3 13 3 7 3 3 3','#ffdf94'],
    'structural-damage-detection':['2 5 3 3 5 2 8 2 5 3 3 5 2 6'],
    ae413:['34 4 12 5 4 5'],
    'magnetic-alignment':['10 3 2 6 2 3 10 6'],
    'orbital-debris':['3 6 2 4 2 2 8 6'],
    'experimental-aerodynamics':['18 4 22 4 16 6'],
    'numerical-odes':['2 10 2 8 2 6 2 4 2 2'],
    'fuel-grinder':['6 4 6 4 6 4 6 4','#ffdc98'],
    'aquila-1':['3 5 4 6 3 4 16 5'],
    'rc-aircraft':['19 4 7 5 4 5 2 4']
  };
  const field = d => d.length>1 ? 'joint' : d.includes('Computational Mathematics') ? 'math' : d.includes('Aerospace Engineering') ? 'aero' : 'general';
  const mode=document.querySelector('#mode'), value=document.querySelector('#value');
  if(mode && value) {
    function tint(){
      if(mode.value!=='discipline'||!value.value){delete value.dataset.accent;return}
      value.dataset.accent=value.value;
      value.style.setProperty('--accent-tone',value.value.includes('Computational')?'#d3baff':value.value.includes('Aerospace')?'#ffb3c9':'#ffe1a5');
    }
    document.querySelector('.find-projects').addEventListener('change',tint);
    document.querySelector('.find-projects').addEventListener('reset',()=>requestAnimationFrame(tint));
    new MutationObserver(tint).observe(value,{childList:true});
  }
  for(const icon of document.querySelectorAll('.flight-sketch')){
    icon.title=icon.getAttribute('aria-label') || 'Conceptual illustration';
    const note=icon.querySelector('span');
    if(note && /^(illustrative|concept sketch)$/i.test(note.textContent.trim()))note.hidden=true;
  }
  let active, endTrace=()=>{};
  for(const card of document.querySelectorAll('article[data-record]')){
    card.dataset.field=field(JSON.parse(card.dataset.record).discipline);
    const sketch=card.querySelector('.flight-sketch');
    if(sketch){
      const traveller=sketch.querySelector('.traveller');
      if(traveller){
        const route=sketch.querySelector('path[id],path[stroke-dasharray]');
        if(route)route.setAttribute('stroke','#ffdb9c');
      }
    }
    if(!accents[card.id])continue;
    function trace(){
      if(reduced.matches||document.hidden||active?.parentNode===card)return;
      endTrace();
      const moving=sketch?.querySelector('.traveller,.heat');
      if(moving){
        const pass=moving.animate([{translate:'-4px 0'},{translate:'5px 0'}],{duration:2400,easing:'ease-in-out'});
        const pause=new IntersectionObserver(([e])=>{if(!e.isIntersecting||reduced.matches)pass.cancel()});
        pause.observe(sketch);
        pass.oncancel=pass.onfinish=()=>pause.disconnect();
      }
      const [dash,stroke='var(--discipline)']=accents[card.id];
      const radius=parseFloat(getComputedStyle(card).borderRadius)||14;
      const w=card.clientWidth,h=card.clientHeight;
      card.insertAdjacentHTML('beforeend',`<svg class="perimeter" aria-hidden="true"><rect x="1" y="1" rx="${radius}" width="${w-2}" height="${h-2}" fill="none" stroke="${stroke}" stroke-width="1.6" stroke-linecap="round" stroke-dasharray="${dash} ${2*(w+h)} 1"/></svg>`);
      const svg=active=card.lastElementChild;
      const rect=svg.firstElementChild;
      const length=rect.getTotalLength();
      const guard=new IntersectionObserver(([entry])=>{if(!entry.isIntersecting)svg.remove()});
      guard.observe(card);
      const move=rect.animate([{strokeDashoffset:'0',opacity:0},{opacity:.95,offset:.12},{opacity:.9,offset:.73},{strokeDashoffset:-length+'px',opacity:0}],{duration:1650,easing:'ease-in-out'});
      move.onfinish=move.oncancel=endTrace=()=>{guard.disconnect();svg.remove()};
    }
    card.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')trace()});
    card.addEventListener('focusin',e=>{if(e.target.matches(':focus-visible')&&!card.contains(e.relatedTarget))trace()});
  }
  reduced.addEventListener('change',()=>endTrace());
  document.addEventListener('visibilitychange',()=>{if(document.hidden)endTrace()});
})();
