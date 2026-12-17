// Cut-paper silhouettes, hatching and reflected light in the app's six palettes.
// paper, ink, accent, water, sunlight
const palettes = [
  ['#F6F0E4','#1C1510','#895721','#14100C','#E9AF52'],
  ['#14100C','#F6EFE2','#FFE0A0','#14100C','#E9AF52'],
  ['#F2F1DF','#2E3F2C','#506338','#2E3F2C','#E9AF52'],
  ['#FFF0E2','#502015','#B45C3E','#8C402B','#DE7349'],
  ['#FFFAF1','#1C1510','#895721','#14100C','#E9AF52'],
  ['#F1F5FF','#0D2359','#284DA4','#0D2359','#FFAB58']
];

function printLake(canvas, theme = 0) {
  const [paper, ink, , deep, sun] = palettes[theme];
  const {width, height} = canvas.getBoundingClientRect();
  if (!width || !height) return;
  const wide = canvas.classList.contains('panorama');
  const night = theme === 1;
  const scale = Math.min(2, window.devicePixelRatio || 1.5);
  canvas.width = width*scale;
  canvas.height = height*scale;
  const c = canvas.getContext('2d');
  const h = 600, w = h*width/height;
  c.scale(canvas.height/h,canvas.height/h);
  let seed = 2003;
  const random = () => (seed = Math.imul(seed,1664525)+1013904223>>>0)/4294967296;
  function path(points, color, opacity=1, stroke=0) {
    c.globalAlpha=opacity;
    c.beginPath();
    for(const [x,y] of points) c.lineTo(x,y);
    if(stroke) {
      c.lineWidth=stroke;
      c.strokeStyle=color;
      c.stroke();
    } else {
      c.fillStyle=color;
      c.fill();
    }
  }
  function disc(x,y,r,fill) {
    c.globalAlpha=1;
    c.fillStyle=fill;
    c.beginPath();
    c.arc(x,y,r,0,2*Math.PI);
    c.fill();
  }
  function wash(start,end,colors) {
    const gradient=c.createLinearGradient(0,start,0,end);
    for (const [at,color] of colors) gradient.addColorStop(at,color);
    c.fillStyle=gradient;
    c.globalAlpha=1;
    c.fillRect(0,start,w,end-start);
  }
  const center=w*(wide ? .485 : .51), horizon=wide?422:317;
  const r=Math.min(w*.122,wide?51:77), top=horizon-r*.99;
  wash(0,horizon, [[0,paper],[wide ? .22 : .09,paper],[1,night?'#83512d':sun]]);
  const glow=c.createRadialGradient(center,top,r*.3,center,top,r*3.7);
  glow.addColorStop(0,'#ffebae');
  glow.addColorStop(.45,sun+'77');
  glow.addColorStop(1,sun+'00');
  disc(center,top,r*3.7,glow);
  for(let i=0;i<130;i++) {
    const a=i*Math.PI/130, length=r*(1.12+random()**2*1.75);
    const ray=d=>[center+Math.cos(a)*d,top-Math.sin(a)*d];
    path([ray(r*1.05),ray(length)],'#fff3cc',.47,.7);
  }
  for(let i=0;i<w*.21;i++) {
    const x=random()*w, y=top-r*2.2+random()*r*3, l=random()*w*.13;
    path([[x,y],[x+l,y-1],[x+l*.76,y+random()*2]],'#fff6d9',random()*.54);
  }
  if(night) for(let i=0;i<180;i++) disc(random()*w,random()*top,random()*1.2,'#ffe3af99');
  const light=c.createLinearGradient(0,top-r,0,top+r);
  light.addColorStop(0,'#fffdec');
  light.addColorStop(1,'#ffdc88');
  disc(center,top,r,light);
  // Each ridge has its own contour and slope. Leave a valley around the sun.
  const ridges=[
    [142,115,83,121,66,75,31,21,51,74,104,154,112,135,185,150,200],
    [122,77,92,55,50,38,20,7,27,60,46,87,102,97,113,157,149],
    [91,55,43,28,46,21,10,2,8,33,59,53,67,87,108,96,111],
    [78,49,30,14,9,3,0,0,0,10,20,34,52,73,81,90,83]
  ];
  function pine(x,y,size,color) {
    const pts=[[x,y-size]];
    for(const sign of [1,-1]){
      const side=[];
      for(let i=1;i<10;i++){
        const b=y-size+i*size*.098;
        const dx=sign*size*(.029+.018*i)*(.5+random()*.65);
        side.push([x+dx,b],[x+dx*.34,b-size*.021]);
      }
      pts.push(...(sign===1?side:side.reverse()));
    }
    path(pts,color);
    path([[x,y-size],[x,y+2]],color,1,Math.max(.6,size*.024));
  }
  ridges.forEach((row,j)=>{
    const pts=[];
    for(let x=0;x<w+1;x++){
      const k=Math.min(x/w*16,15.999), i=Math.floor(k);
      const altitude=(row[i]*(1-k+i)+row[i+1]*(k-i))*(wide ? .76 : 1.02);
      const y=horizon-altitude+Math.sin(x*.043+j*7)*5+Math.sin(x*.117+j)*2+random()*3.4;
      pts.push([x,y]);
    }
    path([...pts,[w,horizon+10],[0,horizon+10]],deep,[.19,.32,.57,1][j]);
    for(const [x,y] of pts) {
      if (j===3 && Math.abs(x-center)>w*.17) pine(x,y+3,random()*(horizon-y)*.25+3,deep);
      if(random()<.54) {
        const d=random()*Math.min(43,horizon-y);
        path([[x,y+1],[x-d*.58,y+d],[x+2,y+1]],random()>.5?'#ffdf9b':deep,.17);
      }
    }
  });
  wash(horizon,h,[[0,sun],[.16,night?'#624125':sun],[.74,deep],[1,deep]]);
  for(let i=0;i<w*2.6;i++) {
    const t=random(), y=horizon+t*(h-horizon)*.81, x=random()*w, l=2+random()*50;
    path([[x,y],[x+l,y-.7],[x+l*.22,y+random()*2.2]],deep,.12+random()*.58);
  }
  for(let i=0;i<230;i++){
    const t=random(),x=center+(random()-.5)*r*(1.1+2*t),y=horizon+t*(h-horizon)*.55;
    path([[x,y],[x+random()*r*.49,y],[x-6,y+random()*2.5]],'#fff2c0',1-t);
  }
  if(wide) for(const sign of [1,-1]){
    for(let i=0;i<w*.48;i++){
      const t=i/(w*.48),x=sign===1?i:w-i;
      const y=horizon+6+80*t+108*t**4+Math.sin(t*8)*4+random()*3;
      path([[x,y],[x+sign*3,y],[x+sign*5,h],[x,h]],deep);
      if(random()<.56) pine(x,y+3,random()*(1-t)**3*100+4,deep);
    }
    for(let i=0;i<26;i++) {
      const t=random(),x=sign===1?w*.13*t:w*(1-.13*t);
      pine(x,horizon+36,random()*(1-t)*167+19,deep);
    }
  }
  c.save();
  c.translate(center+w*(wide ? .057 : .13),horizon+(wide?39:53));
  const unit=wide ? .71 : Math.min(.95,w/500);
  c.scale(unit,unit);
  path([[-21,0],[22,0],[15,7],[-15,7]],deep);
  path([[0,0],[0,-57]],deep,1,1.7);
  path([[-2,-52],[-2,-3],[-19,-3]],'#fffcdf');
  path([[2,-43],[2,-3],[17,-3]],'#ffe4a3');
  for(let i=0;i<8;i++) path([[-17+random()*17,11+i*3],[random()*16,11+i*3]],deep,.64,1.5);
  c.restore();
  for(const [dx,dy,s] of [[0,0,1],[16,-12,.65],[29,4,.85],[42,-4,.56],[-20,12,.53]]){
    const x=center-r*1.36+dx,y=top-r*1.76+dy;
    c.beginPath();
    c.moveTo(x-9*s,y-2*s);
    c.quadraticCurveTo(x-4*s,y-3*s,x,y+2*s);
    c.quadraticCurveTo(x+2*s,y-3*s,x+8*s,y-5*s);
    c.strokeStyle=ink;
    c.globalAlpha=.78;
    c.lineWidth=1.45*s;
    c.stroke();
  }
}
const resizeArt = new ResizeObserver(entries => {
  for (const {target} of entries) printLake(target,Number(target.dataset.theme));
});
document.querySelectorAll('canvas[data-theme]').forEach(canvas=>resizeArt.observe(canvas));
