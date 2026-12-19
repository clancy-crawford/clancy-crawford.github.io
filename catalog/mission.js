(() => {
  const card = document.querySelector('#aquila-1');
  const panels = [...card.querySelectorAll('.aq-panel')];
  const tabs = document.createElement('div');
  tabs.className = 'choice-controls';
  tabs.setAttribute('role','tablist');
  tabs.setAttribute('aria-label','Aquila-1 mission analysis');
  panels[0].before(tabs);
  const buttons = panels.map((panel,i) => {
    const button = document.createElement('button');
    const heading = panel.querySelector('h4');
    button.textContent = heading.textContent;
    heading.hidden = true;
    button.type = 'button';
    button.id = 'aq-tab-'+i;
    button.className = 'research-work-button';
    button.setAttribute('role','tab');
    panel.id = 'aq-panel-'+i;
    panel.setAttribute('role','tabpanel');
    panel.setAttribute('aria-labelledby',button.id);
    panel.tabIndex = 0;
    button.setAttribute('aria-controls',panel.id);
    button.onclick = () => select(i);
    button.onkeydown = e => {
      const n = panels.length;
      const next = {ArrowLeft:(i+n-1)%n, ArrowRight:(i+1)%n, Home:0, End:n-1}[e.key];
      if (next === undefined) return;
      e.preventDefault();
      select(next);
      buttons[next].focus();
    };
    tabs.append(button);
    return button;
  });
  function select(index) {
    buttons.forEach((button,i) => {
      const active = i === index;
      panels[i].hidden = !active;
      button.tabIndex = active ? 0 : -1;
      button.classList.toggle('active',active);
      button.setAttribute('aria-selected',String(active));
    });
  }
  select(0);

  // Keep the illustrated cover when collapsed. Avoid repeating it above the hotspots.
  const toggle = card.querySelector('.review-toggle');
  const gallery = card.querySelector('.media-controls select');
  function updateCover() {
    const expanded = toggle.getAttribute('aria-expanded') === 'true';
    if (expanded && gallery.selectedIndex !== 0) return;
    gallery.selectedIndex = expanded ? 1 : 0;
    gallery.dispatchEvent(new Event('change'));
  }
  new MutationObserver(updateCover).observe(toggle, {attributes:true, attributeFilter:['aria-expanded']});
  updateCover();
  document.querySelector('#aq-source').onclick = event => {
    event.preventDefault();
    card.querySelector('.media-view[href="catalog/aquila-dose.png"]').click();
  };

  // Diagram locations are illustrative. Subsystems and sensitivities follow Table 2.1.
  const systems = [
    ['Imaging payload', 146, 230, 'The multispectral camera records land-use changes at a target ground-sample distance of 10 m or better. Changes in temperature can shift focus, so the plan checks image sharpness in thermal vacuum.'],
    ['Power', 143, 82, 'Solar arrays supply power in sunlight. Batteries carry the load in eclipse. Thermal cycling stresses the cells, and radiation can reduce array output over the mission.'],
    ['Pointing', 236, 224, 'Attitude sensors, reaction wheels and magnetorquers help keep pointing error within 1°. Disturbances and radiation faults can affect where the camera looks.'],
    ['Data handling', 313, 184, 'The computer manages commands and stores imagery before downlink. Accumulated ionizing dose can damage the processor and memory. Explore the radiation tab to compare shielding options.'],
    ['Communications', 453, 65, 'The radio and antennas must downlink at least 200 MB of science data per day. Radiation faults in the transceiver put that data path at risk.'],
    ['Structure', 402, 143, 'The frame and rails carry launch loads and connect the subsystems. The proposed vibration checks compare resonances before and after loading to look for structural changes.'],
    ['Thermal control', 264, 130, 'Heat flows between the optics and the bus. The design uses multilayer insulation and heaters to limit focus drift and keep the battery within its operating range.']
  ];
  const diagram = card.querySelector('.aq-craft');
  const keys = card.querySelector('.aq-keys');
  const reading = card.querySelector('.aq-reading');
  function highlight(index) {
    for (const row of [diagram,keys]) {
      [...row.children].forEach((button,i) => button.setAttribute('aria-pressed',String(index === i)));
    }
    reading.innerHTML = '<strong>'+ systems[index][0] +'</strong><p>'+systems[index][3]+'</p>';
  }
  systems.forEach(([name,x,y],i) => {
    for (const row of [diagram,keys]) {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = row === diagram ? i+1 : (i+1)+' · '+name;
      if (row === diagram) {
        button.style.left = (100*x/560)+'%';
        button.style.top = (100*y/336)+'%';
        button.setAttribute('aria-label',(i+1)+' · '+name);
        button.title = name;
      }
      button.onclick = () => highlight(i);
      row.append(button);
    }
  });
  highlight(0);

  // Center the reported eclipse interval on the night side for the schematic.
  const phase = card.querySelector('#aq-phase');
  const scenario = card.querySelector('#aq-case');
  function illuminate() {
    const fraction = Number(scenario.value);
    const angle = (phase.valueAsNumber/100 - .5)*2*Math.PI;
    const edge = fraction*Math.PI;
    const dark = Math.abs(angle) <= edge;
    const x = 220+89*Math.cos(edge), dy = 89*Math.sin(edge);
    card.querySelector('#aq-shadow').setAttribute('d',`M220 110 L${x} ${110-dy} A89 89 0 0 1 ${x} ${110+dy} Z`);
    card.querySelector('#aq-orbiter').setAttribute('transform',`translate(${220+89*Math.cos(angle)} ${110+89*Math.sin(angle)}) rotate(${angle*180/Math.PI})`);
    const label = (dark ? 'Eclipse' : 'Sunlight')+' · '+phase.value+'% of orbit';
    phase.setAttribute('aria-valuetext',label);
    card.querySelector('#aq-inputs').innerHTML = '<strong>'+label+'</strong>'+
      (dark ? 'Earth blocks direct sunlight. The model also switches off reflected sunlight. Earth infrared and internal heat remain.' :
      'Direct sunlight and Earth’s reflected light add heat alongside Earth infrared and internal power.')+
      '<small>Modeled eclipse fraction · '+(100*fraction).toFixed(1)+'%</small>';
    card.querySelectorAll('[data-phase]').forEach(button => {
      const active = dark === (button.dataset.phase === '50');
      button.classList.toggle('active',active);
      button.setAttribute('aria-pressed',String(active));
    });
  }
  phase.oninput = scenario.onchange = illuminate;
  card.querySelectorAll('[data-phase]').forEach(button => button.onclick = () => {
    phase.value = button.dataset.phase;
    illuminate();
  });
  illuminate();
  card.querySelector('.aq-light').hidden = false;

  // Total column of Table 3.6. Only the reported pairs can be selected.
  const pairs = [[0.5,53.969],[1,21.289],[1.5,12.367],[2,8.086],[2.5,5.597],
                 [3,4.011],[4,2.289],[5,1.469],[10,0.562],[20,0.293]];
  const limit = 5;
  const control = document.querySelector('#aq-control');
  control.className = 'step-controls';
  control.innerHTML = '<label>Aluminum equivalent <select id="aq-mm"></select></label><output for="aq-mm"></output>';
  const picker = control.querySelector('select');
  const result = control.querySelector('output');
  const plot = document.querySelector('#aq-plot');
  const svg = plot.querySelector('svg');
  const x = mm => 35 + mm * 15.3;
  const y = dose => 14 + (2 - Math.log10(dose))*52;
  const points = pairs.map(([mm,d]) => [x(mm),y(d)]);
  svg.innerHTML = [100,10,limit,1,0.1].map(d =>
    `<path d="M35 ${y(d)}H341" stroke="${d===limit?'var(--soft-rose)':'var(--line)'}" stroke-dasharray="${d===limit?'5 3':'none'}"/>
     <text x="28" y="${y(d)+4}" text-anchor="end">${d}</text>`).join('') +
    '<text x="338" y="74" text-anchor="end">Assumed limit</text>' +
    [0,5,10,15,20].map(mm=>`<text x="${x(mm)}" y="188" text-anchor="middle">${mm}</text>`).join('') +
    '<text x="188" y="212" text-anchor="middle">Aluminum equivalent (mm)</text>' +
    `<polyline fill="none" stroke="var(--link)" stroke-width="2" points="${points.join(' ')}"/>` +
    points.map(([cx,cy])=>`<circle cx="${cx}" cy="${cy}" r="3" fill="var(--link)"/>`).join('') +
    '<circle r="6" fill="var(--bg-main)" stroke="var(--soft-rose)" stroke-width="3"/>';
  pairs.forEach(([mm]) => picker.add(new Option(mm+' mm',mm,mm===3,mm===3)));
  function update() {
    const i = picker.selectedIndex;
    const dose = pairs[i][1];
    const marker = svg.lastElementChild;
    marker.setAttribute('cx',points[i][0]);
    marker.setAttribute('cy',points[i][1]);
    result.dataset.pass = String(dose <= limit);
    result.innerHTML = `<strong>${dose.toFixed(3)} krad(Si)</strong> ${dose<=limit?'Pass · below':'Fail · above'} assumed limit`;
  }
  picker.onchange = update;
  update();
  plot.hidden = false;
})();