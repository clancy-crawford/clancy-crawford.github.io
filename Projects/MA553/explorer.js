// Tables A.3, A.4, A.5 and A.7, in ascending process count.
const measurements = {
  100: [[8.949,4.409,2.244,1.213,.706,.439],[1,2.030,3.987,7.376,12.666,20.388],[100,101.49,99.68,92.20,79.16,63.71],[8.949,8.817,8.977,9.706,11.304,14.045]],
  250: [[21.858,11.043,5.596,2.899,1.529,.823],[1,1.979,3.906,7.541,14.293,26.549],[100,98.97,97.66,94.26,89.33,82.97],[21.858,22.086,22.382,23.189,24.468,26.346]],
  500: [[43.920,22.088,11.172,5.739,3.070,1.641],[1,1.988,3.931,7.653,14.307,26.772],[100,99.42,98.28,95.67,89.42,83.66],[43.920,44.175,44.689,45.910,49.119,52.496]],
  1000: [[87.925,44.433,22.409,11.456,6.086,3.386],[1,1.979,3.924,7.675,14.446,25.966],[100,98.94,98.09,95.94,90.29,81.14],[87.925,88.865,89.634,91.645,97.382,108.357]],
  2000: [[176.085,88.971,44.817,22.954,12.130,6.648],[1,1.979,3.929,7.671,14.517,26.488],[100,98.96,98.22,95.89,90.73,82.77],[176.085,177.941,179.269,183.633,194.075,212.730]]
};
const counts = [1,2,4,8,16,32];
const size = document.querySelector("#ma-size");
const ranks = document.querySelector("#ma-ranks");
function renderPerformance() {
  const [runtime,speed,eff,cost] = measurements[size.value];
  const i = counts.indexOf(Number(ranks.value));
  const optimal = eff.reduce((best,e,j) => e >= 90 && runtime[j] < runtime[best] ? j : best,0);
  const values = [["Runtime",runtime[i].toFixed(3)+" s"],["Speedup",speed[i].toFixed(3)+"×"],["Efficiency",eff[i].toFixed(2)+"%"],["Runtime reduction",(100*(1-runtime[i]/runtime[0])).toFixed(2)+"%"],["Resource cost",cost[i].toFixed(3)+" process-s"]];
  document.querySelector("#ma-output").innerHTML = "<dl>"+values.map(([k,v])=>"<div><dt>"+k+"</dt><dd>"+v+"</dd></div>").join("")+"</dl><p>Fastest configuration at ≥90% efficiency: <strong>"+counts[optimal]+" processes</strong> ("+eff[optimal].toFixed(2)+"%).</p>";
  const x = j => 55+92*j;
  const y = e => 118-(e-60)*2.1;
  const label = (xx,yy,t,anchor="middle") => '<text fill="currentColor" font-size="13" text-anchor="'+anchor+'" x="'+xx+'" y="'+yy+'">'+t+'</text>';
  let svg = '<title>Measured parallel efficiency at '+size.value+' simulations</title>';
  for (const e of [60,75,90,100]) {
    svg += label(37,y(e)+4,e+"%","end")+'<line x1="47" x2="527" y1="'+y(e)+'" y2="'+y(e)+'" stroke="currentColor" opacity="'+(e===90?.85:.2)+'" stroke-dasharray="'+(e===90?"6 4":"0")+'"/>';
  }
  counts.forEach((p,j)=>{
    svg += '<circle cx="'+x(j)+'" cy="'+y(eff[j])+'" r="'+(j===i?7:4)+'" fill="var(--coral,currentColor)"><title>'+p+' processes: '+eff[j].toFixed(2)+'%</title></circle>'+label(x(j),140,p);
  });
  document.querySelector("#ma-chart").innerHTML = svg+label(286,161,"MPI processes · dashed line = 90% minimum");
}
size.addEventListener("change",renderPerformance);
ranks.addEventListener("change",renderPerformance);
renderPerformance();
