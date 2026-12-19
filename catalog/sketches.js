(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const svg = (content,box='0 0 186 58') => `<svg viewBox="${box}" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${content}</svg>`;
  const craft = '<path d="M-16-5h10V5h-10zM6-5h10V5H6z" fill="#55234c"/><path d="M-11-5V5M11-5V5M-16 0h32"/><rect x="-4" y="-7" width="8" height="14" rx="2" fill="#ffc984"/>';
  const plane = '<path d="M18 0Q17-2 11-2L4-3 -5-14 -9-14 -5-2 -13-2 -16-6 -18-6 -17 0 -18 6 -16 6 -13 2 -5 2 -9 14 -5 14 4 3 11 2Q17 2 18 0Z" fill="#ffe6b2"/>';
  const gear = (x,r,n) => {
    const vertices=Array.from({length:n*4},(_,i)=>{
      const a=i*Math.PI/(n*2), l=r+(i%4<2?2:-2);
      return [l*Math.cos(a),l*Math.sin(a)].map(v=>v.toFixed(2)).join(',');
    });
    return `<g transform="translate(${x} 29)"><g class="gear"><polygon points="${vertices.join(' ')}" fill="#4c1e40"/><circle r="${r*.54}"/><circle r="3" fill="#ffe08a"/></g></g>`;
  };
  const draw = {
    'cislunar-transportation':['Lunar transfer',
      '<circle cx="20" cy="40" r="15" fill="#8c385e"/><path d="M10 32l7 6 5-2 6 10-7 5" /><circle cx="171" cy="19" r="10" fill="#7b6077"/><path d="M167 16l4 3m2 4h2"/>',
      'M31 29 Q78 -8 160 18','<path d="M-9-4L9 0 -9 4 -6 0Z" fill="#ffe08a"/>'],
    'structural-damage-detection':['Beam vibration',
      '<path d="M7 11v35M179 11v35M7 29H179" stroke-dasharray="2 4" opacity=".45"/><path class="pulse" stroke-width="3"/>'],
    ae413:['Conceptual airflow',plane.replace('<path','<path transform="translate(93 29) scale(1.5)"')+streams(false)],
    'magnetic-alignment':['Magnetic alignment',
      '<g transform="translate(59 29)"><g class="mag"><rect x="-26" y="-10" width="52" height="20" rx="3" fill="#8a325a"/><path d="M0-10v20H24v-20Z" fill="#ffc784"/></g></g><g transform="translate(127 29)"><g class="mag"><rect x="-26" y="-10" width="52" height="20" rx="3" fill="#8a325a"/><path d="M0-10v20H24v-20Z" fill="#ffc784"/></g></g>'],
    'orbital-debris':['Avoidance maneuver','<path d="M5 42H181" opacity=".35" stroke-dasharray="3 4"/><path d="M84 40l9-6 10 5-3 10-12 2Z" fill="#a65175"/>','M18 42 C57 42 59 12 93 12 S138 42 168 42',craft],
    'experimental-aerodynamics':['Wind tunnel',
      '<path d="M4 3L44 10H140L182 3M4 55L44 48H140L182 55M65 32Q53 15 125 30Z" fill="#833657"/>'+streams(true)],
    'avionics-box':['Heat transfer',
      '<defs><linearGradient id="heat-flow"><stop stop-color="#ffce79"/><stop offset=".55" stop-color="#ae3150"/><stop offset="1" stop-color="#441e43"/></linearGradient></defs><path d="M32 18L58 6H155L130 18ZM130 18L155 6V36L130 49Z" fill="#783659"/><rect x="32" y="18" width="98" height="31" fill="url(#heat-flow)"/><path d="M43 24v16m6-16v16m6-16v16"/><path class="heat" stroke="#ffe08a" d="M66 25q-6 9 0 16m6-16q-6 9 0 16"/>'],
    'rc-aircraft':['Looping flight','','M18 43H99C135 43 134 15 99 15S64 43 99 43H170',plane.replace('<path','<path transform="scale(.7)"')],
    'numerical-odes':['Numerical approximation','<path d="M8 5V51H181" opacity=".45"/><path class="exact" stroke="#ffadd5"/><path class="approx" stroke="#ffe08a" stroke-dasharray="4 3"/>'],
    'portfolio-website':['Code to homepage',
      '<rect x="41" y="3" width="104" height="52" rx="5" fill="#311930"/><path d="M41 14H145"/>'+
      '<path d="M48 9h1m5 0h1m5 0h1" stroke="#ffafbf" stroke-width="3"/>'+
      '<g class="source" stroke-width="2.6"><path d="M52 23h44"/><path stroke="#ffafbf" d="M60 30h68"/>'+
      '<path stroke="#d4aeff" d="M60 37h49"/><path d="M52 44h25"/></g>'+
      '<g class="homepage" stroke="none"><rect x="48" y="20" width="90" height="29" rx="2" fill="#872e49"/>'+
      '<path d="M54 27h38" stroke="#fff7e9" stroke-width="4"/><path d="M54 34h46" stroke="#ffafbf" stroke-width="2"/>'+
      '<rect x="54" y="39" width="23" height="5" rx="2.5" fill="#ffdf91"/>'+
      '<circle cx="121" cy="30" r="6" fill="#ffeace"/><path d="M111 45a10 8 0 0 1 20 0Z" fill="#d4aeff"/></g>'],
    'fuel-grinder':['Gear motion',gear(77,21,14)+gear(113,15,10)]
  };
  function streams(tunnel){
    return [-1,1].map(d=>[1,2].map(n=>{
      const y=29+d*(tunnel?5:8)*n, outer=29+d*(tunnel?10:15)*n;
      return `<path class="flow" stroke-dasharray="9 5" d="M5 ${outer} C60 ${y} 60 ${29+d*27} 93 ${29+d*(tunnel?11+n:15+n*4)} S145 ${y} 181 ${outer}"/>`;
    }).join('')).join('');
  }
  // One illustration per title. Dedicated pages reuse the same drawing as a divider.
  const placements = {
    'cislunar-transportation': ['cislunar-transportation','architecture'],
    'structural-damage-detection': ['structural-damage-detection','methodology'],
    'ae413': ['ae413','stability'],
    'magnetic-alignment': ['magnetic-alignment','model']
  };
  const page = location.pathname.split('/').pop().replace(/\.html$/, '');
  const placement = placements[page];
  let stopCurrent;
  for (const [id,[label,art,route,mobile]] of Object.entries(draw)) {
    const card = document.querySelector('article[data-record]#'+id);
    const section = page==='structural-damage-detection' && id==='numerical-odes'
      ? document.getElementById('documentation')
      : placement?.[0] === id ? document.getElementById(placement[1]) : null;
    if (!card && !section) continue;
    const transfer = section && id==='cislunar-transportation';
    const key = document.createElement('button');
    key.className='flight-sketch';
    key.type='button';
    key.title=label+' · Conceptual illustration';
    key.innerHTML=svg(art+(route?`<path class="track" d="${route}" stroke-dasharray="2 4" opacity=".65"/><g class="traveller">${mobile}</g>`:''));
    if (transfer) {
      key.innerHTML=svg('<circle cx="24" cy="41" r="18" fill="#803455"/><path d="M12 34l8 5 7-3 5 8-6 10"/><circle cx="551" cy="20" r="13" fill="#796075"/><path d="M546 14l5 4m1 6h3"/><path class="track" d="M45 39 Q245 -9 533 21" stroke-dasharray="2 5"/><g class="traveller" stroke="#ffe08a">'+mobile+'</g>', '0 0 576 64');
    }
    if (['numerical-odes','structural-damage-detection','avionics-box'].includes(id)) {
      const note=document.createElement('span');
      note.textContent='Illustrative';
      key.append(note);
    }
    const row=document.createElement('div');
    if (card) {
      const title=card.querySelector('h3');
      row.className='flight-heading';
      title.before(row);
      row.append(title,key);
    } else {
      row.className=transfer?'flight-divider transfer':'flight-divider';
      section.before(row);
      row.append(key);
    }
    const part=s=>key.querySelector(s);
    const track=part('.track');
    const length=track?.getTotalLength();
    function paint(t){
      if(track){
        const p=track.getPointAtLength(t*length);
        const q=track.getPointAtLength(Math.min(length,t*length+.3));
        const angle=Math.atan2(q.y-p.y,q.x-p.x)*180/Math.PI;
        part('.traveller').setAttribute('transform',`translate(${p.x} ${p.y}) rotate(${angle})`);
      }
      if(id==='portfolio-website'){
        const reveal=Math.min(1,Math.max(0,(t-.52)*4));
        part('.source').setAttribute('opacity',1-reveal);
        key.querySelectorAll('.source path').forEach((line,i)=>{
          line.setAttribute('stroke-dasharray',80*Math.min(1,Math.max(0,(t-.11*i)*6))+' 90');
        });
        part('.homepage').setAttribute('opacity',reveal);
      } else if(id==='structural-damage-detection'){
        const wave=Array.from({length:121},(_,i)=>{
          const u=i/120;
          return (7+172*u)+','+(29+18*Math.sin(Math.PI*u)*Math.sin(5*Math.PI*u-4*Math.PI*t));
        });
        part('.pulse').setAttribute('d','M'+wave.join(' '));
      } else if(id==='numerical-odes'){
        // Euler approximations of y' = -y on [0, 4], y(0) = 1.
        const line=(n,exact)=>'M'+Array.from({length:n+1},(_,i)=>
          (8+i*170/n)+','+(49-42*(exact?Math.exp(-4*i/n):(1-4/n)**i))).join(' ');
        part('.exact').setAttribute('d',line(80,true));
        part('.approx').setAttribute('d',line(4*2**Math.floor(t*5),false));
      } else if(id==='avionics-box'){
        part('#heat-flow stop:nth-child(2)').setAttribute('offset',.2+.74*t);
        part('.heat').setAttribute('transform','translate('+(t*50)+' 0)');
      }
      key.querySelectorAll('.flow').forEach(path=>path.setAttribute('stroke-dashoffset',-112*t));
      key.querySelectorAll('.gear').forEach((g,i)=>g.setAttribute('transform','rotate('+(i?9-t*504:t*360)+')'));
      key.querySelectorAll('.mag').forEach((g,i)=>g.setAttribute('transform','rotate('+((i?-1:1)*35*Math.exp(-5*t)*Math.cos(10*t))+')'));
    }
    const rest = id==='portfolio-website' ? 1 : route ? .12 : .18;
    let frame, visible = false;
    function stop(){
      cancelAnimationFrame(frame);
      frame=0;
      paint(rest);
    }
    function play(){
      if(reduced.matches || document.hidden || !visible) return;
      stopCurrent?.();
      stopCurrent=stop;
      const start=performance.now();
      function animate(now){
        const t=Math.min(1,Math.max(0,(now-start)/2700));
        const eased=t*t*(3-2*t);
        paint(route ? .015+.97*eased : eased);
        if(t<1)frame=requestAnimationFrame(animate);
        else frame=0;
      }
      frame=requestAnimationFrame(animate);
    }
    function accessibility(){
      key.disabled=reduced.matches;
      key.setAttribute('aria-label',label+(reduced.matches?' · Conceptual illustration':' · Play conceptual illustration'));
    }
    accessibility();
    paint(rest);
    key.onclick=play;
    if (card) {
      card.addEventListener('pointerenter',event=>{if(event.pointerType==='mouse')play()});
      card.addEventListener('focusin',event=>{if(event.target.matches(':focus-visible'))play()});
      const toggle=card.querySelector('.review-toggle');
      if(toggle) new MutationObserver(()=>{
        if(toggle.getAttribute('aria-expanded')==='true')play();
        else stop();
      }).observe(toggle,{attributes:true,attributeFilter:['aria-expanded']});
    }
    let seen=false;
    new IntersectionObserver(([entry])=>{
      visible=entry.isIntersecting;
      if(!visible)stop();
      else if(!seen && (section || card.querySelector('.review-toggle[aria-expanded="true"]')))play();
      seen = seen || visible;
    },{threshold:.25}).observe(key);
    reduced.addEventListener('change',()=>{stop();accessibility()});
    document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
  }
})();
