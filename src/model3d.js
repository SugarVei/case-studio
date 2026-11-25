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
  const BACK=17;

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
    const geo=new T.ExtrudeGeometry(shape,{depth,bevelEnabled:bevel>0,bevelThickness:bevel,bevelSize:bevel,bevelSegments:3,curveSegments:name==='配件主体'?28:12,steps:1});
    return mesh(parent,name,geo,material,x,y,z);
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
  function weaveNormal(surface) {
    const tile=document.createElement('canvas');tile.width=450;tile.height=915;
    const ctx=tile.getContext('2d');ctx.drawImage(surface,0,0,tile.width,tile.height);
    const data=ctx.getImageData(0,0,tile.width,tile.height),src=data.data,n=tile.width*tile.height,light=new Uint8Array(n);
    for(let j=0;j<n;j++){const i=j*4;light[j]=(src[i]*.23+src[i+1]*.64+src[i+2]*.13)*src[i+3]/255;}
    for(let y=0;y<tile.height;y++)for(let x=0;x<tile.width;x++){
      const j=y*tile.width+x,i=j*4,dx=(light[j+(x<tile.width-1?1:0)]-light[j-(x?1:0)])*.012;
      const dy=(light[j+(y<tile.height-1?tile.width:0)]-light[j-(y?tile.width:0)])*.012,inv=1/Math.hypot(dx,dy,1);
      src[i]=(1-dx*inv)*127.5;src[i+1]=(1+dy*inv)*127.5;src[i+2]=(1+inv)*127.5;src[i+3]=255;
    }
    ctx.putImageData(data,0,0);return new T.CanvasTexture(tile);
  }
  async function picture(src,w,h) {
    const img=new Image();img.src=src;await img.decode();
    const c=document.createElement('canvas');c.width=w;c.height=h;const ctx=c.getContext('2d');
    const f=Math.max(w/img.naturalWidth,h/img.naturalHeight),dw=img.naturalWidth*f,dh=img.naturalHeight*f;
    ctx.drawImage(img,(w-dw)/2,(h-dh)/2,dw,dh);return texture(c);
  }
  function cameraDetails(g) {
    const c=g.cam,r=c.lensRadius,x=c.x+(g.pro?37:c.w/2),midX=c.x+c.w/2,midY=c.y+c.h/2;
    const sensors=[{type:'flash',x:g.pro?c.x+c.w-23:c.x+c.w+11,y:g.pro?c.y+25:c.y+c.h*.47,r:7.3}];
    if(g.pro)sensors.push({type:'lidar',x:c.x+c.w-23,y:c.y+c.h-22,r:7.2},{type:'mic',x:c.x+c.w-35,y:c.y+c.h*.52,r:2.1});
    const lenses=[{x,y:c.y+c.h*.27,r},{x,y:c.y+c.h*.73,r}];
    if(g.pro)lenses.push({x:x+r*1.94,y:midY,r});
    return {c,r,midX,midY,lenses,sensors};
  }
  // The USB-C opening and grille holes go through a separate bottom wall of the bumper.
  function bumper(group,g,material) {
    const {w,h,r}=g,gate=91,thick=5.1;
    function rail(w,h,r) {
      const x=w/2,y=h/2,p=new T.Path();p.moveTo(gate,-y);p.lineTo(x-r,-y);p.absarc(x-r,-y+r,r,-Math.PI/2,0,false);
      p.lineTo(x,y-r);p.absarc(x-r,y-r,r,0,Math.PI/2,false);p.lineTo(-x+r,y);
      p.absarc(-x+r,y-r,r,Math.PI/2,Math.PI,false);p.lineTo(-x,-y+r);p.absarc(-x+r,-y+r,r,Math.PI,Math.PI*1.5,false);
      p.lineTo(-gate,-y);return p.getPoints(10);
    }
    const shell=new T.Shape([...rail(w,h,r),...rail(w-thick*2,h-thick*2,r-thick).reverse()]);shell.closePath();
    slab(group,'保护壳 · 环形侧壁',shell,material,-17,33,1.1);
    const bottom=contour(gate*2+.4,32.6,1);
    roundHole(bottom,42,13.6,6.15,0,-1.5);
    for(const side of [-1,1])for(let i=0;i<5;i++) bottom.holes.push(circlePath(side*(33+8*i),-1.5,2.65));
    const wall=slab(group,'底边 · 贯穿接口与扬声器孔',bottom,material,0,thick,.45,0,-h/2+thick);wall.rotation.x=Math.PI/2;
  }
  function screenTexture() {
    const canvas=document.createElement('canvas');canvas.width=420;canvas.height=860;
    const c=canvas.getContext('2d'),bg=c.createLinearGradient(40,15,340,830);
    bg.addColorStop(0,'#222936');bg.addColorStop(.42,'#151b26');bg.addColorStop(1,'#070b15');c.fillStyle=bg;c.fillRect(0,0,420,860);
    c.save();c.translate(278,362);c.rotate(-.41);c.scale(.86,1);
    for(const [x,y,r,outer,inner] of [[-163,60,267,'#5b7c87','#152437'],[234,390,482,'#766e93','#20243a'],[410,280,437,'#495b7d','#1e233a']]){
      const f=c.createRadialGradient(x-r*.1,y-r*.12,r*.4,x,y,r);
      f.addColorStop(0,inner);f.addColorStop(.83,inner);f.addColorStop(.987,outer);f.addColorStop(1,'#adb2be');c.fillStyle=f;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();
    }c.restore();return texture(canvas);
  }
  function addPhone(phone,g,state,parts) {
    const metal=mat(hex(state.body,'#cbc7b9'),.48,.32);
    slab(phone,'机身 · 中框',contour(g.w-10.7,g.h-10.7,g.r-5.4),metal,-14.4,26.1,1.5);
    slab(phone,'机身 · 后盖',contour(g.w-14,g.h-14,g.r-7),mat(hex(state.body,'#d4d2cb'),.15,.36),12.1,1.2,.5);
    const bezel=mat('#080a0d',.26,.18);
    slab(phone,'屏幕黑边',contour(g.w-11.3,g.h-11.3,g.r-5.7),bezel,-16.2,1.9,.55);
    const display=flat(phone,'屏幕玻璃与壁纸',contour(g.w-22,g.h-23,g.r-11),mat('#ffffff',.04,.25,{map:screenTexture()}),-16.8,g.w-22,g.h-23);
    display.rotation.y=Math.PI;
    const pill=slab(phone,'屏幕 · 前置感应器',contour(78,17,8.3),bezel,-17.15,.35,.24,0,g.h/2-35);
    cylinder(phone,'屏幕前镜头',4.3,.65,mat('#121f35',.48,.17),27,pill.position.y,-17.23);
    // A recessed dark socket is visible behind the shell's real cutout.
    const socket=slab(phone,'USB-C 插座',contour(35,9.5,4.3),bezel,0,.55,.25,0,-g.h/2+5.1);
    socket.rotation.x=Math.PI/2;
    const tongue=slab(phone,'USB-C 内舌片',contour(23,2.3,.8),mat('#8c9395',.65,.31),0,.58,.16,0,-g.h/2+4.8);
    tongue.rotation.x=Math.PI/2;
    const {c,midX,midY,lenses,sensors}=parts,[ix,iy]=cc(midX,midY);
    slab(phone,'摄像头凸台',contour(c.w-4.3,c.h-4.3,c.r-2),metal,12.6,8.3,1.15,ix,iy);
    if(g.cameraSrc && !(g.pro&&['individual','cluster'].includes(state.cameraLayout)))parts.cameraFace=flat(phone,'镜头台贴画',contour(c.w-5.2,c.h-5.2,c.r-2.7),mat('#fff',.12,.45,{transparent:true}),22.19,c.w,c.h,ix,iy);
    const barrel=mat('#363b43',.72,.26),bright=mat('#87919f',.85,.22),pupil=mat('#05080f',.12,.24);
    const glass=mat('#253c5c',.44,.10,{transparent:true,opacity:.32});
    lenses.forEach(({x,y,r},i)=>{
      const [cx,cy]=cc(x,y),tag='镜头 '+(i+1);
      cylinder(phone,tag+' · 底座',r+1,7.6,barrel,cx,cy,24.0);cylinder(phone,tag+' · 金属圈',r,4.3,bright,cx,cy,29.3);
      cylinder(phone,tag+' · 消光内壁',r*.93,3.3,barrel,cx,cy,30.8);cylinder(phone,tag+' · 玻璃底层',r*.84,.85,pupil,cx,cy,32.45);
      cylinder(phone,tag+' · 光学膜',r*.61,.6,mat('#172439',.50,.19),cx,cy,33.0);
      cylinder(phone,tag+' · 光圈',r*.38,.4,pupil,cx,cy,33.4);
      const lens=mesh(phone,tag+' · 凸透镜',new T.SphereGeometry(r*.81,40,14,0,2*Math.PI,0,Math.PI/2),glass,cx,cy,33.55);
      lens.rotation.x=Math.PI/2;lens.scale.y=.085;
    });
    sensors.forEach(s=>{
      const [x,y]=cc(s.x,s.y),z=!g.pro&&s.type==='flash'?18.6:22.6;
      cylinder(phone,s.type+' 边框',s.r,1.4,bright,x,y,z);
      cylinder(phone,s.type+' 表面',s.r*.84,.9,mat(s.type==='flash'?'#f5ebc8':s.type==='mic'?'#242526':'#23272a',.12,.31),x,y,z+.8);
    });
  }

  function addCase(group,g,state,parts) {
    const clear=state.base==='transparent',lightRim=!state.rim||parseInt(state.rim.slice(1,3),16)>160;
    const shell=mat(hex(state.rim,clear?'#d1d8d8':hex(state.base,'#b4b4a9')),.26,.29,{transparent:clear&&lightRim,opacity:clear&&lightRim?.66:1});
    bumper(group,g,shell);
    const back=contour(g.w-3.6,g.h-3.6,g.r-1.8);
    const {c,midX,midY,lenses,sensors}=parts,[ix,iy]=cc(midX,midY);
    roundHole(back,c.w,c.h,c.r,ix,iy);
    if(!g.pro){const f=sensors[0],[x,y]=cc(f.x,f.y);back.holes.push(circlePath(x,y,f.r+.6));}
    const rough=({gloss:.22,clear:.17,matte:.71,soft:.64,holo:.26,pearl:.31})[state.finish]||.44;
    const plateMat=mat(clear?'#e2eaeb':hex(state.base,'#cfccc2'),clear?.025:state.finish==='pearl'?.26:.12,rough,{transparent:clear,opacity:clear?.23:1,depthWrite:!clear});
    slab(group,'壳背 · 镂空保护面板',back,plateMat,14.4,2.8,.5);
    const ink=flat(group,'DIY 印花',back,mat('#ffffff',.015,rough,{transparent:true,side:clear?T.DoubleSide:T.FrontSide,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1}),BACK+.85,300,610);
    ink.renderOrder=3;
    const lip=contour(c.w+.6,c.h+.6,c.r+.4);roundHole(lip,c.w-4.2,c.h-4.2,c.r-2.1);
    slab(group,'相机防撞凸缘',lip,mat(hex(state.cameraRim,hex(state.rim,'#a9ada9')),.55,.27),16.8,7.1,.45,ix,iy);
    if(g.pro&&['individual','cluster'].includes(state.cameraLayout)) {
      const shield=contour(c.w-4.6,c.h-4.6,c.r-2.4),{r}=lenses[0];
      if(state.cameraLayout==='cluster'){
        const x=lenses[0].x+r*.97-midX,y=midY-(lenses[0].y+lenses[1].y)/2;
        roundHole(shield,r*3.94+6,lenses[1].y-lenses[0].y+r*2+6,14,x,y);
      }else lenses.forEach(v=>shield.holes.push(circlePath(v.x-midX,midY-v.y,v.r+2)));
      sensors.forEach(v=>shield.holes.push(circlePath(v.x-midX,midY-v.y,v.r+1.1)));
      slab(group,'镜头保护盖 · 独立孔位',shield,mat(hex(state.cameraCoverColor,hex(state.base,hex(state.body,'#d0d1ca'))),.25,.39),22.2,1.4,.19,ix,iy);
      if(g.cameraSrc)parts.cameraFace=flat(group,'镜头保护盖图案',shield,mat('#fff',.10,.46,{transparent:true}),23.86,c.w,c.h,ix,iy);
    }
    // Side control caps retain their actual dimensions and are visibly raised above the bumper.
    for(const [side,y,len,name] of [[-1,156,19,'操作按钮'],[-1,93,47,'音量加'],[-1,35,47,'音量减'],[1,60,66,'侧边按钮']]){
      const key=slab(group,name,contour(len,10.5,4.8),mat(hex(state.rim,'#888c8d'),.50,.34),0,2.3,.65,side*(g.w/2+.4),y);
      // local X points up the side, local Z points away from the case.
      key.quaternion.setFromRotationMatrix(sideMatrix(side));
    }
    return ink;
  }
  function sideMatrix(side) {
    // A Matrix4 is available from any Mesh; construct an orthonormal frame without a separate dependency.
    const m=new T.Group().matrix;
    m.makeBasis(new T.Vector3(0,1,0),new T.Vector3(0,0,side),new T.Vector3(side,0,0));return m;
  }

  async function addSolids(group,state) {
    for(const l of state.layers){
      if(l.hidden||!supported.includes(l.solid?.kind))continue;
      const s=l.solid,w=limit(finite(l.w,80),1,850),h=limit(finite(l.h,80),1,1000),d=limit(finite(s.depth,4),.3,36);
      const holder=new T.Group();holder.name=l.name||'立体配件';group.add(holder);
      const [x,y]=cc(l.x,l.y);holder.position.set(x,y,BACK+1.2+finite(s.lift,0));holder.rotation.z=-finite(l.rotation,0)*rad;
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

  async function construct(engine) {
    const state=engine.getState(),g=engine.getModelMetrics(state),parts=cameraDetails(g);
    const root=new T.Group(),phone=new T.Group(),shell=new T.Group();
    root.name='iPhone '+state.series+' '+state.variant+' · DIY 手机壳';phone.name='手机';shell.name='手机壳';root.add(phone,shell);
    try{
      addPhone(phone,g,state,parts);
      const ink=addCase(shell,g,state,parts);
      const jobs=[engine.exportSurface(state).then(surface=>{ink.material.map=texture(surface);ink.material.needsUpdate=true;}),addSolids(shell,state)];
      const woven=state.layers.filter(l=>!l.hidden&&/提花织纹|编织肌理/.test(l.name||''));
      if(woven.length)jobs.push(engine.exportSurface({...state,layers:woven}).then(surface=>{
        ink.geometry.computeTangents();ink.material.normalMap=weaveNormal(surface);ink.material.normalScale.set(.44,.44);ink.material.needsUpdate=true;
      }));
      if(parts.cameraFace)jobs.push(picture(g.cameraSrc,Math.ceil(parts.c.w*3),Math.ceil(parts.c.h*3)).then(t=>{parts.cameraFace.material.map=t;parts.cameraFace.material.needsUpdate=true;}));
      if(window.CaseAccessoryMeshes)jobs.push(Promise.resolve(window.CaseAccessoryMeshes(T,state,g)).then(group=>{if(group?.isObject3D)shell.add(group);}));
      await Promise.all(jobs);return {root,phone,shell};
    }catch(e){freeTree(root);throw e;}
  }
  async function exportModel(root) {
    const clone=root.clone(true);clone.position.set(0,0,0);clone.rotation.set(0,0,0);clone.scale.setScalar(.00025);clone.updateMatrixWorld(true);
    const result=await new T.GLTFExporter().parseAsync(clone,{binary:true,onlyVisible:true,maxTextureSize:2048});
    return new Blob([result],{type:'model/gltf-binary'});
  }

  async function create(container,engine,{onViewChange,onUnavailable}={}) {
    if(!T?.WebGLRenderer)throw Error('三维模块未载入');
    let renderer;
    try{renderer=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'});}
    catch{throw Error('当前浏览器未能创建 WebGL 2 场景');}
    const scene=new T.Scene(),camera=new T.PerspectiveCamera(31,1,30,4900);
    const pmrem=new T.PMREMGenerator(renderer),room=new T.RoomEnvironment();
    let env,model;
    try{env=pmrem.fromScene(room,.04);scene.environment=env.texture;scene.environmentIntensity=.72;model=await construct(engine);}
    catch(e){env?.dispose();renderer.dispose();renderer.forceContextLoss();throw e;}
    finally{pmrem.dispose();room.dispose();}
    const {root,phone}=model;scene.add(root);
    scene.add(new T.HemisphereLight(0xffffff,0xb1abb0,.86));
    const key=new T.DirectionalLight(0xfffcf3,1.36);key.position.set(-300,550,660);scene.add(key);
    key.castShadow=true;key.shadow.mapSize.set(1024,1024);
    Object.assign(key.shadow.camera,{left:-390,right:390,top:390,bottom:-390,near:50,far:1550});key.shadow.camera.updateProjectionMatrix();
    key.shadow.bias=-.00015;key.shadow.normalBias=.3;
    renderer.shadowMap.enabled=true;
    root.traverse(o=>{if(o.isMesh){o.receiveShadow=true;o.castShadow=!o.material.transparent;}});
    const rim=new T.DirectionalLight(0xc6d6ec,.65);rim.position.set(430,-35,-300);scene.add(rim);
    renderer.setPixelRatio(Math.min(2,window.devicePixelRatio||1));renderer.setClearColor(0x000000,0);
    const cv=renderer.domElement;cv.style.cssText='position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none;cursor:grab;';
    if(getComputedStyle(container).position==='static')container.style.position='relative';
    cv.tabIndex=0;cv.setAttribute('aria-label','三维手机壳。拖动旋转，双指缩放和平移，Shift 拖动平移，方向键转动，Home 复位。');container.append(cv);
    const bbox=new T.Box3().setFromObject(root),extents=bbox.getSize(new T.Vector3()),center=bbox.getCenter(new T.Vector3());center.z=0;
    const rotatedCenter=new T.Vector3();
    let yaw=-22,pitch=10,zoom=1,panX=0,panY=0,auto=false,disposed=false,lost=false,frame=0,prev=0,pending=true,installed=true;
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
    function reset(){yaw=-22;pitch=10;zoom=1;panX=panY=0;changed();}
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
    function resize(){renderer.setSize(Math.max(container.clientWidth,20),Math.max(container.clientHeight,20),false);dirty();}
    const ro=new ResizeObserver(resize);ro.observe(container);resize();draw();changed();
    return {reset,setAngle(v){yaw=finite(v,0);changed();},setPitch(v){pitch=finite(v,0);changed();},
      zoomBy(f){zoom*=finite(f,1);changed();},setAuto(v){auto=Boolean(v);prev=0;dirty();},
      setInstalled(v){installed=Boolean(v);phone.visible=installed;dirty();},get installed(){return installed;},
      getView:view,exportGLB(){return exportModel(root);},
      dispose(){if(disposed)return;disposed=true;cancelAnimationFrame(frame);ro.disconnect();
        cv.removeEventListener('webglcontextlost',contextLost);freeTree(root);key.shadow.dispose();env.dispose();scene.clear();
        renderer.dispose();renderer.forceContextLoss();cv.remove();}
    };
  }
  window.Case3D={create,async exportGLB(engine,{installed=true}={}){
    const {root,phone}=await construct(engine);phone.visible=installed;
    try{return await exportModel(root);}finally{freeTree(root);}
  }};
})();
