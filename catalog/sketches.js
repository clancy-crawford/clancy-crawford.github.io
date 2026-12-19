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
    'fuel-grinder':['Gear motion',gear(77,21,14)+gear(113,15,10)]
  };
  function streams(tunnel){
    return [-1,1].map(d=>[1,2].map(n=>{
      const y=29+d*(tunnel?5:8)*n, outer=29+d*(tunnel?10:15)*n;
      return `<path class="flow" stroke-dasharray="9 5" d="M5 ${outer} C60 ${y} 60 ${29+d*27} 93 ${29+d*(tunnel?11+n:15+n*4)} S145 ${y} 181 ${outer}"/>`;
    }).join('')).join('');
  }
  let stopCurrent;
  for(const [id,[label,art,route,mobile]] of Object.entries(draw)){
    const card=document.getElementById(id);
    if(!card?.matches('[data-record]')) continue;
    const panel=card.querySelector('.review-content');
    const key=document.createElement('button');
    key.className='flight-sketch';
    key.type='button';
    key.setAttribute('aria-label',label+' Â· Play conceptual illustration');
    key.title=label+' Â· Conceptual illustration';
    key.innerHTML=svg(art+(route?`<path class="track" d="${route}" stroke-dasharray="2 4" opacity=".65"/><g class="traveller">${mobile}</g>`:''))+'<span>Concept sketch</span>';
    if(panel) panel.querySelector('.review-close').before(key);
    else {
      const link=card.querySelector('.btn.primary');
      const row=document.createElement('div');
      row.className='sketch-row';
      link.before(row);row.append(link,key);
    }
    const part=s=>key.querySelector(s);
    const track=part('.track');
    const length=track?.getTotalLength();
    function paint(t){
      if(track){
        const p=track.getPointAtLength(t*length);
        const q=track.getPointAtLength(Math.min(length,t*length+.3));
        const angle=t===1?0:Math.atan2(q.y-p.y,q.x-p.x)*180/Math.PI;
        part('.traveller').setAttribute('transform',`translate(${p.x} ${p.y}) rotate(${angle})`);
      }
      if(id==='structural-damage-detection'){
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
    let frame;
    function stop(){cancelAnimationFrame(frame);frame=0;}
    function play(){
      if(reduced.matches||document.hidden)return;
      stopCurrent?.();stopCurrent=stop;
      const start=performance.now();
      function animate(now){
        const t=Math.min(1,Math.max(0,(now-start)/3400));
        paint(t);
        if(t<1)frame=requestAnimationFrame(animate);
      }
      frame=requestAnimationFrame(animate);
    }
    function accessibility(){
      key.disabled=reduced.matches;
      key.setAttribute('aria-label',label+(reduced.matches?' · Conceptual illustration':' · Play conceptual illustration'));
    }
    accessibility();
    paint(.18);
    key.onclick=play;
    key.onpointerenter=e=>{if(e.pointerType==='mouse')play()};
    key.onfocus=()=>{if(key.matches(':focus-visible'))play()};
    new IntersectionObserver(([entry])=>{
      if(!entry.isIntersecting)stop();
      else if(panel)play();
    }).observe(key);
    reduced.addEventListener('change',()=>{stop();accessibility();paint(.18)});
    document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
  }
})();