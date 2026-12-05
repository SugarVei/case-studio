/* Local drafts, project exchange and back-of-case preview. */
(() => {
  'use strict';
  const MAX_FILE = 72 * 1024 * 1024;
  const NAME_LIMIT = 64;
  const prefix = 'caseatelier.1.';
  const uid = () => globalThis.crypto?.randomUUID?.() || 'p-' + Date.now().toString(36) + Math.random().toString(36).slice(2);
  const titleOf = value => String(value || '').trim().slice(0, NAME_LIMIT) || '未命名设计';
  const fileName = value => titleOf(value).replace(/[<>:"/\\|?*\x00-\x1f]/g, '-');
  const day = value => new Intl.DateTimeFormat('zh-CN', {month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'}).format(value);
  const finishNames = {gloss:'亮面质感',matte:'磨砂质感',clear:'透明质感',holo:'镭射质感',pearl:'珠光质感',soft:'亲肤质感'};

  const el = (tag, cls, text) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined) node.textContent = text;
    return node;
  };
  const btn = (label, fn, cls = '') => {
    const b = el('button', ('cl-btn ' + cls).trim(), label);
    b.type = 'button';
    b.addEventListener('click', fn);
    return b;
  };
  const svgIcon = pathD => {
    const wrap = el('span', 'cl-svg-icon');
    wrap.setAttribute('aria-hidden', 'true');
    wrap.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">${pathD}</svg>`;
    return wrap;
  };

  const rowInfo = ({id,title,thumb,updated,model}) => ({id,title,thumb,updated,model});
  function store() {
    const db = new Promise(resolve => {
      try {
        const req = indexedDB.open('CaseAtelierLocal', 1);
        req.onupgradeneeded = () => {
          ['projects','gallery','workspace'].forEach(k => req.result.createObjectStore(k, {keyPath:'id'}));
        };
        req.onsuccess = () => {req.result.onversionchange = () => req.result.close(); resolve(req.result);};
        req.onerror = req.onblocked = () => resolve(null);
      } catch {resolve(null);}
    });
    const run = async (stores, mode, work, fallback) => {
      const conn = await db;
      if (!conn) return fallback();
      return new Promise((resolve,reject) => {
        const tx = conn.transaction(stores,mode);
        let req;
        try {req = work(tx);}
        catch (error) {tx.abort(); reject(error); return;}
        tx.oncomplete = () => resolve(req?.result);
        tx.onerror = tx.onabort = () => reject(tx.error || new Error('本地存储写入失败'));
      });
    };
    const read = (bucket,id) => run([bucket],'readonly',tx=>tx.objectStore(bucket).get(id),()=>JSON.parse(localStorage.getItem(prefix+bucket+id)||'null'));
    const write = (record) => run(['projects','gallery'],'readwrite',tx=>{
      tx.objectStore('projects').put(record);
      tx.objectStore('gallery').put(rowInfo(record));
    },()=>localStorage.setItem(prefix+'projects'+record.id,JSON.stringify(record)));
    const remove = id => run(['projects','gallery'],'readwrite',tx=>{
      tx.objectStore('projects').delete(id);
      tx.objectStore('gallery').delete(id);
    },()=>localStorage.removeItem(prefix+'projects'+id));
    const list = () => run(['gallery'],'readonly',tx=>tx.objectStore('gallery').getAll(),()=>{
      const rows=[];
      for(let i=0;i<localStorage.length;i++) {
        const k=localStorage.key(i);
        if(k?.startsWith(prefix+'projects')) rows.push(rowInfo(JSON.parse(localStorage.getItem(k))));
      }
      return rows;
    });
    const recover = () => read('workspace','last');
    const backup = record => run(['workspace'],'readwrite',tx=>tx.objectStore('workspace').put(record),()=>localStorage.setItem(prefix+'workspacelast',JSON.stringify(record)));
    return {readProject:id=>read('projects',id),write,remove,list,recover,backup};
  }

  function validate(state) {
    if (!state || !Array.isArray(state.layers) || state.layers.length>1500 ||
        !CaseDevices.resolve(state)) throw new Error('草稿机型或图层格式不正确');
    const knownImages = new Set([...(window.CaseArt?.templates||[]),...(window.CaseArt?.stickers||[])].map(item=>item.src));
    for (const model of window.PostCases || []) {
      for (const layer of model.layers) if (layer.src) knownImages.add(layer.src);
    }
    let nodes=0;
    const walk=(item,depth)=>{
      if (++nodes>650000 || depth>15) throw new Error('草稿过于复杂');
      if (typeof item==='number' && (!Number.isFinite(item) || Math.abs(item)>1e8)) throw new Error('草稿中有无效的数值');
      if (!item || typeof item!=='object') return;
      for (const [key,value] of Object.entries(item)) {
        if (['__proto__','prototype','constructor'].includes(key)) throw new Error('草稿格式不正确');
        if (key==='src') {
          if (typeof value!=='string' || (!knownImages.has(value) && !/^data:image\/(?:png|jpe?g|webp|gif|avif);base64,[a-z0-9+/=\s]+$/i.test(value))) throw new Error('图片须内嵌在草稿中');
        } else if (typeof value==='string' && value.length>18000) throw new Error('草稿中的文字过长');
        walk(value,depth+1);
      }
    };
    walk(state,0);
    for (const layer of state.layers) {
      if (!layer || typeof layer!=='object' || !['image','text','shape','stroke'].includes(layer.type)) throw new Error('含有无法识别的图层');
      if (layer.type==='image' && !layer.src) throw new Error('图层缺少图片');
      if (layer.type==='stroke' && (!Array.isArray(layer.points) || !layer.points.length || !layer.points.every(p=>p && Number.isFinite(p.x) && Number.isFinite(p.y)))) throw new Error('草稿中的笔迹坐标无效');
    }
    return state;
  }

  function download(url,filename) {
    const anchor=el('a'); anchor.href=url; anchor.download=filename;
    document.body.append(anchor); anchor.click(); anchor.remove();
  }
  async function thumbnail(src) {
    const image=new Image(); image.src=src; await image.decode();
    const canvas=el('canvas'); canvas.height=240; canvas.width=Math.max(1,Math.round(240*image.naturalWidth/image.naturalHeight));
    const ctx=canvas.getContext('2d'); ctx.drawImage(image,0,0,canvas.width,canvas.height);
    return canvas.toDataURL('image/webp',0.84);
  }

  const style = `
  dialog.cl-modal {
    box-sizing:border-box; width:min(480px,calc(100% - 32px)); max-width:none;
    max-height:min(calc(100dvh - 32px),860px); margin:auto; padding:0; overflow:auto; overscroll-behavior:contain;
    border:1px solid var(--line); border-radius:28px; background:var(--glass-strong);
    backdrop-filter:blur(28px); -webkit-backdrop-filter:blur(28px); color:var(--ink);
    box-shadow:var(--shadow-modal); font:inherit; font-size:13.5px; line-height:1.5; text-align:left;
  }
  dialog.cl-modal::backdrop {background:var(--backdrop); backdrop-filter:blur(10px); -webkit-backdrop-filter:blur(10px);}
  dialog.cl-modal.cl-wide {width:min(820px,calc(100% - 32px))}
  dialog.cl-modal.cl-export-modal {width:min(660px,calc(100% - 32px))}
  .cl-modal *, .cl-modal *::after {box-sizing:border-box}
  .cl-grabber {display:none; justify-content:center; padding:8px 0 2px}
  .cl-grabber span {width:36px; height:4px; border-radius:99px; background:var(--control)}
  .cl-modal .cl-head {
    position:sticky; top:0; z-index:3; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap;
    gap:12px; padding:18px 24px 15px; background:var(--glass-strong); backdrop-filter:blur(24px); border-bottom:1px solid var(--line);
  }
  .cl-head-left {display:flex; align-items:baseline; gap:10px; min-width:0}
  .cl-modal .cl-head h2 {margin:0; color:var(--ink); font:inherit; font-size:18.5px; font-weight:650; letter-spacing:-.02em}
  .cl-head-meta {color:var(--muted); font-size:12.5px}
  .cl-head-right {display:flex; align-items:center; gap:8px; margin-left:auto}
  .cl-main {padding:20px 24px 22px}
  .cl-main p {overflow-wrap:anywhere}
  .cl-main > div > p:first-child {margin-top:0}
  .cl-main p:not([class]) {color:var(--muted); line-height:1.65}
  .cl-modal button, .cl-modal input, .cl-modal textarea {font-family:inherit}
  .cl-modal .cl-btn {
    display:inline-flex; align-items:center; justify-content:center; gap:6px; min-height:34px;
    padding:6px 14px; margin:0; border:1px solid var(--line); border-radius:999px;
    background:var(--sub); color:var(--ink); font-size:12.5px; font-weight:550;
    line-height:1.35; text-align:center; cursor:pointer; touch-action:manipulation; transition:background-color .16s, border-color .16s, transform .16s;
  }
  .cl-modal .cl-btn:enabled:hover {background:var(--hover); border-color:var(--control)}
  .cl-modal :is(.cl-btn,input,textarea,canvas):focus-visible {outline:2px solid var(--focus); outline-offset:2px}
  .cl-modal .cl-btn:disabled {opacity:.45; cursor:default}
  .cl-modal .cl-primary {background:var(--cta-bg); border-color:var(--cta-bg); color:var(--cta-ink); font-weight:600}
  .cl-modal .cl-primary:enabled:hover {background:var(--cta-hover); border-color:var(--cta-hover)}
  .cl-modal .cl-close {width:32px; height:32px; min-height:32px; padding:0; font-size:19px; font-weight:400; color:var(--muted); background:var(--seg-bg); border-color:transparent}
  .cl-modal .cl-close:enabled:hover {background:var(--hover); color:var(--ink)}
  .cl-bar,.cl-actions {display:flex; align-items:center; gap:8px}
  .cl-bar {justify-content:space-between; margin-bottom:14px}
  .cl-muted,.cl-info,.cl-status {color:var(--muted); font-size:12.5px; line-height:1.5}
  .cl-muted {margin:0}
  .cl-actions {justify-content:flex-end; flex-wrap:wrap; margin-top:16px}
  .cl-status {margin:12px 0 0}
  .cl-status:empty {display:none}
  .cl-form label {display:block; margin-bottom:6px; color:var(--muted); font-size:12.5px; font-weight:550}
  .cl-form input {width:100%; border:1px solid var(--control); border-radius:14px; padding:10px 14px; background:var(--card); color:var(--ink); font:inherit}

  /* Drafts Grid & Empty State */
  .cl-grid {display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:14px}
  .cl-card {min-width:0; overflow:hidden; border:1px solid var(--line); border-radius:20px; background:var(--card); display:flex; flex-direction:column; transition:border-color .16s, transform .16s}
  .cl-card:hover {border-color:var(--control); transform:translateY(-2px)}
  .cl-modal .cl-btn.cl-open {width:100%; display:block; border:0; border-radius:0; padding:10px 10px 8px; background:transparent; text-align:left}
  .cl-thumb {display:grid; place-items:center; height:164px; border-radius:14px; background:radial-gradient(circle at 50% 42%, var(--stage-glow-inner) 0%, var(--sub) 100%); overflow:hidden}
  .cl-thumb img {display:block; width:86%; height:146px; object-fit:contain; filter:drop-shadow(0 10px 18px rgba(0,0,0,.14))}
  .cl-name,.cl-info {display:block; padding:0 4px}
  .cl-name {overflow:hidden; margin:10px 0 2px; color:var(--ink); font-size:14px; font-weight:600; text-overflow:ellipsis; white-space:nowrap}
  .cl-info {font-size:11.5px; color:var(--subtle)}
  .cl-cardtools {display:flex; align-items:center; justify-content:space-between; gap:2px; padding:6px 8px 8px; margin-top:auto; border-top:1px solid var(--line); flex-wrap:nowrap}
  .cl-cardtools .cl-btn {min-height:28px; padding:3px 6px; border:0; border-radius:8px; background:transparent; color:var(--muted); font-size:11.5px; white-space:nowrap; flex:none}
  .cl-cardtools .cl-btn:enabled:hover {background:var(--hover); color:var(--ink)}
  .cl-cardtools .cl-btn.cl-card-open {color:var(--tint-ink); font-weight:600}
  .cl-drafts-note {margin:16px 0 0; padding-top:12px; border-top:1px solid var(--line); font-size:12px; color:var(--subtle)}

  .cl-empty {padding:42px 20px; background:var(--sub); border:1px solid var(--line); border-radius:22px; text-align:center; display:grid; justify-items:center}
  .cl-empty-art {width:68px; height:96px; margin-bottom:14px; color:var(--muted)}
  .cl-empty strong {font-weight:650; font-size:16px; color:var(--ink)}
  .cl-empty p {margin:6px 0 18px; font-size:13px; color:var(--muted); max-width:280px}

  /* Export Dialog Split Layout */
  .cl-export-split {display:grid; grid-template-columns:188px minmax(0,1fr); gap:18px; align-items:stretch}
  .cl-export-preview {
    background:radial-gradient(circle at 50% 42%, var(--stage-glow-inner) 0%, var(--sub) 100%);
    border:1px solid var(--line); border-radius:20px; padding:18px 12px;
    display:flex; flex-direction:column; align-items:center; justify-content:center; text-align:center;
  }
  .cl-export-preview img {width:104px; height:206px; object-fit:contain; filter:drop-shadow(0 16px 28px rgba(0,0,0,.22))}
  .cl-export-preview strong {display:block; margin-top:12px; font-size:13.5px; font-weight:600; max-width:100%; overflow:hidden; text-overflow:ellipsis; white-space:nowrap}
  .cl-export-preview small {display:block; margin-top:3px; font-size:11.5px; color:var(--subtle)}
  .cl-options {display:grid; gap:10px; align-content:center}
  .cl-modal .cl-option {
    display:grid; grid-template-columns:40px minmax(0,1fr) 12px; gap:12px; align-items:center;
    width:100%; padding:13px 15px; border-radius:16px; border:1px solid var(--line); background:var(--card); text-align:left;
  }
  .cl-modal .cl-option.cl-featured {border-color:var(--accent); box-shadow:0 6px 18px var(--tint)}
  .cl-modal .cl-option:enabled:hover {background:var(--hover); border-color:var(--control); transform:translateY(-1px)}
  .cl-option::after {content:''; width:7px; height:7px; border:solid var(--subtle); border-width:1.6px 1.6px 0 0; transform:rotate(45deg)}
  .cl-option.cl-featured::after {border-color:var(--accent)}
  .cl-option-copy {display:grid; gap:2px}
  .cl-option-copy strong {color:var(--ink); font-weight:600; font-size:13.5px}
  .cl-option-detail {color:var(--muted); font-weight:400; font-size:12px; line-height:1.45}
  .cl-svg-icon {display:grid; place-items:center; width:38px; height:38px; border-radius:11px; background:var(--sub); border:1px solid var(--line); color:var(--ink)}
  .cl-option.cl-featured .cl-svg-icon {color:var(--accent); background:var(--tint); border-color:transparent}
  .cl-svg-icon svg {width:18px; height:18px}
  .cl-export-foot {display:flex; align-items:center; justify-content:space-between; gap:10px; margin-top:16px; padding-top:14px; border-top:1px solid var(--line); font-size:12.5px; color:var(--muted)}
  .cl-modal .cl-link-btn {border:0; background:transparent; padding:4px 6px; min-height:0; color:var(--tint-ink); font-weight:600; font-size:12.5px}
  .cl-modal .cl-link-btn:enabled:hover {background:transparent; text-decoration:underline}

  /* 3D Preview Stage & Floating Frosted Bottom Control Capsule */
  .preview-dialog-host {height:clamp(260px,64dvh,660px)}
  .inline-preview {position:relative; isolation:isolate; width:100%; height:100%; min-height:0; min-width:0; display:block}
  .model-stage,.cl-stage {position:absolute; inset:0; overflow:hidden; width:100%; height:100%; touch-action:none}
  .model-stage canvas {display:block; width:100%; height:100%; touch-action:none}
  .inline-preview .model-stage canvas:focus-visible {outline:2px solid var(--focus); outline-offset:-3px}
  .model-loading {position:absolute; inset:0; display:grid; place-items:center; font-size:13px; color:var(--muted); pointer-events:none}
  .model-status {
    position:absolute; z-index:5; bottom:74px; left:50%; transform:translateX(-50%);
    width:max-content; max-width:92%; padding:5px 12px; border-radius:999px;
    background:var(--glass-strong); border:1px solid var(--line); color:var(--muted); font-size:12px; text-align:center;
  }
  .model-status:empty {display:none}

  .model-dock {
    position:absolute; z-index:4; bottom:max(18px, env(safe-area-inset-bottom, 0px)); left:50%; transform:translateX(-50%);
    max-width:calc(100% - 24px); display:flex; align-items:center; gap:6px; flex-wrap:wrap; justify-content:center;
    padding:6px 10px; border-radius:999px; background:var(--glass); backdrop-filter:blur(22px); -webkit-backdrop-filter:blur(22px);
    border:1px solid var(--line); box-shadow:var(--shadow-float); color:var(--ink);
  }
  .model-modes {display:inline-flex; align-items:center; gap:2px; padding:3px; border-radius:999px; background:var(--seg-bg)}
  .model-presets, .model-actions, .model-zoom {display:inline-flex; align-items:center; gap:2px}
  .dock-sep {width:1px; height:18px; background:var(--control); margin:0 2px; flex:none}
  .inline-preview .cl-btn {
    display:inline-flex; align-items:center; justify-content:center; gap:4px; margin:0; border:0; border-radius:999px;
    min-height:31px; padding:4px 11px; background:transparent; color:var(--muted); font:inherit; font-size:12.5px; font-weight:550;
    line-height:1.25; cursor:pointer; touch-action:manipulation; white-space:nowrap; transition:background-color .15s, color .15s;
  }
  .inline-preview .cl-btn:enabled:hover {background:var(--hover); color:var(--ink)}
  .inline-preview .model-modes .cl-btn[aria-pressed="true"] {background:var(--seg-active); color:var(--ink); box-shadow:var(--seg-shadow); font-weight:600}
  .inline-preview .model-presets .cl-btn[aria-pressed="true"],
  .inline-preview .model-actions .cl-btn[aria-pressed="true"] {background:var(--tint); color:var(--tint-ink); font-weight:600}
  .inline-preview .cl-btn.cl-glb-btn {background:var(--tint); color:var(--tint-ink); font-weight:600}
  .inline-preview .cl-btn.cl-glb-btn:enabled:hover {background:var(--accent); color:var(--accent-ink)}
  .inline-preview .cl-btn:disabled {opacity:.38; cursor:default}
  .inline-preview .model-zoom .cl-btn {min-width:28px; padding:0 6px; font-size:15px; color:var(--ink)}

  /* Fallback CSS 3D Stage */
  .cl-stage {display:grid; place-items:center; perspective:850px; cursor:grab; user-select:none}
  .cl-stage:active{cursor:grabbing}.cl-model{height:78%;position:relative;transform-style:preserve-3d;pointer-events:none}
  .cl-model img.cl-back{max-width:none;position:absolute;display:block;backface-visibility:hidden;user-select:none}
  .cl-front,.cl-edge{position:absolute;backface-visibility:hidden}.cl-front{inset:0;background:#a4a7a1;border:1px solid #6a6e68;display:grid;place-items:center}
  .cl-screen{position:relative;border:1px solid #0c0d0e;background:#202b38 center/cover no-repeat;overflow:hidden}
  .cl-screen::before{content:'';position:absolute;top:var(--sensor-top);left:50%;transform:translateX(-50%);width:var(--sensor-width);height:var(--sensor-height);border-radius:50px;background:#0c0d0e}
  .cl-screen.notch::before{border-radius:0 0 8px 8px}
  .cl-edge{left:0;top:0;transform-origin:0 0;background-image:linear-gradient(90deg,#ffffff59,transparent 18%,#0000001f 76%,#ffffff4d)}.cl-edge-key{position:absolute;left:50%;transform:translateX(-50%);border-radius:4px;background:#737972;border:1px solid #4e534f}
  .cl-edge-key.camera{background:#292e32;border-color:#4e5357}
  .cl-angle {display:inline-flex; align-items:center; gap:6px; padding-inline:6px; font-size:12px; color:var(--muted)}
  .cl-angle input {width:84px; accent-color:var(--accent)}
  .cl-angle output {min-width:2.8em; text-align:right; font-variant-numeric:tabular-nums; color:var(--ink)}

  /* Mobile iOS Action Sheet Adaptation */
  @media (max-width:700px) {
    dialog.cl-modal, dialog.cl-modal.cl-wide, dialog.cl-modal.cl-export-modal {
      width:100%; max-width:100%; margin:auto 0 0 0; border-radius:26px 26px 0 0;
      max-height:calc(90dvh - env(safe-area-inset-top,0px));
      padding-bottom:env(safe-area-inset-bottom,0px);
    }
    .cl-grabber {display:flex}
    .cl-modal .cl-head {padding:10px 18px 12px}
    .cl-main {padding:14px 16px 20px}
    .cl-grid {grid-template-columns:repeat(2,minmax(0,1fr)); gap:10px}
    .cl-thumb {height:128px}
    .cl-thumb img {height:112px}
    .cl-export-split {grid-template-columns:minmax(0,1fr)}
    .cl-export-preview {display:none}
    .model-dock {
      width:calc(100% - 24px); border-radius:22px; padding:8px 10px; gap:6px;
    }
    .dock-sep, .model-zoom {display:none}
    .model-presets {width:100%; justify-content:space-between}
    .model-presets .cl-btn {flex:1; background:var(--sub)}
    .model-status {bottom:112px}
  }
  @media (max-width:420px) {
    .cl-grid {grid-template-columns:minmax(0,1fr)}
  }
  @media (pointer:coarse) {
    .cl-modal .cl-btn, .inline-preview .cl-btn {min-height:38px}
    .cl-form input {font-size:16px}
  }
  @media (prefers-reduced-motion:reduce) { .cl-modal .cl-btn, .cl-card, .cl-option {transition:none} }
  `;

  const create = ({engine,getTitle,setTitle,notify=()=>{},onLoad=()=>{},onSaveState=()=>{},isReadOnly=()=>false}) => {
    if(!document.getElementById('case-library-css')) {
      const sheet=el('style');sheet.id='case-library-css';sheet.textContent=style;document.head.append(sheet);
    }
    const db=store();
    let active=null, timer, lastWrite=Promise.resolve(), saveWork=Promise.resolve(), generation=0, tick=0, hydrating=false, storageWarned=false, dialogRef=null, returnFocus=null;
    const tell=(err, fallback='操作失败，请重试')=>notify(err?.name==='QuotaExceededError' ? '浏览器存储空间不足，请先导出可编辑草稿备份' : (err?.message || fallback));
    const close=()=>{
      if(dialogRef?.open)dialogRef.close();
    };
    const modal=(heading,extraClass='')=>{
      if(!dialogRef?.open)returnFocus=document.activeElement;
      close();
      const dialog=el('dialog',('cl-modal ' + (extraClass===true?'cl-wide':extraClass||'')).trim());
      const grabber=el('div','cl-grabber');grabber.append(el('span'));grabber.addEventListener('click',close);
      const head=el('header','cl-head'),headLeft=el('div','cl-head-left'),headRight=el('div','cl-head-right');
      const h=el('h2','',heading);h.id='cl-title-'+uid();dialog.setAttribute('aria-labelledby',h.id);
      const meta=el('span','cl-head-meta');
      headLeft.append(h,meta);
      const cross=btn('×',close,'cl-close');cross.setAttribute('aria-label','关闭');
      headRight.append(cross);
      head.append(headLeft,headRight);
      const content=el('div','cl-main'),status=el('p','cl-status');status.setAttribute('role','status');
      const main=el('div');content.append(main,status);dialog.append(grabber,head,content);document.body.append(dialog);
      dialogRef=dialog;
      dialog.addEventListener('click',event=>{
        if(event.target!==dialog)return;
        const b=dialog.getBoundingClientRect();
        if(event.clientX<b.left || event.clientX>b.right || event.clientY<b.top || event.clientY>b.bottom)close();
      });
      dialog.addEventListener('close',()=>{
        dialog.remove();
        if(dialogRef!==dialog)return;
        dialogRef=null;
        const trigger=returnFocus?.closest('details:not([open])')?.querySelector('summary') || returnFocus;
        if(trigger?.isConnected)trigger.focus({preventScroll:true});
        returnFocus=null;
      },{once:true});
      dialog.showModal();
      return {dialog,main,status,meta,headRight,cross};
    };

    const quietBackup=()=>{
      clearTimeout(timer);timer=null;
      if(hydrating)return lastWrite;
      const here=generation, version=++tick;
      const current=()=>here===generation && version===tick;
      onSaveState('saving');
      lastWrite=lastWrite.catch(()=>{}).then(async()=>{
        if(!current())return;
        const rec={id:'last',current:active,title:titleOf(getTitle()),state:engine.getState(),updated:Date.now()};
        await db.backup(rec);
        if(current()){storageWarned=false;onSaveState('saved');}
      }).catch(()=>{
        if(!current())return;
        onSaveState('error');
        if(!storageWarned){storageWarned=true;notify('自动保存失败，请导出可编辑草稿备份');}
      });
      return lastWrite;
    };
    const autosave=()=>{
      if(hydrating)return;
      tick++;onSaveState('saving');
      clearTimeout(timer);timer=setTimeout(quietBackup,420);
    };
    document.addEventListener('visibilitychange',()=>{if(document.hidden && timer)quietBackup();});
    window.addEventListener('pagehide',()=>{if(timer)quietBackup();});

    const load=async(state,title,id,backup=true)=>{
      clearTimeout(timer);timer=null;generation++;tick++;
      hydrating=true;
      const old=active;
      try {const restored=window.CaseArchive?.upgrade(state)||state;engine.setState(restored);setTitle(titleOf(title));active=id||null;onLoad(restored);}
      catch(err){active=old;throw err;}
      finally {hydrating=false;}
      if(backup)await quietBackup();
    };
    const newProject=()=>{clearTimeout(timer);timer=null;generation++;tick++;active=null;};
    const restore=async()=>{
      const here=generation, version=tick;
      let last;
      try{
        last=await db.recover();
      }catch{
        if(here===generation && version===tick){onSaveState('error');notify('未能读取本地恢复记录，可从草稿箱打开已保存的版本');}
        return false;
      }
      if(here!==generation || version!==tick)return false;
      if(!last?.state){await quietBackup();return false;}
      try{
        await load(last.state,last.title,last.current,false);
        onSaveState('saved');return true;
      }catch{
        onSaveState('error');notify('未能恢复上次编辑，可从草稿箱打开已保存的版本');
        return false;
      }
    };

    const save=()=>{
      const here=generation;
      const state=engine.getState(),title=titleOf(getTitle()),image=Promise.resolve(engine.exportPNG('mock')).then(thumbnail).catch(()=>'');
      const saveOne=async()=>{
        if(here!==generation)return;
        const id=active || uid(),record={id,title,state,model:CaseDevices.get(state).name,thumb:await image,updated:Date.now()};
        if(here!==generation)return;
        await db.write(record);
        if(here===generation){active=id;await quietBackup();notify('已保存到草稿箱');}
        return id;
      };
      saveWork=saveWork.catch(()=>{}).then(saveOne).catch(err=>{tell(err,'保存失败，请导出可编辑草稿备份');});
      return saveWork;
    };

    const downloadJsonRecord=(title,state)=>{
      const data={format:'caseatelier',version:1,title:titleOf(title),state};
      const blob=new Blob([JSON.stringify(data)],{type:'application/json'});
      if(blob.size>MAX_FILE)throw new Error('草稿超过 72 MB，请缩小照片后再试');
      const url=URL.createObjectURL(blob);
      download(url,fileName(title)+'.case.json');
      setTimeout(()=>URL.revokeObjectURL(url),60000);
    };

    const importFile = async (file,dialog) => {
      if(!file || file.size>MAX_FILE) throw new Error('请选择小于 72 MB 的可编辑草稿');
      let parsed;
      try {parsed=JSON.parse(await file.text());}
      catch {throw new Error('无法读取文件，请选择导出的 JSON 草稿');}
      if(parsed?.format!=='caseatelier' || parsed.version!==1) throw new Error('此文件不是可识别的可编辑草稿');
      if(isReadOnly() || dialogRef!==dialog || !dialog.open)return;
      const state=validate(parsed.state);
      await load(state,titleOf(parsed.title),null);if(dialogRef===dialog)close();notify('已导入草稿，可以继续编辑');
    };
    const importer=(main,status)=>{
      const file=el('input');file.type='file';file.accept='.json,application/json';file.hidden=true;main.append(file);
      file.addEventListener('change',async()=>{
        if(!file.files?.length)return;
        try {await importFile(file.files[0],file.closest('dialog'));}
        catch(err){status.textContent=err.message;file.value='';}
      });
      return ()=>file.click();
    };

    const renameDraft=async rec=>{
      const {dialog,main,status}=modal('重命名草稿');
      const form=el('form','cl-form');const input=el('input');input.id='cl-new-title';input.required=true;input.maxLength=NAME_LIMIT;input.value=rec.title;
      const label=el('label','','设计名称');label.htmlFor=input.id;
      const actions=el('div','cl-actions'),done=btn('保存名称',()=>{},'cl-primary');done.type='submit';
      actions.append(btn('返回草稿箱',drafts),done);form.append(label,input,actions);main.append(form);input.focus();input.select();
      form.addEventListener('submit',async event=>{
        event.preventDefault();if(!input.value.trim()){input.focus();return;}
        done.disabled=true;
        try{
          const record=await db.readProject(rec.id);if(!record)throw new Error('草稿已不存在');
          record.title=titleOf(input.value);record.updated=Date.now();await db.write(record);
          if(active===rec.id){setTitle(record.title);await quietBackup();}if(dialogRef===dialog && dialog.open)await drafts();
        }catch(error){status.textContent=error.message;done.disabled=false;}
      });
    };

    const deleteDraft=rec=>{
      const {dialog,main,status}=modal('删除这份草稿？');
      main.append(el('p','','「'+rec.title+'」将从当前浏览器的草稿箱删除。'));
      const actions=el('div','cl-actions');
      const confirm=btn('删除草稿',async()=>{
        confirm.disabled=true;
        try{
          await db.remove(rec.id);
          if(active===rec.id){newProject();await quietBackup();}
          if(dialogRef===dialog && dialog.open)await drafts();
        }catch(err){status.textContent=err.message;confirm.disabled=false;}
      },'cl-primary');
      actions.append(btn('保留草稿',drafts),confirm);main.append(actions);
    };

    const drafts=async()=>{
      if(isReadOnly())return;
      const {dialog,main,status,meta,headRight,cross}=modal('草稿箱','cl-wide');
      meta.textContent='正在读取…';
      const triggerImport=importer(main,status);
      const importBtn=btn('导入草稿',triggerImport);
      const snapshotBtn=btn('保存当前快照',async()=>{
        snapshotBtn.disabled=true;
        try{if(await save() && dialogRef===dialog && dialog.open)await drafts();}
        finally{snapshotBtn.disabled=false;}
      },'cl-primary');
      headRight.insertBefore(importBtn,cross);
      headRight.insertBefore(snapshotBtn,cross);

      try{
        await saveWork;
        const rows=(await db.list()).sort((a,b)=>b.updated-a.updated);
        if(dialogRef!==dialog || !dialog.open)return;
        meta.textContent='当前浏览器 · '+rows.length+' 份草稿';
        if(!rows.length){
          const empty=el('div','cl-empty');
          const artWrap=el('div','cl-empty-art');
          artWrap.innerHTML=`<svg viewBox="0 0 80 110" fill="none"><rect x="18" y="14" width="44" height="84" rx="11" stroke="currentColor" stroke-width="1.6"/><rect x="24" y="20" width="16" height="17" rx="4.5" stroke="currentColor" stroke-width="1.4"/><path d="M65 8l2.2 5.4 5.8.6-4.4 3.8 1.3 5.6-4.9-3-4.9 3 1.3-5.6-4.4-3.8 5.8-.6Z" fill="var(--accent)"/></svg>`;
          empty.append(artWrap,el('strong','','还没有保存的草稿'),el('p','','把当前的设计存下来，随时回来继续编辑。'));
          empty.append(btn('保存当前设计',async()=>{if(await save() && dialogRef===dialog && dialog.open)await drafts();},'cl-primary'));
          main.append(empty);
          return;
        }
        const grid=el('div','cl-grid');main.append(grid);
        for(const rec of rows){
          const card=el('article','cl-card'),thumb=el('span','cl-thumb');
          const openAction=async()=>{
            try{
              const r=await db.readProject(rec.id);if(!r)throw new Error('草稿已不存在');
              if(dialogRef!==dialog || !dialog.open)return;
              await load(r.state,r.title,r.id);if(dialogRef===dialog)close();notify('已打开「'+r.title+'」');
            }catch(err){status.textContent=err.message;}
          };
          const open=btn('',openAction,'cl-open');
          open.setAttribute('aria-label','打开 '+rec.title);
          if(rec.thumb){const img=el('img');img.alt='';img.src=rec.thumb;thumb.append(img);}
          open.append(thumb,el('span','cl-name',rec.title),el('span','cl-info',rec.model+' · '+day(rec.updated)));

          const controls=el('div','cl-cardtools');
          const openBtn=btn('打开',openAction,'cl-card-open');
          const exportJsonBtn=btn('导出 JSON',async()=>{
            exportJsonBtn.disabled=true;
            try{
              const r=await db.readProject(rec.id);if(!r)throw new Error('草稿已不存在');
              downloadJsonRecord(r.title,r.state);
              notify('已导出 JSON 草稿');
            }catch(err){status.textContent=err.message;}
            finally{exportJsonBtn.disabled=false;}
          });
          const duplicate=btn('复制',async()=>{
            duplicate.disabled=true;
            try{
              const r=await db.readProject(rec.id);if(!r)throw new Error('草稿已不存在');
              const replica={...r,id:uid(),title:titleOf(r.title.slice(0,NAME_LIMIT-5)+' · 副本'),updated:Date.now()};
              await db.write(replica);if(dialogRef===dialog && dialog.open)await drafts();notify('副本已加入草稿箱');
            }catch(err){status.textContent=err.message;duplicate.disabled=false;}
          });
          controls.append(openBtn,exportJsonBtn,duplicate,btn('改名',()=>renameDraft(rec)),btn('删除',()=>deleteDraft(rec)));
          card.append(open,controls);grid.append(card);
        }
        main.append(el('p','cl-drafts-note','草稿默认保存在当前浏览器本地，换设备前可导出 JSON 备份。'));
      }catch{
        meta.textContent='';
        status.textContent='暂时无法读取本地草稿，请检查浏览器存储权限';
      }
    };

    async function basicPreview(main,signal,reason){
      const status=el('p','model-status');status.setAttribute('role','status');
      const stage=el('div','cl-stage'),model=el('div','cl-model'),img=el('img','cl-back');img.alt='包含机身、壳边和镜头开孔的成品背面效果';img.draggable=false;
      const dock=el('div','model-dock');
      const label=el('span','cl-muted','兼容立体预览');label.title=reason+' 当前使用可旋转的成品效果图。';
      const state=engine.getState();
      const {w:logicalWidth,h:logicalHeight,x:inset,r:cornerRadius,unit,depth,sideButtons,device}=engine.getModelMetrics(state);
      const rim=[state.rim,state.base,state.body].find(color=>/^#[\da-f]{6}$/i.test(color)) || '#a9acaa';
      model.style.aspectRatio=logicalWidth+'/'+logicalHeight;
      const front=el('div','cl-front');front.setAttribute('aria-hidden','true');
      if(/^#[\da-f]{6}$/i.test(state.body))front.style.backgroundColor=state.body;
      const screen=el('div','cl-screen');
      const [displayW,displayH]=device.display;
      screen.style.width=displayW*unit/logicalWidth*100+'%';
      screen.style.height=displayH*unit/logicalHeight*100+'%';
      const [sensorW,sensorH]=device.notch??[device.island[0],device.island[2]];
      const displayTop=(device.height-displayH)/2;
      const sensorTop=device.notch?0:Math.max(0,device.island[1]-sensorH/2-displayTop);
      screen.style.setProperty('--sensor-width',sensorW/displayW*100+'%');
      screen.style.setProperty('--sensor-height',sensorH/displayH*100+'%');
      screen.style.setProperty('--sensor-top',sensorTop/displayH*100+'%');
      screen.classList.toggle('notch',Boolean(device.notch));
      const wallpaper=window.Case3D?.screenPreview?.(state.body);
      if(wallpaper)screen.style.backgroundImage='url("'+wallpaper+'")';
      front.append(screen);
      const loading=el('span','cl-muted','正在生成效果图…');stage.append(loading);stage.setAttribute('aria-label',label.title);
      main.append(stage,dock,status);

      const control=el('label','cl-angle');control.append(el('span','','角度'));
      const range=el('input');range.type='range';range.min='0';range.max='360';range.step='1';range.value='0';range.setAttribute('aria-label','成品旋转角度');
      const angle=el('output','','0°');control.append(range,angle);

      let yaw=0,frame=0,start=null,lastFrame=0,observer=null;
      const reduce=window.matchMedia('(prefers-reduced-motion: reduce)');
      const rotate=n=>{
        yaw=n===360?360:(n%360+360)%360;
        const shown=Math.round(yaw);range.value=String(shown);angle.textContent=shown+'°';model.style.transform='rotateY('+yaw+'deg)';
      };
      rotate(18);
      const turn=btn('自动旋转',()=>{if(frame)stop();else if(!reduce.matches){turn.textContent='暂停旋转';turn.setAttribute('aria-pressed','true');lastFrame=0;frame=requestAnimationFrame(tickFrame);}});
      turn.setAttribute('aria-pressed','false');
      const stop=()=>{cancelAnimationFrame(frame);frame=0;turn.textContent='自动旋转';turn.setAttribute('aria-pressed','false');};
      function tickFrame(time){
        if(signal.aborted || document.hidden || reduce.matches){stop();return;}
        if(lastFrame)rotate(yaw+Math.min(100,time-lastFrame)*.026);
        lastFrame=time;frame=requestAnimationFrame(tickFrame);
      }
      const syncMotion=()=>{if(reduce.matches)stop();turn.disabled=reduce.matches;turn.title=reduce.matches?'已启用减少动态效果，可手动旋转':'';};
      syncMotion();reduce.addEventListener('change',syncMotion);
      const onHide=()=>{if(document.hidden)stop();};document.addEventListener('visibilitychange',onHide);
      signal.addEventListener('abort',()=>{stop();observer?.disconnect();reduce.removeEventListener('change',syncMotion);document.removeEventListener('visibilitychange',onHide);},{once:true});
      range.addEventListener('input',()=>{stop();rotate(Number(range.value));});
      stage.addEventListener('pointerdown',e=>{if(start)return;stop();start={x:e.clientX,angle:yaw,id:e.pointerId};stage.setPointerCapture(e.pointerId);});
      stage.addEventListener('pointermove',e=>{if(start?.id===e.pointerId)rotate(start.angle+(e.clientX-start.x)*.85);});
      stage.addEventListener('lostpointercapture',()=>{start=null;});

      const actions=el('div','model-actions');
      actions.append(btn('背面',()=>{stop();rotate(0);}),turn,btn('导出作品',exportDialog,'cl-glb-btn'));
      dock.append(label,el('span','dock-sep'),control,el('span','dock-sep'),actions);

      function buildSides() {
        const w=model.clientWidth,h=model.clientHeight;
        if(!w || !h)return;
        const scale=h/logicalHeight,r=cornerRadius*scale,d=depth*scale,edges=[],verts=[];
        [[w-r,r,-90],[w-r,h-r,0],[r,h-r,90],[r,r,180]].forEach(([cx,cy,a])=>{
          for(let step=0;step<=7;step++){
            const theta=(a+90*step/7)*Math.PI/180;verts.push([cx+r*Math.cos(theta),cy+r*Math.sin(theta)]);
          }
        });
        verts.forEach(([x,y],i)=>{
          const [x2,y2]=verts[(i+1)%verts.length],dx=x2-x,dy=y2-y,len=Math.hypot(dx,dy),ux=dx/len,uy=dy/len;
          const edge=el('div','cl-edge');edge.setAttribute('aria-hidden','true');
          edge.style.width=d+'px';edge.style.height=(len+.25)+'px';
          edge.style.backgroundColor=rim;
          edge.style.transform='matrix3d(0,0,-1,0,'+[ux,uy,0,0,uy,-ux,0,0,x,y,d/2,1].join(',')+')';
          if(len>h*.5){
            const normalX=x>w/2?1:-1;
            for(const button of sideButtons){
              if(button.normalX!==normalX)continue;
              const key=el('i','cl-edge-key');
              const centerY=h/2-button.y*scale,buttonHeight=button.length*scale;
              key.style.top=((centerY-y)*uy-buttonHeight/2)+'px';
              key.style.height=buttonHeight+'px';
              key.style.width=Math.min(d*.88,button.width*scale)+'px';
              key.classList.toggle('camera',Boolean(button.camera));
              key.title=button.name;
              edge.append(key);
            }
          }
          edges.push(edge);
        });
        img.style.cssText='width:'+320/logicalWidth*100+'%;height:'+632/610*100+'%;top:'+(-8/610*100)+'%;left:'+(-(10+inset)/logicalWidth*100)+'%;transform:translateZ('+(d/2+.1)+'px)';
        screen.style.borderRadius=Math.max(0,r-(logicalWidth-displayW*unit)*scale/2)+'px';
        front.style.borderRadius=r+'px';front.style.transform='rotateY(180deg) translateZ('+(d/2+.1)+'px)';
        model.replaceChildren(...edges,img,front);
      }
      try{
        const src=await engine.exportPNG('mock');if(signal.aborted)return;
        img.src=src;await img.decode();if(signal.aborted)return;
        stage.replaceChildren(model);buildSides();observer=new ResizeObserver(buildSides);observer.observe(model);
      }catch{if(!signal.aborted){status.textContent='未能生成效果图，请返回 2D 后重试';loading.remove();}}
    }

    function preview(host){
      if(!host){
        const sheet=modal('3D 成品预览','cl-wide');
        const surface=el('div','preview-dialog-host');
        sheet.main.append(surface);
        const release=preview(surface);
        sheet.dialog.addEventListener('close',release,{once:true});
        return ()=>{if(sheet.dialog.open)sheet.dialog.close();};
      }
      const main=el('div','inline-preview');
      const lifetime=new AbortController(),webgl=new AbortController();
      host.replaceChildren(main);
      const fallback=reason=>{
        if(webgl.signal.aborted)return;
        webgl.abort();
        main.replaceChildren();basicPreview(main,lifetime.signal,reason);
      };
      if(window.Case3D?.create)renderModel(main,webgl.signal,fallback);
      else fallback('三维模块未载入。');
      return ()=>{
        webgl.abort();lifetime.abort();main.remove();
      };
    }

    async function renderModel(main,signal,fallback){
      const status=el('p','model-status');status.setAttribute('role','status');
      const stage=el('div','model-stage');stage.setAttribute('aria-label','三维模型，拖动旋转，滚轮或双指缩放');
      const loading=el('div','model-loading','正在生成三维模型…');loading.setAttribute('role','status');stage.append(loading);

      const dock=el('div','model-dock');
      dock.setAttribute('role','toolbar');dock.setAttribute('aria-label','三维预览控制栏');

      const modes=el('div','model-modes');
      modes.setAttribute('role','group');modes.setAttribute('aria-label','装配状态');

      let view,installed=true,spinning=false,busy=false;
      const controls=[],presetButtons=[];
      const control=(text,fn,cls='')=>{const b=btn(text,fn,cls);b.disabled=true;controls.push(b);return b;};

      const changeInstalled=value=>{
        installed=value;view?.setInstalled(value);
        fitted.setAttribute('aria-pressed',String(value));empty.setAttribute('aria-pressed',String(!value));
      };
      const fitted=control('装机',()=>changeInstalled(true)),empty=control('空壳',()=>changeInstalled(false));
      modes.append(fitted,empty);fitted.setAttribute('aria-pressed','true');empty.setAttribute('aria-pressed','false');

      const views=el('div','model-presets');
      views.setAttribute('role','group');views.setAttribute('aria-label','模型视角');
      const markPreset=activeBtn=>{
        presetButtons.forEach(b=>b.setAttribute('aria-pressed',String(b===activeBtn)));
      };

      const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
      const spin=control('自动旋转',()=>setSpin(!spinning));
      const setSpin=value=>{
        spinning=!!value&&!reduced.matches;view?.setAuto(spinning);
        spin.setAttribute('aria-pressed',String(spinning));
        spin.textContent=spinning?'暂停旋转':'自动旋转';
        if(spinning)markPreset(null);
      };
      const addPreset=(label,yaw,pitch)=>{
        const b=control(label,()=>{setSpin(false);view?.setAngle(yaw);view?.setPitch(pitch);markPreset(b);});
        b.setAttribute('aria-pressed','false');
        presetButtons.push(b);
        views.append(b);
      };
      addPreset('背面',0,0);
      addPreset('左侧',-86,5);
      addPreset('右侧',86,5);
      addPreset('正面',180,0);
      addPreset('底部',0,-70);

      const actions=el('div','model-actions');
      const reset=control('复位',()=>{setSpin(false);markPreset(null);view?.reset();});
      const exportModel=control('下载 GLB',async()=>{
        if(!view||busy)return;busy=true;exportModel.disabled=true;exportModel.textContent='导出中…';
        try{
          const currentMode=installed?'装机':'空壳',blob=await view.exportGLB();
          if(signal.aborted)return;
          const url=URL.createObjectURL(blob);
          download(url,fileName(getTitle())+'-'+currentMode+'.glb');setTimeout(()=>URL.revokeObjectURL(url),60000);
          status.textContent='已准备好 GLB 模型文件。';
        }catch{if(!signal.aborted)status.textContent='模型导出失败，请重试。';}
        finally{busy=false;if(!signal.aborted){exportModel.disabled=false;exportModel.textContent='下载 GLB';}}
      },'cl-glb-btn');
      actions.append(reset,spin,exportModel);

      const sizes=el('div','model-zoom');
      const less=control('−',()=>view?.zoomBy(1/1.18)),more=control('＋',()=>view?.zoomBy(1.18));
      less.setAttribute('aria-label','缩小三维模型');more.setAttribute('aria-label','放大三维模型');
      sizes.append(less,more);

      dock.append(modes,el('span','dock-sep'),views,el('span','dock-sep'),actions,el('span','dock-sep'),sizes);
      main.append(stage,dock,status);

      const stopMotion=()=>{if(spinning)setSpin(false);markPreset(null);};
      const mediaChanged=()=>{if(reduced.matches)stopMotion();if(view)spin.disabled=reduced.matches;};
      stage.addEventListener('pointerdown',stopMotion,true);stage.addEventListener('keydown',stopMotion,true);reduced.addEventListener('change',mediaChanged);
      window.addEventListener('case-theme-change',ev=>view?.setTheme?.(ev.detail?.dark),{signal});
      signal.addEventListener('abort',()=>{reduced.removeEventListener('change',mediaChanged);view?.dispose();},{once:true});

      try{
        await new Promise(requestAnimationFrame);
        if(signal.aborted)return;
        const built=await window.Case3D.create(stage,engine,{onUnavailable:()=>fallback('WebGL 上下文已中断。')});
        if(signal.aborted){built.dispose();return;}
        view=built;loading.remove();stage.dataset.ready='true';
        controls.forEach(b=>b.disabled=false);mediaChanged();setSpin(false);
      }catch(error){
        fallback(/WebGL/i.test(error?.message)?'未能启用 WebGL。':'三维模型载入失败。');
      }
    }

    const exportDialog=()=>{
      const {dialog,main,status}=modal('导出作品','cl-export-modal');
      const split=el('div','cl-export-split');
      const previewBox=el('div','cl-export-preview');
      const curState=engine.getState(),dev=CaseDevices.get(curState);
      const previewImg=el('img');previewImg.alt='当前设计预览';
      const pTitle=el('strong','',titleOf(getTitle()));
      const pSub=el('small','',dev.name+' · '+(finishNames[curState.finish]||'定制壳体'));
      previewBox.append(previewImg,pTitle,pSub);
      engine.exportPNG('mock',curState,1.4).then(url=>{if(dialogRef===dialog)previewImg.src=url;}).catch(()=>{previewImg.remove();});

      const options=el('div','cl-options');
      split.append(previewBox,options);
      main.append(split);

      const iconPaths={
        art:'<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="8.5" cy="9.5" r="1.5"/><path d="m21 16-5-5-6 6-3-3-4 4"/>',
        mock:'<rect x="6" y="2.5" width="12" height="19" rx="3"/><rect x="8.5" y="5" width="4.2" height="4.4" rx="1.1"/>',
        glb:'<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3z"/><path d="M12 12l8-4.5M12 12v9M12 12L4 7.5"/>',
        json:'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/>'
      };

      const option=(name,format,detail,iconKey,featured,action)=>{
        const b=btn('',async()=>{
          b.disabled=true;b.setAttribute('aria-busy','true');status.textContent='正在生成 '+format+' 文件…';
          try{await action();status.textContent='文件已准备好，请查看浏览器下载。';}
          catch(err){status.textContent=err.message||'导出失败，请重试';}
          finally{b.disabled=false;b.removeAttribute('aria-busy');}
        },'cl-option'+(featured?' cl-featured':''));
        const copy=el('span','cl-option-copy');
        copy.append(el('strong','',format+' '+name),el('span','cl-option-detail',detail));
        b.setAttribute('aria-label',format+' '+name+'。'+detail);
        b.append(svgIcon(iconPaths[iconKey]),copy);
        options.append(b);
      };
      const png=async(kind,suffix)=>download(await engine.exportPNG(kind),fileName(getTitle())+'-'+suffix+'.png');
      option('图案','PNG','保留壳底与图案，透明壳底自动保留透明区域。','art',false,()=>png('art','图案'));
      option('上壳效果图','PNG','包含机身颜色、镜头与壳边，适合直接分享。','mock',true,()=>png('mock','效果'));
      if(window.Case3D?.exportGLB){
        const modelOption=(installed,detail)=>{
          const variant=installed?'装机':'空壳';
          option(variant+'模型','GLB',detail,'glb',false,async()=>{
            const name=fileName(getTitle()),blob=await Case3D.exportGLB(engine,{installed});
            const url=URL.createObjectURL(blob);
            download(url,name+'-'+variant+'.glb');setTimeout(()=>URL.revokeObjectURL(url),60000);
          });
        };
        modelOption(false,'保留壳体、图案和配件，方便查看内壁与开孔。');
        modelOption(true,'包含手机与当前壳体，可查看装配效果。');
      }
      option('可编辑草稿','JSON','包含照片与所有图层，可在另一台设备上导入。','json',false,()=>downloadJsonRecord(getTitle(),engine.getState()));

      if(!isReadOnly()){
        const foot=el('div','cl-export-foot');
        foot.append(el('span','','需要从其他设备继续创作？'),btn('导入可编辑草稿 ›',importer(main,status),'cl-link-btn'));
        main.append(foot);
      }
    };

    return {modal,save,drafts,preview,exportDialog,autosave,restore,newProject};
  };
  window.CaseLibrary={create};
})();
