(() => {
 'use strict';
 const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
 const P={
 cube:'M12 2 3 7v10l9 5 9-5V7z M3.5 7.4l8.5 4.8 8.5-4.8 M12 12v10 M7.4 4.7l9 5',
 folder:'M3 7V5a1 1 0 0 1 1-1h5l2 3h9a1 1 0 0 1 1 1v11H3z',save:'M3 3h15l3 3v15H3z M7 3v6h9V3 M7 21v-8h10v8',help:'M12 22a10 10 0 1 0 0-20 10 10 0 1 0 0 20 M9 9a3 3 0 0 1 6 0c0 2-3 2-3 5 M12 17h.01',
 scan:'M3 8V4h5 M16 4h5v4 M21 16v4h-5 M8 20H3v-4 M8 9h8v6H8z',eye:'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',download:'M12 3v12 M7 10l5 5 5-5 M4 16v4h16v-4',
 cursor:'M5 3l14 10-7 1-3 7z',pen:'M3 21l5-1L21 7l-4-4L4 16z M14 6l4 4',eraser:'M3 14l10-11 8 8-10 10H9z M7 10l8 8 M11 21h11',ruler:'M3 16L16 3l5 5L8 21z M13 6l3 3 M10 9l2 2 M7 12l3 3',
 undo:'M8 5L3 10l5 5 M3 10h11a6 6 0 0 1 0 12',redo:'M16 5l5 5-5 5 M21 10H10a6 6 0 0 0 0 12',minus:'M5 12h14',plus:'M12 5v14 M5 12h14',
 file:'M5 3h10l4 4v14H5z M14 3v5h5 M8 12h8 M8 16h6',edit:'M4 20l4-1L19 8l-3-3L5 16z',cloud:'M6 18a4.5 4.5 0 0 1-1-9 7 7 0 0 1 13-1 5 5 0 0 1 0 10 M8 14l3 3 5-6',
 sliders:'M4 6h7m4 0h5 M4 12h2m4 0h10 M4 18h9m4 0h3 M11 3v6 M7 9v6 M14 15v6',panels:'M3 4h11v14H3z M17 7h4v14H7v-1 M6 13l2-3 3 4',
 phone:'M8 2h8q3 0 3 3v14q0 3-3 3H8q-3 0-3-3V5q0-3 3-3z M8 6h1 M10 18h4',
 photo:'M3 4h18v16H3z M3 17l6-6 4 4 3-3 5 5 M15 8h.05',sticker:'M20 13V7a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v10a4 4 0 0 0 4 4h6z M13 21v-4a4 4 0 0 1 4-4h3 M7 9h.05 M12 9h.05 M7 12q2 2 4 0',shapes:'M8 3l5 8H3z M13 14h8v7h-8z M10 17a4 4 0 1 1-8 0 4 4 0 1 1 8 0',type:'M3 5h18 M12 5v15 M8 20h8 M3 5v3 M21 5v3',brush:'M9 14l8-11 4 3-9 10z M10 15c-5-2-4 4-8 5 7 3 12-1 8-5z',
 upload:'M12 16V3 M7 8l5-5 5 5 M3 15v6h18v-6',check:'M4 12l5 5L20 6',circle:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0',square:'M3 3h18v18H3z',heart:'M12 21S2 14 2 8a5 5 0 0 1 10-1 5 5 0 0 1 10 1c0 6-10 13-10 13z',star:'M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z',triangle:'M12 3l10 18H2z',diamond:'M12 2l10 10-10 10L2 12z',line:'M3 21L21 3',copy:'M8 8h13v13H8z M16 5V3H3v13h2',up:'M12 20V4 M6 10l6-6 6 6',down:'M12 4v16 M6 14l6 6 6-6',trash:'M3 6h18 M9 6V3h6v3 M6 6l1 15h10l1-15 M10 10v7 M14 10v7',layers:'M12 3l10 5-10 5L2 8z M2 12l10 5 10-5 M2 16l10 5 10-5'
 };
 const ic=n=>'<i aria-hidden="true" data-icon="'+n+'"></i>';
 function icons(node=document){node.querySelectorAll('i[data-icon]:empty').forEach(i=>{const n=i.dataset.icon;i.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="'+(P[n]||P.square)+'"/></svg>';});}
 const esc=t=>String(t??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
 const tabs=[['case','phone','壳体'],['photo','photo','照片'],['sticker','sticker','贴纸'],['shape','shapes','形状'],['text','type','文字'],['brush','brush','画笔']];
 const masks={rect:'原图',circle:'圆形',heart:'爱心',star:'星形',polaroid:'拍立得'},shapes={circle:'圆形',square:'方形',heart:'爱心',star:'星形',triangle:'三角',diamond:'菱形',line:'直线'};
 const brushes={pen:'钢笔',pencil:'铅笔',marker:'荧光笔',ruler:'标尺',eraser:'橡皮擦'};
 const finishes={gloss:'亮面',matte:'磨砂',clear:'透明',holo:'镭射',pearl:'珠光',soft:'亲肤'};
 const bases=[['transparent','透明'],['#f7f2df','奶油白'],['#f2c7bf','贝壳粉'],['#cf7956','陶土橙'],['#b4c3a4','鼠尾草绿'],['#aabdc9','雾蓝'],['#353935','炭黑']];
 const bodies=[['#e2decd','暖银'],['#c9ced0','冷银'],['#586981','深蓝'],['#d4875b','落日橙'],['#474a47','石墨']];
 const pro18Bodies=[['#51323a','勃艮第红'],['#a8b5c5','冰川蓝'],['#c9c8c5','银色'],['#38383a','黑色']];
 const bodyPalette=series=>series==='18'?pro18Bodies:bodies;
 const colorName=(list,value)=>list.find(([hex])=>hex.toLowerCase()===String(value).toLowerCase())?.[1]||'自定义';
 let tab='case',photoMode='sticker',photoMask='rect',brushKind='pen',shapeColor='#df8666',strokeColor='#594c40',font='sans',wordColor='#34372d',textValue='',stickerCategory='全部',zoom=100,lib,boot=true,queued=false,pendingUpload=null,toastTimer;
 const art=window.CaseArt, title=$('#title'), options=$('#options');
 const postCases=(window.PostCases||[]).slice().sort((a,b)=>a.sourcePhotos[0]-b.sourcePhotos[0]);
 const allTemplates=[...postCases,...art.templates];
 let collection=postCases.length?'post':'paper';
 const typePresets={heading:{size:38,font:'sans',bold:true},sub:{size:32,font:'serif',bold:false},body:{size:27,font:'sans',bold:false},mono:{size:25,font:'mono',bold:false}};
 const lettering={size:27,bold:false,italic:false,underline:false,strike:false,align:'center'};
 const notify=msg=>{const t=$('#toast');t.textContent=msg;t.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove('show'),2700);};
 const engine=new CaseEngine($('#phone'),{onChange(){refreshSoon();if(!boot)lib?.autosave();},onSelect(){refreshSoon();},onNotice:notify});
 function refreshSoon(){if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;refresh();});}
 const state=()=>engine.state, sel=()=>engine.selected;
 function styledCase(t,series){
  const model=t?.layers?t:{};
  return {base:model.base||'transparent',body:model.body||bodyPalette(series)[0][0],finish:model.finish||'gloss',rim:model.rim||null,cameraRim:model.cameraRim||null,cameraArt:model.cameraArt||null,cameraCoverColor:model.cameraCoverColor||null,cameraLayout:model.cameraLayout||null,cameraScaleY:model.cameraScaleY||1,charm:model.charm||null,archiveTemplateId:model.id||null};
 }
 function designLayers(t){return !t?[]:t.layers?t.layers.map((layer,i)=>({...layer,id:t.id+'-'+i,templateId:t.id})):[templateLayer(t)];}
 function newState(t,series='18',variant='Pro'){return {series,variant,...styledCase(t,series),layers:designLayers(t)};}
 function templateLayer(t){return {id:'template-'+t.id,name:t.name,templateId:t.id,type:'image',src:t.src,x:150,y:365,w:249,h:395,rotation:0,mask:'rect'};}
 const getName=()=>title.value.trim()||'未命名设计';
 const titleMeasure=document.createElement('canvas').getContext('2d');
 function fitName(){
  const style=getComputedStyle(title);
  titleMeasure.font=style.fontWeight+' '+style.fontSize+' '+style.fontFamily;
  title.style.width=Math.ceil(titleMeasure.measureText(title.value||'未命名设计').width+3)+'px';
 }
 const setName=v=>{title.value=v;fitName();};
 const panelTitles={case:'机型与壳体',photo:'照片与相框',sticker:'贴纸素材',shape:'基础图形',text:'文字排版',brush:'绘图工具',layers:'图层'};
 const compact=matchMedia('(max-width:1000px)'),wideMenu=matchMedia('(min-width:1061px)');
 const menu=$('#fileMenu'),gallery=$('#inspirations');
 let panelOpener,galleryOpener;
 let previewMode=false,disposePreview=null,restorePanel=false;
 let artboardScroll={left:0,top:0};
 const board=$('#editorStage'),previewStage=$('#previewStage');
 function showPanel(open,opener){
  if(opener)panelOpener=opener;
  document.body.classList.toggle('panel-open',open);
  const visible=!compact.matches||open;
  $('#inspector').inert=previewMode||!visible;
  $('#inspectorToggle').setAttribute('aria-expanded',String(!previewMode&&visible));
  $('#closeInspector').setAttribute('aria-expanded',String(visible));
 }
 function closePanel(){
  showPanel(false);
  (panelOpener?.isConnected?panelOpener:$('#inspectorToggle')).focus({preventScroll:true});
 }
 compact.addEventListener('change',()=>showPanel(false));
 showPanel(false);
 function syncMenu(){menu.open=wideMenu.matches;}
 wideMenu.addEventListener('change',syncMenu);
 syncMenu();
 document.addEventListener('click',e=>{
  if(wideMenu.matches||!menu.open)return;
  if(menu.contains(e.target)&&e.target.closest('button')){
   menu.open=false;menu.querySelector('summary').focus({preventScroll:true});
  }else if(!menu.contains(e.target))menu.open=false;
 },true);
 document.addEventListener('keydown',e=>{
  if(e.key!=='Escape'||e.defaultPrevented||document.querySelector('dialog[open]'))return;
  if(menu.open&&!wideMenu.matches){menu.open=false;menu.querySelector('summary').focus();e.preventDefault();}
  else if(previewMode){setPreviewMode(false);$('#mode2d').focus({preventScroll:true});e.preventDefault();}
  else if(compact.matches&&document.body.classList.contains('panel-open')){closePanel();e.preventDefault();}
 });
 function switchTab(next,opener){
  tab=next;
  engine.setTool(next==='brush'?brushKind:'select');
  if(opener)showPanel(true,opener);
  refresh();
 }
 $('#tabs').setAttribute('role','group');
 options.removeAttribute('role');
 $('#tabs').innerHTML=tabs.map(([key,icon,name])=>'<button type="button" class="tooltab" id="tab-'+key+'" aria-controls="inspector" data-tab="'+key+'">'+ic(icon)+'<span>'+name+'</span></button>').join('');
 const paperThumbs=new Map(),pendingThumbs=new Set();
 function thumbFor(t){
  if(t.layers)return window.CaseThumbs?.[t.id]||t.thumb||t.layers.find(l=>l.src)?.src||t.src;
  if(!paperThumbs.has(t.id)&&!pendingThumbs.has(t.id)){
   pendingThumbs.add(t.id);
   engine.exportPNG('mock',newState(t),.6).then(url=>{
    paperThumbs.set(t.id,url);
    const image=$('#templates [data-template="'+CSS.escape(t.id)+'"] img');
    if(image)image.src=url;
    if(currentTemplate(state())?.id===t.id)refreshSoon();
   }).catch(()=>{
    paperThumbs.set(t.id,t.thumb||t.src);
   }).finally(()=>pendingThumbs.delete(t.id));
  }
  return paperThumbs.get(t.id)||t.thumb||t.src;
 }
 function currentTemplate(s){return allTemplates.find(t=>t.id===(s.archiveTemplateId||s.layers.find(l=>l.templateId)?.templateId));}
 function drawGallery(){
  $('#collections').innerHTML=postCases.length?[['post','帖子同款',postCases.length],['paper','原创纸艺',art.templates.length]].map(([key,name,count])=>'<button type="button" class="opt '+(key===collection?'on':'')+'" data-collection="'+key+'" aria-pressed="'+(key===collection)+'">'+name+' · '+count+'</button>').join(''):'';
  $('#templates').innerHTML=(collection==='post'?postCases:art.templates).map(t=>{
   const source=t.sourcePhotos?'<small>原图 '+t.sourcePhotos.map(n=>String(n).padStart(2,'0')).join(' / ')+'</small>':'';
   return '<button type="button" class="tpl '+(t.layers?'case-template':'paper-template')+'" aria-label="应用模板：'+esc(t.name)+'" data-template="'+t.id+'"><span class="tpl-image"><img class="tpl-art" alt="" src="'+esc(thumbFor(t))+'"></span><span class="tpl-label">'+esc(t.name)+source+'</span>'+ic('plus')+'</button>';
  }).join('');
  markGallery();
 }
 function markGallery(){
  const id=currentTemplate(state())?.id;
  $$('#templates [data-template]').forEach(b=>{
   const active=b.dataset.template===id;
   b.classList.toggle('active',active);
   if(b.getAttribute('aria-pressed')===String(active))return;
   b.setAttribute('aria-pressed',String(active));
   const icon=b.lastElementChild;icon.dataset.icon=active?'check':'plus';icon.replaceChildren();
  });
  icons(gallery);
 }
 function openGallery(opener){
  galleryOpener=opener;
  const t=currentTemplate(state());
  if(t)collection=t.layers?'post':'paper';
  drawGallery();$('#templateTool').setAttribute('aria-expanded','true');
  gallery.showModal();$('#closeTemplates').focus({preventScroll:true});
 }
 gallery.addEventListener('close',()=>{
  $('#templateTool').setAttribute('aria-expanded','false');
  const opener=galleryOpener?.isConnected?galleryOpener:galleryOpener?.dataset.act==='templates'&&options.querySelector('[data-act="templates"]');
  (opener||$('#templateTool')).focus({preventScroll:true});
 });
 gallery.addEventListener('click',e=>{if(e.target===gallery){
  const r=gallery.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)gallery.close();
 }});
 function field(name,content,aside=''){return '<div class="field"><div class="fieldlabel">'+name+(aside?'<small>'+esc(aside)+'</small>':'')+'</div>'+content+'</div>';}
 function opts(dict,value,action){
  const layout=action==='finish'?'finish-grid':Object.keys(dict).length<=4?'segment':'choice-grid';
  return '<div class="choices '+layout+'">'+Object.entries(dict).map(([key,label])=>'<button class="opt '+(key===value?'on':'')+'" aria-pressed="'+(key===value)+'" data-act="'+action+'" data-val="'+key+'">'+(action==='finish'?'<i class="finish-sample" data-finish="'+key+'" aria-hidden="true"></i>':'')+label+'</button>').join('')+'</div>';
 }
 function btn(action,label,icon,cl=''){return '<button data-act="'+action+'" class="action '+cl+'">'+(icon?ic(icon):'')+label+'</button>';}
 function select(id,label,items,value){return '<select id="'+id+'" aria-label="'+label+'" class="select">'+items.map(([v,n])=>'<option value="'+v+'" '+(v===value?'selected':'')+'>'+n+'</option>').join('')+'</select>';}
 function swatch(group,list,val){
  val=String(val??'');
  const isCustom=!list.some(([v])=>v.toLowerCase()===val.toLowerCase());
  const readableInk=hex=>{
   const rgb=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);
   return rgb[0]*.2126+rgb[1]*.7152+rgb[2]*.0722>.179?'#202020':'#fff';
  };
  const samples=list.map(([v,name])=>{
   const active=v.toLowerCase()===val.toLowerCase();
   return '<button class="sw '+(v==='transparent'?'checker ':'')+(active?'on':'')+'" aria-label="'+name+'" title="'+name+'" aria-pressed="'+active+'" data-act="'+group+'" data-val="'+v+'" style="'+(v==='transparent'?'':'background:'+v+';--tick:'+readableInk(v))+'"></button>';
  }).join('');
  const name='自定义'+(group==='base'?'壳底色':'机身颜色');
  const hex=/^#[\da-f]{6}$/i.test(val)?val:'#ffffff';
  const style=isCustom?'background:'+hex+';color:'+readableInk(hex):'';
  return '<div class="swatches">'+samples+'<label class="sw custom '+(isCustom?'on':'')+'" style="'+style+'" title="'+name+'"><span aria-hidden="true">'+(isCustom?'✓':'+')+'</span><input type="color" id="'+group+'Custom" aria-label="'+name+(isCustom?'，当前选中':'')+'" value="'+hex+'"></label></div>';
 }
 function range(key,label,min,max,value,step=1,unit=''){
  const progress=(Math.min(max,Math.max(min,value))-min)/(max-min)*100;
  return '<label class="range-row">'+label+'<input type="range" aria-label="'+label+'" data-range="'+key+'" data-unit="'+unit+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+value+'" style="--progress:'+progress+'%"><output>'+value+unit+'</output></label>';
 }
 function templateRow(s){
  const t=currentTemplate(s);
  const art=t?'<img alt="" src="'+esc(thumbFor(t))+'">':ic('panels');
  return '<button type="button" class="current-template" data-act="templates" aria-haspopup="dialog">'+art+'<span><small>'+ (t?'当前模板':'模板库')+'</small><strong>'+esc(t?.name||'选择模板')+'</strong></span><span class="template-change">'+(t?'更换模板':'浏览')+' ›</span></button>';
 }
 function casePanel(s){
  const device=CaseDevices.get(s);
  const versions=CaseDevices.variants(s.series).map(variant=>[variant,variant==='e'?'17e':variant]);
  const model=select('series','手机系列',[['17','iPhone 17 / Air'],['18','iPhone 18 系列']],s.series)
   +select('variant','机型版本',versions,s.variant);
  return field('手机型号','<div class="modelrow">'+model+'</div><a class="model-spec" href="'+device.drawing
   +'" target="_blank" rel="noopener" title="查看 Apple 官方工程图">宽 '+device.width.toFixed(2)
   +' × 高 '+device.height.toFixed(2)+' × 厚 '+device.depth.toFixed(2)+' mm ↗</a>')
   +field('手机壳底色',swatch('base',bases,s.base),colorName(bases,s.base))
   +field('机身配色',swatch('body',bodyPalette(s.series),s.body),colorName(bodyPalette(s.series),s.body))
   +field('表面质感',opts(finishes,s.finish,'finish'))+templateRow(s);
 }
 function photoPanel(){return '<div class="tool-detail">'+field('放置方式',opts({sticker:'作为贴纸',cover:'铺满壳背'},photoMode,'photoMode'))+field('照片形状',opts(masks,photoMask,'mask'))+'<button class="uploadbox" data-act="uploadPhoto">'+ic('upload')+'导入照片</button><p class="caption">选中照片可拖动位置、调整大小，双击照片可调整裁剪。</p></div>';}
 function stickerPanel(){const cats=['全部',...new Set(art.stickers.map(x=>x.category))],items=art.stickers.filter(i=>stickerCategory==='全部'||i.category===stickerCategory);return '<div class="tool-detail">'+select('stickerCategory','贴纸分类',cats.map(x=>[x,x]),stickerCategory)+'<div class="artgrid">'+items.map(x=>'<button class="artcell" data-act="sticker" data-val="'+x.id+'"><img src="'+esc(x.src)+'" alt=""><span>'+esc(x.name)+'</span></button>').join('')+'</div></div>';}
 function shapePanel(){return '<div class="tool-detail"><div class="artgrid">'+Object.entries(shapes).map(([k,v])=>'<button class="artcell" data-act="shape" data-val="'+k+'">'+ic(k)+'<span>'+v+'</span></button>').join('')+'</div><div class="controls-row">填色 <input class="mini-color" type="color" aria-label="图形填色" id="shapeFill" value="'+shapeColor+'"> 描边 <input class="mini-color" type="color" aria-label="图形描边" id="shapeStroke" value="'+strokeColor+'"></div>'+btn('uploadShape','导入自己的图形','upload','wide')+'</div>';}
 let draftFor,draftSource,unsentText='';
 function textPanel(){
  const l=sel()?.type==='text'?sel():null,look={...lettering,...(l||{})};
  if(draftFor!==l?.id||draftSource!==l?.text){
   draftFor=l?.id;draftSource=l?.text;
   textValue=l?l.text:unsentText;
  }
 return '<div class="tool-detail"><textarea id="textInput" class="text-entry" maxlength="180" placeholder="写点什么…" aria-label="文字内容">'+esc(textValue)+'</textarea>'+opts({heading:'标题',sub:'小标题',body:'正文',mono:'等宽'},null,'typePreset')+'<div class="modelrow">'+select('font','字体',[['sans','简洁黑体'],['serif','温柔宋体'],['mono','打字机'],['hand','手写楷体']],l?.font||font)+'<label class="controls-row">字色 <input id="wordColor" type="color" class="mini-color" value="'+esc(l?.color||wordColor)+'"></label></div><div class="choices">'+[['bold','加粗'],['italic','斜体'],['underline','下划线'],['strike','删除线']].map(([k,n])=>'<button class="opt '+(look[k]?'on':'')+'" aria-pressed="'+!!look[k]+'" data-act="typeStyle" data-val="'+k+'">'+n+'</button>').join('')+'</div>'+opts({left:'左对齐',center:'居中',right:'右对齐'},look.align||'center','typeAlign')+range('wordSize','字号',4,130,Math.round(look.size))+(l?'<div class="text-actions">'+btn('applyText','应用文字','check','primary')+btn('newText','另加文字','plus')+'</div>':btn('addText','添加文字','plus','primary'))+'</div>';}
 function brushPanel(){const b=engine.brush;return '<div class="tool-detail">'+opts(brushes,brushKind,'brush')+'<label class="controls-row">笔色 <input type="color" class="mini-color" id="brushColor" value="'+b.color+'"></label>'+range('brushSize','粗细',1,55,b.size)+range('brushAlpha','不透明度',5,100,Math.round(b.opacity*100),1,'%')+'<p class="caption">在壳面上直接绘制。标尺绘制直线，橡皮擦除手绘笔迹。</p></div>';}
 function layerName(l){return l.type==='text'?l.text:l.name||({shape:'图形',stroke:'手绘笔迹',image:'照片'}[l.type]||'素材');}
 function selectionProperties(l){
  if(!l)return '';
  const rows=state().layers,position=rows.findIndex(x=>x.id===l.id)+1;
  const actions=[['up','上移','up',position===rows.length],['down','下移','down',position===1],['duplicate','复制','copy'],['delete','删除','trash']];
  const buttons=actions.map(([key,name,icon,disabled])=>'<button class="smallbtn" data-act="'+key+'" '+(disabled?'disabled':'')+'>'+ic(icon)+name+'</button>').join('');
  let html='<div class="fieldlabel"><strong class="selection-name">'+esc(layerName(l))+'</strong><small>图层 '+position+' / '+rows.length+'</small></div><div class="controls-row selection-actions">'+buttons+'</div>';
  if(l.type!=='stroke'){
   if(l.type!=='text'||tab!=='text')html+=range('width',l.type==='text'?'字号':'宽度',l.type==='text'?4:2,l.type==='text'?Math.max(130,l.size):Math.max(650,l.w),Math.round(l.type==='text'?l.size:l.w));
   html+=range('rotation','旋转',-180,180,Math.round(((l.rotation||0)%360+540)%360-180),1,'°');
  }
  if(l.type==='text'&&tab!=='text')html+=btn('editText','编辑文字','edit');
  if(l.type==='shape'&&['heart','circle','star','square','triangle','diamond'].includes(l.shape))html+=btn('fillPhoto','用照片填充这个形状','photo');
  if(l.type==='image'&&!l.templateId&&(tab==='photo'||tab==='layers'))html+='<details class="crop-details"><summary>照片裁剪</summary>'+range('cropZoom','放大',100,400,Math.round((l.cropZoom||1)*100),1,'%')+range('cropX','左右',-100,100,Math.round((l.cropX||0)*100))+range('cropY','上下',-100,100,Math.round((l.cropY||0)*100))+'</details>';
  return html;
 }
 function layerList(){
  const rows=state().layers,l=sel();
  if(!rows.length)return '<p class="caption empty-layers">还没有图层。添加照片、文字或图形后，可在这里调整顺序。</p>';
  return '<div class="fieldlabel">图层列表<small>'+rows.length+' 层</small></div><div class="layer-list">'+rows.slice().reverse().map(x=>'<button type="button" class="layer-item '+(x.id===l?.id?'on':'')+'" aria-pressed="'+(x.id===l?.id)+'" data-layer="'+esc(x.id)+'">'+ic({text:'type',shape:'shapes',stroke:'brush'}[x.type]||'photo')+'<span>'+esc(layerName(x))+'</span></button>').join('')+'</div>';
 }
 const selectionBox=document.createElement('section'),toolBox=document.createElement('section');
 selectionBox.className='selection-properties';toolBox.className='tool-properties';
 options.replaceChildren(selectionBox,toolBox);
 let previousTab,previousSelection;
 const panelScroll=new Map(),markup=new WeakMap();
 let heldRange=false,composing=false;
 function focusKey(el){
  if(el.id)return '#'+CSS.escape(el.id);
  const attrs=['data-range','data-act','data-val','data-layer'].filter(k=>el.hasAttribute(k));
  return attrs.length?attrs.map(k=>'['+k+'="'+CSS.escape(el.getAttribute(k))+'"]').join(''):'';
 }
 function patchPart(box,html,reset){
  if(markup.get(box)===html)return;
  const active=document.activeElement,key=box.contains(active)?focusKey(active):'';
  const cursor=active.tagName==='TEXTAREA'?[active.selectionStart,active.selectionEnd,active.selectionDirection]:null;
  const listScroll=reset?0:(box.querySelector('.layer-list')?.scrollTop||0);
  const open=!reset&&box.querySelector('.crop-details')?.open;
  markup.set(box,html);box.innerHTML=html;box.hidden=!html;
  if(open&&box.querySelector('.crop-details'))box.querySelector('.crop-details').open=true;
  if(key&&!reset){
   const next=box.querySelector(key);
   next?.focus({preventScroll:true});
   if(cursor&&next?.tagName==='TEXTAREA')next.setSelectionRange(...cursor);
  }
  const list=box.querySelector('.layer-list');if(list)list.scrollTop=listScroll;
  icons(box);
 }
 function refresh(){
  const s=state(),l=sel();if(!s)return;
  const switched=tab!==previousTab,selectionChanged=l?.id!==previousSelection;
  const scroll=switched?(panelScroll.get(tab)||0):options.scrollTop;
  if(switched&&previousTab)panelScroll.set(previousTab,options.scrollTop);
  if(!(heldRange||composing)||switched||selectionChanged){
   const views={case:()=>casePanel(s),photo:photoPanel,sticker:stickerPanel,shape:shapePanel,text:textPanel,brush:brushPanel,layers:layerList};
   patchPart(selectionBox,selectionProperties(l),switched||selectionChanged);
   patchPart(toolBox,views[tab](),switched);
   options.scrollTop=selectionChanged&&!switched&&l?0:scroll;
   previousTab=tab;previousSelection=l?.id;
  }
  const device=CaseDevices.get(s),bodyName=colorName(bodyPalette(s.series),s.body);
  $('#modeltag').textContent=device.name;
  $('#modelMeta').textContent=[device.displayInches&&device.displayInches+' 英寸',bodyName==='自定义'?'自定义机身色':bodyName].filter(Boolean).join(' · ');
  $('#panelHeading').textContent=panelTitles[tab];
  $$('#tabs [data-tab],#layersTool').forEach(b=>{
   const active=(b.dataset.tab||'layers')===tab;
   b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active));
  });
  $$('[data-rail]').forEach(b=>{
   const active=b.dataset.rail===engine.tool||(b.dataset.rail==='pen'&&['pencil','marker'].includes(engine.tool));
   b.classList.toggle('on',active);b.setAttribute('aria-pressed',String(active));
  });
  $('#undo').disabled=previewMode||!engine.canUndo;$('#redo').disabled=previewMode||!engine.canRedo;
  if(gallery.open)markGallery();
 }
 options.addEventListener('pointerdown',e=>{if(e.target.matches('input[type=range]'))heldRange=true;});
 const releaseRange=()=>{if(heldRange){heldRange=false;refreshSoon();}};
 window.addEventListener('pointerup',releaseRange);window.addEventListener('pointercancel',releaseRange);
 options.addEventListener('compositionstart',()=>{composing=true;});
 options.addEventListener('compositionend',()=>{composing=false;refreshSoon();});
 function openFile(kind){pendingUpload={kind,target:sel()?.id,mode:photoMode,mask:photoMask};const input=$('#upload');input.accept=kind==='shape'?'image/png,image/webp,image/svg+xml,.svg':'image/*';input.value='';input.click();}
 function chooseBrush(kind){brushKind=kind;tab='brush';engine.setTool(kind);refresh();}
 function setZoom(v){
  zoom=Math.max(65,Math.min(160,v));
  const board=$('.artboard');
  const rx=board?(board.scrollLeft+board.clientWidth/2)/board.scrollWidth:.5;
  const ry=board?(board.scrollTop+board.clientHeight/2)/board.scrollHeight:.5;
  $('#phoneWrap').style.setProperty('--zoom',zoom/100);
  $('#zoomValue').textContent=zoom+'%';$('#zoomOut').disabled=zoom<=65;$('#zoomIn').disabled=zoom>=160;
  if(board&&board.clientWidth&&board.clientHeight){
   board.scrollLeft=board.scrollWidth*rx-board.clientWidth/2;
   board.scrollTop=board.scrollHeight*ry-board.clientHeight/2;
  }
 }
 function setPreviewMode(enabled){
  if(enabled===previewMode)return;
  if(enabled){
   restorePanel=document.body.classList.contains('panel-open');
   artboardScroll={left:board.scrollLeft,top:board.scrollTop};
   pendingUpload=null;
   canvasTap=null;
  }else{
   disposePreview?.();
   disposePreview=null;
  }
  engine.setEditingEnabled(!enabled);
  previewMode=enabled;
  document.body.classList.toggle('preview-mode',enabled);
  title.readOnly=enabled;
  $('.tool-nav').inert=enabled;
  for(const b of $$('.tool-nav button,[data-rail],#blank,#drafts,#upload'))b.disabled=enabled;
  board.hidden=enabled;
  previewStage.hidden=!enabled;
  $('#modeNotice').hidden=!enabled;
  $('.zoom').hidden=enabled;
  $('#inspectorToggle').hidden=enabled;
  $('#mode2d').setAttribute('aria-pressed',String(!enabled));
  $('#preview').setAttribute('aria-pressed',String(enabled));
  showPanel(!enabled&&restorePanel&&compact.matches);
  refresh();
  if(enabled){
   disposePreview=lib.preview(previewStage);
  }else{
   engine.render();
   board.scrollTo(artboardScroll.left,artboardScroll.top);
  }
 }
 function dialog(heading,content,ok,action){
  const opener=document.activeElement,box=document.createElement('dialog');
  box.className='guide-dialog';box.setAttribute('aria-label',heading);
  box.innerHTML='<div class="guide-head"><h2>'+esc(heading)+'</h2><button type="button" class="dialog-close" aria-label="关闭" data-close>×</button></div>'+content+'<div class="controls-row dialog-actions">'+(action?'<button class="action" data-close>取消</button>':'')+'<button class="action primary" data-ok>'+esc(ok)+'</button></div>';
  document.body.append(box);
  box.addEventListener('close',()=>{box.remove();if(opener?.isConnected)opener.focus({preventScroll:true});},{once:true});
  box.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>box.close());
  box.querySelector('[data-ok]').onclick=()=>{if(action?.(box)===false)return;box.close();};
  box.showModal();box.querySelector(action?'[data-close].action':'[data-ok]').focus();
  return box;
 }
 function applyTemplate(t){const s=state(),custom=s.layers.filter(l=>!l.templateId);const changingShell=!!t.layers||!!s.archiveTemplateId||s.layers.some(l=>CaseArchive.get(l.templateId));engine.patch({...(changingShell?styledCase(t,s.series):{}),layers:[...designLayers(t),...custom]});engine.select(null);if(!custom.length)setName(t.name);lib.autosave();notify('已应用「'+t.name+'」');}
 document.addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b||b.disabled)return;
  if(b.id==='mode2d'||b.id==='preview'){setPreviewMode(b.id==='preview');return;}
  if(previewMode&&!['guide','save','export'].includes(b.id))return;
  const {tab:next,rail,act,val,template,layer}=b.dataset;
  if(next){switchTab(next,b);return;}if(rail){rail==='select'?(engine.setTool('select'),refresh()):chooseBrush(rail==='pen'&&!['pen','marker','pencil'].includes(brushKind)?'pen':rail==='pen'?brushKind:rail);return;}
  if(b.dataset.collection){collection=b.dataset.collection;drawGallery();$('#collections .on').focus({preventScroll:true});return;}
  if(template){applyTemplate(allTemplates.find(x=>x.id===template));gallery.close();return;}if(layer){engine.setTool('select');engine.select(layer);return;}
  if(act){const l=sel();switch(act){
   case 'templates':openGallery(b);break;
   case 'base':case 'body':case 'finish':engine.patch({[act]:val});break;
   case 'photoMode':photoMode=val;if(val==='cover')photoMask='rect';refresh();break;
   case 'mask':photoMask=val;if(val!=='rect')photoMode='sticker';if(l?.type==='image'&&!l.templateId){const side=Math.min(l.w,l.h);engine.updateSelected(val==='rect'?{mask:val}:{mask:val,w:side,h:side});}refresh();break;
   case 'uploadPhoto':openFile('photo');break;case 'uploadShape':openFile('shape');break;case 'fillPhoto':openFile('fill');break;
   case 'shape':engine.addLayer({type:'shape',name:shapes[val],shape:val,fill:shapeColor,stroke:strokeColor,strokeWidth:2,x:150,y:320,w:85,h:85});break;
   case 'sticker':{const st=art.stickers.find(x=>x.id===val);engine.addLayer({type:'image',name:st.name,src:st.src,x:150,y:325,w:92,h:92});break;}
   case 'typePreset':{const preset=typePresets[val];font=preset.font;lettering.size=preset.size;lettering.bold=preset.bold;if(l?.type==='text')engine.updateSelected(preset);refresh();break;}
   case 'typeStyle':{const flag=!(l?.type==='text'?l[val]:lettering[val]);lettering[val]=flag;if(l?.type==='text')engine.updateSelected({[val]:flag});refresh();break;}
   case 'typeAlign':lettering.align=val;if(l?.type==='text')engine.updateSelected({align:val});refresh();break;
   case 'addText':if(!textValue.trim()){notify('先写下想放在壳上的文字');$('#textInput').focus();break;}engine.addLayer({type:'text',text:textValue.trim(),font,color:wordColor,...lettering,x:150,y:319});break;
   case 'applyText':if(l?.type==='text'){const value=textValue.trim();if(!value){notify('文字内容不能为空');$('#textInput').focus();break;}if(value!==l.text)engine.updateSelected({text:value});notify('已应用文字');}break;
   case 'newText':unsentText='';textValue='';engine.select(null);refresh();$('#textInput').focus();break;
   case 'editText':switchTab('text',panelOpener);$('#textInput').focus();break;
   case 'brush':chooseBrush(val);break;case 'up':engine.reorderSelected(1);break;case 'down':engine.reorderSelected(-1);break;case 'duplicate':engine.duplicateSelected();break;case 'delete':engine.removeSelected();break;
  }return;}
  switch(b.id){
   case 'templateTool':openGallery(b);break;
   case 'closeTemplates':gallery.close();break;
   case 'layersTool':switchTab('layers',b);break;
   case 'inspectorToggle':if(document.body.classList.contains('panel-open'))closePanel();else showPanel(true,b);break;
   case 'closeInspector':closePanel();break;
   case 'undo':engine.undo();break;case 'redo':engine.redo();break;case 'zoomOut':setZoom(zoom-15);break;case 'zoomIn':setZoom(zoom+15);break;case 'zoomValue':setZoom(100);break;
   case 'save':lib.save();break;case 'drafts':lib.drafts();break;case 'export':lib.exportDialog();break;
   case 'blank':{const reset=()=>{const s=state();lib.newProject();setName('未命名设计');engine.setState(newState(null,s.series,s.variant));switchTab('case');lib.autosave();};if(state().layers.length)dialog('新建空白设计','<p>新画布会替换当前编辑内容。喜欢这一版，可以先存到草稿箱。</p>','新建',reset);else reset();break;}
   case 'guide':dialog('操作指南','<p>选好机型和壳底，点「照片」上传图片，或用画笔、贴纸和文字开始设计。点击素材可拖动位置，拖动角点可缩放。</p><p>在「形状」中选中图形，点「用照片填充这个形状」即可做成相框。在画布上方点「3D」可旋转和缩放模型，切换装机或空壳。点「2D」回到当前作品。</p><p>草稿保存在当前浏览器。要换设备，可在「导出」中下载可编辑草稿，再从草稿箱导入。</p><p>机型为设计示意，实际印制前请用对应壳厂的尺寸和开孔图复核。</p>','知道了');break;}
 });
 options.addEventListener('input',e=>{if(previewMode)return;const v=e.target;if(v.id==='textInput'){textValue=v.value;if(sel()?.type!=='text')unsentText=textValue;}if(v.dataset.range){v.nextElementSibling.textContent=v.value+(v.dataset.unit||'');v.style.setProperty('--progress',((+v.value-v.min)/(v.max-v.min)*100)+'%');}});
 options.addEventListener('change',e=>{if(previewMode)return;const t=e.target,v=t.value,l=sel();switch(t.id){case 'series':{const variants=CaseDevices.variants(v);engine.patch({series:v,variant:variants.includes(state().variant)?state().variant:variants[0]});break;}case 'variant':engine.patch({variant:v});break;case 'baseCustom':case 'bodyCustom':engine.patch({[t.id==='baseCustom'?'base':'body']:v});break;case 'stickerCategory':stickerCategory=v;refresh();break;case 'shapeFill':shapeColor=v;if(l?.type==='shape')engine.updateSelected({fill:v});break;case 'shapeStroke':strokeColor=v;if(l?.type==='shape')engine.updateSelected({stroke:v});break;case 'font':font=v;if(l?.type==='text')engine.updateSelected({font});break;case 'wordColor':wordColor=v;if(l?.type==='text')engine.updateSelected({color:v});break;case 'brushColor':engine.brush.color=v;break;}
  const r=t.dataset.range,n=Number(v);if(!r)return;if(r==='wordSize'){lettering.size=n;if(l?.type==='text')engine.updateSelected({size:n});return;}if(r==='brushSize'||r==='brushAlpha'){engine.brush[r==='brushSize'?'size':'opacity']=r==='brushSize'?n:n/100;return;}if(!l)return;if(r==='width'){engine.updateSelected(l.type==='text'?{size:n}:{w:n,h:Math.max(1,l.h*n/l.w)});}else if(r==='rotation'){engine.updateSelected({rotation:n});}else{engine.updateSelected({[r]:n/100});}
 });
 async function raster(file){if(file.size>40*1024*1024)throw Error('图片较大，请选择 40 MB 以内的图片');const url=URL.createObjectURL(file);try{const im=new Image();im.src=url;await im.decode();const long=Math.max(im.naturalWidth,im.naturalHeight),ratio=Math.min(1,1900/long);const c=document.createElement('canvas');c.width=Math.max(1,Math.round(im.naturalWidth*ratio));c.height=Math.max(1,Math.round(im.naturalHeight*ratio));c.getContext('2d').drawImage(im,0,0,c.width,c.height);return {src:c.toDataURL('image/webp',.91),ratio:c.width/c.height};}finally{URL.revokeObjectURL(url);}}
 $('#upload').onchange=async e=>{const file=e.target.files?.[0],request=pendingUpload;if(previewMode||!file||!request)return;try{const img=await raster(file);if(previewMode||request!==pendingUpload)return;const l=state().layers.find(x=>x.id===request.target);if(request.kind==='fill'&&l?.type==='shape'){engine.select(l.id);engine.updateSelected({type:'image',name:file.name,src:img.src,mask:l.shape==='square'?'rect':l.shape,cropX:0,cropY:0,cropZoom:1});tab='photo';photoMask=l.shape==='square'?'rect':l.shape;refresh();}else{const isCover=request.kind==='photo'&&request.mode==='cover',mask=request.kind==='shape'?'rect':request.mask;let w=img.ratio>1?132:Math.max(28,132*img.ratio),h=img.ratio>1?Math.max(28,132/img.ratio):132;if(mask!=='rect')w=h=120;engine.addLayer({type:'image',name:file.name,src:img.src,mask:isCover?'rect':mask,w:isCover?300:w,h:isCover?610:h,x:150,y:isCover?305:330});}notify('图片已放到壳上');}catch(err){if(previewMode||request!==pendingUpload)return;notify(err.message.includes('40 MB')?err.message:'图片未能读取，请试试 JPG、PNG 或 WebP。');}};
 // Selecting an object may resize the compact canvas. Wait until a tap finishes before opening its panel.
 let canvasTap=null;
 $('#phone').addEventListener('pointerdown',e=>{
  if(previewMode||!e.isPrimary){canvasTap=null;return;}
  canvasTap=engine.tool==='select'?{x:e.clientX,y:e.clientY,id:e.pointerId}:null;
 });
 $('#phone').addEventListener('pointermove',e=>{
  if(canvasTap&&Math.hypot(canvasTap.x-e.clientX,canvasTap.y-e.clientY)>5)canvasTap=null;
 });
 $('#phone').addEventListener('pointercancel',()=>{canvasTap=null;});
 $('#phone').addEventListener('pointerup',e=>{
  const tap=canvasTap;canvasTap=null;
  if(previewMode||!tap||tap.id!==e.pointerId||!sel())return;
  switchTab(sel().type==='text'?'text':'layers',$('#layersTool'));
 });
 $('#phone').addEventListener('dblclick',()=>{
  const l=sel();if(previewMode||l?.type!=='image'||l.templateId)return;
  switchTab('photo',$('#tab-photo'));
  const details=options.querySelector('.crop-details');if(details)details.open=true;
  options.querySelector('[data-range="cropZoom"]')?.focus();
 });
 title.addEventListener('input',()=>{fitName();lib?.autosave();});
 title.addEventListener('change',()=>setName(getName()));
 document.addEventListener('keydown',e=>{
  if(e.defaultPrevented||document.querySelector('dialog[open]')||e.target?.matches('input,select,textarea,[contenteditable]'))return;
  const k=e.key.toLowerCase();
  if((e.metaKey||e.ctrlKey)&&['s','z','y'].includes(k)){
   e.preventDefault();
   if(k==='s')lib.save();
   else if(!previewMode){
    if(k==='y'||e.shiftKey)engine.redo();else engine.undo();
   }
   return;
  }
  if(previewMode||e.ctrlKey||e.metaKey||e.altKey)return;
  if(k==='delete'||k==='backspace'){
   if(sel()){e.preventDefault();engine.removeSelected();}
  }
  if(k==='v'){engine.setTool('select');refresh();}
  if(k==='b')chooseBrush('pen');
  if(k==='e')chooseBrush('eraser');
  if(k==='l')chooseBrush('ruler');
 });
 lib=CaseLibrary.create({engine,isReadOnly:()=>previewMode,getTitle:getName,setTitle:setName,notify,onSaveState(status){
  const statusNode=$('#saveState');
  const labels={saving:'保存中…',saved:'已保存到本机',error:'保存失败'};
  statusNode.dataset.state=status;statusNode.textContent=labels[status]||'正在读取…';
 },onLoad(s){tab='case';const source=s.archiveTemplateId||s.layers.find(l=>l.templateId)?.templateId;if(source)collection=CaseArchive.get(source)?'post':'paper';setZoom(100);engine.setTool('select');refreshSoon();}});
 const starter=postCases.find(t=>t.id==='post-51')||allTemplates[0];
 engine.setState({...newState(starter),body:pro18Bodies[0][0]});setName(starter.name);refresh();icons();
 const restoringSurfaces=[$('.topbar'),$('.workspace')];
 restoringSurfaces.forEach(node=>{node.inert=true;});
 lib.restore().finally(()=>{
  boot=false;restoringSurfaces.forEach(node=>{node.inert=false;});refreshSoon();
 });
})();
