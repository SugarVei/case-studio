/* Case Studio · phone rendering, vector layers and pointer editing. */
(() => {
  'use strict';
  const WIDTH = 300, HEIGHT = 610;
  const FRAME = { x: -10, y: -8, w: 320, h: 632 };
  const defaults = { series: '18', variant: 'Pro', base: 'transparent', body: '#51323a', finish: 'gloss', layers: [] };
  function copy(value) {
    if (Array.isArray(value)) return value.map(copy);
    if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([k,v]) => [k,copy(v)]));
    return value;
  }
  const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
  const num = (n, d = 0) => Number.isFinite(Number(n)) ? Number(n) : d;
  const uid = () => globalThis.crypto?.randomUUID?.() || Math.random().toString(36).slice(2) + Date.now().toString(36);
  const deg = n => Math.PI * n / 180;
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const images = new Map();

  function imageFor(src) {
    if (images.has(src)) return images.get(src);
    const image = new Image();
    if (/^https?:/i.test(src)) image.crossOrigin = 'anonymous';
    const entry = { image, loaded: false };
    entry.ready = new Promise(resolve => {
      image.onload = () => { entry.loaded = true; resolve(true); };
      image.onerror = () => resolve(false);
    });
    images.set(src, entry);
    image.src = src;
    return entry;
  }

  function disc(ctx, x, y, r, fill) {
    ctx.fillStyle = fill; ctx.beginPath(); ctx.arc(x, y, r, 0, 2 * Math.PI); ctx.fill();
  }
  function rr(x, y, w, h, r) {
    const path = new Path2D(); path.roundRect(x, y, w, h, r); return path;
  }
  function cameraSource(state) {
    const registry=window.CaseCameraArt;
    const src=registry && Object.hasOwn(registry,state.cameraArt) && registry[state.cameraArt];
    return typeof src==='string' && /^data:image\/(svg\+xml|png)[;,]/i.test(src)?src:null;
  }
  function geometry(state) {
    const device=CaseDevices.get(state), shell=CaseDevices.dimensions(state), profileMM=shell.profileMM;
    const unit=HEIGHT/shell.height;
    const w=shell.width*unit, h=HEIGHT, x=(WIDTH-w)/2, r=shell.corner*unit;
    const bodyW=device.width*unit, bodyH=device.height*unit, bodyDepth=device.depth*unit;
    const bodyX=(WIDTH-bodyW)/2, bodyY=(HEIGHT-bodyH)/2;
    const rim=rr(x,0,w,h,r), printInset=profileMM.printInset*unit;
    const face=rr(x+printInset,printInset,w-2*printInset,h-2*printInset,r-printInset);
    const rear=device.back;
    const lenses=rear.lenses.map(([x,y,d])=>({x:bodyX+x*unit,y:bodyY+y*unit,r:d*unit/2}));
    const sensors=rear.sensors.map(({type,x,y,diameter})=>({type,x:bodyX+x*unit,y:bodyY+y*unit,r:diameter*unit/2}));
    let cam=null;
    if(rear.plateau){
      const [px,py,pw,ph,pr]=rear.plateau;
      cam={x:bodyX+px*unit,y:bodyY+py*unit,w:pw*unit,h:ph*unit,r:pr*unit};
    }
    const clearance=profileMM.cameraClearance*unit, guard=profileMM.cameraGuardWall*unit;
    const cameraOpening=cam&&{
      x:cam.x-clearance,y:cam.y-clearance,w:cam.w+2*clearance,h:cam.h+2*clearance,r:cam.r+clearance
    };
    const external=[...lenses,...sensors].filter(p=>!cam||p.x<cam.x||p.x>cam.x+cam.w||p.y<cam.y||p.y>cam.y+cam.h);
    const printable=new Path2D(face);
    if(cameraOpening){
      const c=cameraOpening;
      printable.addPath(rr(c.x-guard,c.y-guard,c.w+2*guard,c.h+2*guard,c.r+guard));
    }
    for(const p of external){
      const hole=new Path2D();
      hole.arc(p.x,p.y,p.r+clearance+(lenses.includes(p)?guard:0),0,2*Math.PI);
      printable.addPath(hole);
    }
    const sideButtons=device.buttons.map(button=>({...button,y:(device.height/2-button.top)*unit,
      length:button.length*unit,width:button.width*unit,protrusion:button.protrusion*unit}));
    let coverHoles=null;
    if(device.pro&&['individual','cluster'].includes(state.cameraLayout)){
      const holes=[...lenses,...sensors].map(p=>({...p,r:p.r+clearance/2}));
      coverHoles={circles:holes,cluster:null};
      if(state.cameraLayout==='cluster'){
        const lensHoles=holes.slice(0,lenses.length);
        const left=Math.min(...lensHoles.map(p=>p.x-p.r)),right=Math.max(...lensHoles.map(p=>p.x+p.r));
        const top=Math.min(...lensHoles.map(p=>p.y-p.r)),bottom=Math.max(...lensHoles.map(p=>p.y+p.r));
        coverHoles={circles:holes.slice(lenses.length),cluster:{x:left,y:top,w:right-left,h:bottom-top,r:5*unit}};
      }
    }
    return {device,profileMM,unit,w,h,x,r,rim,face,printInset,bodyW,bodyH,bodyDepth,cam,cameraOpening,external,printable,sensors,lenses,
      clearance,coverHoles,sideButtons,depth:shell.depth*unit,cameraSrc:cameraSource(state)};
  }

  function gradient(paint, stops) {
    for (const [offset,color] of stops) paint.addColorStop(offset,color);
    return paint;
  }
  function stripLight(ctx,x,y,w,h,stops) {
    return gradient(ctx.createLinearGradient(x,y,x+w,y+h),stops);
  }

  // The inner optical stack is shared by the editable canvas and the 3D glass.
  // Build it once at export resolution so small reflections stay smooth when zoomed.
  const optics = new Map();
  function lensOptic(index) {
    if(optics.has(index))return optics.get(index);
    const surface=document.createElement('canvas'),size=512;
    surface.width=surface.height=size;
    const c=surface.getContext('2d');
    c.translate(size/2,size/2);c.scale(size/2,size/2);
    const radial=(x,y,r,stops)=>gradient(c.createRadialGradient(x,y,0,0,0,r),stops);
    disc(c,0,0,1,radial(-.16,-.20,1,[[0,'#393740'],[.39,'#211f25'],[.82,'#101114'],[.94,'#24252a'],[1,'#0d0d10']]));
    c.save();c.rotate([-.42,.33,-.68][index%3]);
    const iris=[.42,.36,.45][index%3];
    disc(c,0,0,iris,radial(-.08,-.12,iris,[[0,'#0a0a10'],[.51,'#14151d'],[.75,'#242733'],[.91,'#37363e'],[1,'#16161b']]));
    c.strokeStyle='rgba(146,148,172,.20)';c.lineWidth=.012;
    c.beginPath();c.arc(0,0,iris*.78,-2.6,.2);c.stroke();
    c.fillStyle=radial(-.15,-.18,.54,[[0,'rgba(183,196,223,.76)'],[.37,'rgba(126,144,183,.48)'],[1,'rgba(111,109,141,0)']]);
    c.beginPath();c.ellipse(-.155,-.195,.115,.044,-.88,0,Math.PI*2);c.fill();
    c.fillStyle='rgba(138,141,180,.47)';c.beginPath();c.ellipse(.18,.24,.061,.024,-.83,0,Math.PI*2);c.fill();
    disc(c,-.09,-.10,.024,'rgba(213,222,244,.61)');c.restore();
    optics.set(index,surface);return surface;
  }

  function cameraLens(ctx,{x,y,r},index,metal) {
    const edge=stripLight(ctx,x-r,y-r,r*1.7,r*2,[[0,'rgba(255,250,246,.76)'],[.17,'rgba(255,248,241,.46)'],
      [.32,'rgba(255,255,255,.07)'],[.64,'rgba(0,0,0,.40)'],[.86,'rgba(255,240,224,.20)'],[1,'rgba(0,0,0,.64)']]);
    disc(ctx,x+r*.045,y+r*.08,r*1.017,'rgba(17,12,15,.34)');
    disc(ctx,x,y,r,metal);disc(ctx,x,y,r,edge);
    disc(ctx,x,y,r*.917,'#141315');disc(ctx,x,y,r*.879,'#363439');
    disc(ctx,x,y,r*.848,'#101115');
    const inner=r*.803;
    ctx.drawImage(lensOptic(index),x-inner,y-inner,2*inner,2*inner);
  }

  function rearGlass(g) {
    if(!g.device.pro||!g.cam)return null;
    const pad=2.65*g.unit, top=g.cam.y+g.cam.h+1.25*g.unit;
    return rr(g.x+pad,top,g.w-pad*2,g.h-top-pad,Math.max(g.r-pad,1));
  }

  // The reference site's brand silhouette, cropped to its ink bounds.
  const markOutline=new Path2D('m13.0729 17.6825a3.61 3.61 0 0 0 -1.7248 3.0365 3.5132 3.5132 0 0 0 2.1379 3.2223 8.394 8.394 0 0 1 -1.0948 2.2618c-.6816.9812-1.3943 1.9623-2.4787 1.9623s-1.3633-.63-2.613-.63c-1.2187 0-1.6525.6507-2.644.6507s-1.6834-.9089-2.4787-2.0243a9.7842 9.7842 0 0 1 -1.6628-5.2776c0-3.0984 2.014-4.7405 3.9969-4.7405 1.0535 0 1.9314.6919 2.5924.6919.63 0 1.6112-.7333 2.8092-.7333a3.7579 3.7579 0 0 1 3.1604 1.5802zm-3.7284-2.8918a3.5615 3.5615 0 0 0 .8469-2.22 1.5353 1.5353 0 0 0 -.031-.32 3.5686 3.5686 0 0 0 -2.3445 1.2084 3.4629 3.4629 0 0 0 -.8779 2.1585 1.419 1.419 0 0 0 .031.2892 1.19 1.19 0 0 0 .2169.0207 3.0935 3.0935 0 0 0 2.1586-1.1368z');
  let cachedMark;
  function backMark(body) {
    if(cachedMark?.body===body)return cachedMark.canvas;
    const canvas=document.createElement('canvas');canvas.width=208;canvas.height=256;
    const ctx=canvas.getContext('2d');
    ctx.setTransform(208/13,0,0,256/15.96,-.5*208/13,-12.24*256/15.96);
    ctx.fillStyle=body;ctx.fill(markOutline);
    ctx.fillStyle=stripLight(ctx,0,12,13,16,[[0,'rgba(255,249,247,.19)'],[.40,'rgba(0,0,0,.18)'],[1,'rgba(0,0,0,.34)']]);
    ctx.fill(markOutline);
    cachedMark={body,canvas};return canvas;
  }

  function clearRim(state,tint) {
    const body=/^#[0-9a-f]{6}$/i.test(state.body)?state.body:defaults.body;
    if(!/^#[0-9a-f]{6}$/i.test(tint))tint='#b4b2ae';
    const channels=[1,3,5].map(offset=>Math.round(parseInt(body.slice(offset,offset+2),16)*.73+
      parseInt(tint.slice(offset,offset+2),16)*.27));
    return 'rgb('+channels.join(',')+')';
  }

  function drawHardware(ctx,g,state) {
    const c=g.cam;
    const guard=g.profileMM.cameraGuardWall*g.unit, guardColor=state.cameraRim||state.rim||'#929189';
    function drawGuard(outline,x,y,w,h){
      ctx.fillStyle=state.base==='transparent'&&!state.cameraRim?clearRim(state,guardColor):guardColor;
      ctx.fill(outline);
      ctx.fillStyle=stripLight(ctx,x,y,w*.65,h,[[0,'rgba(255,247,242,.65)'],[.28,'rgba(255,255,255,.14)'],
        [.58,'rgba(0,0,0,.26)'],[.86,'rgba(255,255,255,.32)'],[1,'rgba(0,0,0,.35)']]);ctx.fill(outline);
    }
    if(c){
      const o=g.cameraOpening;
      drawGuard(rr(o.x-guard,o.y-guard,o.w+2*guard,o.h+2*guard,o.r+guard),o.x,o.y,o.w,o.h);
      const opening=rr(o.x,o.y,o.w,o.h,o.r);
      ctx.fillStyle=state.body||defaults.body;ctx.fill(opening);
      ctx.lineWidth=.18*g.unit;ctx.strokeStyle='rgba(29,23,22,.45)';ctx.stroke(opening);
      const island=rr(c.x,c.y,c.w,c.h,c.r);
      ctx.fillStyle=state.body||defaults.body;ctx.fill(island);
      ctx.fillStyle=stripLight(ctx,c.x,c.y,c.w,c.h,[[0,'rgba(255,238,231,.34)'],[.22,'rgba(255,255,255,.08)'],[.70,'rgba(0,0,0,.04)'],[1,'rgba(0,0,0,.19)']]);
      ctx.fill(island);
      ctx.lineWidth=1.35;ctx.strokeStyle=stripLight(ctx,c.x,c.y,c.w*.70,c.h,[[0,'rgba(255,249,244,.75)'],[.44,'rgba(255,255,255,.13)'],[1,'rgba(0,0,0,.40)']]);
      ctx.stroke(island);
      const cover=new Path2D(island);
      if(g.coverHoles){
        const {cluster,circles}=g.coverHoles;
        if(cluster)cover.addPath(rr(cluster.x,cluster.y,cluster.w,cluster.h,cluster.r));
        for(const p of circles){
          const hole=new Path2D();hole.arc(p.x,p.y,p.r,0,2*Math.PI);cover.addPath(hole);
        }
        ctx.fillStyle=state.cameraCoverColor||(state.base!=='transparent'?state.base:state.body);
        ctx.fill(cover,'evenodd');
      }
      if(g.cameraSrc){
        const entry=imageFor(g.cameraSrc);
        if(entry.loaded){
          const image=entry.image,scale=Math.max(c.w/image.naturalWidth,c.h/image.naturalHeight);
          ctx.save();ctx.clip(cover,'evenodd');
          ctx.drawImage(image,c.x+(c.w-image.naturalWidth*scale)/2,c.y+(c.h-image.naturalHeight*scale)/2,
            image.naturalWidth*scale,image.naturalHeight*scale);
          ctx.restore();
        }
      }
    }
    for(const p of g.external){
      const inner=p.r+g.clearance;
      if(g.lenses.includes(p)){
        const radius=inner+guard,path=new Path2D();path.arc(p.x,p.y,radius,0,2*Math.PI);
        drawGuard(path,p.x-radius,p.y-radius,radius*2,radius*2);
      }
      disc(ctx,p.x,p.y,inner,state.body||defaults.body);
    }
    g.lenses.forEach((lens,i)=>cameraLens(ctx,lens,i,state.body||defaults.body));
    for(const {type,x,y,r} of g.sensors) {
      const stops=type==='flash'?[[0,'#f9f0d5'],[.30,'#e5d8bd'],[.51,'#d0c8bc'],[.79,'#e4e3df'],[1,'#8b8581']]:
        type==='lidar'?[[0,'#202025'],[.82,'#131318'],[1,'#353339']]:[[0,'#151419'],[.72,'#25232a'],[1,'#7e7778']];
      disc(ctx,x,y,r,gradient(ctx.createRadialGradient(x-r*.26,y-r*.30,0,x,y,r),stops));
    }
  }

  function drawShell(ctx,g,state) {
    const body=state.body||defaults.body;
    const tint=state.rim||'#b4b2ae';
    // The rear elevation includes the rounded tips of the side button covers.
    const rise=g.profileMM.buttonRise*g.unit;
    for(const b of g.sideButtons){
      if(b.camera)continue;
      const edge=b.normalX>0?g.x+g.w:g.x;
      const left=edge-rise,top=HEIGHT/2-b.y-b.length/2;
      const key=rr(left,top,rise*2,b.length,rise);
      ctx.fillStyle=state.rim||body;ctx.fill(key);
      ctx.fillStyle=stripLight(ctx,left,top,rise*2,b.length,[[0,'rgba(255,255,255,.42)'],[.5,'rgba(0,0,0,.09)'],[1,'rgba(0,0,0,.42)']]);ctx.fill(key);
    }
    ctx.fillStyle=state.base==='transparent'?clearRim(state,tint):(state.rim||state.base||body);ctx.fill(g.rim);
    ctx.fillStyle=stripLight(ctx,g.x,0,g.w*.80,g.h*.44,[[0,'rgba(255,245,237,.62)'],[.12,'rgba(255,244,235,.28)'],
      [.28,'rgba(0,0,0,.24)'],[.52,'rgba(255,255,255,.32)'],[.75,'rgba(0,0,0,.32)'],[1,'rgba(255,246,236,.24)']]);
    ctx.fill(g.rim);
    ctx.fillStyle=body;ctx.fill(g.face);
    ctx.fillStyle=stripLight(ctx,g.x,0,g.w,g.h*.50,[[0,'rgba(255,245,240,.18)'],[.37,'rgba(255,255,255,.035)'],[1,'rgba(0,0,0,.12)']]);
    ctx.fill(g.face);
    const glass=rearGlass(g);
    if(glass&&state.base==='transparent'){
      ctx.fillStyle=body;ctx.fill(glass);
      ctx.fillStyle=stripLight(ctx,g.x,0,g.w,g.h,[[0,'rgba(255,249,244,.15)'],[.24,'rgba(255,245,239,.075)'],[.48,'rgba(0,0,0,.06)'],[1,'rgba(0,0,0,.24)']]);ctx.fill(glass);
      ctx.strokeStyle='rgba(25,20,24,.23)';ctx.lineWidth=.75;ctx.stroke(glass);
      const mark=g.device.rearMark;
      if(mark){
        const x=(WIDTH-g.bodyW)/2+(mark.x-mark.width/2)*g.unit;
        const y=(HEIGHT-g.bodyH)/2+(mark.y-mark.height/2)*g.unit;
        ctx.drawImage(backMark(body),x,y,mark.width*g.unit,mark.height*g.unit);
      }
    }
  }

  let matteGrain;
  function matteTexture(ctx) {
    if (!matteGrain) {
      const tile=document.createElement('canvas');tile.width=32;tile.height=32;
      const surface=tile.getContext('2d'),dots=surface.createImageData(32,32);
      let seed=144;
      for(let i=0;i<dots.data.length;i+=4){
        seed=(Math.imul(1664525,seed)+1013904223)>>>0;
        const tone=seed%2?255:48;
        dots.data.set([tone,tone,tone,seed>>>28],i);
      }
      surface.putImageData(dots,0,0);matteGrain=tile;
    }
    return ctx.createPattern(matteGrain,'repeat');
  }
  function finish(ctx,g,state) {
    ctx.save();ctx.clip(g.printable,'evenodd');
    if(state.finish==='matte'||state.finish==='soft'){
      ctx.globalAlpha=state.finish==='matte'?.30:.18;ctx.fillStyle=matteTexture(ctx);
      ctx.fillRect(0,0,WIDTH,HEIGHT);ctx.globalAlpha=1;
    }
    const soft=['gloss','clear'].includes(state.finish)?.13:.045;
    let stops=[[0,'rgba(255,253,247,'+soft+')'],[.25,'rgba(255,255,255,.015)'],[.60,'rgba(255,255,255,0)'],[1,'rgba(19,16,21,.07)']];
    if(state.finish==='holo')stops=[[0,'rgba(167,193,224,.20)'],[.32,'rgba(203,169,215,.18)'],[.64,'rgba(155,206,197,.11)'],[1,'rgba(239,192,177,.13)']];
    if(state.finish==='pearl')stops=[[0,'rgba(253,227,204,.23)'],[.45,'rgba(255,248,244,.06)'],[1,'rgba(173,163,192,.12)']];
    ctx.fillStyle=stripLight(ctx,g.x,0,g.w,g.h*.55,stops);ctx.fillRect(0,0,WIDTH,HEIGHT);
    ctx.restore();
    ctx.lineWidth=.85;ctx.strokeStyle=stripLight(ctx,g.x,0,g.w,g.h*.42,
      [[0,'rgba(255,253,248,.85)'],[.28,'rgba(255,255,255,.12)'],[.65,'rgba(53,41,45,.26)'],[1,'rgba(255,255,255,.32)']]);ctx.stroke(g.face);
  }

  function form(shape, w, h) {
    const p = new Path2D(), l=-w/2, t=-h/2;
    if (/circle|oval|ellipse/.test(shape)) p.ellipse(0,0,w/2,h/2,0,0,Math.PI*2);
    else if (shape==='heart') {
      p.moveTo(0,h*.48);p.bezierCurveTo(-w*.13,h*.35,-w*.5,h*.06,-w*.5,-h*.19);
      p.bezierCurveTo(-w*.5,-h*.51,-w*.17,-h*.57,0,-h*.27);
      p.bezierCurveTo(w*.17,-h*.57,w*.5,-h*.51,w*.5,-h*.19);
      p.bezierCurveTo(w*.5,h*.06,w*.13,h*.35,0,h*.48);p.closePath();
    } else if (shape==='star') {
      for (let i=0;i<10;i++) {
        const theta=i*Math.PI/5-Math.PI/2, r=i%2?.42:1;
        const x=Math.cos(theta)*r*w/2,y=Math.sin(theta)*r*h/2;
        if(i) p.lineTo(x,y); else p.moveTo(x,y);
      }p.closePath();
    } else if (shape==='triangle') {p.moveTo(0,t);p.lineTo(w/2,h/2);p.lineTo(l,h/2);p.closePath();}
    else if(shape==='diamond'){p.moveTo(0,t);p.lineTo(w/2,0);p.lineTo(0,h/2);p.lineTo(l,0);p.closePath();}
    else if(shape==='line'){p.moveTo(l,0);p.lineTo(w/2,0);}
    else p.rect(l,t,w,h);
    return p;
  }
  function imageLayer(ctx,l,entry) {
    const {w,h}=l;
    let dx=-w/2,dy=-h/2,dw=w,dh=h;
    if (l.mask==='polaroid') {
      const margin=Math.min(w,h)*.055;
      ctx.fillStyle='#fffdf6';ctx.fillRect(dx,dy,w,h);
      dx+=margin;dy+=margin;dw-=margin*2;dh-=margin*2+Math.min(w,h)*.14;
      ctx.beginPath();ctx.rect(dx,dy,dw,dh);ctx.clip();
    } else ctx.clip(form(l.mask || 'rect',w,h));
    const iw=entry.image.naturalWidth, ih=entry.image.naturalHeight;
    if(!iw || !ih) return;
    const scale=Math.max(dw/iw,dh/ih)*Math.max(1,num(l.cropZoom,1));
    const sw=iw*scale,sh=ih*scale;
    const px=clamp(num(l.cropX),-1,1),py=clamp(num(l.cropY),-1,1);
    ctx.drawImage(entry.image,dx+(dw-sw)*(1-px)/2,dy+(dh-sh)*(1-py)/2,sw,sh);
  }
  function fontSpec(l) {
    const families={sans:'"Microsoft YaHei", "PingFang SC", sans-serif',serif:'"Songti SC", SimSun, Georgia, serif',mono:'"Courier New", monospace',hand:'"KaiTi", "Kaiti SC", cursive'};
    const weight=l.bold?700:clamp(num(l.weight,400),100,900);
    return (l.italic?'italic ':'')+weight+' '+num(l.size,28)+'px '+(families[l.font] || l.font || families.sans);
  }
  function bounds(ctx,l) {
    if(l.type==='text') {
      ctx.save();ctx.font=fontSpec(l);
      const lines=String(l.text).split('\n');
      const w=Math.max(2,...lines.map(v=>ctx.measureText(v).width)),h=lines.length*num(l.size,28)*1.20;ctx.restore();
      return {w,h};
    }
    return {w:Math.max(1,num(l.w,80)),h:Math.max(1,num(l.h,80))};
  }
  function localPoint(p,l) {
    const x=p.x-l.x,y=p.y-l.y,a=-deg(l.rotation||0);
    return {x:x*Math.cos(a)-y*Math.sin(a),y:x*Math.sin(a)+y*Math.cos(a)};
  }
  function closest(a,b,p) {
    const vx=b.x-a.x,vy=b.y-a.y,length=vx*vx+vy*vy;
    const t=length?clamp(((p.x-a.x)*vx+(p.y-a.y)*vy)/length,0,1):0;
    return Math.hypot(p.x-a.x-t*vx,p.y-a.y-t*vy);
  }
  function strokeLayer(ctx,l) {
    if(!l.points?.length)return;
    const p=l.points;ctx.globalAlpha*=num(l.opacity,1)*(l.kind==='marker'?.47:l.kind==='pencil'?.78:1);
    ctx.lineWidth=l.size;ctx.strokeStyle=l.color;ctx.lineJoin='round';ctx.lineCap='round';
    if(p.length===1) return disc(ctx,p[0].x,p[0].y,l.size/2,l.color);
    ctx.beginPath();ctx.moveTo(p[0].x,p[0].y);
    p.slice(1).forEach(q=>ctx.lineTo(q.x,q.y));ctx.stroke();
  }
  function paintLayer(ctx,l) {
    if(l.hidden) return;
    ctx.save();
    if(l.type==='stroke') strokeLayer(ctx,l);
    else {
      ctx.translate(l.x,l.y);ctx.rotate(deg(l.rotation));ctx.globalAlpha=clamp(num(l.opacity,1),0,1);
      if(l.type==='image') {
        const entry=imageFor(l.src);
        if(entry.loaded) imageLayer(ctx,l,entry);
      } else if(l.type==='text') {
        ctx.font=fontSpec(l);ctx.fillStyle=l.color;ctx.textBaseline='middle';ctx.textAlign='left';
        const lines=String(l.text).split('\n');
        const widths=lines.map(line=>ctx.measureText(line).width),width=Math.max(0,...widths);
        ctx.strokeStyle=l.color;ctx.lineWidth=Math.max(.8,l.size/26);ctx.lineCap='butt';
        lines.forEach((line,i)=>{
          const length=widths[i],x=l.align==='left'?-width/2:l.align==='right'?width/2-length:-length/2;
          const y=(i-(lines.length-1)/2)*l.size*1.2;
          ctx.fillText(line,x,y);
          if(!length || (!l.underline && !l.strike))return;
          ctx.beginPath();
          if(l.underline){ctx.moveTo(x,y+l.size*.44);ctx.lineTo(x+length,y+l.size*.44);}
          if(l.strike){ctx.moveTo(x,y);ctx.lineTo(x+length,y);}
          ctx.stroke();
        });
      } else if(l.type==='shape') {
        const path=form(l.shape,l.w,l.h);
        if(l.shape!=='line'){ctx.fillStyle=l.fill;ctx.fill(path);}
        if((l.stroke && l.stroke!=='none' && l.stroke!=='transparent') || l.shape==='line'){
          ctx.strokeStyle=l.stroke && l.stroke!=='none'?l.stroke:l.fill;ctx.lineWidth=Math.max(.3,num(l.strokeWidth,l.shape==='line'?3:1.6));ctx.lineCap='round';ctx.stroke(path);
        }
      }
    }
    ctx.restore();
  }

  function normalized(input) {
    if(!input || typeof input!=='object' || !['text','image','shape','stroke'].includes(input.type)) return null;
    const l={...input,id:String(input.id||uid()),x:num(input.x,WIDTH/2),y:num(input.y,HEIGHT/2),rotation:num(input.rotation)};
    if(l.type==='image' && (typeof l.src!=='string' || !l.src)) return null;
    l.w=clamp(num(l.w,85),1,5000);l.h=clamp(num(l.h,85),1,5000);
    if(l.type==='text'){l.text=String(l.text??'文字').slice(0,4000);l.color=l.color||'#333329';l.size=clamp(num(l.size,28),2,1000);}
    if(l.type==='shape'){l.fill=l.fill || '#c76b54';l.shape=l.shape || 'circle';}
    if(l.type==='stroke'){
      if(!Array.isArray(l.points)||!l.points.length) return null;
      l.points=l.points.filter(p=>p && Number.isFinite(p.x)&&Number.isFinite(p.y)).map(p=>({x:p.x,y:p.y}));
      if(!l.points.length) return null;
      l.size=clamp(num(l.size,4),.5,160);l.color=l.color||'#333329';
    }
    return l;
  }

  class CaseEngine {
    constructor(canvas,{onChange,onSelect,onNotice}={}) {
      this.canvas=canvas;this.ctx=canvas.getContext('2d');this.state=copy(defaults);
      this.onChange=onChange;this.onSelect=onSelect;this.onNotice=onNotice;
      this.selectedId=null;this.tool='select';this.brush={color:'#403c35',size:5,opacity:1};
      this.editingEnabled=true;
      this.history=[];this.future=[];this.imagesWatched=new Set();this.gesture=null;this.view={s:1,x:0,y:0};
      canvas.style.touchAction='none';
      canvas.addEventListener('pointerdown',e=>this.down(e));canvas.addEventListener('pointermove',e=>this.move(e));
      canvas.addEventListener('pointerup',e=>this.end(e));canvas.addEventListener('pointercancel',e=>this.end(e,true));
      if(window.ResizeObserver) {this.observer=new ResizeObserver(()=>this.render());this.observer.observe(canvas);}
      this.render();
    }
    get canUndo(){return this.history.length>0;}
    get canRedo(){return this.future.length>0;}
    get selected(){return this.state.layers.find(l=>l.id===this.selectedId);}
    getState(){return copy(this.state);}
    setState(data) {
      const source=copy(data||defaults),seen=new Set();
      const layers=(Array.isArray(source.layers)?source.layers:[]).map(normalized).filter(Boolean);
      layers.forEach(l=>{if(seen.has(l.id)) l.id=uid();seen.add(l.id);});
      this.state={...copy(defaults),...source,...(CaseDevices.resolve(source)||{series:defaults.series,variant:defaults.variant}),layers};
      this.selectedId=null;this.history=[];this.future=[];this.gesture=null;
      this.render();this.onSelect?.(null);this.onChange?.(this.getState());
    }
    commit(before) {
      this.history.push(before);if(this.history.length>36)this.history.shift();
      this.future=[];this.render();this.onChange?.(this.getState());
    }
    undo(){this.travel(this.history,this.future);}
    redo(){this.travel(this.future,this.history);}
    travel(from,to) {
      if(!from.length)return;
      to.push(this.state);this.state=from.pop();this.gesture=null;
      if(!this.selected)this.selectedId=null;
      this.render();this.onSelect?.(this.selectedId);this.onChange?.(this.getState());
    }
    patch(values){const before=this.getState();Object.assign(this.state,values);this.commit(before);}
    setTool(tool){this.tool=tool;this.canvas.style.cursor=tool==='select'?'default':'crosshair';if(tool!=='select')this.select(null);}
    select(id){this.selectedId=this.state.layers.some(l=>l.id===id)?id:null;this.render();this.onSelect?.(this.selectedId);}
    addLayer(input) {
      const l=normalized({...input,id:uid()});if(!l)return null;
      const before=this.getState();this.state.layers.push(l);this.selectedId=l.id;this.tool='select';this.canvas.style.cursor='default';
      this.commit(before);this.onSelect?.(l.id);return l.id;
    }
    updateSelected(values) {
      const l=this.selected;if(!l)return;const before=this.getState();
      const updated=normalized({...l,...values,id:l.id});if(!updated)return;
      Object.assign(l,updated);this.commit(before);
    }
    removeSelected() {
      if(!this.selected)return;const before=this.getState();
      this.state.layers=this.state.layers.filter(l=>l.id!==this.selectedId);
      this.selectedId=null;this.commit(before);this.onSelect?.(null);
    }
    duplicateSelected() {
      const l=this.selected;if(!l)return;
      const item=copy(l);item.x+=8;item.y+=8;
      if(item.type==='stroke')item.points.forEach(p=>{p.x+=8;p.y+=8;});
      return this.addLayer(item);
    }
    toggleLayers(ids, prop) {
      const set=new Set(Array.isArray(ids)?ids:[ids]);
      const targets=this.state.layers.filter(l=>set.has(l.id));
      if(!targets.length)return;
      const next=!targets.every(l=>Boolean(l[prop]));
      const before=this.getState();
      targets.forEach(l=>{if(next)l[prop]=true;else delete l[prop];});
      if(next&&set.has(this.selectedId))this.selectedId=null;
      this.commit(before);this.onSelect?.(this.selectedId);
    }
    reorderSelected(direction) {
      const list=this.state.layers,i=list.findIndex(l=>l.id===this.selectedId);
      if(i<0)return;const target=clamp(i+Math.sign(direction),0,list.length-1);if(target===i)return;
      const before=this.getState();list.splice(target,0,list.splice(i,1)[0]);this.commit(before);
    }
    watchImages() {
      const sources=this.state.layers.filter(l=>l.type==='image').map(l=>l.src);
      const camera=cameraSource(this.state);if(camera)sources.push(camera);
      sources.forEach(src=>{
        if(this.imagesWatched.has(src))return;
        this.imagesWatched.add(src);const entry=imageFor(src);
        if(!entry.loaded)entry.ready.then(ok=>{this.render();if(!ok)this.onNotice?.('有一张图片未能读取，请重新导入');});
      });
    }
    paint(ctx,state,mode,selection) {
      const g=geometry(state);
      if(mode==='mock')drawShell(ctx,g,state);
      ctx.save();ctx.clip(g.printable,'evenodd');
      if(state.base && state.base!=='transparent'){ctx.fillStyle=state.base;ctx.fillRect(0,0,WIDTH,HEIGHT);}
      state.layers.forEach(l=>paintLayer(ctx,l));ctx.restore();
      if(mode==='mock'){drawHardware(ctx,g,state);finish(ctx,g,state);}
      if(selection)this.drawSelection(ctx);
    }
    render() {
      const canvas=this.canvas;
      const w=canvas.clientWidth || 320,h=canvas.clientHeight || 632;
      const dpr=clamp(window.devicePixelRatio||1,1,3),cw=Math.round(w*dpr),ch=Math.round(h*dpr);
      if(canvas.width!==cw)canvas.width=cw;if(canvas.height!==ch)canvas.height=ch;
      const s=Math.min(w/FRAME.w,h/FRAME.h),x=(w-s*FRAME.w)/2-FRAME.x*s,y=(h-s*FRAME.h)/2-FRAME.y*s;
      this.view={s,x,y};const ctx=this.ctx;
      ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,cw,ch);
      ctx.setTransform(s*dpr,0,0,s*dpr,x*dpr,y*dpr);this.watchImages();this.paint(ctx,this.state,'mock',true);
    }
    async exportPNG(mode='mock', state=this.getState(), scale=4) {
      const entries=state.layers.filter(l=>l.type==='image').map(l=>imageFor(l.src));
      const camera=cameraSource(state);if(mode!=='art'&&camera)entries.push(imageFor(camera));
      await Promise.all(entries.map(e=>e.ready));if(entries.some(e=>!e.loaded))throw Error('有图片未能读取，请重新导入');
      const mock=mode!=='art', rect=mock?FRAME:{x:0,y:0,w:WIDTH,h:HEIGHT};
      const canvas=document.createElement('canvas');
      canvas.width=rect.w*scale;canvas.height=rect.h*scale;const ctx=canvas.getContext('2d');
      ctx.setTransform(scale,0,0,scale,-rect.x*scale,-rect.y*scale);this.paint(ctx,state,mock?'mock':'art',false);
      return canvas.toDataURL('image/png');
    }
    getLensOptic(index) {return lensOptic(index);}
    getBackMark(body) {return backMark(body);}
    getModelMetrics(state=this.state) {
      return geometry(state);
    }
    getShellCanvasBounds() {
      const {width,height}=CaseDevices.dimensions(this.state),box=this.canvas.getBoundingClientRect();
      const sx=box.width/(this.canvas.clientWidth||320),sy=box.height/(this.canvas.clientHeight||632);
      const drawingWidth=HEIGHT*width/height,{s,x,y}=this.view;
      return {left:box.left+(x+(WIDTH-drawingWidth)*s/2)*sx,top:box.top+y*sy,
        width:drawingWidth*s*sx,height:HEIGHT*s*sy};
    }
    async exportSurface(state=this.getState()) {
      const visible=state.layers.filter(l=>!l.hidden && !['ring','heart-ring','heart-plate','plate','ribs'].includes(l.solid?.kind));
      const entries=visible.filter(l=>l.type==='image').map(l=>imageFor(l.src));
      await Promise.all(entries.map(e=>e.ready));
      if(entries.some(e=>!e.loaded))throw Error('有图片未能读取，请重新导入');
      const surface=document.createElement('canvas');
      surface.width=WIDTH*3;surface.height=HEIGHT*3;
      const ctx=surface.getContext('2d');ctx.scale(3,3);
      const g=geometry(state);
      ctx.clip(g.printable,'evenodd');visible.forEach(l=>paintLayer(ctx,l));
      return surface;
    }
    drawSelection(ctx) {
      const l=this.selected;if(!l||l.type==='stroke'||this.tool!=='select'||l.hidden)return;
      const dark=document.documentElement.dataset.theme==='dark';
      const accent=dark?'#e08363':'#c96442',fill=dark?'#23221e':'#ffffff';
      const {w,h}=bounds(ctx,l);ctx.save();ctx.translate(l.x,l.y);ctx.rotate(deg(l.rotation));
      ctx.lineWidth=1.35;ctx.strokeStyle=accent;ctx.setLineDash([4,3]);ctx.strokeRect(-w/2,-h/2,w,h);
      ctx.setLineDash([]);ctx.fillStyle=fill;
      [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([i,j])=>{ctx.beginPath();ctx.arc(i*w/2,j*h/2,3.4,0,Math.PI*2);ctx.fill();ctx.stroke();});
      ctx.restore();
    }
    point(e) {
      const r=this.canvas.getBoundingClientRect();
      return {x:((e.clientX-r.left)*this.canvas.clientWidth/r.width-this.view.x)/this.view.s,
        y:((e.clientY-r.top)*this.canvas.clientHeight/r.height-this.view.y)/this.view.s};
    }
    hit(p) {
      const ctx=this.ctx;
      for(let i=this.state.layers.length-1;i>=0;i--) {
        const l=this.state.layers[i];if(l.locked||l.hidden)continue;
        if(l.type==='stroke') {
          const a=l.points;
          if(a.length===1 ? dist(a[0],p)<5+l.size/2 : a.some((v,j)=>j && closest(a[j-1],v,p)<4+l.size/2))return l;
          continue;
        }
        const q=localPoint(p,l),{w,h}=bounds(ctx,l);
        if(Math.abs(q.x)<=w/2+2 && Math.abs(q.y)<=h/2+2)return l;
      }
      return null;
    }
    inArtwork(p) {
      const ctx=this.ctx;ctx.save();ctx.setTransform(1,0,0,1,0,0);
      const hit=ctx.isPointInPath(geometry(this.state).printable,p.x,p.y,'evenodd');ctx.restore();return hit;
    }
    down(e) {
      if(!this.editingEnabled||e.button!==0)return;
      const p=this.point(e);
      if(this.gesture) {
        const g=this.gesture;
        if(e.pointerType!=='touch' || e.pointerId===g.pid || !['move','resize'].includes(g.kind) || g.l.type==='stroke')return;
        const origin={x:(p.x+g.last.x)/2,y:(p.y+g.last.y)/2};
        Object.assign(g,{kind:'pinch',other:e.pointerId,touches:new Map([[g.pid,g.last],[e.pointerId,p]]),initial:copy(g.l),origin,
          distance:Math.max(1,dist(g.last,p)),angle:Math.atan2(p.y-g.last.y,p.x-g.last.x)});
        this.canvas.setPointerCapture?.(e.pointerId);e.preventDefault();return;
      }
      if(!this.inArtwork(p)){if(this.tool==='select')this.select(null);return;}
      const before=this.getState();
      const gesture={pid:e.pointerId,start:p,last:p,before,changed:false};
      if(this.tool==='select') {
        let l=this.selected;
        if(l && l.type!=='stroke' && !l.locked) {
          const q=localPoint(p,l),{w,h}=bounds(this.ctx,l);
          if(Math.abs(Math.abs(q.x)-w/2)<8 && Math.abs(Math.abs(q.y)-h/2)<8){
            Object.assign(gesture,{kind:'resize',initial:copy(l),l});
          }
        }
        if(!gesture.kind){
          l=this.hit(p);this.select(l?.id||null);if(!l)return;
          Object.assign(gesture,{kind:'move',l,initial:copy(l)});
        }
      }else if(this.tool==='eraser'){
        gesture.kind='erase';gesture.changed=this.erase(p,p);
      }else{
        const l=normalized({type:'stroke',points:[p],kind:this.tool,color:this.brush.color,size:num(this.brush.size,5),opacity:num(this.brush.opacity,1)});
        this.state.layers.push(l);Object.assign(gesture,{kind:'draw',l,changed:true});
      }
      this.gesture=gesture;this.canvas.setPointerCapture?.(e.pointerId);e.preventDefault();this.render();
    }
    move(e) {
      const g=this.gesture;if(!g || (e.pointerId!==g.pid && e.pointerId!==g.other))return;
      const p=this.point(e),dx=p.x-g.start.x,dy=p.y-g.start.y;
      if(g.kind==='pinch') {
        g.touches.set(e.pointerId,p);
        const a=g.touches.get(g.pid),b=g.touches.get(g.other),angle=Math.atan2(b.y-a.y,b.x-a.x)-g.angle;
        const s=clamp(dist(a,b)/g.distance,.05,15),mx=(a.x+b.x)/2,my=(a.y+b.y)/2;
        const ox=(g.initial.x-g.origin.x)*s,oy=(g.initial.y-g.origin.y)*s;
        g.l.x=mx+ox*Math.cos(angle)-oy*Math.sin(angle);g.l.y=my+ox*Math.sin(angle)+oy*Math.cos(angle);
        g.l.rotation=g.initial.rotation+angle*180/Math.PI;
        if(g.l.type==='text')g.l.size=clamp(g.initial.size*s,2,1000);
        else {g.l.w=clamp(g.initial.w*s,2,5000);g.l.h=clamp(g.initial.h*s,2,5000);}
        g.changed=true;
      }else if(g.kind==='move') {
        if(g.l.type==='stroke')g.l.points=g.initial.points.map(v=>({x:v.x+dx,y:v.y+dy}));
        else {g.l.x=g.initial.x+dx;g.l.y=g.initial.y+dy;}
        g.changed=g.changed||Math.hypot(dx,dy)>.5;
      }else if(g.kind==='resize'){
        const s=clamp(dist(p,g.initial)/Math.max(1,dist(g.start,g.initial)),.05,15);
        if(g.l.type==='text')g.l.size=clamp(g.initial.size*s,2,1000);
        else{g.l.w=clamp(g.initial.w*s,2,5000);g.l.h=clamp(g.initial.h*s,2,5000);}
        g.changed=true;
      }else if(g.kind==='draw'){
        if(this.tool==='ruler')g.l.points=[g.start,p];
        else if(dist(p,g.last)>.3)g.l.points.push(p);
      }else if(g.kind==='erase')g.changed=this.erase(g.last,p)||g.changed;
      g.last=p;e.preventDefault();this.render();
    }
    erase(a,b) {
      const radius=Math.max(4,num(this.brush.size,5)*.58),result=[];let changed=false;
      for(const l of this.state.layers){
        if(l.type!=='stroke'||l.locked){result.push(l);continue;}
        const threshold=radius+l.size*.5;
        const original=l.points, runs=[];let run=[], touched=false;
        const hold=p=>{if(closest(a,b,p)<=threshold){touched=true;if(run.length)runs.push(run);run=[];}else run.push(p);};
        hold(original[0]);
        for(let i=1;i<original.length;i++){
          const start=original[i-1],end=original[i];
          const steps=Math.min(180,Math.max(1,Math.ceil(dist(start,end)/(threshold*.64))));
          for(let j=1;j<=steps;j++)hold({x:start.x+(end.x-start.x)*j/steps,y:start.y+(end.y-start.y)*j/steps});
        }
        if(!touched){result.push(l);continue;}
        changed=true;if(run.length)runs.push(run);
        runs.forEach((points,i)=>result.push({...l,id:i?uid():l.id,points}));
      }
      if(changed)this.state.layers=result;return changed;
    }
    end(e,cancel=false) {
      const g=this.gesture;if(!g || (e.pointerId!==g.pid && e.pointerId!==g.other))return;
      if(g.kind==='pinch' && !cancel){
        if(this.canvas.hasPointerCapture?.(e.pointerId))this.canvas.releasePointerCapture(e.pointerId);
        const remaining=e.pointerId===g.pid?g.other:g.pid,point=g.touches.get(remaining);
        Object.assign(g,{kind:'move',pid:remaining,other:undefined,start:point,last:point,initial:copy(g.l)});
        return;
      }
      this.finishGesture(cancel);
    }
    setEditingEnabled(enabled) {
      if(!enabled)this.finishGesture();
      this.editingEnabled=enabled;
    }
    finishGesture(cancel=false) {
      const g=this.gesture;if(!g)return;
      this.gesture=null;
      for(const id of [g.pid,g.other]){
        if(id!=null&&this.canvas.hasPointerCapture?.(id))this.canvas.releasePointerCapture(id);
      }
      if(cancel){this.state=g.before;this.render();return;}
      if(g.changed)this.commit(g.before);else this.render();
    }
  }
  window.CaseEngine=CaseEngine;
})();
