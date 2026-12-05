(() => {
  'use strict';
  const workspace = document.querySelector('.workspace');
  const dock = document.querySelector('.dock-cluster');
  const inspector = document.querySelector('#inspector');
  const library = document.querySelector('#quickLibrary');
  const libraryToggle = document.querySelector('#libraryToggle');
  const cards = [inspector, library];
  const narrow = matchMedia('(max-width: 1080px)');
  const storageKey = () => 'caseatelier.panels.v1.' + (narrow.matches ? 'compact' : 'desktop');
  let positions = {}, gesture = null;

  function readPositions() {
    try {
      const value = JSON.parse(localStorage.getItem(storageKey()));
      return value && typeof value === 'object' && !Array.isArray(value) ? value : {};
    }
    catch { return {}; }
  }
  function savePositions() {
    try { localStorage.setItem(storageKey(), JSON.stringify(positions)); } catch {}
  }
  function raise(card) {
    for (const other of cards) other.classList.toggle('panel-front', other === card);
  }
  function dockCard(card) {
    card.classList.remove('panel-floating');
    card.style.removeProperty('--panel-x');
    card.style.removeProperty('--panel-y');
  }
  function place(card, x, y) {
    card.classList.add('panel-floating');
    const rect = card.getBoundingClientRect();
    const viewport = window.visualViewport;
    const left = viewport?.offsetLeft || 0, top = viewport?.offsetTop || 0;
    const right = left + (viewport?.width || innerWidth), bottom = top + (viewport?.height || innerHeight);
    const dockBox = dock.getBoundingClientRect();
    const minX = left + 6, minY = Math.max(top, workspace.getBoundingClientRect().top) + 4;
    const lowerEdge = dockBox.height ? Math.min(bottom, dockBox.top) : bottom;
    const point = {
      x: Math.round(Math.max(minX, Math.min(x, right - rect.width - 6))),
      y: Math.round(Math.max(minY, Math.min(y, lowerEdge - rect.height - 6)))
    };
    card.style.setProperty('--panel-x', point.x + 'px');
    card.style.setProperty('--panel-y', point.y + 'px');
    return point;
  }
  function restore(card) {
    const point = positions[card.id];
    if (!Number.isFinite(point?.x) || !Number.isFinite(point?.y)) dockCard(card);
    else if (card.getClientRects().length) place(card, point.x, point.y);
  }
  function refreshBounds() {
    for (const card of cards) if (gesture?.card !== card) restore(card);
  }
  function showLibrary(open) {
    document.body.classList.toggle('quick-library-open', open);
    libraryToggle.setAttribute('aria-expanded', String(open));
    if (open) {
      library.open = true;
      restore(library);
      raise(library);
    }
  }
  libraryToggle.addEventListener('click', () => {
    const show = !document.body.classList.contains('quick-library-open');
    showLibrary(show);
    if (show) library.querySelector('summary').focus({preventScroll: true});
  });
  document.querySelector('#closeQuickLibrary').addEventListener('click', () => {
    showLibrary(false);
    libraryToggle.focus({preventScroll: true});
  });

  function finish(commit) {
    if (!gesture) return;
    const {card, handle, id, point} = gesture;
    gesture = null;
    if (point) {
      card.classList.remove('panel-dragging');
      if (commit) { positions[card.id] = point; savePositions(); }
      else restore(card);
    }
    if (handle.hasPointerCapture(id)) handle.releasePointerCapture(id);
  }
  function bindHandle(card, handle) {
    let suppressClick = false;
    handle.addEventListener('pointerdown', event => {
      if (!event.isPrimary || event.button !== 0 || gesture) return;
      const control = event.target.closest('button, a, input, select, textarea');
      if (control && control !== handle) return;
      suppressClick = false;
      const box = card.getBoundingClientRect();
      gesture = {card, handle, id: event.pointerId, startX: event.clientX, startY: event.clientY,
        fractionX: (event.clientX - box.left) / box.width, offsetY: event.clientY - box.top};
      handle.setPointerCapture(event.pointerId);
    });
    handle.addEventListener('pointermove', event => {
      if (gesture?.handle !== handle || gesture.id !== event.pointerId) return;
      if (!gesture.point) {
        if (Math.hypot(event.clientX - gesture.startX, event.clientY - gesture.startY) < 5) return;
        card.classList.add('panel-floating', 'panel-dragging');
        gesture.grabX = gesture.fractionX * card.getBoundingClientRect().width;
        suppressClick = true;
      }
      gesture.point = place(card, event.clientX - gesture.grabX, event.clientY - gesture.offsetY);
      event.preventDefault();
    });
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
      handle.addEventListener(type, event => {
        if (gesture?.handle === handle && gesture.id === event.pointerId) finish(type === 'pointerup');
      });
    }
    handle.addEventListener('click', event => {
      if (suppressClick && event.detail !== 0) {
        suppressClick = false;
        event.preventDefault();
        event.stopImmediatePropagation();
      }
    }, true);
    handle.addEventListener('keydown', event => {
      if (event.target !== handle || event.altKey || event.metaKey || event.ctrlKey) return;
      const arrows = {ArrowUp: [0,-1], ArrowDown: [0,1], ArrowLeft: [-1,0], ArrowRight: [1,0]};
      if (event.key === 'Home') {
        delete positions[card.id];
        dockCard(card);
      } else if (Object.hasOwn(arrows, event.key)) {
        const rect = card.getBoundingClientRect(), step = event.shiftKey ? 32 : 8;
        const [dx, dy] = arrows[event.key];
        positions[card.id] = place(card, rect.left + dx * step, rect.top + dy * step);
      } else return;
      event.preventDefault();
      event.stopPropagation();
      savePositions();
    });
  }
  for (const card of cards) {
    card.addEventListener('pointerdown', () => raise(card), true);
    card.addEventListener('focusin', () => raise(card));
  }
  bindHandle(inspector, inspector.querySelector('.inspector-header'));
  bindHandle(inspector, document.querySelector('#sheetGrabber'));
  bindHandle(library, library.querySelector('summary'));

  document.querySelector('#resetPanels').addEventListener('click', () => {
    finish(false);
    positions = {};
    savePositions();
    for (const card of cards) dockCard(card);
  });
  narrow.addEventListener('change', () => {
    finish(false);
    positions = readPositions();
    for (const card of cards) dockCard(card);
    showLibrary(false);
    refreshBounds();
  });
  window.addEventListener('blur', () => finish(false));
  window.addEventListener('resize', refreshBounds);
  window.visualViewport?.addEventListener('resize', refreshBounds);
  window.visualViewport?.addEventListener('scroll', refreshBounds);
  const observer = new ResizeObserver(refreshBounds);
  for (const element of [...cards, workspace, dock]) observer.observe(element);
  positions = readPositions();
  refreshBounds();
})();
