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
        !['17','18'].includes(String(state.series)) || !['数字版','Plus','Pro','Pro Max'].includes(state.variant)) throw new Error('草稿机型或图层格式不正确');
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
  dialog.cl-modal {box-sizing:border-box;width:min(540px,calc(100vw - 28px));max-width:initial;max-height:min(88dvh,870px);margin:auto;padding:0;border:1px solid #e1ded7;border-radius:21px;color:#25251f;background:#fffcf6;box-shadow:0 24px 90px #2d261c3b;font:14px/1.5 "DM Sans","Microsoft YaHei",system-ui,sans-serif;overflow:auto;overscroll-behavior:contain;text-align:left}
  dialog.cl-modal::backdrop{background:#302a2354;backdrop-filter:blur(5px)}
  dialog.cl-wide{width:min(720px,calc(100vw - 28px))}
  .cl-modal *{box-sizing:border-box}.cl-modal header.cl-head{position:sticky;inset:0 0 auto;background:#fffcf6f2;backdrop-filter:blur(12px);display:flex;align-items:center;justify-content:space-between;gap:16px;padding:18px 22px;border-bottom:1px solid #e6e1d8;z-index:2;height:auto}
  .cl-head h2{font:700 21px/1.4 inherit;font-family:inherit;font-size:21px;font-weight:700;line-height:1.4;color:#22221e;margin:0;letter-spacing:-.05em}
  .cl-modal button,.cl-modal input{font:inherit}.cl-modal .cl-btn{display:inline-flex;align-items:center;justify-content:center;margin:0;min-height:39px;padding:7px 13px;border:1px solid #dcd7ce;border-radius:10px;color:#34342c;background:#fffdf8;font:600 13px/1.4 inherit;font-family:inherit;font-size:13px;font-weight:600;line-height:1.4;cursor:pointer;text-decoration:none;white-space:normal}
  .cl-modal .cl-btn:hover{background:#f0ece2;border-color:#bcb3a6}.cl-modal .cl-btn:focus-visible,.cl-modal input:focus-visible{outline:3px solid #f69773;outline-offset:3px}
  .cl-modal .cl-btn:disabled{opacity:.50;cursor:wait}.cl-modal .cl-primary{color:white;border-color:#c34724;background:#b94726}.cl-modal .cl-primary:hover{color:white;background:#a63919}
  .cl-modal .cl-close{min-height:34px;min-width:34px;border-radius:50%;font-size:22px;padding:0;line-height:1;font-weight:400}
  .cl-main{padding:20px 22px 22px}.cl-bar{display:flex;justify-content:space-between;gap:10px;align-items:center;flex-wrap:wrap;margin-bottom:15px}.cl-muted{color:#645f55;font-size:12px;line-height:1.5;margin:0}
  .cl-actions{display:flex;gap:8px;justify-content:flex-end;align-items:center;flex-wrap:wrap;margin-top:15px}.cl-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(184px,1fr));gap:12px}
  .cl-card{min-width:0;background:#fffdf8;border:1px solid #e0dbd1;border-radius:13px;overflow:hidden;padding:0 0 10px}.cl-card .cl-open{display:block;width:100%;border:none;background:none;text-align:left;padding:0;color:#222;cursor:pointer}
  .cl-thumb{display:grid;place-items:center;width:100%;height:146px;background:#eeeae0}.cl-thumb img{height:128px;width:85%;display:block;object-fit:contain}
  .cl-name{display:block;font-size:15px;font-weight:700;padding:8px 10px 1px;text-overflow:ellipsis;white-space:nowrap;overflow:hidden}.cl-info{display:block;color:#706a60;font-size:11px;line-height:1.5;padding:1px 10px}
  .cl-cardtools{display:flex;flex-wrap:wrap;gap:4px;padding:6px 8px 0}.cl-cardtools .cl-btn{border:0;background:transparent;font-size:12px;min-height:34px;padding:5px 8px}
  .cl-empty{text-align:center;padding:32px 6px;color:#716c62}.cl-empty strong{display:block;font-size:17px;color:#353328}.cl-options{display:grid;gap:9px}
  .cl-modal .cl-option{display:flex;flex-direction:column;align-items:flex-start;gap:3px;width:100%;min-height:66px;text-align:left;padding:12px 16px}.cl-option strong{font-size:15px}.cl-option span{font-size:12px;color:#686358;font-weight:400}
  .cl-status{margin:12px 0 0;font-size:13px;color:#91431f}.cl-status:empty{display:none}.cl-form label{display:block;margin-bottom:6px;font-size:13px;color:#59554b}
  .cl-form input{width:100%;padding:10px 12px;border:1px solid #cdc7b9;border-radius:9px;color:#28271f;background:white}
  .cl-stage{width:100%;height:min(52dvh,445px);min-height:180px;display:grid;place-items:center;perspective:850px;position:relative;overflow:hidden;background:radial-gradient(ellipse at 50% 43%,#fffdf2,#e7e6dc);border:1px solid #e6e0d6;border-radius:15px;touch-action:none;cursor:grab;user-select:none}
  .cl-stage::before{content:'';position:absolute;width:29%;height:2.5%;bottom:3.1%;background:#6a62512e;border-radius:50%;filter:blur(4px);pointer-events:none}
  .cl-stage:active{cursor:grabbing}.cl-model{height:85%;position:relative;transform-style:preserve-3d;pointer-events:none}
  .cl-model img.cl-back{max-width:none;position:absolute;display:block;backface-visibility:hidden;user-select:none}
  .cl-front,.cl-edge{position:absolute;backface-visibility:hidden}.cl-front{inset:0;background:linear-gradient(132deg,#565955,#b2b2a8 10%,#363936 17%,#363936 87%,#cbc8b9);border:1px solid #615f57;display:grid;place-items:center}
  .cl-screen{width:96%;height:98%;border-radius:inherit;position:relative;border:3px solid #0c0d0e;background:linear-gradient(133deg,#22282a 0%,#161a1c 41%,#1c2224 41.6%,#0b0e10 75%);overflow:hidden}
  .cl-screen::before{content:'';position:absolute;top:3.1%;left:36%;width:28%;height:3.4%;border-radius:50px;background:radial-gradient(circle at 84% 52%,#202c39 0 6%,#050607 9%);box-shadow:0 0 0 1px #202326}
  .cl-screen::after{content:'';position:absolute;bottom:2%;left:34%;height:2px;width:32%;border-radius:5px;background:#555956}
  .cl-edge{left:0;top:0;transform-origin:0 0}.cl-edge-key{position:absolute;left:17%;width:66%;border-radius:3px;background:linear-gradient(90deg,#7a7b73,#dad9cc,#827f72);box-shadow:0 1px 1px #45463f}
  .cl-angle{display:flex;align-items:center;gap:10px;margin:12px 0;color:#625c52;font-size:12px}.cl-angle input{flex:1;min-width:60px;accent-color:#d65c36}.cl-angle output{min-width:30px;text-align:right;font-variant-numeric:tabular-nums}
  @media(max-width:520px){.cl-main{padding:14px}.cl-modal header.cl-head{padding:13px 15px}.cl-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.cl-thumb{height:110px}.cl-thumb img{height:98px}.cl-cardtools{padding:5px 3px 0;gap:0}.cl-cardtools .cl-btn{font-size:11px;padding:4px 6px;min-height:35px}.cl-card .cl-info{font-size:10px}.cl-form input{font-size:16px}.cl-modal .cl-btn{touch-action:manipulation}}
  `;
  const create = ({engine,getTitle,setTitle,notify=()=>{},onLoad=()=>{}}) => {
    if(!document.getElementById('case-library-css')) {
      const sheet=el('style');sheet.id='case-library-css';sheet.textContent=style;document.head.append(sheet);
    }
    const db=store();
    let active=null, timer, lastWrite=Promise.resolve(), saveWork=Promise.resolve(), generation=0, tick=0, hydrating=false, storageWarned=false, dialogRef=null;
    const tell=(err, fallback='操作失败，请重试')=>notify(err?.name==='QuotaExceededError' ? '浏览器存储空间不足，请先导出可编辑草稿备份' : (err?.message || fallback));
    const close=()=>{
      if(dialogRef){const current=dialogRef;dialogRef=null;current.close();current.remove();}
    };
    const modal=(heading,wide=false)=>{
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
      dialog.addEventListener('close',()=>{dialog.remove();if(dialogRef===dialog)dialogRef=null;});
      dialog.showModal();
      return {dialog,main,status};
    };
    const quietBackup=()=>{
      clearTimeout(timer);timer=null;
      if(hydrating) return lastWrite;
      const here=generation, version=++tick;
      const rec={id:'last',current:active,title:titleOf(getTitle()),state:engine.getState(),updated:Date.now()};
      lastWrite=lastWrite.catch(()=>{}).then(async()=>{
        if(here!==generation || version!==tick)return;
        await db.backup(rec); storageWarned=false;
      }).catch(()=>{
        if(!storageWarned){storageWarned=true;notify('自动保存暂不可用，可以导出可编辑草稿备份');}
      });
      return lastWrite;
    };
    const autosave=()=>{
      if(hydrating)return;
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
      const here=generation;
      try{
        const last=await db.recover();
        if(!last?.state || here!==generation)return false;
        await load(last.state,last.title,last.current,false);return true;
      }catch{notify('未能恢复上次编辑，可从草稿箱打开已保存的版本');return false;}
    };
    const save=()=>{
      const here=generation;
      const state=engine.getState(),title=titleOf(getTitle()),image=Promise.resolve(engine.exportPNG('mock')).then(thumbnail).catch(()=>'');
      const saveOne=async()=>{
        if(here!==generation)return;
        const id=active || uid(),record={id,title,state,model:'iPhone '+state.series+(state.variant==='数字版'?'':' '+state.variant),thumb:await image,updated:Date.now()};
        if(here!==generation)return;
        await db.write(record);
        if(here===generation){active=id;await quietBackup();notify('已保存到草稿箱');}
        return id;
      };
      saveWork=saveWork.catch(()=>{}).then(saveOne).catch(err=>{tell(err,'保存失败，请导出可编辑草稿备份');});
      return saveWork;
    };
    const importFile = async file => {
      if(!file || file.size>MAX_FILE) throw new Error('请选择小于 72 MB 的可编辑草稿');
      let parsed;
      try {parsed=JSON.parse(await file.text());}
      catch {throw new Error('无法读取文件，请选择导出的 JSON 草稿');}
      if(parsed?.format!=='caseatelier' || parsed.version!==1) throw new Error('此文件不是可识别的可编辑草稿');
      const state=validate(parsed.state);
      await load(state,titleOf(parsed.title),null);close();notify('已导入草稿，可以继续编辑');
    };
    const importer=(main,status)=>{
      const file=el('input');file.type='file';file.accept='.json,application/json';file.hidden=true;main.append(file);
      file.addEventListener('change',async()=>{
        if(!file.files?.length)return;
        try {await importFile(file.files[0]);}
        catch(err){status.textContent=err.message;file.value='';}
      });
      return ()=>file.click();
    };
    const renameDraft=async rec=>{
      const {main,status}=modal('重命名草稿');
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
          if(active===rec.id){setTitle(record.title);await quietBackup();}await drafts();
        }catch(error){status.textContent=error.message;done.disabled=false;}
      });
    };
    const deleteDraft=rec=>{
      const {main,status}=modal('删除这份草稿？');
      main.append(el('p','','「'+rec.title+'」将从本设备的草稿箱删除。'));
      const actions=el('div','cl-actions');
      const confirm=btn('删除草稿',async()=>{
        confirm.disabled=true;
        try{
          await db.remove(rec.id);
          if(active===rec.id){newProject();await quietBackup();}
          await drafts();
        }catch(err){status.textContent=err.message;confirm.disabled=false;}
      },'cl-primary');
      actions.append(btn('保留草稿',drafts),confirm);main.append(actions);
    };
    const drafts=async()=>{
      const {dialog,main,status}=modal('草稿箱',true);
      const bar=el('div','cl-bar'),count=el('p','cl-muted','正在读取…');
      bar.append(count,btn('导入草稿',importer(main,status)));main.append(bar);
      try{
        await saveWork;
        const rows=(await db.list()).sort((a,b)=>b.updated-a.updated);
        if(dialogRef!==dialog)return;
        count.textContent='此设备 · '+rows.length+' 份草稿';
        if(!rows.length){
          const empty=el('div','cl-empty');empty.append(el('strong','','还没有保存的草稿'),el('p','','把当前的设计存下来，随时回来继续编辑。'));
          empty.append(btn('保存当前设计',async()=>{if(await save())await drafts();},'cl-primary'));main.append(empty);return;
        }
        const grid=el('div','cl-grid');main.append(grid);
        for(const rec of rows){
          const card=el('article','cl-card'),thumb=el('span','cl-thumb'),open=btn('',async()=>{
            try{
              const r=await db.readProject(rec.id);if(!r)throw new Error('草稿已不存在');
              await load(r.state,r.title,r.id);close();notify('已打开「'+r.title+'」');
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
              await db.write(replica);await drafts();notify('副本已加入草稿箱');
            }catch(err){status.textContent=err.message;duplicate.disabled=false;}
          });
          controls.append(duplicate,btn('改名',()=>renameDraft(rec)),btn('删除',()=>deleteDraft(rec)));
          card.append(open,controls);grid.append(card);
        }
      }catch(err){count.textContent='';status.textContent='暂时无法读取本地草稿，请检查浏览器存储权限';}
    };
    const basicPreview=async()=>{
      const {main,status,dialog}=modal('兼容预览');
      main.append(el('p','cl-muted','当前设备未能启用 WebGL，已切换为基础旋转视图。'));
      const stage=el('div','cl-stage'),model=el('div','cl-model'),img=el('img','cl-back');img.alt='包含机身、壳边和镜头开孔的成品背面效果';img.draggable=false;
      const state=engine.getState();
      const {w:logicalWidth,h:logicalHeight,x:inset,r:cornerRadius,sideButtons}=engine.getModelMetrics(state);
      const rim=/^#[\da-f]{6}$/i.test(state.rim||'')?state.rim.slice(1).match(/../g).map(n=>parseInt(n,16)):null;
      model.style.aspectRatio=logicalWidth+'/'+logicalHeight;
      const front=el('div','cl-front');front.setAttribute('aria-hidden','true');front.append(el('div','cl-screen'));
      const loading=el('span','cl-muted','正在生成效果图…');stage.append(loading);main.append(stage);
      const control=el('label','cl-angle');control.append(el('span','','旋转角度'));
      const range=el('input');range.type='range';range.min='0';range.max='360';range.step='1';range.value='0';range.setAttribute('aria-label','成品旋转角度');
      const angle=el('output','','0°');control.append(range,angle);main.append(control);
      let yaw=0,frame=0,start=null,lastFrame=0,observer=null;
      const reduce=window.matchMedia('(prefers-reduced-motion: reduce)');
      const rotate=n=>{
        yaw=n===360?360:(n%360+360)%360;
        const shown=Math.round(yaw);range.value=String(shown);angle.textContent=shown+'°';model.style.transform='rotateY('+yaw+'deg)';
      };
      const turn=btn('自动旋转',()=>{if(frame)stop();else if(!reduce.matches){turn.textContent='暂停旋转';turn.setAttribute('aria-pressed','true');lastFrame=0;frame=requestAnimationFrame(tickFrame);}});
      turn.setAttribute('aria-pressed','false');
      const stop=()=>{cancelAnimationFrame(frame);frame=0;turn.textContent='自动旋转';turn.setAttribute('aria-pressed','false');};
      function tickFrame(time){
        if(!dialog.isConnected || !dialog.open || document.hidden || reduce.matches){stop();return;}
        if(lastFrame)rotate(yaw+Math.min(100,time-lastFrame)*.026);
        lastFrame=time;frame=requestAnimationFrame(tickFrame);
      }
      const syncMotion=()=>{if(reduce.matches)stop();turn.disabled=reduce.matches;turn.title=reduce.matches?'已启用减少动态效果，可手动旋转':'';};
      syncMotion();reduce.addEventListener('change',syncMotion);
      const onHide=()=>{if(document.hidden)stop();};document.addEventListener('visibilitychange',onHide);
      dialog.addEventListener('close',()=>{stop();observer?.disconnect();reduce.removeEventListener('change',syncMotion);document.removeEventListener('visibilitychange',onHide);},{once:true});
      range.addEventListener('input',()=>{stop();rotate(Number(range.value));});
      stage.addEventListener('pointerdown',e=>{if(start)return;stop();start={x:e.clientX,angle:yaw,id:e.pointerId};stage.setPointerCapture(e.pointerId);});
      stage.addEventListener('pointermove',e=>{if(start?.id===e.pointerId)rotate(start.angle+(e.clientX-start.x)*.85);});
      stage.addEventListener('lostpointercapture',()=>{start=null;});
      const actions=el('div','cl-actions');actions.append(turn,btn('回到背面',()=>{stop();rotate(0);}),btn('导出作品',exportDialog,'cl-primary'));main.append(actions);
      function buildSides() {
        const w=model.clientWidth,h=model.clientHeight;
        if(!w || !h)return;
        const scale=h/logicalHeight,r=cornerRadius*scale,d=h*.039,edges=[],verts=[];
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
          const light=Math.round(56+11*uy-7*ux);
          edge.style.width=d+'px';edge.style.height=(len+.25)+'px';
          edge.style.background='linear-gradient(90deg,hsl(43 8% '+(light-17)+'%),hsl(43 13% '+(light+13)+'%) 22%,hsl(43 10% '+light+'%) 52%,hsl(43 9% '+(light+11)+'%) 82%,hsl(43 7% '+(light-18)+'%))';
          if(rim){
            const tint=f=>'rgb('+rim.map(v=>Math.min(255,Math.max(0,Math.round(v*f+(light-56)*.65)))).join(',')+')';
            edge.style.background='linear-gradient(90deg,'+[tint(.68),tint(1.2)+' 23%',tint(.98)+' 54%',tint(1.12)+' 81%',tint(.65)].join(',')+')';
          }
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
              key.title=button.name;
              edge.append(key);
            }
          }
          edges.push(edge);
        });
        img.style.cssText='width:'+320/logicalWidth*100+'%;height:'+632/610*100+'%;top:'+(-8/610*100)+'%;left:'+(-(10+inset)/logicalWidth*100)+'%;transform:translateZ('+(d/2+.1)+'px)';
        front.style.borderRadius=r+'px';front.style.transform='rotateY(180deg) translateZ('+(d/2+.1)+'px)';
        model.replaceChildren(...edges,img,front);
      }
      try{
        const src=await engine.exportPNG('mock');if(dialogRef!==dialog)return;
        img.src=src;await img.decode();if(dialogRef!==dialog)return;
        stage.replaceChildren(model);buildSides();observer=new ResizeObserver(buildSides);observer.observe(model);
      }catch(err){status.textContent='未能生成效果图，请返回编辑后重试';loading.remove();}
    };
    const preview=async()=>{
      if(!window.Case3D?.create)return basicPreview();
      const {main,status,dialog}=modal('3D 成品预览',true);
      dialog.classList.add('model-modal');
      const state=engine.getState(),caption=el('div','model-caption');
      const name=el('strong','',titleOf(getTitle()));
      const modelName='iPhone '+state.series+(state.variant==='数字版'?'':' '+state.variant);
      caption.append(name,el('span','',modelName));main.append(caption);
      const top=el('div','model-top'),modes=el('div','model-modes');top.append(modes);
      modes.setAttribute('role','group');modes.setAttribute('aria-label','装配状态');
      let view,alive=true,installed=true,spinning=false,busy=false;
      const controls=[];
      const control=(text,fn,cls='')=>{const b=btn(text,fn,cls);b.disabled=true;controls.push(b);return b;};
      const changeInstalled=value=>{
        installed=value;view?.setInstalled(value);
        fitted.setAttribute('aria-pressed',String(value));empty.setAttribute('aria-pressed',String(!value));};
      const fitted=control('装机',()=>changeInstalled(true)),empty=control('空壳',()=>changeInstalled(false));
      modes.append(fitted,empty);fitted.setAttribute('aria-pressed','true');empty.setAttribute('aria-pressed','false');
      const stage=el('div','model-stage');stage.setAttribute('aria-label','三维模型，拖动旋转，滚轮或双指缩放');
      const loading=el('div','model-loading','正在生成三维模型…');stage.append(loading);
      const frame=el('div','model-frame');frame.append(stage,top);main.append(frame);
      const lower=el('div','model-viewbar'),actions=el('div','model-actions'),views=el('div','model-presets');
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
      views.append(control('背面',()=>viewAt(0,0)),control('侧面',()=>viewAt(86,5)),control('正面',()=>viewAt(180,0)));
      lower.append(views,reset);main.append(lower);
      const helper=el('p','model-help','拖动查看上下左右，滚轮或双指可缩放。');main.append(helper);
      const exportModel=control('下载 3D 模型',async()=>{
        if(!view||busy)return;busy=true;exportModel.disabled=true;exportModel.textContent='正在导出…';
        try{
          const currentMode=installed?'装机':'空壳',blob=await view.exportGLB();
          if(!alive)return;
          const url=URL.createObjectURL(blob);
          download(url,fileName(getTitle())+'-'+currentMode+'.glb');setTimeout(()=>URL.revokeObjectURL(url),60000);
          status.textContent='已准备好 GLB 模型文件。';
        }catch{if(alive)status.textContent='模型导出失败，请重试。';}
        finally{busy=false;if(alive){exportModel.disabled=false;exportModel.textContent='下载 3D 模型';}}
      },'cl-primary');
      actions.append(spin,exportModel);main.append(actions);
      const stopMotion=()=>{if(spinning)setSpin(false);};
      const mediaChanged=()=>{if(reduced.matches)stopMotion();if(view)spin.disabled=reduced.matches;};
      stage.addEventListener('pointerdown',stopMotion,true);stage.addEventListener('keydown',stopMotion,true);reduced.addEventListener('change',mediaChanged);
      const dispose=()=>{if(!alive)return;alive=false;reduced.removeEventListener('change',mediaChanged);view?.dispose();};
      dialog.addEventListener('close',dispose,{once:true});
      try{
        const built=await window.Case3D.create(stage,engine,{onUnavailable:()=>{if(alive&&dialogRef===dialog){dispose();basicPreview();}}});
        if(!alive||dialogRef!==dialog){built.dispose();return;}
        view=built;loading.remove();stage.dataset.ready='true';
        controls.forEach(b=>b.disabled=false);mediaChanged();setSpin(false);
      }catch{if(alive&&dialogRef===dialog){dispose();return basicPreview();}}
    };
    const exportDialog=()=>{
      const {main,status}=modal('导出作品');const options=el('div','cl-options');main.append(options);
      const option=(name,detail,action)=>{
        const b=btn('',async()=>{
          b.disabled=true;status.textContent='';
          try{await action();status.textContent='文件已准备好，请查看浏览器下载。';}
          catch(err){status.textContent=err.message||'导出失败，请重试';}
          finally{b.disabled=false;}
        },'cl-option');b.append(el('strong','',name),el('span','',detail));options.append(b);
      };
      const png=async(kind,suffix)=>download(await engine.exportPNG(kind),fileName(getTitle())+'-'+suffix+'.png');
      option('图案 PNG','保留壳底和图案，透明壳底保留透明区域。',()=>png('art','图案'));
      option('上壳效果图 PNG','包含机身颜色、镜头和壳边，适合分享。',()=>png('mock','效果'));
      if(window.Case3D?.exportGLB)option('三维模型 GLB','下载带当前图案与配件的装机模型。',async()=>{
        const name=fileName(getTitle()),blob=await Case3D.exportGLB(engine,{installed:true});
        const url=URL.createObjectURL(blob);download(url,name+'-装机.glb');setTimeout(()=>URL.revokeObjectURL(url),60000);
      });
      option('可编辑草稿 JSON','包含照片与所有图层，可在另一台设备上导入。',()=>{
        const data={format:'caseatelier',version:1,title:titleOf(getTitle()),state:engine.getState()};
        const blob=new Blob([JSON.stringify(data)],{type:'application/json'});
        if(blob.size>MAX_FILE)throw new Error('草稿超过 72 MB，请缩小照片后再试');
        const url=URL.createObjectURL(blob);download(url,fileName(getTitle())+'.case.json');setTimeout(()=>URL.revokeObjectURL(url),60000);
      });
      const actions=el('div','cl-actions');actions.append(btn('导入可编辑草稿',importer(main,status)));main.append(actions);
    };
    return {save,drafts,preview,exportDialog,autosave,restore,newProject};
  };
  window.CaseLibrary={create};
})();
