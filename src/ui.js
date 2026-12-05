(() => {
  'use strict';
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];

  const P = {
    cube: 'M12 2 3 7v10l9 5 9-5V7z M3.5 7.4l8.5 4.8 8.5-4.8 M12 12v10 M7.4 4.7l9 5',
    folder: 'M3 7V5a1 1 0 0 1 1-1h5l2 3h9a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z',
    save: 'M4 4h13l3 3v13H4z M8 4v5h8V4 M8 20v-7h8v7',
    help: 'M12 22a10 10 0 1 0 0-20 10 10 0 1 0 0 20 M9.2 9a3 3 0 0 1 5.6 1c0 2-2.8 2.2-2.8 4.5 M12 17.2h.01',
    scan: 'M3 8V4h5 M16 4h5v4 M21 16v4h-5 M8 20H3v-4 M8 9h8v6H8z',
    eye: 'M2 12s3.8-6.5 10-6.5S22 12 22 12s-3.8 6.5-10 6.5S2 12 2 12z M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
    eyeOff: 'M17.9 17.9A10.2 10.2 0 0 1 12 19c-6.2 0-10-7-10-7a18.4 18.4 0 0 1 5.1-5.8 M9.9 4.3A9.4 9.4 0 0 1 12 4c6.2 0 10 7 10 7a18.4 18.4 0 0 1-2.3 3.3 M3 3l18 18',
    lock: 'M5 11h14v9a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1z M8 11V7a4 4 0 0 1 8 0v4',
    unlock: 'M5 11h14v9a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1z M8 11V7a4 4 0 0 1 7.6-1.6',
    download: 'M12 3v12 M7 10l5 5 5-5 M4 17v3h16v-3',
    cursor: 'M5 3l14 10-7 1-3 7z',
    pen: 'M3 21l5-1L21 7l-4-4L4 16z M14 6l4 4',
    eraser: 'M3 14l10-11 8 8-10 10H9z M7 10l8 8 M11 21h11',
    ruler: 'M3 16L16 3l5 5L8 21z M13 6l3 3 M10 9l2 2 M7 12l3 3',
    undo: 'M8 5L3 10l5 5 M3 10h11a6 6 0 0 1 0 12',
    redo: 'M16 5l5 5-5 5 M21 10H10a6 6 0 0 0 0 12',
    minus: 'M5 12h14',
    plus: 'M12 5v14 M5 12h14',
    file: 'M5 3h10l4 4v14H5z M14 3v5h5 M8 12h8 M8 16h6',
    edit: 'M4 20l4-1L19 8l-3-3L5 16z',
    sliders: 'M4 6h7m4 0h5 M4 12h2m4 0h10 M4 18h9m4 0h3 M11 3v6 M7 9v6 M14 15v6',
    panels: 'M3 3.5h7.5v8.5H3z M13.5 3.5H21V9h-7.5z M13.5 12H21v8.5h-7.5z M3 15h7.5v5.5H3z',
    phone: 'M7.5 2.5h9A2.5 2.5 0 0 1 19 5v14a2.5 2.5 0 0 1-2.5 2.5h-9A2.5 2.5 0 0 1 5 19V5a2.5 2.5 0 0 1 2.5-2.5z M8.5 5.5h3.5v4H8.5z',
    photo: 'M3.5 4.5h17a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-17a1 1 0 0 1-1-1v-13a1 1 0 0 1 1-1z M3 16.5l5.5-5.5 4.2 4.2 3.3-3.2 5 4.5 M15.5 8.5h.05',
    sticker: 'M12 3l2.6 5.4 6 .8-4.3 4.2 1 6-5.3-2.8-5.3 2.8 1-6L3.4 9.2l6-.8z',
    shapes: 'M8.5 8.5a4.5 4.5 0 1 1-9 0 4.5 4.5 0 0 1 9 0 M12.5 12.5h8v8h-8z M16.5 3.5l4.2 7h-8.4z',
    type: 'M4 5.5h16 M12 5.5v14 M8 19.5h8',
    brush: 'M17 3a2.8 2.8 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5z',
    upload: 'M12 16V3 M7 8l5-5 5 5 M3 15v5h18v-5',
    check: 'M4 12l5 5L20 6',
    circle: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0',
    square: 'M4 4h16v16H4z',
    heart: 'M12 20.5S2.5 14 2.5 8.2a4.8 4.8 0 0 1 9.5-1 4.8 4.8 0 0 1 9.5 1c0 5.8-9.5 12.3-9.5 12.3z',
    star: 'M12 2.5l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.3l-5.8 3.1 1.1-6.5-4.7-4.6 6.5-.9z',
    triangle: 'M12 3.5l9.5 17h-19z',
    diamond: 'M12 2.5l9.5 9.5-9.5 9.5-9.5-9.5z',
    line: 'M4 20L20 4',
    copy: 'M8 8h12v12H8z M16 5V4H4v12h1',
    up: 'M12 19V5 M6 11l6-6 6 6',
    down: 'M12 5v14 M6 13l6 6 6-6',
    trash: 'M4 6h16 M9 6V3.5h6V6 M6.5 6l.8 14h9.4l.8-14 M10 10v6.5 M14 10v6.5',
    layers: 'M12 2.5l9.5 4.8L12 12 2.5 7.3z M2.5 12l9.5 4.8 9.5-4.8 M2.5 16.7l9.5 4.8 9.5-4.8',
    sun: 'M12 2.5v2.2 M12 19.3v2.2 M5.3 5.3l1.6 1.6 M17.1 17.1l1.6 1.6 M2.5 12h2.2 M19.3 12h2.2 M5.3 18.7l1.6-1.6 M17.1 6.9l1.6-1.6 M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
    moon: 'M20.5 13.2A8.5 8.5 0 1 1 10.8 3.5a6.8 6.8 0 0 0 9.7 9.7z',
    chevRight: 'm9 6 6 6-6 6',
    chevDown: 'm6 9 6 6 6-6'
  };

  const ic = n => '<i aria-hidden="true" data-icon="' + n + '"></i>';
  function icons(node = document) {
    node.querySelectorAll('i[data-icon]:empty').forEach(i => {
      const n = i.dataset.icon;
      i.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="' + (P[n] || P.square) + '"/></svg>';
    });
  }
  const esc = t => String(t ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));

  const tabs = [['case','phone','壳体'],['photo','photo','照片'],['sticker','sticker','贴纸'],['shape','shapes','形状'],['text','type','文字'],['brush','brush','画笔']];
  const masks = {rect:'原图',circle:'圆形',heart:'爱心',star:'星形',polaroid:'拍立得'};
  const shapes = {circle:'圆形',square:'方形',heart:'爱心',star:'星形',triangle:'三角',diamond:'菱形',line:'直线'};
  const brushes = {pen:'钢笔',pencil:'铅笔',marker:'荧光笔',ruler:'标尺',eraser:'橡皮擦'};
  const finishes = {gloss:'亮面',matte:'磨砂',clear:'透明',holo:'镭射',pearl:'珠光',soft:'亲肤'};
  const bases = [['transparent','透明'],['#f7f2df','奶油白'],['#f2c7bf','贝壳粉'],['#cf7956','陶土橙'],['#b4c3a4','鼠尾草绿'],['#aabdc9','雾蓝'],['#353935','炭黑']];
  const bodies = [['#e2decd','暖银'],['#c9ced0','冷银'],['#586981','深蓝'],['#d4875b','落日橙'],['#474a47','石墨']];
  const pro18Bodies = [['#51323a','勃艮第红'],['#a8b5c5','冰川蓝'],['#c9c8c5','银色'],['#38383a','黑色']];
  const inkPresets = [['#f7f2df','奶油白'],['#353935','炭黑'],['#c96442','暖陶土'],['#6e876b','鼠尾草'],['#6d88a3','雾海蓝']];

  const bodyPalette = series => series === '18' ? pro18Bodies : bodies;
  const colorName = (list, value) => list.find(([hex]) => hex.toLowerCase() === String(value).toLowerCase())?.[1] || '自定义';

  let tab = 'case', photoMode = 'sticker', photoMask = 'rect', brushKind = 'pen',
      shapeColor = '#df8666', strokeColor = '#594c40', font = 'sans', wordColor = '#34372d',
      textValue = '', stickerCategory = '全部', zoom = 100,
      lib, boot = true, queued = false, pendingUpload = null, toastTimer;

  const expandedGroups = new Set();
  const art = window.CaseArt, title = $('#title'), options = $('#options'), selectionBar = $('#selectionBar');
  const postCases = (window.PostCases || []).slice().sort((a, b) => a.sourcePhotos[0] - b.sourcePhotos[0]);
  const allTemplates = [...postCases, ...art.templates];
  let collection = postCases.length ? 'post' : 'paper';

  const typePresets = {
    heading: {size: 38, font: 'sans', bold: true},
    sub: {size: 32, font: 'serif', bold: false},
    body: {size: 27, font: 'sans', bold: false},
    mono: {size: 25, font: 'mono', bold: false}
  };
  const lettering = {size: 27, bold: false, italic: false, underline: false, strike: false, align: 'center'};

  const notify = msg => {
    const t = $('#toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), 2600);
  };

  // Dual Theme Controller (Light Warm Alabaster <-> Dark Warm Obsidian)
  const themeBtn = $('#themeToggle');
  function currentTheme() {
    return document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
  }
  function syncThemeUI() {
    const dark = currentTheme() === 'dark';
    const iconEl = themeBtn.querySelector('i');
    iconEl.dataset.icon = dark ? 'sun' : 'moon';
    iconEl.replaceChildren();
    icons(themeBtn);
    const label = dark ? '切换浅色暖白模式' : '切换深色暖炭模式';
    themeBtn.setAttribute('aria-label', label);
    themeBtn.title = label;
    const meta = $('#themeColorMeta');
    if (meta) meta.content = dark ? '#191816' : '#f5f4f0';
  }
  function setTheme(next) {
    const root = document.documentElement;
    root.classList.add('theme-switching');
    root.dataset.theme = next;
    try { localStorage.setItem('caseatelier.theme', next); } catch {}
    syncThemeUI();
    engine?.render();
    window.dispatchEvent(new CustomEvent('case-theme-change', {detail: {dark: next === 'dark'}}));
    requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove('theme-switching')));
  }

  const engine = new CaseEngine($('#phone'), {
    onChange() { refreshSoon(); if (!boot) lib?.autosave(); },
    onSelect() { refreshSoon(); },
    onNotice: notify
  });
  syncThemeUI();

  function refreshSoon() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; refresh(); });
  }
  const state = () => engine.state, sel = () => engine.selected;

  function styledCase(t, series) {
    const model = t?.layers ? t : {};
    return {
      base: model.base || 'transparent',
      body: model.body || bodyPalette(series)[0][0],
      finish: model.finish || 'gloss',
      rim: model.rim || null,
      cameraRim: model.cameraRim || null,
      cameraArt: model.cameraArt || null,
      cameraCoverColor: model.cameraCoverColor || null,
      cameraLayout: model.cameraLayout || null,
      cameraScaleY: model.cameraScaleY || 1,
      charm: model.charm || null,
      archiveTemplateId: model.id || null
    };
  }
  function designLayers(t) {
    return !t ? [] : t.layers ? t.layers.map((layer, i) => ({...layer, id: t.id + '-' + i, templateId: t.id})) : [templateLayer(t)];
  }
  function newState(t, series = '18', variant = 'Pro') {
    return {series, variant, ...styledCase(t, series), layers: designLayers(t)};
  }
  function templateLayer(t) {
    return {id: 'template-' + t.id, name: t.name, templateId: t.id, type: 'image', src: t.src, x: 150, y: 365, w: 249, h: 395, rotation: 0, mask: 'rect'};
  }

  const getName = () => title.value.trim() || '未命名设计';
  const titleMeasure = document.createElement('canvas').getContext('2d');
  function fitName() {
    const style = getComputedStyle(title);
    titleMeasure.font = style.fontWeight + ' ' + style.fontSize + ' ' + style.fontFamily;
    title.style.width = Math.max(48, Math.ceil(titleMeasure.measureText(title.value || '未命名设计').width + 6)) + 'px';
  }
  const setName = v => { title.value = v; fitName(); };

  const panelTitles = {
    case: '机型与壳体',
    photo: '照片与相框',
    sticker: '贴纸素材',
    shape: '基础图形',
    text: '文字排版',
    brush: '绘图工具',
    layers: '图层管理'
  };
  const panelSubs = {
    case: () => '硬件配置',
    photo: () => '相框拼贴',
    sticker: () => art.stickers.length + ' 款精选',
    shape: () => '可填照片',
    text: () => '4 套字体',
    brush: () => '直接手绘',
    layers: s => '共 ' + s.layers.length + ' 层'
  };

  const compact = matchMedia('(max-width:1000px)');
  const menu = $('#fileMenu'), gallery = $('#inspirations');
  let panelOpener, galleryOpener;
  let previewMode = false, disposePreview = null, restorePanel = true;
  let artboardScroll = {left: 0, top: 0};
  const board = $('#editorStage'), previewStage = $('#previewStage');

  function showPanel(open, opener) {
    if (opener) panelOpener = opener;
    document.body.classList.toggle('panel-open', open);
    $('#inspector').inert = previewMode || !open;
    $('#inspectorToggle').setAttribute('aria-expanded', String(!previewMode && open));
    $('#closeInspector').setAttribute('aria-expanded', String(open));
    const lbl = $('#inspectorToggleLabel');
    if (lbl) lbl.textContent = open ? '收起面板' : '展开属性';
  }
  function closePanel() {
    showPanel(false);
    (panelOpener?.isConnected ? panelOpener : $('#inspectorToggle')).focus({preventScroll: true});
  }

  // Start open on wide desktop, compact sheet closed until requested or default open on mobile?
  // On wide desktop (>1000px) start open; on narrow screens start open on case tab so controls are immediately clear, collapsible with 1 tap!
  showPanel(!compact.matches);
  compact.addEventListener('change', e => showPanel(!e.matches));

  // Overflow menu (... popover) closing behavior across all screen sizes
  document.addEventListener('click', e => {
    if (!menu.open) return;
    if (menu.contains(e.target) && e.target.closest('button')) {
      menu.open = false;
    } else if (!menu.contains(e.target)) {
      menu.open = false;
    }
  }, true);

  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape' || e.defaultPrevented || document.querySelector('dialog[open]')) return;
    if (menu.open) {
      menu.open = false;
      menu.querySelector('summary').focus();
      e.preventDefault();
    } else if (previewMode) {
      setPreviewMode(false);
      $('#mode2d').focus({preventScroll: true});
      e.preventDefault();
    } else if (sel()) {
      engine.select(null);
      e.preventDefault();
    } else if (compact.matches && document.body.classList.contains('panel-open')) {
      closePanel();
      e.preventDefault();
    }
  });

  function switchTab(next, opener) {
    const sameTab = tab === next;
    const isOpen = document.body.classList.contains('panel-open');
    tab = next;
    engine.setTool(next === 'brush' ? brushKind : 'select');
    if (opener) {
      if (compact.matches && sameTab && isOpen) showPanel(false, opener);
      else showPanel(true, opener);
    }
    refresh();
  }

  $('#tabs').setAttribute('role', 'group');
  options.removeAttribute('role');
  $('#tabs').innerHTML = tabs.map(([key, icon, name]) =>
    '<button type="button" class="tooltab" id="tab-' + key + '" aria-controls="inspector" data-tab="' + key + '">' + ic(icon) + '<span>' + name + '</span></button>'
  ).join('');

  const countHint = $('#galleryCountHint');
  if (countHint) countHint.textContent = '共 ' + allTemplates.length + ' 套精选模板 · 支持自由二次编辑';

  const paperThumbs = new Map(), pendingThumbs = new Set();
  function thumbFor(t) {
    if (t.layers) return window.CaseThumbs?.[t.id] || t.thumb || t.layers.find(l => l.src)?.src || t.src;
    if (!paperThumbs.has(t.id) && !pendingThumbs.has(t.id)) {
      pendingThumbs.add(t.id);
      engine.exportPNG('mock', newState(t), 0.6).then(url => {
        paperThumbs.set(t.id, url);
        const image = $('#templates [data-template="' + CSS.escape(t.id) + '"] img');
        if (image) image.src = url;
        if (currentTemplate(state())?.id === t.id) refreshSoon();
      }).catch(() => {
        paperThumbs.set(t.id, t.thumb || t.src);
      }).finally(() => pendingThumbs.delete(t.id));
    }
    return paperThumbs.get(t.id) || t.thumb || t.src;
  }
  function currentTemplate(s) {
    return allTemplates.find(t => t.id === (s.archiveTemplateId || s.layers.find(l => l.templateId)?.templateId));
  }

  const quickLibrary = $('#quickTemplates');
  if (quickLibrary) {
    const featured = ['post-51', 'zip-04', 'zip-09', 'post-41']
      .map(id => postCases.find(t => t.id === id)).filter(Boolean);
    quickLibrary.innerHTML = featured.map(t =>
      '<button type="button" class="quick-tile" data-template="' + esc(t.id) + '" aria-label="应用' + esc(t.name) + '">' +
      '<span class="quick-image"><img alt="" src="' + esc(thumbFor(t)) + '"></span>' +
      '<span class="quick-label">' + esc(t.name) + '</span></button>'
    ).join('');
  }

  function drawGallery() {
    $('#collections').innerHTML = postCases.length
      ? [['post','帖子同款',postCases.length],['paper','原创纸艺',art.templates.length]].map(([key, name, count]) =>
          '<button type="button" class="opt ' + (key === collection ? 'on' : '') + '" data-collection="' + key + '" aria-pressed="' + (key === collection) + '">' + name + ' · ' + count + '</button>'
        ).join('')
      : '';
    $('#templates').innerHTML = (collection === 'post' ? postCases : art.templates).map(t => {
      const source = t.sourcePhotos ? '<small>原图 ' + t.sourcePhotos.map(n => String(n).padStart(2, '0')).join('/') + '</small>' : '<small>原创纸艺</small>';
      return '<button type="button" class="tpl ' + (t.layers ? 'case-template' : 'paper-template') + '" aria-label="应用模板：' + esc(t.name) + '" data-template="' + t.id + '">' +
        '<span class="tpl-image"><img class="tpl-art" alt="" src="' + esc(thumbFor(t)) + '"></span>' +
        '<span class="tpl-label"><span class="tpl-name-text">' + esc(t.name) + '</span>' + source + '</span>' +
        '<span class="tpl-badge" hidden>当前使用</span>' +
        '</button>';
    }).join('');
    markGallery();
  }
  function markGallery() {
    const id = currentTemplate(state())?.id;
    $$('#templates [data-template]').forEach(b => {
      const active = b.dataset.template === id;
      b.classList.toggle('active', active);
      b.setAttribute('aria-pressed', String(active));
      const badge = b.querySelector('.tpl-badge');
      if (badge) badge.hidden = !active;
    });
  }
  function openGallery(opener) {
    galleryOpener = opener;
    const t = currentTemplate(state());
    if (t) collection = t.layers ? 'post' : 'paper';
    drawGallery();
    $('#templateTool').setAttribute('aria-expanded', 'true');
    gallery.showModal();
    $('#closeTemplates').focus({preventScroll: true});
  }
  gallery.addEventListener('close', () => {
    $('#templateTool').setAttribute('aria-expanded', 'false');
    const opener = galleryOpener?.isConnected ? galleryOpener : galleryOpener?.dataset.act === 'templates' && options.querySelector('[data-act="templates"]');
    (opener || $('#templateTool')).focus({preventScroll: true});
  });
  gallery.addEventListener('click', e => {
    if (e.target === gallery) {
      const r = gallery.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) gallery.close();
    }
  });

  // UI Component Builders (Apple Grouped Cards)
  const groupCard = inner => '<div class="group-card">' + inner + '</div>';
  function field(name, content, aside = '') {
    return '<div class="field"><div class="fieldlabel"><span>' + name + '</span>' + (aside ? '<small>' + esc(aside) + '</small>' : '') + '</div>' + content + '</div>';
  }
  function opts(dict, value, action) {
    const layout = action === 'finish' ? 'finish-grid' : Object.keys(dict).length <= 4 ? 'segment' : 'choice-grid';
    return '<div class="choices ' + layout + '">' + Object.entries(dict).map(([key, label]) =>
      '<button type="button" class="opt ' + (key === value ? 'on' : '') + '" aria-pressed="' + (key === value) + '" data-act="' + action + '" data-val="' + key + '">' +
      (action === 'finish' ? '<i class="finish-sample" data-finish="' + key + '" aria-hidden="true"></i>' : '') + label + '</button>'
    ).join('') + '</div>';
  }
  function btn(action, label, icon, cl = '') {
    return '<button type="button" data-act="' + action + '" class="action ' + cl + '">' + (icon ? ic(icon) : '') + label + '</button>';
  }
  function select(id, label, items, value) {
    return '<select id="' + id + '" aria-label="' + label + '" class="select">' + items.map(([v, n]) => '<option value="' + v + '" ' + (v === value ? 'selected' : '') + '>' + n + '</option>').join('') + '</select>';
  }
  function colorRing(id, label, val) {
    const hex = /^#[\da-f]{6}$/i.test(val) ? val : '#34372d';
    return '<label class="color-chip-label"><span>' + label + '</span><span class="color-ring" style="background:' + esc(hex) + '"><input type="color" id="' + id + '" aria-label="' + label + '" value="' + esc(hex) + '"></span></label>';
  }
  function swatch(group, list, val) {
    val = String(val ?? '');
    const isCustom = !list.some(([v]) => v.toLowerCase() === val.toLowerCase());
    const readableInk = hex => {
      const rgb = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(v => v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
      return rgb[0] * 0.2126 + rgb[1] * 0.7152 + rgb[2] * 0.0722 > 0.179 ? '#202020' : '#fff';
    };
    const samples = list.map(([v, name]) => {
      const active = v.toLowerCase() === val.toLowerCase();
      return '<button type="button" class="sw ' + (v === 'transparent' ? 'checker ' : '') + (active ? 'on' : '') + '" aria-label="' + name + '" title="' + name + '" aria-pressed="' + active + '" data-act="' + group + '" data-val="' + v + '" style="' + (v === 'transparent' ? '' : 'background:' + v + ';--tick:' + readableInk(v)) + '"></button>';
    }).join('');
    const name = '自定义' + (group === 'base' ? '壳底色' : '机身颜色');
    const hex = /^#[\da-f]{6}$/i.test(val) ? val : '#ffffff';
    const style = isCustom ? 'background:' + hex + ';color:' + readableInk(hex) : '';
    return '<div class="swatches">' + samples + '<label class="sw custom ' + (isCustom ? 'on' : '') + '" style="' + style + '" title="' + name + '"><span aria-hidden="true">' + (isCustom ? '✓' : '+') + '</span><input type="color" id="' + group + 'Custom" aria-label="' + name + (isCustom ? '，当前选中' : '') + '" value="' + hex + '"></label></div>';
  }
  function range(key, label, min, max, value, step = 1, unit = '') {
    const progress = (Math.min(max, Math.max(min, value)) - min) / (max - min) * 100;
    return '<label class="range-row"><span>' + label + '</span><input type="range" aria-label="' + label + '" data-range="' + key + '" data-unit="' + unit + '" min="' + min + '" max="' + max + '" step="' + step + '" value="' + value + '" style="--progress:' + progress + '%"><output>' + value + unit + '</output></label>';
  }
  function miniRange(key, label, min, max, value, step = 1, unit = '') {
    return '<label class="sel-mini-range"><span>' + label + '</span><input type="range" aria-label="' + label + '" data-range="' + key + '" data-unit="' + unit + '" min="' + min + '" max="' + max + '" step="' + step + '" value="' + value + '"><output>' + value + unit + '</output></label>';
  }
  function templateRow(s) {
    const t = currentTemplate(s);
    const artThumb = t ? '<img alt="" src="' + esc(thumbFor(t)) + '">' : ic('panels');
    return '<button type="button" class="current-template" data-act="templates" aria-haspopup="dialog">' + artThumb +
      '<span><small>' + (t ? '当前模板' : '模板库') + '</small><strong>' + esc(t?.name || '选择灵感模板') + '</strong></span>' +
      '<span class="template-change">' + (t ? '更换模板' : '浏览') + ' ›</span></button>';
  }

  // 7 Inspector Modules
  function casePanel(s) {
    const device = CaseDevices.get(s);
    const shell = CaseDevices.dimensions(s);
    const mm = value => value.toFixed(2);
    const spec = (label, value) => '<dt>' + label + '</dt><dd>' + value + ' mm</dd>';
    const shellSpecs = '<details class="shell-specs"><summary>壳体尺寸 <span>mm</span></summary><dl>' +
      spec('外框宽 × 高', mm(shell.width) + ' × ' + mm(shell.height)) +
      spec('壳身厚', mm(shell.depth)) + spec('含镜头圈厚', mm(shell.cameraDepth)) +
      spec('侧壁 / 背板', mm(shell.profileMM.sideWall) + ' / ' + mm(shell.profileMM.backPlate)) +
      spec('单侧装配间隙', mm(shell.profileMM.fitGap)) + spec('屏幕保护唇高', mm(shell.profileMM.screenLip)) +
      '</dl><p>壳体为设计标称尺寸，外框宽度不含按键，厚度不含装饰配件。</p></details>';
    const versions = CaseDevices.variants(s.series).map(variant => [variant, variant === 'e' ? '17e' : variant]);
    const model = select('series', '手机系列', [['17','iPhone 17 / Air'],['18','iPhone 18 系列']], s.series) +
      select('variant', '机型版本', versions, s.variant);
    return groupCard(
      field('机型', '<div class="modelrow">' + model + '</div><a class="model-spec" href="' + device.drawing +
        '" target="_blank" rel="noopener" title="查看 Apple 机身工程图">机身 ' + mm(device.width) +
        ' × ' + mm(device.height) + ' × ' + mm(device.depth) + ' mm ↗</a>' + shellSpecs)
    ) + groupCard(
      field('手机壳底色', swatch('base', bases, s.base), colorName(bases, s.base)) +
      '<div class="group-divider"></div>' +
      field('机身配色', swatch('body', bodyPalette(s.series), s.body), colorName(bodyPalette(s.series), s.body))
    ) + groupCard(
      field('表面质感', opts(finishes, s.finish, 'finish'), finishes[s.finish] || '')
    ) + templateRow(s);
  }

  function photoPanel() {
    const l = sel();
    const cropCard = (l?.type === 'image' && !l.templateId)
      ? groupCard('<details class="crop-details" open><summary>当前照片裁剪</summary><div class="tool-detail" style="margin-top:8px">' +
          range('cropZoom', '缩放', 100, 400, Math.round((l.cropZoom || 1) * 100), 1, '%') +
          range('cropX', '左右', -100, 100, Math.round((l.cropX || 0) * 100)) +
          range('cropY', '上下', -100, 100, Math.round((l.cropY || 0) * 100)) +
        '</div></details>')
      : '';
    return '<div class="tool-detail">' +
      groupCard(
        field('放置方式', opts({sticker:'作为贴纸',cover:'铺满壳背'}, photoMode, 'photoMode')) +
        '<div class="group-divider"></div>' +
        field('相框形状', opts(masks, photoMask, 'mask'))
      ) +
      cropCard +
      '<button type="button" class="uploadbox" data-act="uploadPhoto">' + ic('upload') + '导入照片</button>' +
      '<p class="caption">选中照片可拖动位置、调整大小；双击照片可随时调整裁剪区域。</p>' +
    '</div>';
  }

  function stickerPanel() {
    const cats = ['全部', ...new Set(art.stickers.map(x => x.category))];
    const items = art.stickers.filter(i => stickerCategory === '全部' || i.category === stickerCategory);
    return '<div class="tool-detail">' +
      '<div class="cat-strip" role="group" aria-label="贴纸分类">' +
        cats.map(c => '<button type="button" class="cat-pill ' + (c === stickerCategory ? 'on' : '') + '" aria-pressed="' + (c === stickerCategory) + '" data-act="stickerCat" data-val="' + esc(c) + '">' + esc(c) + '</button>').join('') +
      '</div>' +
      '<div class="artgrid">' +
        items.map(x => '<button type="button" class="artcell" data-act="sticker" data-val="' + x.id + '"><img src="' + esc(x.src) + '" alt=""><span>' + esc(x.name) + '</span></button>').join('') +
      '</div>' +
    '</div>';
  }

  function shapePanel() {
    const l = sel();
    const activeFill = l?.type === 'shape' ? (l.fill || shapeColor) : shapeColor;
    const activeStroke = l?.type === 'shape' ? (l.stroke || strokeColor) : strokeColor;
    return '<div class="tool-detail">' +
      groupCard(
        field('基础几何图形', '<div class="artgrid">' +
          Object.entries(shapes).map(([k, v]) => '<button type="button" class="artcell" data-act="shape" data-val="' + k + '">' + ic(k) + '<span>' + v + '</span></button>').join('') +
        '</div>')
      ) +
      groupCard(
        '<div class="color-field-row"><span class="fieldlabel" style="margin:0">配色属性</span><div class="color-pair">' +
          colorRing('shapeFill', '填色', activeFill) +
          colorRing('shapeStroke', '描边', activeStroke) +
        '</div></div>' +
        btn('fillPhoto', '用照片填充此形状', 'photo', 'wide clay-soft')
      ) +
      btn('uploadShape', '导入自定义图形', 'upload', 'wide') +
    '</div>';
  }

  let draftFor, draftSource, unsentText = '';
  function textPanel() {
    const l = sel()?.type === 'text' ? sel() : null, look = {...lettering, ...(l || {})};
    if (draftFor !== l?.id || draftSource !== l?.text) {
      draftFor = l?.id;
      draftSource = l?.text;
      textValue = l ? l.text : unsentText;
    }
    return '<div class="tool-detail">' +
      groupCard(
        '<textarea id="textInput" class="text-entry" maxlength="180" placeholder="写点什么…" aria-label="文字内容">' + esc(textValue) + '</textarea>' +
        opts({heading:'标题',sub:'小标题',body:'正文',mono:'等宽'}, null, 'typePreset')
      ) +
      groupCard(
        '<div class="color-field-row">' +
          '<div style="flex:1;min-width:0">' + select('font', '字体', [['sans','简洁黑体'],['serif','温柔宋体'],['mono','打字机'],['hand','手写楷体']], l?.font || font) + '</div>' +
          colorRing('wordColor', '字色', l?.color || wordColor) +
        '</div>' +
        '<div class="choices">' +
          [['bold','加粗'],['italic','斜体'],['underline','下划线'],['strike','删除线']].map(([k, n]) =>
            '<button type="button" class="opt ' + (look[k] ? 'on' : '') + '" aria-pressed="' + !!look[k] + '" data-act="typeStyle" data-val="' + k + '">' + n + '</button>'
          ).join('') +
        '</div>' +
        opts({left:'左对齐',center:'居中',right:'右对齐'}, look.align || 'center', 'typeAlign') +
        range('wordSize', '字号', 4, 130, Math.round(look.size))
      ) +
      (l
        ? '<div class="text-actions">' + btn('applyText', '应用文字', 'check', 'primary') + btn('newText', '另加文字', 'plus') + '</div>'
        : btn('addText', '添加文字', 'plus', 'primary wide')) +
    '</div>';
  }

  function brushPanel() {
    const b = engine.brush;
    const isSelectMode = engine.tool === 'select';
    return '<div class="tool-detail">' +
      groupCard(
        field('画笔类型', opts(brushes, isSelectMode ? '' : brushKind, 'brush'),
          isSelectMode ? '当前为指针移动' : brushes[brushKind]) +
        '<div class="controls-row">' +
          '<button type="button" class="opt ' + (isSelectMode ? 'on' : '') + '" aria-pressed="' + isSelectMode + '" data-act="pointerMode">' + ic('cursor') + '选择与移动 (V)</button>' +
        '</div>'
      ) +
      groupCard(
        '<div class="color-field-row"><span class="fieldlabel" style="margin:0">画笔颜色</span>' + colorRing('brushColor', '自定义', b.color) + '</div>' +
        swatch('brushSwatch', inkPresets, b.color).replace(/<label class="sw custom[\s\S]*?<\/label>/, '')
      ) +
      groupCard(
        range('brushSize', '粗细', 1, 55, b.size, 1, 'px') +
        range('brushAlpha', '不透明度', 5, 100, Math.round(b.opacity * 100), 1, '%')
      ) +
      '<p class="caption">直接在壳面手绘创作；标尺可拉出直线，橡皮擦可局部擦除手绘笔迹。</p>' +
    '</div>';
  }

  function layerName(l) {
    return l.type === 'text' ? l.text : l.name || ({shape:'图形',stroke:'手绘笔迹',image:'照片'}[l.type] || '素材');
  }
  function layerTypeLabel(l) {
    if (l.type === 'text') return '文字图层';
    if (l.type === 'shape') return '几何图形';
    if (l.type === 'stroke') return '手绘笔迹';
    return l.templateId ? '模板贴片' : '图片素材';
  }
  function layerThumbHtml(l) {
    if (l.type === 'image' && l.src) return '<span class="layer-thumb"><img alt="" src="' + esc(l.src) + '"></span>';
    if (l.type === 'text') return '<span class="layer-thumb">Aa</span>';
    if (l.type === 'shape') return '<span class="layer-thumb">' + ic(l.shape || 'shapes') + '</span>';
    return '<span class="layer-thumb">' + ic('brush') + '</span>';
  }

  // Contextual Floating Selection Capsule (Above Phone)
  function renderSelectionBar(l) {
    if (!l || previewMode) return '';
    const rows = state().layers, position = rows.findIndex(x => x.id === l.id) + 1;
    const actions = [
      ['up', '上移', 'up', position === rows.length],
      ['down', '下移', 'down', position === 1],
      ['duplicate', '复制', 'copy', false],
      ['delete', '删除', 'trash', false, 'danger']
    ];
    let html = '<span class="sel-badge" title="' + esc(layerName(l)) + '">✦ ' + esc(layerName(l)) + '</span>' +
      '<span class="sel-sep"></span><div class="sel-actions">' +
      actions.map(([key, name, icon, disabled, cls]) =>
        '<button type="button" class="sel-btn icon-act ' + (cls || '') + '" data-act="' + key + '" ' + (disabled ? 'disabled' : '') + ' title="' + name + '" aria-label="' + name + '">' + ic(icon) + '</button>'
      ).join('') + '</div>';

    if (l.type !== 'stroke') {
      html += '<span class="sel-sep"></span><div class="sel-sliders">';
      if (l.type !== 'text' || tab !== 'text') {
        html += miniRange('width', l.type === 'text' ? '字号' : '大小', l.type === 'text' ? 4 : 8, l.type === 'text' ? Math.max(130, Math.round(l.size)) : Math.max(650, Math.round(l.w)), Math.round(l.type === 'text' ? l.size : l.w));
      }
      html += miniRange('rotation', '旋转', -180, 180, Math.round(((l.rotation || 0) % 360 + 540) % 360 - 180), 1, '°');
      html += '</div>';
    }
    if (l.type === 'text' && tab !== 'text') {
      html += '<button type="button" class="sel-btn accent" data-act="editText">' + ic('edit') + '<span>编辑</span></button>';
    }
    if (l.type === 'shape' && ['heart','circle','star','square','triangle','diamond'].includes(l.shape)) {
      html += '<button type="button" class="sel-btn accent" data-act="fillPhoto">' + ic('photo') + '<span>填照片</span></button>';
    }
    if (l.type === 'image' && !l.templateId && tab !== 'photo') {
      html += '<button type="button" class="sel-btn accent" data-act="cropPhoto">' + ic('scan') + '<span>裁剪</span></button>';
    }
    html += '<button type="button" class="sel-close" data-act="deselect" title="取消选中 (Esc)" aria-label="取消选中">×</button>';
    return html;
  }

  // Smart Layer Grouping & Layer List
  function groupPrefix(layer) {
    const raw = layerName(layer).trim();
    const m = raw.match(/^(.+?)\s*\d+$/);
    return m ? m[1].trim() : null;
  }
  function renderLayerRow(x, selectedId) {
    const active = x.id === selectedId;
    const isHidden = Boolean(x.hidden);
    const isLocked = Boolean(x.locked);
    return '<div class="layer-row ' + (active ? 'on ' : '') + (isHidden ? 'is-hidden' : '') + '">' +
      '<button type="button" class="layer-select-btn" aria-pressed="' + active + '" data-layer="' + esc(x.id) + '">' +
        layerThumbHtml(x) +
        '<span class="layer-copy"><strong>' + esc(layerName(x)) + '</strong><small>' + layerTypeLabel(x) + '</small></span>' +
      '</button>' +
      '<span class="layer-meta-btns">' +
        '<button type="button" class="layer-icon-btn ' + (isHidden ? 'active' : '') + '" data-layer-vis="' + esc(x.id) + '" title="' + (isHidden ? '显示图层' : '隐藏图层') + '" aria-label="' + (isHidden ? '显示图层' : '隐藏图层') + '">' + ic(isHidden ? 'eyeOff' : 'eye') + '</button>' +
        '<button type="button" class="layer-icon-btn ' + (isLocked ? 'active' : '') + '" data-layer-lock="' + esc(x.id) + '" title="' + (isLocked ? '解锁图层' : '锁定图层') + '" aria-label="' + (isLocked ? '解锁图层' : '锁定图层') + '">' + ic(isLocked ? 'lock' : 'unlock') + '</button>' +
      '</span>' +
    '</div>';
  }

  function layerList() {
    const rows = state().layers.slice().reverse(), l = sel();
    if (!rows.length) {
      return groupCard('<p class="caption empty-layers" style="text-align:center;padding:18px 6px">还没有图层。添加照片、贴纸、文字或手绘后，可在这里调整顺序与显隐。</p>');
    }
    const items = [];
    let i = 0;
    while (i < rows.length) {
      const base = groupPrefix(rows[i]);
      if (base) {
        let j = i + 1;
        while (j < rows.length && groupPrefix(rows[j]) === base) j++;
        if (j - i >= 4) {
          const slice = rows.slice(i, j);
          const gKey = 'grp:' + base + ':' + slice[slice.length - 1].id;
          const containsSel = slice.some(item => item.id === l?.id);
          const open = expandedGroups.has(gKey) || containsSel;
          const idsAttr = slice.map(item => item.id).join(',');
          const allHidden = slice.every(item => item.hidden);
          const allLocked = slice.every(item => item.locked);
          items.push(
            '<div class="layer-group-card">' +
              '<div class="layer-group-head">' +
                '<button type="button" class="layer-group-toggle" data-group-toggle="' + esc(gKey) + '" aria-expanded="' + open + '">' +
                  '<span class="layer-thumb">' + ic('folder') + '</span>' +
                  '<span class="layer-copy"><strong>' + esc(base) + '群组 (' + slice.length + '层)</strong><small>' + (open ? '点击收起同类图层' : '已智能折叠同类图层') + '</small></span>' +
                '</button>' +
                '<span class="layer-meta-btns">' +
                  '<button type="button" class="layer-icon-btn ' + (allHidden ? 'active' : '') + '" data-group-vis="' + esc(idsAttr) + '" title="' + (allHidden ? '显示整组' : '隐藏整组') + '">' + ic(allHidden ? 'eyeOff' : 'eye') + '</button>' +
                  '<button type="button" class="layer-icon-btn ' + (allLocked ? 'active' : '') + '" data-group-lock="' + esc(idsAttr) + '" title="' + (allLocked ? '解锁整组' : '锁定整组') + '">' + ic(allLocked ? 'lock' : 'unlock') + '</button>' +
                  '<button type="button" class="layer-icon-btn" data-group-toggle="' + esc(gKey) + '" aria-label="展开或收起群组">' + ic(open ? 'chevDown' : 'chevRight') + '</button>' +
                '</span>' +
              '</div>' +
              (open ? '<div class="layer-group-children">' + slice.map(x => renderLayerRow(x, l?.id)).join('') + '</div>' : '') +
            '</div>'
          );
          i = j;
          continue;
        }
      }
      items.push(renderLayerRow(rows[i], l?.id));
      i++;
    }

    const pos = l ? state().layers.findIndex(x => x.id === l.id) + 1 : 0;
    const footer = l
      ? '<div class="layer-footer-bar">' +
          '<button type="button" class="smallbtn" data-act="up" ' + (pos === state().layers.length ? 'disabled' : '') + '>' + ic('up') + '上移</button>' +
          '<button type="button" class="smallbtn" data-act="down" ' + (pos === 1 ? 'disabled' : '') + '>' + ic('down') + '下移</button>' +
          '<button type="button" class="smallbtn" data-act="duplicate">' + ic('copy') + '复制</button>' +
          '<button type="button" class="smallbtn" data-act="delete">' + ic('trash') + '删除</button>' +
        '</div>'
      : '';
    return '<div class="layer-list">' + items.join('') + '</div>' + footer;
  }

  const toolBox = document.createElement('section');
  toolBox.className = 'tool-properties';
  options.replaceChildren(toolBox);

  let previousTab, previousSelection;
  const panelScroll = new Map(), markup = new WeakMap();
  let heldRange = false, composing = false;

  function focusKey(el) {
    if (el.id) return '#' + CSS.escape(el.id);
    const attrs = ['data-range','data-act','data-val','data-layer','data-group-toggle'].filter(k => el.hasAttribute(k));
    return attrs.length ? attrs.map(k => '[' + k + '="' + CSS.escape(el.getAttribute(k)) + '"]').join('') : '';
  }

  function patchPart(box, html, reset) {
    if (markup.get(box) === html) return;
    const active = document.activeElement, key = box.contains(active) ? focusKey(active) : '';
    const cursor = active?.tagName === 'TEXTAREA' ? [active.selectionStart, active.selectionEnd, active.selectionDirection] : null;
    const listScroll = reset ? 0 : (box.querySelector('.layer-list')?.scrollTop || 0);
    const openCrop = !reset && box.querySelector('.crop-details')?.open;
    const openSpecs = !reset && box.querySelector('.shell-specs')?.open;
    markup.set(box, html);
    box.innerHTML = html;
    box.hidden = !html;
    if (openCrop && box.querySelector('.crop-details')) box.querySelector('.crop-details').open = true;
    if (openSpecs && box.querySelector('.shell-specs')) box.querySelector('.shell-specs').open = true;
    if (key && !reset) {
      const next = box.querySelector(key);
      next?.focus({preventScroll: true});
      if (cursor && next?.tagName === 'TEXTAREA') next.setSelectionRange(...cursor);
    }
    const list = box.querySelector('.layer-list');
    if (list) list.scrollTop = listScroll;
    icons(box);
  }

  function refresh() {
    const s = state(), l = sel();
    if (!s) return;
    const switched = tab !== previousTab, selectionChanged = l?.id !== previousSelection;
    const scroll = switched ? (panelScroll.get(tab) || 0) : options.scrollTop;
    if (switched && previousTab) panelScroll.set(previousTab, options.scrollTop);

    if (!(heldRange || composing) || switched || selectionChanged) {
      const views = {
        case: () => casePanel(s),
        photo: photoPanel,
        sticker: stickerPanel,
        shape: shapePanel,
        text: textPanel,
        brush: brushPanel,
        layers: layerList
      };
      patchPart(selectionBar, renderSelectionBar(l), selectionChanged);
      patchPart(toolBox, views[tab](), switched);
      options.scrollTop = scroll;
      previousTab = tab;
      previousSelection = l?.id;
    }

    const device = CaseDevices.get(s), bodyName = colorName(bodyPalette(s.series), s.body);
    $('#modeltag').textContent = device.name;
    $('#modelMeta').textContent = [device.displayInches && device.displayInches + ' 英寸', bodyName === '自定义' ? '自定义机身色' : bodyName].filter(Boolean).join(' · ');
    $('#panelHeading').textContent = panelTitles[tab];
    const subEl = $('#panelSubheading');
    if (subEl) subEl.textContent = panelSubs[tab]?.(s) || '';

    $$('#tabs [data-tab], #layersTool').forEach(b => {
      const active = (b.dataset.tab || 'layers') === tab;
      b.classList.toggle('active', active);
      b.setAttribute('aria-pressed', String(active));
    });
    for (const button of $$('#undo, #mobileUndo')) button.disabled = previewMode || !engine.canUndo;
    for (const button of $$('#redo, #mobileRedo')) button.disabled = previewMode || !engine.canRedo;
    if (gallery.open) markGallery();
    const activeTemplate = currentTemplate(s)?.id;
    for (const b of $$('#quickTemplates [data-template]')) {
      b.setAttribute('aria-pressed', String(b.dataset.template === activeTemplate));
    }
    if (!previewMode && !measureOverlay.hidden) updateMeasurements();
  }

  // Range & IME Guards across Inspector & Contextual Selection Bar
  const onPointerDownRange = e => { if (e.target.matches('input[type=range]')) heldRange = true; };
  options.addEventListener('pointerdown', onPointerDownRange);
  selectionBar.addEventListener('pointerdown', onPointerDownRange);
  const releaseRange = () => { if (heldRange) { heldRange = false; refreshSoon(); } };
  window.addEventListener('pointerup', releaseRange);
  window.addEventListener('pointercancel', releaseRange);
  options.addEventListener('compositionstart', () => { composing = true; });
  options.addEventListener('compositionend', () => { composing = false; refreshSoon(); });

  function openFile(kind) {
    pendingUpload = {kind, target: sel()?.id, mode: photoMode, mask: photoMask};
    const input = $('#upload');
    input.accept = kind === 'shape' ? 'image/png,image/webp,image/svg+xml,.svg' : 'image/*';
    input.value = '';
    input.click();
  }
  function chooseBrush(kind) {
    brushKind = kind;
    tab = 'brush';
    engine.setTool(kind);
    refresh();
  }
  function setZoom(v) {
    zoom = Math.max(65, Math.min(160, v));
    const rx = board ? (board.scrollLeft + board.clientWidth / 2) / board.scrollWidth : 0.5;
    const ry = board ? (board.scrollTop + board.clientHeight / 2) / board.scrollHeight : 0.5;
    $('#phoneWrap').style.setProperty('--zoom', zoom / 100);
    $('#zoomValue').textContent = zoom + '%';
    $('#zoomOut').disabled = zoom <= 65;
    $('#zoomIn').disabled = zoom >= 160;
    if (board && board.clientWidth && board.clientHeight) {
      board.scrollLeft = board.scrollWidth * rx - board.clientWidth / 2;
      board.scrollTop = board.scrollHeight * ry - board.clientHeight / 2;
    }
  }

  const phoneWrap = $('#phoneWrap'), measureOverlay = document.createElement('div');
  measureOverlay.className = 'measure-overlay';
  measureOverlay.id = 'caseMeasures';
  measureOverlay.hidden = true;
  measureOverlay.innerHTML = '<div class="measure-width"><span></span></div><div class="measure-height"><span></span></div>';
  phoneWrap.append(measureOverlay);
  $('#dimensionToggle').setAttribute('aria-controls', measureOverlay.id);
  function updateMeasurements() {
    if (measureOverlay.hidden || board.hidden) return;
    const bounds = engine.getShellCanvasBounds();
    const wrap = phoneWrap.getBoundingClientRect();
    measureOverlay.style.left = bounds.left - wrap.left + 'px';
    measureOverlay.style.top = bounds.top - wrap.top + 'px';
    measureOverlay.style.width = bounds.width + 'px';
    measureOverlay.style.height = bounds.height + 'px';
    const size = CaseDevices.dimensions(state());
    measureOverlay.querySelector('.measure-width span').textContent = size.width.toFixed(2) + ' mm';
    measureOverlay.querySelector('.measure-height span').textContent = size.height.toFixed(2) + ' mm';
  }
  new ResizeObserver(updateMeasurements).observe(phoneWrap);

  function setPreviewMode(enabled) {
    if (enabled === previewMode) return;
    if (enabled) {
      restorePanel = document.body.classList.contains('panel-open');
      artboardScroll = {left: board.scrollLeft, top: board.scrollTop};
      pendingUpload = null;
    } else {
      disposePreview?.();
      disposePreview = null;
    }
    engine.setEditingEnabled(!enabled);
    previewMode = enabled;
    document.body.classList.toggle('preview-mode', enabled);
    title.readOnly = enabled;
    $('.tool-nav').inert = enabled;
    for (const b of $$('.tool-nav button,#blank,#drafts,#mobileDraftsProxy,#upload')) b.disabled = enabled;
    board.hidden = enabled;
    previewStage.hidden = !enabled;
    $('#modeNotice').hidden = !enabled;
    $('.zoom').hidden = enabled;
    $('#inspectorToggle').hidden = enabled;
    $('#mode2d').setAttribute('aria-pressed', String(!enabled));
    $('#preview').setAttribute('aria-pressed', String(enabled));
    if (!enabled) showPanel(restorePanel);
    refresh();
    if (enabled) {
      disposePreview = lib.preview(previewStage);
    } else {
      engine.render();
      board.scrollTo(artboardScroll.left, artboardScroll.top);
    }
  }

  function dialog(heading, content, ok, action) {
    const opener = document.activeElement, box = document.createElement('dialog');
    box.className = 'guide-dialog';
    box.setAttribute('aria-label', heading);
    box.innerHTML =
      '<div class="guide-head"><h2>' + esc(heading) + '</h2><button type="button" class="dialog-close" aria-label="关闭" data-close>×</button></div>' +
      '<div class="guide-body">' + content +
      '<div class="controls-row dialog-actions ' + (action ? '' : 'full') + '">' +
        (action ? '<button type="button" class="action" data-close>取消</button>' : '') +
        '<button type="button" class="action primary" data-ok>' + esc(ok) + '</button>' +
      '</div></div>';
    document.body.append(box);
    box.addEventListener('click', e => {
      if (e.target !== box) return;
      const r = box.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) box.close();
    });
    box.addEventListener('close', () => {
      box.remove();
      if (opener?.isConnected) opener.focus({preventScroll: true});
    }, {once: true});
    box.querySelectorAll('[data-close]').forEach(b => { b.onclick = () => box.close(); });
    box.querySelector('[data-ok]').onclick = () => { if (action?.(box) === false) return; box.close(); };
    box.showModal();
    box.querySelector(action ? '[data-close].action' : '[data-ok]').focus();
    return box;
  }

  function applyTemplate(t) {
    const s = state(), custom = s.layers.filter(l => !l.templateId);
    const changingShell = !!t.layers || !!s.archiveTemplateId || s.layers.some(l => CaseArchive.get(l.templateId));
    engine.patch({...(changingShell ? styledCase(t, s.series) : {}), layers: [...designLayers(t), ...custom]});
    engine.select(null);
    expandedGroups.clear();
    if (!custom.length) setName(t.name);
    lib.autosave();
    notify('已应用「' + t.name + '」');
  }

  // Click Delegation
  document.addEventListener('click', ev => {
    const b = ev.target.closest('button');
    if (!b || b.disabled) return;
    if (b.id === 'themeToggle') {
      setTheme(currentTheme() === 'dark' ? 'light' : 'dark');
      return;
    }
    if (b.id === 'mode2d' || b.id === 'preview') {
      setPreviewMode(b.id === 'preview');
      return;
    }
    if (previewMode && !['guide','save','export'].includes(b.id)) return;
    if (b.id === 'dimensionToggle') {
      measureOverlay.hidden = !measureOverlay.hidden;
      b.setAttribute('aria-pressed', String(!measureOverlay.hidden));
      updateMeasurements();
      return;
    }

    const {tab: next, act, val, template, layer, layerVis, layerLock, groupToggle, groupVis, groupLock} = b.dataset;
    if (next) { switchTab(next, b); return; }
    if (b.dataset.collection) {
      collection = b.dataset.collection;
      drawGallery();
      $('#collections .on')?.focus({preventScroll: true});
      return;
    }
    if (template) {
      applyTemplate(allTemplates.find(x => x.id === template));
      if (gallery.open) gallery.close();
      return;
    }
    if (layer) {
      engine.setTool('select');
      engine.select(layer);
      return;
    }
    if (layerVis) {
      engine.toggleLayers(layerVis, 'hidden');
      return;
    }
    if (layerLock) {
      engine.toggleLayers(layerLock, 'locked');
      return;
    }
    if (groupToggle) {
      if (expandedGroups.has(groupToggle)) expandedGroups.delete(groupToggle);
      else expandedGroups.add(groupToggle);
      refresh();
      return;
    }
    if (groupVis) {
      engine.toggleLayers(groupVis.split(','), 'hidden');
      return;
    }
    if (groupLock) {
      engine.toggleLayers(groupLock.split(','), 'locked');
      return;
    }

    if (act) {
      const l = sel();
      switch (act) {
        case 'templates': openGallery(b); break;
        case 'deselect': engine.select(null); break;
        case 'base': case 'body': case 'finish': engine.patch({[act]: val}); break;
        case 'brushSwatch': engine.brush.color = val; refresh(); break;
        case 'pointerMode': engine.setTool('select'); refresh(); break;
        case 'stickerCat': stickerCategory = val; refresh(); break;
        case 'photoMode': photoMode = val; if (val === 'cover') photoMask = 'rect'; refresh(); break;
        case 'mask':
          photoMask = val;
          if (val !== 'rect') photoMode = 'sticker';
          if (l?.type === 'image' && !l.templateId) {
            const side = Math.min(l.w, l.h);
            engine.updateSelected(val === 'rect' ? {mask: val} : {mask: val, w: side, h: side});
          }
          refresh();
          break;
        case 'uploadPhoto': openFile('photo'); break;
        case 'uploadShape': openFile('shape'); break;
        case 'fillPhoto':
          if (l?.type === 'shape' && ['heart','circle','star','square','triangle','diamond'].includes(l.shape)) {
            openFile('fill');
          } else {
            notify('请先点击上方任意封闭图形添加到壳面，再填充照片');
          }
          break;
        case 'cropPhoto':
          switchTab('photo', $('#tab-photo'));
          showPanel(true, $('#tab-photo'));
          break;
        case 'shape':
          engine.addLayer({type:'shape',name:shapes[val],shape:val,fill:shapeColor,stroke:strokeColor,strokeWidth:2,x:150,y:320,w:85,h:85});
          break;
        case 'sticker': {
          const st = art.stickers.find(x => x.id === val);
          engine.addLayer({type:'image',name:st.name,src:st.src,x:150,y:325,w:92,h:92});
          break;
        }
        case 'typePreset': {
          const preset = typePresets[val];
          font = preset.font; lettering.size = preset.size; lettering.bold = preset.bold;
          if (l?.type === 'text') engine.updateSelected(preset);
          refresh();
          break;
        }
        case 'typeStyle': {
          const flag = !(l?.type === 'text' ? l[val] : lettering[val]);
          lettering[val] = flag;
          if (l?.type === 'text') engine.updateSelected({[val]: flag});
          refresh();
          break;
        }
        case 'typeAlign':
          lettering.align = val;
          if (l?.type === 'text') engine.updateSelected({align: val});
          refresh();
          break;
        case 'addText':
          if (!textValue.trim()) { notify('先写下想放在壳上的文字'); $('#textInput')?.focus(); break; }
          engine.addLayer({type:'text',text:textValue.trim(),font,color:wordColor,...lettering,x:150,y:319});
          break;
        case 'applyText':
          if (l?.type === 'text') {
            const value = textValue.trim();
            if (!value) { notify('文字内容不能为空'); $('#textInput')?.focus(); break; }
            if (value !== l.text) engine.updateSelected({text: value});
            notify('已应用文字');
          }
          break;
        case 'newText':
          unsentText = ''; textValue = ''; engine.select(null); refresh(); $('#textInput')?.focus();
          break;
        case 'editText':
          switchTab('text', $('#tab-text'));
          showPanel(true, $('#tab-text'));
          $('#textInput')?.focus();
          break;
        case 'brush': chooseBrush(val); break;
        case 'up': engine.reorderSelected(1); break;
        case 'down': engine.reorderSelected(-1); break;
        case 'duplicate': engine.duplicateSelected(); break;
        case 'delete': engine.removeSelected(); break;
      }
      return;
    }

    switch (b.id) {
      case 'templateTool': openGallery(b); break;
      case 'closeTemplates': gallery.close(); break;
      case 'layersTool': switchTab('layers', b); break;
      case 'inspectorToggle':
      case 'sheetGrabber':
        if (document.body.classList.contains('panel-open')) closePanel();
        else showPanel(true, b);
        break;
      case 'closeInspector': closePanel(); break;
      case 'undo': case 'mobileUndo': engine.undo(); break;
      case 'redo': case 'mobileRedo': engine.redo(); break;
      case 'zoomOut': setZoom(zoom - 15); break;
      case 'zoomIn': setZoom(zoom + 15); break;
      case 'zoomValue': setZoom(100); break;
      case 'save': lib.save(); break;
      case 'drafts':
      case 'mobileDraftsProxy':
        lib.drafts();
        break;
      case 'export': lib.exportDialog(); break;
      case 'blank': {
        const reset = () => {
          const s = state();
          lib.newProject();
          setName('未命名设计');
          expandedGroups.clear();
          engine.setState(newState(null, s.series, s.variant));
          switchTab('case');
          lib.autosave();
        };
        if (state().layers.length) {
          dialog('新建空白设计', '<p>新画布会替换当前编辑内容。如果喜欢当前这一版，可以先保存到草稿箱。</p>', '新建', reset);
        } else reset();
        break;
      }
      case 'guide':
        dialog('操作指南',
          '<div class="guide-steps">' +
            '<div class="guide-step"><span class="guide-num">1</span><div><strong>选择机型</strong><span>在「壳体」面板选机型、颜色和材质。「尺寸」可在画布上标出外框宽高，面板内还能查看壁厚与装配间隙。</span></div></div>' +
            '<div class="guide-step"><span class="guide-num">2</span><div><strong>编辑壳面图案</strong><span>用底部工具添加照片、贴纸和文字，或直接在壳面手绘。点选素材即可调整。</span></div></div>' +
            '<div class="guide-step"><span class="guide-num">3</span><div><strong>检查立体轮廓</strong><span>切到「3D 预览」，拖动旋转，选择「空壳」看内侧，或选择「底部」查看充电口和声孔。</span></div></div>' +
            '<div class="guide-step"><span class="guide-num">4</span><div><strong>保存与导出</strong><span>作品会自动保存在当前浏览器。可导出 PNG 效果图、GLB 模型，或用 JSON 草稿在其他设备继续编辑。</span></div></div>' +
          '</div>',
          '知道了'
        );
        break;
    }
  });

  // Deselect when clicking empty stage area outside #phoneWrap
  board.addEventListener('pointerdown', e => {
    if (!previewMode && (e.target === board || e.target === $('#phoneWrap')) && sel()) {
      engine.select(null);
    }
  });

  // Live Slider & Form Updates (Both Inspector & Floating Selection Bar)
  function handleRangeInput(e) {
    if (previewMode) return;
    const v = e.target;
    if (v.id === 'textInput') {
      textValue = v.value;
      if (sel()?.type !== 'text') unsentText = textValue;
    }
    if (v.dataset.range) {
      if (v.nextElementSibling) v.nextElementSibling.textContent = v.value + (v.dataset.unit || '');
      v.style.setProperty('--progress', ((+v.value - v.min) / (v.max - v.min) * 100) + '%');
      const r = v.dataset.range, n = Number(v.value), l = sel();
      if (l && (r === 'width' || r === 'rotation')) {
        // Live visual feedback without spamming undo stack until change event
      }
    }
  }
  function handleControlChange(e) {
    if (previewMode) return;
    const t = e.target, v = t.value, l = sel();
    switch (t.id) {
      case 'series': {
        const variants = CaseDevices.variants(v);
        engine.patch({series: v, variant: variants.includes(state().variant) ? state().variant : variants[0]});
        break;
      }
      case 'variant': engine.patch({variant: v}); break;
      case 'baseCustom': case 'bodyCustom': engine.patch({[t.id === 'baseCustom' ? 'base' : 'body']: v}); break;
      case 'shapeFill':
        shapeColor = v;
        if (t.parentElement?.classList.contains('color-ring')) t.parentElement.style.background = v;
        if (l?.type === 'shape') engine.updateSelected({fill: v});
        break;
      case 'shapeStroke':
        strokeColor = v;
        if (t.parentElement?.classList.contains('color-ring')) t.parentElement.style.background = v;
        if (l?.type === 'shape') engine.updateSelected({stroke: v});
        break;
      case 'font':
        font = v;
        if (l?.type === 'text') engine.updateSelected({font});
        break;
      case 'wordColor':
        wordColor = v;
        if (t.parentElement?.classList.contains('color-ring')) t.parentElement.style.background = v;
        if (l?.type === 'text') engine.updateSelected({color: v});
        break;
      case 'brushColor':
        engine.brush.color = v;
        if (t.parentElement?.classList.contains('color-ring')) t.parentElement.style.background = v;
        refresh();
        break;
    }
    const r = t.dataset.range, n = Number(v);
    if (!r) return;
    if (r === 'wordSize') { lettering.size = n; if (l?.type === 'text') engine.updateSelected({size: n}); return; }
    if (r === 'brushSize' || r === 'brushAlpha') { engine.brush[r === 'brushSize' ? 'size' : 'opacity'] = r === 'brushSize' ? n : n / 100; return; }
    if (!l) return;
    if (r === 'width') engine.updateSelected(l.type === 'text' ? {size: n} : {w: n, h: Math.max(1, l.h * n / l.w)});
    else if (r === 'rotation') engine.updateSelected({rotation: n});
    else engine.updateSelected({[r]: n / 100});
  }

  options.addEventListener('input', handleRangeInput);
  selectionBar.addEventListener('input', handleRangeInput);
  options.addEventListener('change', handleControlChange);
  selectionBar.addEventListener('change', handleControlChange);

  async function raster(file) {
    if (file.size > 40 * 1024 * 1024) throw Error('图片较大，请选择 40 MB 以内的图片');
    const url = URL.createObjectURL(file);
    try {
      const im = new Image(); im.src = url; await im.decode();
      const long = Math.max(im.naturalWidth, im.naturalHeight), ratio = Math.min(1, 1900 / long);
      const c = document.createElement('canvas');
      c.width = Math.max(1, Math.round(im.naturalWidth * ratio));
      c.height = Math.max(1, Math.round(im.naturalHeight * ratio));
      c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
      return {src: c.toDataURL('image/webp', 0.91), ratio: c.width / c.height};
    } finally { URL.revokeObjectURL(url); }
  }

  $('#upload').onchange = async e => {
    const file = e.target.files?.[0], request = pendingUpload;
    if (previewMode || !file || !request) return;
    try {
      const img = await raster(file);
      if (previewMode || request !== pendingUpload) return;
      const l = state().layers.find(x => x.id === request.target);
      if (request.kind === 'fill' && l?.type === 'shape') {
        engine.select(l.id);
        engine.updateSelected({type:'image',name:file.name,src:img.src,mask:l.shape === 'square' ? 'rect' : l.shape,cropX:0,cropY:0,cropZoom:1});
        tab = 'photo';
        photoMask = l.shape === 'square' ? 'rect' : l.shape;
        refresh();
      } else {
        const isCover = request.kind === 'photo' && request.mode === 'cover', mask = request.kind === 'shape' ? 'rect' : request.mask;
        let w = img.ratio > 1 ? 132 : Math.max(28, 132 * img.ratio), h = img.ratio > 1 ? Math.max(28, 132 / img.ratio) : 132;
        if (mask !== 'rect') w = h = 120;
        engine.addLayer({type:'image',name:file.name,src:img.src,mask:isCover ? 'rect' : mask,w:isCover ? 300 : w,h:isCover ? 610 : h,x:150,y:isCover ? 305 : 330});
      }
      notify('图片已放到壳上');
    } catch (err) {
      if (previewMode || request !== pendingUpload) return;
      notify(err.message.includes('40 MB') ? err.message : '图片未能读取，请试试 JPG、PNG 或 WebP。');
    }
  };

  // Double-click on canvas opens crop for user photo or text editor for text layer
  $('#phone').addEventListener('dblclick', () => {
    const l = sel();
    if (previewMode || !l) return;
    if (l.type === 'text') {
      switchTab('text', $('#tab-text'));
      showPanel(true, $('#tab-text'));
      $('#textInput')?.focus();
    } else if (l.type === 'image' && !l.templateId) {
      switchTab('photo', $('#tab-photo'));
      showPanel(true, $('#tab-photo'));
      const details = options.querySelector('.crop-details');
      if (details) details.open = true;
      options.querySelector('[data-range="cropZoom"]')?.focus();
    }
  });

  title.addEventListener('input', () => { fitName(); lib?.autosave(); });
  title.addEventListener('change', () => setName(getName()));

  document.addEventListener('keydown', e => {
    if (e.defaultPrevented || document.querySelector('dialog[open]') || e.target?.matches('input,select,textarea,[contenteditable]')) return;
    const k = e.key.toLowerCase();
    if ((e.metaKey || e.ctrlKey) && ['s','z','y'].includes(k)) {
      e.preventDefault();
      if (k === 's') lib.save();
      else if (!previewMode) {
        if (k === 'y' || e.shiftKey) engine.redo(); else engine.undo();
      }
      return;
    }
    if (previewMode || e.ctrlKey || e.metaKey || e.altKey) return;
    if (k === 'delete' || k === 'backspace') {
      if (sel()) { e.preventDefault(); engine.removeSelected(); }
    }
    if (k === 'v') { engine.setTool('select'); refresh(); }
    if (k === 'b') chooseBrush('pen');
    if (k === 'e') chooseBrush('eraser');
    if (k === 'l') chooseBrush('ruler');
  });

  lib = CaseLibrary.create({
    engine,
    isReadOnly: () => previewMode,
    getTitle: getName,
    setTitle: setName,
    notify,
    onSaveState(status) {
      const statusNode = $('#saveState');
      const labels = {saving:'保存中…',saved:'已自动保存',error:'保存失败'};
      statusNode.dataset.state = status;
      statusNode.textContent = labels[status] || '正在读取…';
    },
    onLoad(s) {
      tab = 'case';
      expandedGroups.clear();
      const source = s.archiveTemplateId || s.layers.find(l => l.templateId)?.templateId;
      if (source) collection = CaseArchive.get(source) ? 'post' : 'paper';
      setZoom(100);
      engine.setTool('select');
      refreshSoon();
    }
  });

  const starter = postCases.find(t => t.id === 'post-51') || allTemplates[0];
  engine.setState({...newState(starter), body: pro18Bodies[0][0]});
  setName(starter.name);
  refresh();
  icons();

  const restoringSurfaces = [$('.topbar'), $('.workspace')];
  restoringSurfaces.forEach(node => { node.inert = true; });
  lib.restore().finally(() => {
    boot = false;
    restoringSurfaces.forEach(node => { node.inert = false; });
    refreshSoon();
  });
})();
