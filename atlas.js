(() => {
  'use strict';
  const W = 2560, H = 1536, tile = 256, world = tile * 128, rad = Math.PI / 180;
  const px = lng => (lng + 180) / 360 * world - 91 * tile;
  const py = lat => (1 - Math.asinh(Math.tan(lat * rad)) / Math.PI) * world / 2 - 50 * tile;
  const latAt = y => Math.atan(Math.sinh((.5 - (y + 50 * tile) / world) * 2 * Math.PI)) / rad;
  const lngAt = x => (x + 91 * tile) / world * 360 - 180;
  const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  let relief, data;
  function terrain() {
    if (!window.RELIEF) return null;
    if (data === window.RELIEF) return relief;
    const raw = atob(window.RELIEF);
    if (raw.length !== W * H) return null;
    const surface = document.createElement('canvas');
    surface.width = W;
    surface.height = H;
    const ctx = surface.getContext('2d');
    const image = ctx.createImageData(W, H);
    const ramp = Array.from({ length: 256 }, (_, i) => {
      const lum = (i - 128) / 128;
      const light = lum < 0 ? lum * 29 : lum * 66;
      return [26 + light, 50 + light * 1.08, 52 + light];
    });
    for (let i = 0, j = 0; i < raw.length; i++, j += 4) {
      const color = ramp[raw.charCodeAt(i)];
      image.data[j] = color[0];
      image.data[j + 1] = color[1];
      image.data[j + 2] = color[2];
      image.data[j + 3] = 255;
    }
    ctx.putImageData(image, 0, 0);
    data = window.RELIEF;
    relief = surface;
    return surface;
  }

  window.mountAtlas = function mountAtlas(el, places, onSelect, initialIndex = 0) {
    const points = places.map((place, i) => ({ ...place, i, x: px(place.lng), y: py(place.lat) }));
    const map = document.createElement('div');
    map.className = 'tba-map';
    map.tabIndex = 0;
    map.setAttribute('role', 'group');
    map.setAttribute('aria-label', '文物地点地图，方向键平移，加减键缩放，Home 查看全图');
    map.innerHTML = `
      <canvas aria-hidden="true"></canvas>
      <div class="tba-north" aria-hidden="true">N<svg viewBox="0 0 22 32"><path d="M11 1L20 29L11 22L2 29Z" fill="none" stroke="currentColor"/><path d="M11 1V22L2 29Z" fill="currentColor"/></svg></div>
      <div class="tba-pins"></div>
      <div class="tba-tools">
        <button type="button" data-act="in" title="放大" aria-label="放大"><svg viewBox="0 0 20 20"><path d="M3 10H17M10 3V17"/></svg></button>
        <button type="button" data-act="out" title="缩小" aria-label="缩小"><svg viewBox="0 0 20 20"><path d="M3 10H17"/></svg></button>
        <button type="button" data-act="home" title="查看全图" aria-label="查看全图"><svg viewBox="0 0 20 20"><path d="M3 8V3H8M12 3H17V8M17 12V17H12M8 17H3V12"/></svg></button>
      </div>
      <div class="tba-credit">© Mapzen / USGS / <a target="_blank" rel="noopener noreferrer" href="https://www.openstreetmap.org/copyright">OSM</a></div>`;
    el.append(map);
    const canvas = map.querySelector('canvas');
    const ctx = canvas.getContext('2d');
    const layer = map.querySelector('.tba-pins');
    const pins = points.map(p => {
      const b = document.createElement('button');
      b.className = 'tba-pin';
      b.type = 'button';
      b.dataset.atlasIndex = p.i;
      b.innerHTML = '<span class="tba-dot"></span><span class="tba-label"></span>';
      layer.append(b);
      return b;
    });
    const active = new Map(), clusters = new Map();
    let w = 0, h = 0, cx, cy, zoom, min, selected = initialIndex, frame = 0, moved = false;
    const screenX = x => (x - cx) * zoom + w / 2;
    const screenY = y => (y - cy) * zoom + h / 2;
    function bounds(group) {
      const xs = group.map(p => p.x), ys = group.map(p => p.y);
      const x = Math.min(...xs), y = Math.min(...ys);
      const dx = Math.max(...xs) - x, dy = Math.max(...ys) - y;
      return { x: x + dx / 2, y: y + dy / 2, dx, dy };
    }
    const all = points.length ? bounds(points) : { x: W / 2, y: H / 2, dx: W, dy: H };
    function redraw() {
      const limit = (v, size, box) => {
        const half = Math.min(size / 2, box / zoom / 2);
        return clamp(v, half, size - half);
      };
      cx = limit(cx, W, w);
      cy = limit(cy, H, h);
      if (!frame) frame = requestAnimationFrame(draw);
    }
    function home() {
      zoom = min;
      cx = all.x;
      cy = all.y;
      redraw();
    }
    function resize() {
      const old = min;
      w = map.clientWidth;
      h = map.clientHeight;
      if (!w || !h) return;
      min = clamp(Math.min((w - Math.min(132, w * .26)) / (all.dx || 1),
        (h - 130) / (all.dy || 1)), .07, 3);
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (!old || zoom === old) home();
      else { zoom = Math.max(min, zoom); redraw(); }
    }
    function scale(factor, x = w / 2, y = h / 2) {
      const next = clamp(zoom * factor, min, 48);
      if (next === min) { home(); return; }
      cx += (x - w / 2) * (1 / zoom - 1 / next);
      cy += (y - h / 2) * (1 / zoom - 1 / next);
      zoom = next;
      redraw();
    }
    function grid() {
      const nice = n => {
        const base = 10 ** Math.floor(Math.log10(n));
        return [1, 2, 5, 10].find(v => v * base >= n) * base;
      };
      const step = nice(98 * 360 / (zoom * world));
      const grad = v => +v.toFixed(3) + '°';
      ctx.font = '10px ui-monospace, monospace';
      ctx.strokeStyle = 'rgba(213,229,213,.12)';
      ctx.fillStyle = 'rgba(225,235,217,.58)';
      ctx.beginPath();
      for (let lng = Math.ceil(lngAt(cx - w / 2 / zoom) / step) * step; screenX(px(lng)) < w; lng += step) {
        const x = screenX(px(lng));
        ctx.moveTo(x, 0); ctx.lineTo(x, h);
        if (x > 44 && x < w - 48) ctx.fillText(grad(lng) + 'E', x + 4, 17);
      }
      for (let lat = Math.ceil(latAt(cy + h / 2 / zoom) / step) * step; lat < 85 && screenY(py(lat)) > 0; lat += step) {
        const y = screenY(py(lat));
        ctx.moveTo(0, y); ctx.lineTo(w, y);
        if (y > 40 && y < h - 40) ctx.fillText(grad(lat) + 'N', 8, y - 5);
      }
      ctx.stroke();
      const km = 40075 * Math.cos(latAt(cy) * rad) / (world * zoom);
      const length = nice(km * 32);
      ctx.fillStyle = ctx.strokeStyle = '#d1dacb';
      ctx.fillText(length >= 1 ? length + ' km' : Math.round(length * 1000) + ' m', 16, h - 23);
      ctx.beginPath();
      ctx.moveTo(16, h - 19); ctx.lineTo(16, h - 15);
      ctx.lineTo(16 + length / km, h - 15); ctx.lineTo(16 + length / km, h - 19);
      ctx.stroke();
    }
    function draw() {
      frame = 0;
      if (!w || !h || !zoom) return;
      const surface = terrain();
      ctx.fillStyle = '#14282b';
      ctx.fillRect(0, 0, w, h);
      if (surface) {
        ctx.globalAlpha = clamp(1.25 - Math.log2(zoom + 1) * .2, .35, 1);
        ctx.drawImage(surface, screenX(0), screenY(0), W * zoom, H * zoom);
        ctx.globalAlpha = 1;
      }
      grid();
      const radius = w < 530 ? 40 : 48;
      const groups = [];
      const order = points.slice().sort((a,b) => Number(b.i === selected) - Number(a.i === selected));
      for (const p of order) {
        const match = groups.find(g => dist(p, g[0]) * zoom < radius && zoom < 48);
        if (match) match.push(p); else groups.push([p]);
      }
      const occupied = [[w - 59, 0, w, 75], [w - 60, h - 153, w, h], [0, h - 40, 110, h]];
      const visible = groups.filter(([p]) => screenX(p.x) >= 0 && screenX(p.x) <= w &&
        screenY(p.y) >= 0 && screenY(p.y) <= h);
      clusters.clear();
      for (const g of visible) {
        const { i, x, y } = g[0];
        clusters.set(i, g);
        const r = g.length > 1 ? 19 : 14;
        occupied.push([screenX(x)-r, screenY(y)-r, screenX(x)+r, screenY(y)+r]);
      }
      pins.forEach((b, i) => { b.hidden = !clusters.has(i); });
      for (const [i, group] of clusters) {
        const p = group[0], b = pins[i], label = b.lastElementChild;
        const x = screenX(p.x), y = screenY(p.y), multi = group.length > 1;
        const name = multi && i !== selected ? (group.every(q => q.region === p.region) ? p.region : p.region + '周边') : p.name;
        b.classList.toggle('is-group', multi);
        b.setAttribute('aria-pressed', String(i === selected));
        b.setAttribute('aria-label', multi ? '放大查看' + group.map(q=>q.name).join('、') : p.name);
        b.style.left = x + 'px';
        b.style.top = y + 'px';
        b.firstElementChild.textContent = multi ? group.length : '';
        label.textContent = name;
        const len = name.length * 13 + 10;
        const off = multi ? 20 : 15;
        const options = [[-len/2,off], [-len/2,-off-22], [off,-11], [-off-len,-11]];
        let pos;
        for (const [dx,dy] of options) {
          const l=x+dx, t=y+dy;
          if (l < 3 || l+len > w-3 || t < 3 || t+22 > h-22) continue;
          if (occupied.some(([a,b,c,d])=>l<c && l+len>a && t<d && t+22>b)) continue;
          occupied.push([l,t,l+len,t+22]); pos=[dx,dy]; break;
        }
        label.hidden = !pos;
        if (pos) { label.style.left = (20 + pos[0])+'px'; label.style.top=(20+pos[1])+'px'; label.style.width=len+'px'; }
        b.title = b.getAttribute('aria-label');
      }
    }
    function select(i) {
      const p = points[i];
      if (!p || !map.isConnected) return;
      selected = i;
      cx = p.x; cy = p.y;
      if (zoom) zoom = Math.min(48, Math.max(zoom, 1.4));
      redraw();
    }
    map.addEventListener('click', e => {
      const button = e.target.closest('button');
      if (!button) return;
      e.stopPropagation();
      if (button.dataset.act) {
        const a = button.dataset.act;
        if (a === 'home') home(); else scale(a === 'in' ? 1.65 : 1 / 1.65);
        return;
      }
      if (e.detail && moved) return;
      const i = Number(button.dataset.atlasIndex), group = clusters.get(i);
      if (!group) return;
      if (group.length > 1) {
        const box = bounds(group);
        cx = box.x; cy = box.y;
        zoom = Math.min(48, Math.max(zoom * 2, Math.min((w - 128) / (box.dx || 1), (h - 110) / (box.dy || 1))));
        redraw();
      } else {
        selected = i;
        redraw();
        if (onSelect) onSelect(i);
      }
    });
    const local = e => {
      const r = map.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };
    map.addEventListener('wheel', e => {
      e.preventDefault();
      const {x,y} = local(e);
      scale(Math.exp(clamp(-e.deltaY * (e.deltaMode ? .06 : .002), -.7, .7)), x, y);
    }, { passive: false });
    map.addEventListener('dblclick', e => {
      if (e.target.closest('button,a')) return;
      const {x,y} = local(e);
      scale(2, x, y);
    });
    map.addEventListener('keydown', e => {
      switch (e.key) {
        case 'ArrowLeft': cx -= 50 / zoom; break;
        case 'ArrowRight': cx += 50 / zoom; break;
        case 'ArrowUp': cy -= 50 / zoom; break;
        case 'ArrowDown': cy += 50 / zoom; break;
        case '+': case '=': scale(1.6); break;
        case '-': scale(1 / 1.6); break;
        case 'Home': home(); break;
        default: return;
      }
      e.preventDefault(); redraw();
    });
    map.addEventListener('pointerdown', e => {
      if (e.button !== 0 || e.target.closest('.tba-tools,a')) return;
      moved = active.size > 0;
      active.set(e.pointerId, local(e));
      (e.target.closest('button') || map).setPointerCapture(e.pointerId);
    });
    map.addEventListener('pointermove', e => {
      const prev = active.get(e.pointerId);
      if (!prev) return;
      const next = local(e);
      if (!moved && dist(next, prev) < 4) return;
      moved = true;
      map.classList.add('is-panning');
      active.set(e.pointerId, next);
      if (active.size === 2) {
        const other = [...active.values()].find(p => p !== next);
        scale(dist(next,other) / Math.max(1,dist(prev,other)), other.x, other.y);
      } else {
        cx -= (next.x-prev.x)/zoom; cy -= (next.y-prev.y)/zoom;
        redraw();
      }
    });
    const release = e => {
      active.delete(e.pointerId);
      if (!active.size) map.classList.remove('is-panning');
    };
    for (const event of ['pointerup','pointercancel','lostpointercapture']) map.addEventListener(event, release);
    const observer = new ResizeObserver(resize);
    observer.observe(map);
    resize();
    return { select, destroy() { observer.disconnect(); cancelAnimationFrame(frame); active.clear(); map.remove(); } };
  };
})();
