(()=> {
  const rose='#ffa4be',gold='#ffdb93',lav='#c5acff';
  const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i));
  const range=(label,start,min,max,step,unit)=>({label,start,min,max,step,unit});
  const choose=(label,start,options)=>({label,start,options});
  const txt=(x,y,s,a='middle')=>`<text text-anchor="${a}" x="${x}" y="${y}">${s}</text>`;
  const line=(path,color=lav,dash='')=>`<path fill="none" d="${path}" stroke="${color}" stroke-width="2" stroke-dasharray="${dash||'none'}"/>`;
  const dot=(x,y,r=4,c=gold)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="#26172b"/>`;
  function plot({maxX,minY=0,maxY,xName,yName,series,ticks=4,marker,xLabel=n=>n}){
    const x=t=>56+336*t/maxX,y=v=>154-114*(v-minY)/(maxY-minY);
    const at=([t,v])=>[x(t),y(v)];
    const grid=seq(3,i=>minY+(maxY-minY)*i/2).map(v=>line(`M56 ${y(v)}H392`,'#4d364f')+txt(49,y(v)+5,+v.toFixed(2),'end')).join('');
    return grid+txt(12,21,yName,'start')+txt(399,21,xName,'end')+
      seq(ticks+1,i=>txt(x(maxX*i/ticks),177,xLabel(+(maxX*i/ticks).toFixed(2)))).join('')+
      series.map(([pts,c,style])=>(style==='dots'?'':line('M'+pts.map(at).join(' '),c,style==='dash'?'5 4':''))+
        (style==='points'||style==='dots'?pts.map(p=>dot(...at(p),Math.max(.85,Math.min(4,155/pts.length)),c)).join(''):'')).join('')+
      (marker?dot(...at(marker),6):'');
  }
  const watchers=new IntersectionObserver(entries=>entries.forEach(e=>e.target.classList.toggle('flowing',e.isIntersecting && !document.hidden)));
  document.addEventListener('visibilitychange',()=>document.querySelectorAll('.bench').forEach(el=>{
    const r=el.getBoundingClientRect();
    el.classList.toggle('flowing',el.open&&!document.hidden&&r.bottom>0&&r.top<innerHeight);
  }));
  function bench(host,id,title,fields,explain,draw){
    const parent=document.querySelector(host);
    if(!parent)return;
    const box=document.createElement('details');
    box.id='lab-'+id;
    box.className='bench';
    box.innerHTML=`<summary>${title}<small>Educational web demonstration</small></summary>
      <div class="bench-body"><div class="instruments">${fields.map(f=>`<label><span>${f.label} <b></b></span>${f.options?
      `<select>${f.options.map((s,i)=>`<option value="${i}">${s}</option>`).join('')}</select>`:
      `<input type="range" min="${f.min}" max="${f.max}" step="${f.step}">`}</label>`).join('')}
      <button type="button">Reset</button></div><div class="display"><svg viewBox="0 0 420 194" role="img"></svg><div class="values" aria-live="polite" aria-atomic="true"></div></div>
      <div class="reading">${explain}</div></div>`;
    const controls=[...box.querySelectorAll('input,select')];
    const chart=box.querySelector('svg');
    function update(){
      const values=controls.map((el,i)=>{
        if(!fields[i].options){
          const label=el.value+' '+fields[i].unit;
          el.parentElement.querySelector('b').textContent=label;
          el.setAttribute('aria-valuetext',label);
        }
        return +el.value;
      });
      const [drawing,stats,alt,speed]=draw(...values);
      chart.innerHTML=drawing;
      chart.setAttribute('aria-label',alt);
      if(speed)box.style.setProperty('--speed',speed+'s');
      box.querySelector('.values').innerHTML=stats.map(([k,v])=>`<span>${k}<strong>${v}</strong></span>`).join('');
    }
    function reset(){controls.forEach((c,i)=>c.value=fields[i].start);update()}
    box.querySelector('button').onclick=reset;
    box.addEventListener('input',event=>{
      if(id==='dock' && event.target===controls[0])controls[2].value=+controls[0].value?15:25;
      update();
    });
    box.addEventListener('toggle',()=>{if(box.open)update()});
    const before = id==='methods' ? parent.querySelector(':scope > .review-links') : parent.querySelector(':scope > .review-close');
    parent.insertBefore(box,before);
    watchers.observe(box);
    reset();
  }
  bench('body:has(#architecture) #results','mass','How much speed can propellant buy?',
    [range('Specific impulse',340,150,480,5,'s'),range('Mass ratio m₀ / mf',4,1,10,.1,'')],
    'Ideal single-stage equation · Δv = Iₛₚ g₀ ln(m₀/mf), with g₀ = 9.80665 m/s². The bar splits initial mass into retained mass (lavender) and expended propellant (rose). No drag, gravity or steering losses. These examples are independent of the PDR vehicle.',
    (isp,r)=>{
      const dv=m=>isp*9.80665*Math.log(m)/1000;
      const d=dv(r),keep=336/r;
      return [plot({maxX:9,maxY:12,xName:'Mass ratio',yName:'Δv (km/s)',ticks:3,xLabel:n=>n+1,series:[[seq(91,i=>[i/10,dv(1+i/10)]),rose]],marker:[r-1,d]})+
        `<rect x="56" y="183" width="336" height="7" fill="${rose}"/><rect x="56" y="183" width="${keep}" height="7" fill="${lav}"/>`,
        [['Ideal Δv',d.toFixed(3)+' km/s'],['Propellant',((1-1/r)*100).toFixed(1)+'%'],['Retained',(100/r).toFixed(1)+'%']],
        `Ideal delta-v rises logarithmically. At mass ratio ${r} it is ${d.toFixed(3)} km/s.`];
    });

  // Use the existing report table arrays and selectors. Each dot is a measured configuration.
  const ranks=document.querySelector('#ma-ranks'),size=document.querySelector('#ma-size');
  if(ranks && size && typeof measurements!=='undefined'){
    bench('#ma-explorer','scaling','Compare strong scaling with one process',
      [choose('Measured quantity',0,['Runtime (s)','Speedup (×)','Efficiency (%)','Cost (process-s)'])],
      'Select the simulation count and number of MPI processes above. Each point is a report value from Tables A.3–A.5 and A.7. The gold point marks your selection. The 96.22% runtime reduction compares 32 processes with one at 2,000 simulations. The 88.75% classification accuracy is a separate model result.',
      metric=>{
        const row=measurements[size.value][metric],i=ranks.selectedIndex;
        const ys=row.map((v,j)=>[j,v]);
        const unit=[' s','×','%',' process-s'][metric];
        const format=n=>n.toFixed(metric===2?2:3)+unit;
        const label=['Runtime (s)','Speedup (×)','Efficiency (%)','Cost (process-s)'][metric];
        return [plot({maxX:5,maxY:Math.ceil(Math.max(...row)*1.06),xName:'MPI processes',yName:label,ticks:5,xLabel:n=>2**n,series:[[ys,lav,'dots']],marker:ys[i]}),
          [['1 process',format(row[0])],[`${ranks.value} selected`,format(row[i])]],
          label+' · '+row.map((v,j)=>2**j+' processes '+format(v)).join(', ')];
      });
    const panel=document.getElementById('lab-scaling');
    for(const el of [size,ranks])el.addEventListener('change',()=>panel.dispatchEvent(new Event('input')));
    panel.querySelector('button').addEventListener('click',()=>{
      size.value='2000';ranks.value='16';ranks.dispatchEvent(new Event('change'));
    });
  }

  function flow(a){
    const lanes=seq(8,i=>{
      const y=44+i*16,dir=i<4?-1:1;
      const middle=y+dir*(21-4*(Math.abs(i-3.5)-.5));
      const path=`M4 ${y}H64C110 ${y} 120 ${middle-a} 204 ${middle}S300 ${y+a*.2} 412 ${y+a*.3}`;
      return `<path class="stream" d="${path}" fill="none" stroke="#ccaef4" stroke-width="1.6" opacity=".67" stroke-dasharray="14 6"/>`;
    }).join('');
    return lanes+`<g transform="rotate(${a} 204 103)"><path d="M128 103C130 77 217 93 292 103Q146 122 128 103Z" fill="#e292b4" stroke="#ffdfbc" stroke-width="2"/>${line('M120 103H306','#572446','5 5')}</g>`;
  }
  bench('body:has(#ae-cases) #stability','alpha','Angle of attack and force directions',
    [range('Angle of attack',6,0,14,1,'°')],
    'The chord rotates relative to the incoming air. Lift acts perpendicular to the freestream and drag acts downstream. The arrows show directions only. The streamlines are illustrative and do not predict stall, CFD flow or DATCOM forces.',
    a=>[flow(a)+line('M18 23H110l-8 -5m8 5-8 5',lav)+txt(119,27,'Flow','start')+
      (a>0?line('M204 103V29m-6 9 6-9 6 9',gold)+txt(215,28,'Lift','start'):'')+line('M204 103H358l-9 -6m9 6-9 6',gold)+txt(365,108,'Drag','start'),
      [['Chord angle',a+'°'],['Freestream','Left to right']],`Nose up ${a} degrees. Drag to the right${a?', lift upward':''}.`]);
  bench('#more-experimental-aerodynamics','wind','Wind tunnel · dynamic pressure',
    [range('Freestream speed',25,5,80,5,'m/s')],
    'In this low-speed example, q = ½ρV² with constant density ρ = 1.225 kg/m³. Doubling speed quadruples dynamic pressure. Flow paths are schematic and separate from all three wind tunnel experiments.',
    v=>[flow(0)+line('M4 26H416M4 171H416',gold)+txt(210,19,'Freestream →'),
      [['Air speed',v+' m/s'],['Dynamic pressure',(.5*1.225*v*v).toFixed(1)+' Pa']],
      `Conceptual airfoil with horizontal flow at ${v} metres per second`,24/v]);
  const configurations=['Baseline','Stronger magnets','Higher damping'];
  bench('body:has(#model) #results','dock','How does a tilted payload settle?',
    [choose('Axis',0,['Pitch','Yaw']),choose('Configuration',0,configurations),range('Initial offset',25,-45,45,1,'°'),range('Inspect time',1,0,8,.01,'s')],
    'MA442 appendix · Iα″ = −k sin α − bα′. One independent axis starts at rest. Forward Euler uses 0.01 s steps for 8 s. The gold dot samples the curve. The arrow shows the angle relative to the dashed vertical. Torque is the magnetic term alone. The report starts at 25° pitch and 15° yaw. Other inputs are educational variations, without hardware validation.',
    (axis,c,angle,t)=>{
      const [I,k,b]=axis?[[.012,.07,.025],[.012,.12,.025],[.012,.07,.07]][c]:[[.01,.08,.03],[.01,.14,.03],[.01,.08,.08]][c];
      let a=angle*Math.PI/180,w=0;
      const pts=seq(801,i=>{
        const data=[i/100,a*180/Math.PI];
        const acc=(-k*Math.sin(a)-b*w)/I;
        a+=w*.01;w+=acc*.01;
        return data;
      });
      const point=pts[Math.round(t*100)],theta=point[1];
      return [plot({maxX:8,minY:-50,maxY:50,xName:'Time (s)',yName:axis?'Yaw (°)':'Pitch (°)',series:[[pts,rose]],marker:point})+
        '<g transform="translate(353 67)"><circle r="27" stroke="#5f436e" fill="#21152f"/><path d="M0 -23V23" stroke="#d1baff" stroke-dasharray="3 2"/><g transform="rotate('+theta+')"><path d="M0 18V-16" stroke="#ffc989" stroke-width="3"/><path d="M-5 -13L0 -22L5 -13Z" fill="#ffc989"/></g></g>',
        [['Offset at '+t+' s',theta.toFixed(2)+'°'],['Restoring torque',(-k*Math.sin(theta*Math.PI/180)).toFixed(4)+' N·m'],['k (N·m)',k],['b (N·m·s/rad)',b]],
        `${configurations[c]}. Starting at ${angle} degrees, the offset at ${t} s is ${theta.toFixed(2)} degrees. The restoring torque points toward zero.`];
    });

  bench('#more-numerical-odes','methods','Compare integration methods',
    [choose('Integration method',0,['Forward Euler','Improved Euler (Heun)','Runge–Kutta 4']),choose('Step in years',2,['0.25','0.5','1','2','5','10']),choose('End year',2,['1970','1990','2020'])],
    'The same 1950 population model as above, in millions. The dashed lavender line is the exact solution. Rose dots mark numerical steps. Absolute error compares the final estimate with the analytical solution, independent of historical observations. Heun and RK4 are website extensions.',
    (m,step,end)=>{
      const h=[.25,.5,1,2,5,10][step],T=[20,40,70][end],N=T/h;
      const f=y=>.026*y*(1-y/12000);
      const exact=t=>12000/(1+(12000/2555-1)*Math.exp(-.026*t));
      let p=2555;
      const pts=[[0,p]];
      for(let i=1;i<=N;i++){
        const k1=f(p),k2=f(p+h*k1/2),k3=f(p+h*k2/2),k4=f(p+h*k3);
        p+=h*[k1,(k1+f(p+h*k1))/2,(k1+2*k2+2*k3+k4)/6][m];
        pts.push([h*i,p]);
      }
      const err=Math.abs(p-exact(T));
      return [plot({maxX:T,minY:2000,maxY:8000,yName:'Millions',xName:'Years since 1950',series:[[seq(141,i=>[T*i/140,exact(T*i/140)]),lav,'dash'],[pts,rose,'dots']]}),
        [['Exact (millions)',exact(T).toFixed(6)],['Numerical (millions)',p.toFixed(6)],['Absolute error (millions)',err.toPrecision(4)],['Steps',N]],
        `Numerical and analytical logistic growth from 1950 to ${1950+T}. Error ${err.toPrecision(4)} million in ${N} steps.`];
    });

  bench('#orbital .research-block','encounter','Changing the separation at a crossing',
    [range('Cross-track velocity change',.1,0,.5,.01,'m/s'),range('Lead time',30,5,60,5,'min')],
    'Local straight-line illustration at the nominal crossing time. An out-of-plane impulse adds separation Δz = Δv × lead time, starting from a nominal collision. Gold shows the displaced path, lavender the nominal path and rose the second object. Distance along the track is compressed. No gravity, tracking uncertainty, probability estimate or operational orbit propagation is included.',
    (v,t)=>{
      const dz=60*v*t,y=151-114*dz/1800;
      return [line('M20 151H398',lav,'6 4')+line('M20 167L398 151',rose)+line(`M20 151L398 ${y}`,gold)+
        line(`M398 151V${y}`,lav,'3 3')+dot(398,151,7,rose)+dot(398,y,5)+
        txt(17,21,'Maneuvered path · gold','start')+txt(17,181,'Impulse','start')+txt(405,181,'Nominal crossing','end')+
        txt(385,Math.max(y-10,20),dz.toFixed(0)+' m','end'),
        [['Extra separation',dz.toFixed(0)+' m'],['Lead time',(60*t)+' s']],
        `At the crossing time the two objects differ in height by ${dz.toFixed(0)} metres.`];
    });
})();
