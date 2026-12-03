/* Independent model geometry uses the same millimetre-proportional coordinates as the 2D editor. */
(() => {
  'use strict';
  const T=window.CaseThree, rad=Math.PI/180;
  const limit=(v,a,b)=>Math.max(a,Math.min(b,v));
  const finite=(v,d)=>Number.isFinite(Number(v))?Number(v):d;
  const HEX=/^#[0-9a-f]{6}$/i;
  const hex=(v,fallback)=>HEX.test(v)?v:fallback;
  const supported=['ring','heart-ring','plate','heart-plate','ribs'];
  const cc=(x,y)=>[x-150,305-y];
  const caseBack=g=>g.bodyDepth/2+1.1*g.unit;

  function contour(w,h,r,Path=T.Shape) {
    const s=new Path(),x=w/2,y=h/2;r=Math.max(.01,Math.min(r,x-.01,y-.01));
    s.moveTo(-x+r,-y);s.lineTo(x-r,-y);s.absarc(x-r,-y+r,r,-Math.PI/2,0,false);
    s.lineTo(x,y-r);s.absarc(x-r,y-r,r,0,Math.PI/2,false);s.lineTo(-x+r,y);
    s.absarc(-x+r,y-r,r,Math.PI/2,Math.PI,false);s.lineTo(-x,-y+r);s.absarc(-x+r,-y+r,r,Math.PI,Math.PI*1.5,false);
    s.closePath();return s;
  }
  function localPath(shape,x,y) {return new T.Path(shape.getPoints(12).map(p=>new T.Vector2(p.x+x,p.y+y)));}
  function roundHole(shape,w,h,r,x=0,y=0){shape.holes.push(localPath(contour(w,h,r),x,y));}
  function circlePath(cx,cy,r) {const p=new T.Path();p.absellipse(cx,cy,r,r,0,2*Math.PI,false);return p;}
  function ringShape(w,h,band) {
    const p=new T.Shape();p.absellipse(0,0,w/2,h/2,0,2*Math.PI,false);
    const hole=new T.Path();hole.absellipse(0,0,w/2*(1-band),h/2*(1-band),0,2*Math.PI,false);p.holes.push(hole);return p;
  }
  function heart(w,h) {
    const p=new T.Shape();p.moveTo(0,-.48*h);
    p.bezierCurveTo(-w*.12,-h*.35,-w*.49,-h*.05,-w*.49,h*.18);
    p.bezierCurveTo(-w*.49,h*.51,-w*.17,h*.56,0,h*.27);
    p.bezierCurveTo(w*.17,h*.56,w*.49,h*.51,w*.49,h*.18);
    p.bezierCurveTo(w*.49,-h*.05,w*.12,-h*.35,0,-h*.48);return p;
  }
  function mat(color,metalness=0,roughness=.48,other={}) {
    return new T.MeshStandardMaterial({color,metalness,roughness,...other});
  }
  function mesh(parent,name,geo,material,x=0,y=0,z=0) {
    const m=new T.Mesh(geo,material);m.name=name;m.position.set(x,y,z);parent.add(m);return m;
  }
  function slab(parent,name,shape,material,z,depth,bevel=0,x=0,y=0) {
    const geo=new T.ExtrudeGeometry(shape,{depth,bevelEnabled:bevel>0,bevelThickness:bevel,bevelSize:bevel,bevelSegments:3,curveSegments:name==='配件主体'?28:18,steps:1});
    return mesh(parent,name,geo,material,x,y,z);
  }
  // A low crown in the optical normals rolls the reflected strip across the face.
  // Vertex positions and print UVs stay on the dimensioned design plane.
  function polishFace(mesh,w,h,amount) {
    const {position,normal}=mesh.geometry.attributes;
    for(let i=0;i<normal.count;i++){
      if(normal.getZ(i)<.999)continue;
      const nx=position.getX(i)*2/w*amount,ny=position.getY(i)*2/h*amount*.70;
      normal.setXYZ(i,nx,ny,Math.sqrt(Math.max(0,1-nx*nx-ny*ny)));
    }
    return mesh;
  }
  function flat(parent,name,shape,material,z,w,h,x=0,y=0) {
    const geo=new T.ShapeGeometry(shape,18),uv=geo.attributes.uv,pos=geo.attributes.position;
    for(let i=0;i<uv.count;i++)uv.setXY(i,pos.getX(i)/w+.5,pos.getY(i)/h+.5);
    return mesh(parent,name,geo,material,x,y,z);
  }
  function cylinder(parent,name,r,depth,material,x,y,z) {
    const m=mesh(parent,name,new T.CylinderGeometry(r,r,depth,48),material,x,y,z);m.rotation.x=Math.PI/2;return m;
  }
  function texture(canvas) {
    const t=new T.CanvasTexture(canvas);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t;
  }
  async function picture(src,w,h) {
    const img=new Image();img.src=src;await img.decode();
    const c=document.createElement('canvas');c.width=w;c.height=h;const ctx=c.getContext('2d');
    const f=Math.max(w/img.naturalWidth,h/img.naturalHeight),dw=img.naturalWidth*f,dh=img.naturalHeight*f;
    ctx.drawImage(img,(w-dw)/2,(h-dh)/2,dw,dh);return texture(c);
  }
  // The bottom wall and the Camera Control wall are separate extrusions,
  // so their apertures actually pass through the case.
  function bumper(group,g,material) {
    const {w,h,r,unit,depth}=g,gate=22*unit,thick=1.45*unit;
    const camera=g.sideButtons.find(button=>button.camera);
    const slotLength=camera?29.70*unit:0;
    const slotWidth=Math.min(6.32*unit,depth-1.5*unit);
    const join=camera?(slotLength/2+unit):0;
    function rail(width,height,radius) {
      const x=width/2,y=height/2,p=new T.Path();
      p.moveTo(gate,-y);p.lineTo(x-radius,-y);p.absarc(x-radius,-y+radius,radius,-Math.PI/2,0,false);
      p.lineTo(x,y-radius);p.absarc(x-radius,y-radius,radius,0,Math.PI/2,false);
      p.lineTo(-x+radius,y);p.absarc(-x+radius,y-radius,radius,Math.PI/2,Math.PI,false);
      if(camera)p.lineTo(-x,camera.y+join);
      else lowerRail(p,x,y,radius);
      return p.getPoints(14);
    }
    function lowerRail(p,x,y,radius){
      p.lineTo(-x,-y+radius);p.absarc(-x+radius,-y+radius,radius,Math.PI,Math.PI*1.5,false);
      p.lineTo(-gate,-y);
    }
    function tail(width,height,radius){
      const x=width/2,y=height/2,p=new T.Path();p.moveTo(-x,camera.y-join);
      lowerRail(p,x,y,radius);return p.getPoints(14);
    }
    const railBand=(profile,name)=>{
      const rear=caseBack(g),front=rear-depth;
      // Sweep a rounded TPU section along the rails. Open ends meet the cutout
      // bridges directly, so internal caps cannot show through the clear plastic.
      const section=[[.44,front],[.13,front+thick*.10],[.024,front+thick*.27],[0,front+thick*.50],
        [0,rear-thick*.50],[.035,rear-thick*.28],[.15,rear-thick*.095],[.42,rear],
        [.72,rear],[.92,rear-thick*.12],[1,rear-thick*.35],[1,front+thick*.34],
        [.92,front+thick*.10],[.69,front],[.44,front]];
      const rails=section.map(([fraction,z])=>{
        const inset=fraction*thick;
        return {z,points:profile(w-2*inset,h-2*inset,r-inset)};
      });
      const n=rails[0].points.length,geo=new T.PlaneGeometry(1,1,n-1,rails.length-1);
      const position=geo.attributes.position,indices=[];
      rails.forEach(({z,points},row)=>points.forEach(({x,y},col)=>{
        const at=row*n+col;position.setXYZ(at,x,y,z);
        if(row+1<rails.length&&col+1<n)indices.push(at,at+1,at+n,at+1,at+n+1,at+n);
      }));
      geo.setIndex(indices);geo.computeVertexNormals();
      mesh(group,name,geo,material);
    };
    function removeEndCaps(bridge,halfWidth) {
      const geo=bridge.geometry,pos=geo.attributes.position,normal=geo.attributes.normal,keep=[];
      for(let i=0;i<pos.count;i+=3){
        if(Math.abs(normal.getX(i))>.995&&Math.abs(Math.abs(pos.getX(i))-halfWidth)<.04)continue;
        keep.push(i,i+1,i+2);
      }
      geo.clearGroups();geo.setIndex(keep);
    }
    railBand(rail,'保护壳 · 环形侧壁');
    if(camera){
      railBand(tail,'保护壳 · 相机控制下方侧壁');
      const cutout=contour(join*2,depth,.01);
      roundHole(cutout,slotLength,slotWidth,Math.min(2*unit,slotWidth/2));
      const side=slab(group,'保护壳 · 相机控制开口',cutout,material,0,thick,0,-w/2+thick,camera.y);
      removeEndCaps(side,join);side.position.z=caseBack(g)-depth/2;
      side.quaternion.setFromRotationMatrix(sideMatrix(camera.normalX));
    }
    const bottom=contour(gate*2,depth,.01);
    roundHole(bottom,10.5*unit,3.40*unit,1.6*unit,0,depth/2-caseBack(g));
    for(const side of [-1,1]){
      for(let i=0;i<5;i++)bottom.holes.push(circlePath(side*(8.25+2*i)*unit,depth/2-caseBack(g),.60*unit));
    }
    const wall=slab(group,'底边 · 贯穿接口与扬声器孔',bottom,material,0,thick,0,0,-h/2+thick);
    removeEndCaps(wall,gate);wall.position.z=caseBack(g)-depth/2;wall.rotation.x=Math.PI/2;
  }

  // A continuous ribbon, colored to the selected handset, sits under the screen glass.
  let cachedScreen;
  function screenArtwork(body) {
    const color=hex(body,'#51323a');
    if(cachedScreen?.color===color)return cachedScreen.canvas;
    const canvas=document.createElement('canvas');canvas.width=660;canvas.height=1380;
    const c=canvas.getContext('2d'),tone=new T.Color(color);
    const shade=(scale,lift=0)=>{
      const tinted=tone.clone().multiplyScalar(scale).lerp(new T.Color('#e3d5d5'),lift);
      return '#'+tinted.getHexString();
    };
    c.scale(2,2);c.fillStyle=shade(.19);c.fillRect(0,0,330,690);
    for(let i=-1;i<6;i++){
      const y=i*135+50, bend=i%2===0?1:-1;
      c.save();
      if(bend<0){c.translate(330,0);c.scale(-1,1);}
      const ribbon=new Path2D();
      ribbon.moveTo(-12,y+132);ribbon.bezierCurveTo(-8,y+52,28,y+28,111,y+28);
      ribbon.lineTo(241,y+28);ribbon.bezierCurveTo(307,y+28,331,y-9,336,y-55);
      const rim=new Path2D(ribbon);
      ribbon.lineTo(336,y+137);ribbon.lineTo(-12,y+137);ribbon.closePath();
      const light=c.createLinearGradient(0,y+15,20,y+141);
      light.addColorStop(0,shade(1,.20));light.addColorStop(.21,shade(1.1,.11));
      light.addColorStop(.56,shade(.52));light.addColorStop(1,shade(.19));
      c.fillStyle=light;c.fill(ribbon);
      const glint=c.createLinearGradient(0,y,334,y);glint.addColorStop(0,shade(.75,.11));
      glint.addColorStop(.35,shade(1,.47));glint.addColorStop(.64,shade(1,.24));glint.addColorStop(1,shade(.34));
      c.strokeStyle=glint;c.lineWidth=1.1;c.stroke(rim);c.restore();
    }
    cachedScreen={color,canvas};return canvas;
  }
  function addPhone(phone,g,state,parts,engine) {
    const {device,unit,bodyW:w,bodyH:h,bodyDepth:d}=g;
    const radius=device.corner*unit,bodyColor=hex(state.body,'#51323a');
    const metal=mat(bodyColor,.62,.31),bezel=mat('#111114',.1,.19);
    const round=.80*unit;
    polishFace(slab(phone,'机身 · 中框',contour(w-2*round,h-2*round,radius-round),metal,-d/2+round,d-2*round,round),w,h,.105);
    // The glass and anodized aluminum share a pigment, but different roughness.
    if(device.pro&&g.cam){
      const gap=2.65*unit,top=g.cam.y+g.cam.h+1.25*unit,bottom=g.h-gap;
      const glassH=bottom-top,glassW=g.w-2*gap;
      polishFace(slab(phone,'机背 · 同色玻璃',contour(glassW,glassH,g.r-gap),
        mat(bodyColor,.28,.35),d/2-.06,.10,.12,0,305-(top+bottom)/2),glassW,glassH,.25);
      const mark=device.rearMark;
      if(mark){
        const markW=mark.width*unit,markH=mark.height*unit;
        const pigment=mat('#ffffff',.48,.24,{map:texture(engine.getBackMark(bodyColor)),alphaTest:.45});
        flat(phone,'机背 · Apple 标志',contour(markW,markH,.01),pigment,d/2+.21,
          markW,markH,mark.x*unit-w/2,h/2-mark.y*unit);
      }
    }
    slab(phone,'前玻璃边缘',contour(w-1.35*unit,h-1.35*unit,radius-.68*unit),bezel,-d/2-.045,.04);
    const wallpaper=new T.MeshBasicMaterial({map:texture(screenArtwork(bodyColor)),toneMapped:false});
    const [screenW,screenH]=device.display.map(value=>value*unit);
    const screen=contour(screenW,screenH,radius-2.1*unit);
    if(device.notch){
      const [notchW,notchH]=device.notch.map(value=>value*unit);
      const cut=contour(notchW,notchH,notchH*.35);
      // The notch joins the upper edge of the active screen.
      const display=flat(phone,'屏幕玻璃与壁纸',screen,wallpaper,-d/2-.07,screenW,screenH);
      display.rotation.y=Math.PI;
      slab(phone,'屏幕 · 刘海',cut,bezel,-d/2-.16,.08,0,0,screenH/2-notchH/2);
    }else{
      const glass=flat(phone,'屏幕玻璃与壁纸',screen,wallpaper,-d/2-.07,screenW,screenH);
      glass.rotation.y=Math.PI;
      const [width,center,height]=device.island.map(value=>value*unit);
      slab(phone,'屏幕 · 前置感应器',contour(width,height,height/2),bezel,-d/2-.16,.08,0,0,h/2-center);
    }
    const socket=slab(phone,'USB-C 插座',contour(8.3*unit,2.4*unit,unit),bezel,0,.25,0,0,-h/2-.04);
    socket.rotation.x=-Math.PI/2;
    for(const button of g.sideButtons){
      const key=slab(phone,button.name,contour(button.length,button.width,button.width/2),
        button.camera?mat('#28282c',.24,.25):metal,0,Math.max(.08,button.protrusion),0,
        button.normalX*(w/2-(button.camera?.07:0)),button.y);
      key.quaternion.setFromRotationMatrix(sideMatrix(button.normalX));
    }
    const c=g.cam,plateTop=d/2+device.back.plateauRise*unit;
    if(c){
      const [x,y]=cc(c.x+c.w/2,c.y+c.h/2);
      const bevel=.44*unit;
      polishFace(slab(phone,'摄像头凸台',contour(c.w-2*bevel,c.h-2*bevel,c.r-bevel),metal,
        d/2+bevel,plateTop-d/2-2*bevel,bevel,x,y),c.w,c.h,.16);
      if(g.cameraSrc&&!g.coverHoles)parts.cameraFace=flat(phone,'镜头台贴画',contour(c.w,c.h,c.r),
        mat('#fff',0,1,{transparent:true}),plateTop+.08,c.w,c.h,x,y);
    }
    const glassTop=d/2+device.back.glassRise*unit;
    const barrel=mat(bodyColor,.78,.24),blackRing=mat('#1e1c20',.52,.25);
    g.lenses.forEach(({x,y,r},i)=>{
      const [cx,cy]=cc(x,y),tag='镜头 '+(i+1),tube=r*.042;
      cylinder(phone,tag+' · 镜筒',r,glassTop-plateTop-tube,barrel,cx,cy,(glassTop+plateTop-tube)/2);
      mesh(phone,tag+' · 切削金属环',new T.TorusGeometry(r-tube,tube,12,80),barrel,cx,cy,glassTop-tube);
      cylinder(phone,tag+' · 黑色密封环',r*.92,tube,blackRing,cx,cy,glassTop-tube);
      const shape=new T.Shape();shape.absarc(0,0,r*.836,0,2*Math.PI,false);
      const optics=mat('#ffffff',.04,.22,{map:texture(engine.getLensOptic(i)),envMapIntensity:.26});
      flat(phone,tag+' · 镀膜光学镜面',shape,optics,glassTop-.40*tube,r*1.672,r*1.672,cx,cy);
    });
    for(const sensor of g.sensors){
      const [x,y]=cc(sensor.x,sensor.y),z=g.external.includes(sensor)?d/2:plateTop;
      const flash=sensor.type==='flash';
      cylinder(phone,sensor.type,sensor.r,.24,mat(flash?'#d8d5cb':'#15151a',flash?.22:.10,flash?.28:.38),x,y,z+.1);
      if(flash){
        cylinder(phone,'闪光灯 · 菲涅尔透镜',sensor.r*.79,.06,mat('#e6e2d8',.09,.26),x,y,z+.24);
        cylinder(phone,'闪光灯 · 发光芯',sensor.r*.40,.05,mat('#d6c4a3',.14,.35),x,y,z+.29);
      }
    }
  }

  function addCase(group,g,state,parts) {
    const clear=state.base==='transparent',lightRim=!HEX.test(state.rim)||parseInt(state.rim.slice(1,3),16)>160;
    const roughness={matte:.72,soft:.64,holo:.26,pearl:.34,gloss:.23,clear:.18}[state.finish]??.36;
    const translucent=clear&&lightRim;
    const rimColor=new T.Color(hex(state.rim,clear?'#cdd0ce':hex(state.base,'#b4b4a9')));
    if(translucent)rimColor.multiplyScalar(.52);
    const shell=mat(rimColor,.06,roughness,{transparent:translucent,opacity:translucent?.32:1,depthWrite:!translucent});
    bumper(group,g,shell);
    const back=contour(g.w-1.6,g.h-1.6,g.r-.8),z=caseBack(g);
    const c=g.cam,o=g.cameraOpening;
    if(o)roundHole(back,o.w,o.h,o.r,...cc(o.x+o.w/2,o.y+o.h/2));
    for(const p of g.external)back.holes.push(circlePath(...cc(p.x,p.y),p.r+g.clearance));
    const pearlescent=state.finish==='holo'||state.finish==='pearl';
    const plateMat=mat(clear?(state.finish==='holo'?'#d3cced':'#edf0ee'):hex(state.base,'#cfccc2'),
      pearlescent?.19:.015,roughness,{transparent:clear,opacity:clear?.047:1,depthWrite:!clear});
    slab(group,'壳背 · 镂空保护面板',back,plateMat,g.bodyDepth/2+.12,z-g.bodyDepth/2-.12);
    const ink=flat(group,'DIY 印花',back,mat('#fff',0,Math.max(.34,roughness),{transparent:true,side:clear?T.DoubleSide:T.FrontSide,
      depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1}),z+.12,300,610);
    ink.renderOrder=3;
    if(o){
      const [x,y]=cc(o.x+o.w/2,o.y+o.h/2),guard=.42*g.unit;
      const lip=contour(o.w+guard*2,o.h+guard*2,o.r+guard);roundHole(lip,o.w,o.h,o.r);
      const lipMat=!state.cameraRim&&translucent?shell:mat(hex(state.cameraRim,hex(state.rim,'#999d99')),.17,roughness);
      slab(group,'相机防撞凸缘',lip,lipMat,z+.20,.65*g.unit-.40,.20,x,y);
      if(g.coverHoles){
        const shield=contour(c.w,c.h,c.r);
        const {cluster,circles}=g.coverHoles;
        const centreX=c.x+c.w/2,centreY=c.y+c.h/2;
        if(cluster)roundHole(shield,cluster.w,cluster.h,cluster.r,cluster.x+cluster.w/2-centreX,centreY-cluster.y-cluster.h/2);
        for(const p of circles)shield.holes.push(circlePath(p.x-centreX,centreY-p.y,p.r));
        const top=g.bodyDepth/2+g.device.back.plateauRise*g.unit+.22;
        slab(group,'镜头保护盖 · 独立孔位',shield,mat(hex(state.cameraCoverColor,hex(state.base,hex(state.body,'#d0d1ca')))),
          top,.50,0,x,y);
        if(g.cameraSrc)parts.cameraFace=flat(group,'镜头保护盖图案',shield,mat('#fff',0,1,{transparent:true}),top+.56,c.w,c.h,x,y);
      }
    }
    // The ordinary controls have raised covers. Camera Control is exposed
    // through the separate side opening, with its flush key on the phone.
    const keyFinish=translucent?mat(rimColor,.12,.29,{transparent:true,opacity:.50,depthWrite:false}):
      mat(new T.Color(hex(state.rim,'#838681')).multiplyScalar(.68),.12,.36);
    for(const button of g.sideButtons.filter(control=>!control.camera)){
      const key=slab(group,button.name,contour(button.length,button.width,button.width/2),
        keyFinish,0,button.protrusion,0,button.normalX*(g.w/2),button.y);
      key.quaternion.setFromRotationMatrix(sideMatrix(button.normalX));
    }
    return ink;
  }
  function sideMatrix(side) {
    // A Matrix4 is available from any Mesh; construct an orthonormal frame without a separate dependency.
    const m=new T.Group().matrix;
    m.makeBasis(new T.Vector3(0,1,0),new T.Vector3(0,0,side),new T.Vector3(side,0,0));return m;
  }

  async function addSolids(group,state,g) {
    for(const l of state.layers){
      if(l.hidden||!supported.includes(l.solid?.kind))continue;
      const s=l.solid,w=limit(finite(l.w,80),1,850),h=limit(finite(l.h,80),1,1000),d=limit(finite(s.depth,4),.3,36);
      const holder=new T.Group();holder.name=l.name||'立体配件';group.add(holder);
      const [x,y]=cc(l.x,l.y);holder.position.set(x,y,caseBack(g)+1.2+finite(s.lift,0));holder.rotation.z=-finite(l.rotation,0)*rad;
      const color=hex(s.color,'#9c9c92'),band=limit(finite(s.band,.14),.055,.90);
      const metal=mat(color,s.kind==='ribs'?.09:finite(s.metalness,.55),finite(s.roughness,.32));
      if(s.kind==='ribs'){
        const n=Math.round(limit(finite(s.count,14),3,45)),pitch=w/(n+1),rw=pitch*limit(band,.10,.70);
        for(let i=1;i<=n;i++){
          const x=-w/2+pitch*i,cornerGap=Math.max(0,20-(w/2-Math.abs(x)))*.8;
          slab(holder,'压纹 '+i,contour(Math.max(.9,rw),Math.max(3,h-cornerGap*2),rw*.48),metal,0,d,.20,x,0);
        }
        continue;
      }
      let shape;
      if(s.kind==='ring')shape=ringShape(w*.97,h*.97,band);
      else if(s.kind==='heart-ring'||s.kind==='heart-plate'){
        shape=heart(w,h);
        if(s.kind==='heart-ring')shape.holes.push(localPath(heart(w*(1-band),h*(1-band)),0,0));
      }else{
        const radius=finite(s.radius,.35);
        shape=contour(w*.93,h*.96,radius>=1?radius:Math.min(w,h)*limit(radius,.03,.49));
      }
      slab(holder,'配件主体',shape,metal,0,d,Math.min(1.05,d*.23));
      if(s.kind==='ring'){
        for(const [radiusFactor,tone] of [[.978,.66],[1-band+.012,1.16]]){
          const tint=new T.Color(color).multiplyScalar(tone);
          tint.setRGB(Math.min(1,tint.r),Math.min(1,tint.g),Math.min(1,tint.b));
          const cut=mesh(holder,'车削环缘',new T.TorusGeometry(1,.007,6,96),mat(tint,.78,.24),0,0,d+Math.min(1,d*.21));
          cut.scale.set(w*.485*radiusFactor,h*.485*radiusFactor,Math.min(w,h)*.34);
        }
      }
      if((s.faceArt||s.kind==='heart-plate')&&l.src){
        const top=flat(holder,'配件正面图案',shape,mat('#fff',.14,.39,{transparent:true,map:await picture(l.src,Math.max(128,Math.ceil(w*3)),Math.max(128,Math.ceil(h*3)))}),d+1.12,w,h);
        top.renderOrder=4;
      }
      if(s.hinge){
        const hingeY=-h*.464,hingeMat=mat(color,.73,.28);
        const hinge=mesh(holder,'铰链转轴',new T.CylinderGeometry(Math.max(2.5,d*.60),Math.max(2.5,d*.60),w*.22,32),hingeMat,0,hingeY,d*.78);
        hinge.rotation.z=Math.PI/2;
        for(const sign of [-1,1])slab(holder,'铰链接耳',contour(w*.055,Math.max(8,d*2),2),metal,.5,d*.86,.55,sign*w*.11,hingeY+2);
      }
    }
  }
  function freeTree(root) {
    const gs=new Set(),ms=new Set(),ts=new Set();root.traverse(o=>{
      if(o.geometry)gs.add(o.geometry);
      for(const m of (Array.isArray(o.material)?o.material:[o.material]).filter(Boolean)){
        ms.add(m);for(const value of Object.values(m))if(value?.isTexture)ts.add(value);
      }
    });gs.forEach(x=>x.dispose());ms.forEach(x=>x.dispose());ts.forEach(x=>x.dispose());
  }

  function studioLighting(scene,renderer) {
    // Reflect long softboxes in the rounded edges; keep them outside the editable model and its export.
    const studio=new T.Scene(),boxes=[];
    studio.background=new T.Color('#333235');
    for(const [x,y,z,w,h,intensity] of [[-5,3,3,2.8,7.6,5.8],[4,1,-2,1.45,6.6,4.6],[.8,5,1,4.1,1.4,3.1]]){
      const panel=new T.Mesh(new T.BoxGeometry(w,h,.04),new T.MeshBasicMaterial({color:new T.Color(intensity,intensity,intensity)}));
      panel.position.set(x,y,z);panel.lookAt(0,0,0);studio.add(panel);boxes.push(panel);
    }
    const filter=new T.PMREMGenerator(renderer);
    let reflection;
    try{reflection=filter.fromScene(studio,.025,.1,30,{size:128});}
    finally{filter.dispose();for(const box of boxes){box.geometry.dispose();box.material.dispose();}}
    scene.environment=reflection.texture;
    scene.add(new T.HemisphereLight(0xfff6f1,0xb4bbc9,1.05));
    for(const [color,power,x,y,z] of [[0xfff8f2,1.94,-5,7,8],[0xe9edf6,.91,5,2,-3],[0xfff7f0,.44,4,-2,4]]){
      const light=new T.DirectionalLight(color,power);light.position.set(x,y,z);scene.add(light);
    }
    return reflection;
  }

  async function construct(engine) {
    const state=engine.getState(),g=engine.getModelMetrics(state);
    const parts={};
    const root=new T.Group(),phone=new T.Group(),shell=new T.Group();
    root.name=g.device.name+' · DIY 手机壳';root.userData={device:g.device.name,millimetersPerUnit:1/g.unit};phone.name='手机';shell.name='手机壳';root.add(phone,shell);
    try{
      addPhone(phone,g,state,parts,engine);
      const ink=addCase(shell,g,state,parts);
      const jobs=[engine.exportSurface(state).then(surface=>{ink.material.map=texture(surface);ink.material.needsUpdate=true;}),addSolids(shell,state,g)];
      if(parts.cameraFace)jobs.push(picture(g.cameraSrc,Math.ceil(g.cam.w*3),Math.ceil(g.cam.h*3)).then(t=>{parts.cameraFace.material.map=t;parts.cameraFace.material.needsUpdate=true;}));
      if(window.CaseAccessoryMeshes)jobs.push(Promise.resolve(window.CaseAccessoryMeshes(T,state,g)).then(group=>{if(group?.isObject3D)shell.add(group);}));
      const failed=(await Promise.allSettled(jobs)).find(result=>result.status==='rejected');
      if(failed)throw failed.reason;
      return {root,phone,shell};
    }catch(e){freeTree(root);throw e;}
  }
  async function exportModel(root) {
    const clone=root.clone(true);clone.position.set(0,0,0);clone.rotation.set(0,0,0);clone.scale.setScalar(root.userData.millimetersPerUnit/1000);clone.updateMatrixWorld(true);
    const result=await new T.GLTFExporter().parseAsync(clone,{binary:true,onlyVisible:true,maxTextureSize:2048});
    return new Blob([result],{type:'model/gltf-binary'});
  }

  async function create(container,engine,{onViewChange,onUnavailable}={}) {
    if(!T?.WebGLRenderer)throw Error('三维模块未载入');
    let renderer;
    try{renderer=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'});}
    catch{throw Error('当前浏览器未能创建 WebGL 2 场景');}
    const scene=new T.Scene(),camera=new T.PerspectiveCamera(31,1,30,4900);
    let model;
    try{model=await construct(engine);}
    catch(e){renderer.dispose();renderer.forceContextLoss();throw e;}
    const {root,phone}=model;scene.add(root);
    let reflection;
    try{reflection=studioLighting(scene,renderer);}
    catch(e){freeTree(root);renderer.dispose();renderer.forceContextLoss();throw e;}
    renderer.setClearColor(0x000000,0);
    const cv=renderer.domElement;cv.style.cssText='position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none;cursor:grab;';
    if(getComputedStyle(container).position==='static')container.style.position='relative';
    cv.tabIndex=0;cv.setAttribute('aria-label','三维手机壳。拖动旋转，双指缩放和平移，Shift 拖动平移，方向键转动，Home 复位。');container.append(cv);
    const bbox=new T.Box3().setFromObject(root),extents=bbox.getSize(new T.Vector3()),center=bbox.getCenter(new T.Vector3());center.z=0;
    const rotatedCenter=new T.Vector3();
    let yaw=32,pitch=12,zoom=1,panX=0,panY=0,auto=false,disposed=false,lost=false,frame=0,prev=0,pending=true,installed=true;
    const pointers=new Map();let pinchDistance=0,mid=null,dragPan=false;
    const view=()=>({yaw,pitch,zoom,panX,panY});
    function draw(){
      if(disposed||lost)return;const w=Math.max(container.clientWidth,20),h=Math.max(container.clientHeight,20);
      const ratio=w/h,required=Math.max(716,extents.y*1.19,397/ratio,extents.x*1.2/ratio);
      camera.aspect=ratio;camera.position.set(0,0,required/(2*Math.tan(15.5*rad))/zoom);camera.updateProjectionMatrix();
      root.rotation.set(pitch*rad,yaw*rad,0,'XYZ');
      rotatedCenter.copy(center).applyQuaternion(root.quaternion);
      root.position.set(panX*required/h/zoom-rotatedCenter.x,-panY*required/h/zoom-rotatedCenter.y,0);
      renderer.render(scene,camera);pending=false;
    }
    function tick(time){
      frame=0;if(disposed||lost)return;
      if(auto&&!pointers.size&&prev){yaw=(yaw+Math.min(time-prev,50)*.019)%360;pending=true;onViewChange?.(view());}
      prev=time;if(pending)draw();if(auto)frame=requestAnimationFrame(tick);
    }
    function dirty(){pending=true;if(!frame&&!disposed&&!lost)frame=requestAnimationFrame(tick);}
    function changed(){yaw%=360;pitch%=360;zoom=limit(zoom,.55,2.8);panX=limit(panX,-container.clientWidth*.46,container.clientWidth*.46);panY=limit(panY,-container.clientHeight*.46,container.clientHeight*.46);dirty();onViewChange?.(view());}
    function reset(){yaw=32;pitch=12;zoom=1;panX=panY=0;changed();}
    const position=e=>({x:e.clientX,y:e.clientY});
    function pair(){const [a,b]=[...pointers.values()];return {d:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y)),x:(a.x+b.x)/2,y:(a.y+b.y)/2};}
    function down(e){
      if(![0,1,2].includes(e.button)||pointers.size>=2)return;
      if(!pointers.size)dragPan=e.button!==0 || e.shiftKey;
      cv.focus({preventScroll:true});cv.setPointerCapture(e.pointerId);pointers.set(e.pointerId,position(e));cv.style.cursor='grabbing';
      if(pointers.size===2){mid=pair();pinchDistance=mid.d;}e.preventDefault();
    }
    function move(e){
      const old=pointers.get(e.pointerId);if(!old)return;pointers.set(e.pointerId,position(e));
      if(pointers.size===2){const p=pair();zoom*=p.d/pinchDistance;panX+=p.x-mid.x;panY+=p.y-mid.y;mid=p;pinchDistance=p.d;}
      else if(dragPan){panX+=e.clientX-old.x;panY+=e.clientY-old.y;}
      else{yaw+=(e.clientX-old.x)*.54;pitch+=(e.clientY-old.y)*.54;}
      changed();e.preventDefault();
    }
    function up(e){pointers.delete(e.pointerId);if(!pointers.size)cv.style.cursor='grab';mid=null;}
    function wheel(e){e.preventDefault();zoom*=Math.exp(-limit(e.deltaY,-200,200)*.0018);changed();}
    function keys(e){
      if(e.shiftKey&&e.key.startsWith('Arrow')){
        if(e.key==='ArrowLeft')panX-=12;if(e.key==='ArrowRight')panX+=12;if(e.key==='ArrowUp')panY-=12;if(e.key==='ArrowDown')panY+=12;
        e.preventDefault();changed();return;
      }
      switch(e.key){case 'ArrowLeft':yaw-=12;break;case 'ArrowRight':yaw+=12;break;case 'ArrowUp':pitch-=12;break;case 'ArrowDown':pitch+=12;break;
        case '+':case '=':zoom*=1.12;break;case '-':zoom/=1.12;break;case 'Home':reset();e.preventDefault();return;default:return;}
      e.preventDefault();changed();
    }
    function contextLost(e){e.preventDefault();if(disposed)return;lost=true;onUnavailable?.(Error('WebGL 图形上下文已中断'));}
    cv.addEventListener('pointerdown',down);cv.addEventListener('pointermove',move);cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);cv.addEventListener('lostpointercapture',up);
    cv.addEventListener('wheel',wheel,{passive:false});cv.addEventListener('keydown',keys);cv.addEventListener('webglcontextlost',contextLost);
    cv.addEventListener('contextmenu',e=>e.preventDefault());
    function resize(){
      const w=Math.max(container.clientWidth,20),h=Math.max(container.clientHeight,20);
      const target=Math.max(1.35,Math.min(2,window.devicePixelRatio||1));
      renderer.setPixelRatio(Math.min(target,Math.sqrt(2300000/(w*h))));
      renderer.setSize(w,h,false);dirty();
    }
    const ro=new ResizeObserver(resize);ro.observe(container);resize();draw();changed();
    return {reset,setAngle(v){yaw=finite(v,0);changed();},setPitch(v){pitch=finite(v,0);changed();},
      zoomBy(f){zoom*=finite(f,1);changed();},setAuto(v){auto=Boolean(v);prev=0;dirty();},
      setInstalled(v){installed=Boolean(v);phone.visible=installed;dirty();},get installed(){return installed;},
      getView:view,exportGLB(){return exportModel(root);},
      dispose(){if(disposed)return;disposed=true;cancelAnimationFrame(frame);ro.disconnect();
        cv.removeEventListener('webglcontextlost',contextLost);freeTree(root);scene.environment=null;reflection.dispose();scene.clear();
        renderer.dispose();renderer.forceContextLoss();cv.remove();}
    };
  }
  window.Case3D={create,screenPreview:body=>screenArtwork(body).toDataURL(),async exportGLB(engine,{installed=true}={}){
    const {root,phone}=await construct(engine);phone.visible=installed;
    try{return await exportModel(root);}finally{freeTree(root);}
  }};
})();
