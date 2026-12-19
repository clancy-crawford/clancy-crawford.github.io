(()=> {
  const about=document.querySelector('#about');
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const running=new Set();
  const stop=()=>{for (const animation of running) animation.cancel();running.clear()};
  reduce.addEventListener('change',stop);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
  const watch=new IntersectionObserver(entries=>{
    for(const entry of entries)if(!entry.isIntersecting){
      for(const a of running)if(entry.target.contains(a.effect.target))a.cancel();
    }
  });
  function play(el,frames,duration,delay=0){
    if(reduce.matches||document.hidden)return;
    const effect=el.animate(frames,{duration,delay,easing:'ease-in-out',fill:'backwards'});
    running.add(effect);
    effect.onfinish=effect.oncancel=()=>running.delete(effect);
  }
  const patch=about.querySelector('.personal-mark');
  const [stroke,star]=patch.querySelectorAll('path');
  function shine(){
    if(stroke.getAnimations().length||star.getAnimations().length)return;
    play(stroke,[{strokeDashoffset:1,opacity:0},{opacity:.85,offset:.5},{strokeDashoffset:0,opacity:0}],950);
    play(star,[{opacity:0},{opacity:1},{opacity:0}],630,520);
  }
  patch.addEventListener('pointerenter',shine);
  patch.addEventListener('focus',shine);
  const route=about.querySelector('.journey');
  const places=[...route.querySelectorAll('.waypoint')];
  const pins=places.map(b=>b.querySelector('.pin'));
  const lines=[...route.querySelectorAll('.flight-plan path')];
  const story=about.querySelector('#journey-story');
  const map=about.querySelector('.degree-map');
  [route,patch,map].forEach(t=>watch.observe(t));
  function drawRoute(){
    const bounds=route.getBoundingClientRect();
    const [start,college,transfer,ae,cm,finish]=pins.map(pin=>{
      const box=pin.getBoundingClientRect();
      return [box.x+box.width/2-bounds.x,box.y+box.height/2-bounds.y];
    });
    const vertical=getComputedStyle(route).display==='flex';
    const [x,y]=transfer,[fx,fy]=finish;
    const split=vertical?[x,y+24]:[x+(ae[0]-x)*.18,y];
    const merge=vertical?[fx,fy-24]:[fx-(fx-ae[0])*.2,fy];
    function branch(pt){
      const [X,Y]=pt;
      if(vertical) {
        const lane=pt===ae?5:x*2-5;
        return `M${split} Q${lane} ${split[1]} ${lane} ${split[1]+16} L${lane} ${Y-18} Q${lane} ${Y} ${X} ${Y} Q${lane} ${Y} ${lane} ${Y+18} L${lane} ${merge[1]-16} Q${lane} ${merge[1]} ${merge}`;
      }
      const a=(split[0]+X)/2,b=(X+merge[0])/2;
      return `M${split}C${a} ${y} ${a} ${Y} ${X} ${Y} S${b} ${fy} ${merge}`;
    }
    const paths=[`M${start}L${college}L${transfer}L${split}`,branch(ae),branch(cm),`M${merge}L${finish}`];
    lines.forEach((p,i)=>p.setAttribute('d',paths[i]));
  }
  new ResizeObserver(drawRoute).observe(route);
  document.fonts.ready.then(drawRoute);
  drawRoute();
  const reveal=new IntersectionObserver(([entry])=>{
    if(!entry.isIntersecting)return;
    reveal.disconnect();
    drawRoute();
    lines.forEach((path,i)=>{
      const length=path.getTotalLength();
      const dash=length+' '+length;
      play(path,[{strokeDasharray:dash,strokeDashoffset:length},{strokeDasharray:dash,strokeDashoffset:0}],[900,800,800,380][i],[0,890,890,1680][i]);
    });
    play(pins[5],[{boxShadow:'0 0 0 0 #ffdb9aaf'},{boxShadow:'0 0 0 14px #ffdb9a00'}],700,1880);
  },{threshold:.13});
  reveal.observe(route);

  function navigate(nodes,activate){
    nodes.forEach((node,i)=>{
      node.addEventListener('click',()=>activate(i));
      node.addEventListener('keydown',e=>{
        if((e.key==='Enter'||e.key===' ')&&node.namespaceURI.includes('svg')){
          e.preventDefault();if(!e.repeat)activate(i);
          return;
        }
        const delta={ArrowRight:1,ArrowLeft:-1,ArrowDown:1,ArrowUp:-1}[e.key];
        if(!delta)return;
        e.preventDefault();
        const j=(i+delta+nodes.length)%nodes.length;
        nodes[j].focus();
        activate(j);
      });
    });
  }
  navigate(places,i=>{
    places.forEach((b,j)=>{
      b.setAttribute('aria-pressed',i===j);
      story.children[j].hidden=i!==j;
    });
    story.style.setProperty('--stage',getComputedStyle(places[i]).color);
    const region = ['aero','math','both'].find((key,j) =>
      places[i].classList.contains(['aero','math','arrival'][j]));
    if(region) selectRegion(choices.findIndex(el=>el.dataset.region===region));
    const pin=pins[i].querySelector('svg');
    if(pin.getAnimations().length)return;
    if(i===1)play(pin,[{transform:'translateY(0)'},{transform:'translateY(-7px) rotate(14deg)'},{transform:'translateY(0)'}],510);
    else if(i===4)play(pin.querySelector('.math-curve'),[{strokeDasharray:'150',strokeDashoffset:150},{strokeDasharray:'150',strokeDashoffset:0}],750);
    else play(pin,[{transform:'translateY(0)'},{transform:'translateY(-4px)'},{transform:'translateY(0)'}],440);
  });
  const choices=[...map.querySelectorAll('[data-region]')];
  const panels=[...about.querySelectorAll('[data-area]')];
  function selectRegion(i){
    choices.forEach((el,j)=>el.setAttribute('aria-pressed',i===j));
    const key=choices[i].dataset.region;
    panels.forEach(panel=>panel.hidden=key!==panel.dataset.area);
  }
  navigate(choices,selectRegion);
})();
