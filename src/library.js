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
  const el = (tag, cls, text) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined) node.textContent = text;
    return node;
  };
  const btn = (label, fn, cls = '') => {
    const b = el('button', 'cl-btn ' + cls, label);
    b.type = 'button';
    b.addEventListener('click', fn);
    return b;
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
    const canvas=el('canvas'); canvas.height=224; canvas.width=Math.max(1,Math.round(224*image.naturalWidth/image.naturalHeight));
    const ctx=canvas.getContext('2d'); ctx.drawImage(image,0,0,canvas.width,canvas.height);
    return canvas.toDataURL('image/webp',0.80);
  }
  const style = `
  dialog.cl-modal {
    --modal-border:var(--control-border,#858278);
    box-sizing:border-box; width:min(490px,calc(100% - 32px)); max-width:none;
    max-height:min(calc(100dvh - 32px),960px); margin:auto; padding:0; overflow:auto; overscroll-behavior:contain;
    border:1px solid var(--line); border-radius:16px; background:var(--surface,#fff); color:var(--ink);
    box-shadow:0 16px 64px rgb(40 35 28 / 18%); font:inherit; font-size:14px; line-height:1.55; text-align:left;
  }
  dialog.cl-modal::backdrop {background:rgb(37 33 28 / 35%)}
  dialog.cl-modal.cl-wide {width:min(740px,calc(100% - 32px))}
  .cl-modal *, .cl-modal *::after {box-sizing:border-box}
  .cl-modal .cl-head {
    position:sticky; top:0; z-index:3; display:flex; justify-content:space-between; align-items:center;
    gap:16px; padding:12px 20px; background:var(--surface,#fff); border-bottom:1px solid var(--line);
  }
  .cl-modal .cl-head h2 {margin:0; color:var(--ink); font:inherit; font-size:18px; font-weight:600}
  .cl-main {padding:18px 20px 20px}
  .cl-main p {overflow-wrap:anywhere}
  .cl-main > div > p:first-child {margin-top:0}
  .cl-main p:not([class]) {color:var(--muted); line-height:1.7}
  .cl-modal button, .cl-modal input, .cl-modal textarea {font-family:inherit}
  .cl-modal .cl-btn {
    display:inline-flex; align-items:center; justify-content:center; min-height:36px;
    padding:8px 12px; margin:0; border:1px solid transparent; border-radius:8px;
    background:var(--stage,#f1f0ec); color:var(--ink); font-size:13px; font-weight:500;
    line-height:1.4; text-align:center; cursor:pointer; touch-action:manipulation; transition:background-color .15s;
  }
  .cl-modal .cl-btn:enabled:hover {background:#e9e6de}
  .cl-modal :is(.cl-btn,input,textarea,canvas):focus-visible {outline:2px solid var(--accent); outline-offset:2px}
  .cl-modal .cl-btn:disabled {opacity:.56; cursor:default}
  .cl-modal .cl-primary {background:var(--accent,#ad4d35); color:#fff}
  .cl-modal .cl-primary:enabled:hover {background:#90412c}
  .cl-modal .cl-close {width:36px; padding:0; font-size:23px; font-weight:400; color:var(--muted); background:transparent}
  .cl-bar,.cl-actions {display:flex; align-items:center; gap:8px}
  .cl-bar {justify-content:space-between; margin-bottom:14px}
  .cl-muted,.cl-info,.cl-status {color:var(--muted); font-size:13px; line-height:1.5}
  .cl-muted {margin:0}
  .cl-actions {justify-content:flex-end; flex-wrap:wrap; margin-top:16px}
  .cl-status {margin:12px 0 0}
  .cl-status:empty {display:none}
  .cl-form label {display:block; margin-bottom:6px; color:var(--muted); font-size:13px}
  .cl-form input {width:100%; border:1px solid var(--modal-border); border-radius:8px; padding:10px 12px; background:var(--surface,#fff); color:var(--ink); font:inherit}
  .cl-grid {display:grid; grid-template-columns:repeat(auto-fill,minmax(180px,1fr)); gap:12px}
  .cl-card {min-width:0; overflow:hidden; border:1px solid var(--line); border-radius:12px}
  .cl-modal .cl-btn.cl-open {width:100%; display:block; border:0; border-radius:0; padding:0; background:transparent; text-align:left}
  .cl-modal .cl-btn.cl-open:focus-visible {outline-offset:-3px}
  .cl-thumb {display:grid; place-items:center; height:156px; background:var(--stage,#f1f0ec)}
  .cl-thumb img {display:block; width:85%; height:136px; object-fit:contain}
  .cl-name,.cl-info {display:block; padding:0 12px}
  .cl-name {overflow:hidden; margin:10px 0 3px; color:var(--ink); font-size:14px; font-weight:600; text-overflow:ellipsis; white-space:nowrap}
  .cl-info {font-size:12px}
  .cl-cardtools {display:flex; flex-wrap:wrap; gap:2px; padding:4px}
  .cl-cardtools .cl-btn {padding:5px 8px; background:transparent; color:var(--muted); font-size:12px}
  .cl-empty {padding:36px 16px; background:var(--page,#faf9f5); border-radius:12px; text-align:center}
  .cl-empty strong {font-weight:600; font-size:16px}
  .cl-empty p {margin:6px 0 16px; font-size:13px}
  .cl-options {display:grid}
  .cl-modal .cl-option {
    display:grid; grid-template-columns:48px minmax(0,1fr) 10px; gap:12px; align-items:center;
    width:100%; padding:15px 8px; background:transparent; text-align:left;
  }
  .cl-options .cl-option + .cl-option {border-top:1px solid var(--line); border-top-right-radius:0; border-top-left-radius:0}
  .cl-modal .cl-option:enabled:hover {background:var(--page,#faf9f5)}
  .cl-option::after {content:''; width:7px; height:7px; border:solid var(--muted); border-width:1.5px 1.5px 0 0; transform:rotate(45deg)}
  .cl-option-copy {display:grid; gap:4px}
  .cl-option-copy strong {color:var(--ink); font-weight:600; font-size:14px}
  .cl-option-detail {color:var(--muted); font-weight:400; font-size:13px; line-height:1.5}
  .cl-format {display:grid; place-items:center; height:38px; border-radius:8px; background:var(--stage,#f1f0ec); color:var(--muted); font:600 12px/1 ui-monospace,monospace}
  .cl-options ~ .cl-actions {justify-content:flex-start; padding-top:14px; border-top:1px solid var(--line)}
  .preview-dialog-host {height:clamp(240px,60dvh,640px)}
  .inline-preview {
    position:relative; isolation:isolate; width:100%; height:100%; min-height:0; min-width:0;
    display:grid; grid-template-rows:auto minmax(0,1fr); grid-template-columns:minmax(0,1fr);
  }
  .inline-preview .model-top {
    z-index:2; display:flex; align-items:center; gap:8px; flex-wrap:wrap; min-width:0;
    padding:0 clamp(8px,2vw,24px) 3px;
  }
  .inline-preview :is(.model-modes,.model-zoom,.model-options>summary,.cl-angle,.model-actions) {
    display:inline-flex; align-items:center; gap:2px; padding:2px; border:1px solid var(--line);
    border-radius:8px; background:var(--surface,#fff); color:var(--ink);
  }
  .inline-preview :is(.cl-btn,summary) {
    display:inline-flex; align-items:center; justify-content:center; margin:0; border:0; border-radius:6px;
    min-height:32px; padding:4px 9px; background:transparent; color:var(--ink); font:inherit; font-size:13px;
    line-height:1.3; cursor:pointer; touch-action:manipulation; white-space:nowrap;
  }
  .inline-preview :is(.cl-btn,summary):hover {background:var(--bg,#faf9f5)}
  .inline-preview .cl-btn[aria-pressed=true] {background:var(--tint,#f5e7e0); color:var(--accent-hover,#893d29); font-weight:600; box-shadow:inset 0 -2px var(--accent)}
  .inline-preview .cl-btn:disabled {opacity:.48;cursor:default}
  .inline-preview .model-zoom {margin-left:auto}
  .inline-preview .model-zoom .cl-btn {min-width:32px; font-size:17px}
  .inline-preview .model-options {position:relative}
  .inline-preview .model-options>summary {gap:8px;padding:0 10px;min-height:38px;list-style:none}
  .model-options>summary::-webkit-details-marker {display:none}
  .model-options>summary::after {content:'';width:6px;height:6px;border:solid currentColor;border-width:0 1.5px 1.5px 0;transform:rotate(45deg) translateY(-1px)}
  .model-options[open]>summary::after {transform:rotate(225deg) translateY(-1px)}
  .model-options-body {position:absolute;z-index:4;right:0;top:calc(100% + 5px);width:208px;padding:6px;display:grid;gap:3px;max-height:min(260px,45dvh);overflow:auto;background:var(--surface);border:1px solid var(--line);border-radius:10px;box-shadow:0 5px 22px #352e2426}
  .model-options-body>.cl-btn {width:100%;justify-content:flex-start}
  .model-presets {display:flex;gap:2px;border-bottom:1px solid var(--line);padding-bottom:4px;margin-bottom:2px}
  .model-presets .cl-btn {flex:1}
  .model-stage,.cl-stage {position:relative;overflow:hidden;width:100%;height:100%;min-height:0;touch-action:none}
  .model-stage canvas {display:block;width:100%;height:100%;touch-action:none}
  .inline-preview .model-stage canvas:focus-visible {outline:2px solid var(--accent);outline-offset:-3px}
  .model-loading {position:absolute;inset:0;display:grid;place-items:center;font-size:13px;color:var(--muted);pointer-events:none}
  .model-status {position:absolute;z-index:1;bottom:5px;left:50%;transform:translateX(-50%);width:max-content;max-width:95%;padding:4px 8px;border-radius:5px;background:var(--surface);color:var(--muted);font-size:12px;text-align:center}
  .model-status:empty {display:none}
  .cl-stage {display:grid;place-items:center;perspective:850px;cursor:grab;user-select:none}
  .preview-fallback-mode {font-size:13px;font-weight:600;color:var(--muted);margin-right:auto}
  .inline-preview .cl-angle {gap:4px;margin:0;padding-inline:6px;font-size:12px;color:var(--muted)}
  .inline-preview .cl-angle input {width:clamp(44px,9vw,98px);height:32px;accent-color:var(--accent)}
  .inline-preview .cl-angle output {width:3em;text-align:right;font-variant-numeric:tabular-nums}
  @media (pointer:coarse) {
    .inline-preview :is(.cl-btn,.model-options>summary) {min-width:44px;min-height:44px}
    .inline-preview .model-zoom .cl-btn {min-width:44px}
    .inline-preview .cl-angle input {height:44px}
  }
  .cl-stage:active{cursor:grabbing}.cl-model{height:85%;position:relative;transform-style:preserve-3d;pointer-events:none}
  .cl-model img.cl-back{max-width:none;position:absolute;display:block;backface-visibility:hidden;user-select:none}
  .cl-front,.cl-edge{position:absolute;backface-visibility:hidden}.cl-front{inset:0;background:#a4a7a1;border:1px solid #6a6e68;display:grid;place-items:center}
  .cl-screen{position:relative;border:1px solid #0c0d0e;background:#202b38 center/cover no-repeat;overflow:hidden}
  .cl-screen::before{content:'';position:absolute;top:var(--sensor-top);left:50%;transform:translateX(-50%);width:var(--sensor-width);height:var(--sensor-height);border-radius:50px;background:#0c0d0e}
  .cl-screen.notch::before{border-radius:0 0 8px 8px}
  .cl-edge{left:0;top:0;transform-origin:0 0;background-image:linear-gradient(90deg,#ffffff59,transparent 18%,#0000001f 76%,#ffffff4d)}.cl-edge-key{position:absolute;left:50%;transform:translateX(-50%);border-radius:4px;background:#737972;border:1px solid #4e534f}
  .cl-edge-key.camera{background:#292e32;border-color:#4e5357}
  @media (max-width:600px) {
    dialog.cl-modal,dialog.cl-modal.cl-wide {
      width:calc(100% - 20px);
      max-height:calc(100dvh - 20px - env(safe-area-inset-top,0px) - env(safe-area-inset-bottom,0px));
    }
    .cl-main {padding:14px}
    .cl-modal .cl-head {padding:6px 10px 6px 14px}
    .cl-modal .cl-btn {min-height:44px}
    .cl-modal .cl-close {min-width:44px}
    .cl-grid {grid-template-columns:repeat(auto-fit,minmax(min(100%,145px),1fr)); gap:8px}
    .cl-thumb {height:120px}
    .cl-thumb img {height:106px}
    .cl-cardtools {gap:0; padding:2px}
    .cl-cardtools .cl-btn {min-width:44px; flex:1 0 auto; padding:4px; font-size:12px}
    .cl-form input {font-size:16px}
    .cl-modal .cl-option {padding:12px 4px; gap:10px}
  }
  @media (max-height:500px) {
    dialog.cl-modal {max-height:calc(100dvh - 12px)}
  }
  @media (prefers-reduced-motion:reduce) { .cl-modal .cl-btn {transition:none} }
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
    const modal=(heading,wide=false)=>{
      // Nested views (e.g. draft → rename) share the same workbench entry point.
      if(!dialogRef?.open)returnFocus=document.activeElement;
      close();
      const dialog=el('dialog','cl-modal'+(wide?' cl-wide':''));
      const head=el('header','cl-head'),h=el('h2','',heading);h.id='cl-title-'+uid();dialog.setAttribute('aria-labelledby',h.id);
      const cross=btn('×',close,'cl-close');cross.setAttribute('aria-label','关闭');head.append(h,cross);
      const content=el('div','cl-main'),status=el('p','cl-status');status.setAttribute('role','status');
      const main=el('div');content.append(main,status);dialog.append(head,content);document.body.append(dialog);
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
      return {dialog,main,status};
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
      // An earlier write can finish while this revision is still debouncing.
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
      const {dialog,main,status}=modal('草稿箱',true);
      const bar=el('div','cl-bar'),count=el('p','cl-muted','正在读取…');
      bar.append(count,btn('导入草稿',importer(main,status)));main.append(bar);
      try{
        await saveWork;
        const rows=(await db.list()).sort((a,b)=>b.updated-a.updated);
        if(dialogRef!==dialog || !dialog.open)return;
        count.textContent='当前浏览器 · '+rows.length+' 份草稿';
        if(!rows.length){
          const empty=el('div','cl-empty');empty.append(el('strong','','还没有保存的草稿'),el('p','','把当前的设计存下来，随时回来继续编辑。'));
          empty.append(btn('保存当前设计',async()=>{if(await save() && dialogRef===dialog && dialog.open)await drafts();},'cl-primary'));main.append(empty);return;
        }
        const grid=el('div','cl-grid');main.append(grid);
        for(const rec of rows){
          const card=el('article','cl-card'),thumb=el('span','cl-thumb'),open=btn('',async()=>{
            try{
              const r=await db.readProject(rec.id);if(!r)throw new Error('草稿已不存在');
              if(dialogRef!==dialog || !dialog.open)return;
              await load(r.state,r.title,r.id);if(dialogRef===dialog)close();notify('已打开「'+r.title+'」');
            }catch(err){status.textContent=err.message;}
          },'cl-open');
          open.setAttribute('aria-label','打开 '+rec.title);
          if(rec.thumb){const img=el('img');img.alt='';img.src=rec.thumb;thumb.append(img);}
          open.append(thumb,el('span','cl-name',rec.title),el('span','cl-info',rec.model+' · '+day(rec.updated)));
          const controls=el('div','cl-cardtools');
          const duplicate=btn('复制一版',async()=>{
            duplicate.disabled=true;
            try{
              const r=await db.readProject(rec.id);if(!r)throw new Error('草稿已不存在');
              const replica={...r,id:uid(),title:titleOf(r.title.slice(0,NAME_LIMIT-5)+' · 副本'),updated:Date.now()};
              await db.write(replica);if(dialogRef===dialog && dialog.open)await drafts();notify('副本已加入草稿箱');
            }catch(err){status.textContent=err.message;duplicate.disabled=false;}
          });
          controls.append(duplicate,btn('改名',()=>renameDraft(rec)),btn('删除',()=>deleteDraft(rec)));
          card.append(open,controls);grid.append(card);
        }
      }catch(err){count.textContent='';status.textContent='暂时无法读取本地草稿，请检查浏览器存储权限';}
    };
    function previewOptions(toolbar,signal){
      const menu=el('details','model-options'),summary=el('summary','','视图选项'),body=el('div','model-options-body');
      menu.append(summary,body);toolbar.append(menu);
      document.addEventListener('pointerdown',e=>{if(menu.open&&!menu.contains(e.target))menu.open=false;},{signal});
      menu.addEventListener('keydown',e=>{
        if(e.key!=='Escape'||!menu.open)return;
        e.preventDefault();e.stopPropagation();menu.open=false;summary.focus();
      });
      body.addEventListener('click',e=>{if(e.target.closest('button')){menu.open=false;summary.focus({preventScroll:true});}});
      return body;
    }
    async function basicPreview(main,signal,reason){
      const toolbar=el('div','model-top'),label=el('span','preview-fallback-mode','兼容预览');
      label.title=reason+' 当前使用可旋转的成品效果图。';
      toolbar.append(label);main.append(toolbar);
      const status=el('p','model-status');status.setAttribute('role','status');
      const stage=el('div','cl-stage'),model=el('div','cl-model'),img=el('img','cl-back');img.alt='包含机身、壳边和镜头开孔的成品背面效果';img.draggable=false;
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
      const loading=el('span','cl-muted','正在生成效果图…');stage.append(loading);stage.setAttribute('aria-label',label.title);main.append(stage,status);
      const control=el('label','cl-angle');control.append(el('span','','旋转角度'));
      const range=el('input');range.type='range';range.min='0';range.max='360';range.step='1';range.value='0';range.setAttribute('aria-label','成品旋转角度');
      const angle=el('output','','0°');control.append(range,angle);toolbar.append(control);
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
      const actions=previewOptions(toolbar,signal);actions.append(turn,btn('回到背面',()=>{stop();rotate(0);}),btn('导出作品',exportDialog));
      function buildSides() {
        const w=model.clientWidth,h=model.clientHeight;
        if(!w || !h)return;
        const scale=h/logicalHeight,r=cornerRadius*scale,d=depth*scale,edges=[],verts=[];
        // Follow the same rounded silhouette as the rendered back. Each edge is a real
        // quadrilateral spanning the case depth, including at a strict 90-degree view.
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
              // The right edge runs downward around the outline and the left edge runs upward.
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
      // A standalone library consumer can still open a preview without providing a workbench.
      if(!host){
        const sheet=modal('3D 成品预览',true);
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
      const top=el('div','model-top'),modes=el('div','model-modes');top.append(modes);
      modes.setAttribute('role','group');modes.setAttribute('aria-label','装配状态');
      let view,installed=true,spinning=false,busy=false;
      const controls=[];
      const control=(text,fn,cls='')=>{const b=btn(text,fn,cls);b.disabled=true;controls.push(b);return b;};
      const changeInstalled=value=>{
        installed=value;view?.setInstalled(value);
        fitted.setAttribute('aria-pressed',String(value));empty.setAttribute('aria-pressed',String(!value));};
      const fitted=control('装机',()=>changeInstalled(true)),empty=control('空壳',()=>changeInstalled(false));
      modes.append(fitted,empty);fitted.setAttribute('aria-pressed','true');empty.setAttribute('aria-pressed','false');
      const stage=el('div','model-stage');stage.setAttribute('aria-label','三维模型，拖动旋转，滚轮或双指缩放');
      const loading=el('div','model-loading','正在生成三维模型…');loading.setAttribute('role','status');stage.append(loading);
      main.append(top,stage,status);
      const views=el('div','model-presets');
      const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
      const spin=control('自动旋转',()=>setSpin(!spinning));
      const setSpin=value=>{
        spinning=!!value&&!reduced.matches;view?.setAuto(spinning);spin.setAttribute('aria-pressed',String(spinning));spin.textContent=spinning?'暂停旋转':'自动旋转';
      };
      const viewAt=(yaw,pitch)=>{setSpin(false);view?.setAngle(yaw);view?.setPitch(pitch);};
      const reset=control('复位',()=>{setSpin(false);view?.reset();});
      const sizes=el('div','model-zoom');
      const less=control('−',()=>view?.zoomBy(1/1.18)),more=control('＋',()=>view?.zoomBy(1.18));less.setAttribute('aria-label','缩小三维模型');more.setAttribute('aria-label','放大三维模型');
      sizes.append(less,more);top.append(sizes);
      views.setAttribute('role','group');views.setAttribute('aria-label','模型视角');
      views.append(control('背面',()=>viewAt(0,0)),control('左侧',()=>viewAt(-86,5)),
        control('右侧',()=>viewAt(86,5)),control('正面',()=>viewAt(180,0)));
      const actions=previewOptions(top,signal);actions.append(views,reset);
      const exportModel=control('下载 3D 模型',async()=>{
        if(!view||busy)return;busy=true;exportModel.disabled=true;exportModel.textContent='正在导出…';
        try{
          const currentMode=installed?'装机':'空壳',blob=await view.exportGLB();
          if(signal.aborted)return;
          const url=URL.createObjectURL(blob);
          download(url,fileName(getTitle())+'-'+currentMode+'.glb');setTimeout(()=>URL.revokeObjectURL(url),60000);
          status.textContent='已准备好 GLB 模型文件。';
        }catch{if(!signal.aborted)status.textContent='模型导出失败，请重试。';}
        finally{busy=false;if(!signal.aborted){exportModel.disabled=false;exportModel.textContent='下载 3D 模型';}}
      },'cl-primary');
      actions.append(spin,exportModel);
      const stopMotion=()=>{if(spinning)setSpin(false);};
      const mediaChanged=()=>{if(reduced.matches)stopMotion();if(view)spin.disabled=reduced.matches;};
      stage.addEventListener('pointerdown',stopMotion,true);stage.addEventListener('keydown',stopMotion,true);reduced.addEventListener('change',mediaChanged);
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
      const {main,status}=modal('导出作品');const options=el('div','cl-options');main.append(options);
      const option=(name,format,detail,action)=>{
        const b=btn('',async()=>{
          b.disabled=true;b.setAttribute('aria-busy','true');status.textContent='正在生成'+format+' 文件…';
          try{await action();status.textContent='文件已准备好，请查看浏览器下载。';}
          catch(err){status.textContent=err.message||'导出失败，请重试';}
          finally{b.disabled=false;b.removeAttribute('aria-busy');}
        },'cl-option');
        const copy=el('span','cl-option-copy');
        copy.append(el('strong','',name),el('span','cl-option-detail',detail));
        b.setAttribute('aria-label',name+' '+format+'。'+detail);
        b.append(el('span','cl-format',format),copy);options.append(b);
      };
      const png=async(kind,suffix)=>download(await engine.exportPNG(kind),fileName(getTitle())+'-'+suffix+'.png');
      option('图案','PNG','保留壳底和图案，透明壳底保留透明区域。',()=>png('art','图案'));
      option('上壳效果图','PNG','包含机身颜色、镜头和壳边，适合分享。',()=>png('mock','效果'));
      if(window.Case3D?.exportGLB)option('三维模型','GLB','下载带当前图案与配件的装机模型。',async()=>{
        const name=fileName(getTitle()),blob=await Case3D.exportGLB(engine,{installed:true});
        const url=URL.createObjectURL(blob);download(url,name+'-装机.glb');setTimeout(()=>URL.revokeObjectURL(url),60000);
      });
      option('可编辑草稿','JSON','包含照片与所有图层，可在另一台设备上导入。',()=>{
        const data={format:'caseatelier',version:1,title:titleOf(getTitle()),state:engine.getState()};
        const blob=new Blob([JSON.stringify(data)],{type:'application/json'});
        if(blob.size>MAX_FILE)throw new Error('草稿超过 72 MB，请缩小照片后再试');
        const url=URL.createObjectURL(blob);download(url,fileName(getTitle())+'.case.json');setTimeout(()=>URL.revokeObjectURL(url),60000);
      });
      if(!isReadOnly()){
        const actions=el('div','cl-actions');actions.append(btn('导入可编辑草稿',importer(main,status)));main.append(actions);
      }
    };
    return {modal,save,drafts,preview,exportDialog,autosave,restore,newProject};
  };
  window.CaseLibrary={create};
})();
