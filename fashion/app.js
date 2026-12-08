/* Fashion Longbox: timeline, hunt list, covers and magazines. No build step. */
(function () {
  'use strict';
  const F = window.FASHION;
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const NOW = new Date().getFullYear();
  const MAG = new Map(F.magazines.map((m) => [m.id, m]));
  const SEASON = new Map(F.seasons.map((s) => [s.id, s]));

  // ── Storage (per browser). Everything still works if it's unavailable.
  const KEY = 'fashion-longbox';
  const store = {
    get(k, d) { try { const v = localStorage.getItem(KEY + ':' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(KEY + ':' + k, JSON.stringify(v)); } catch (e) { /* private window */ } }
  };
  let cells = store.get('cells', {});
  const saveCells = () => store.set('cells', cells);

  const state = {
    view: store.get('view', 'timeline'),
    q: '',
    seasons: new Set(),
    mag: store.get('mag', ''),
    status: '',
    huntRows: 30,
    scans: store.get('scans', true)
  };

  // ── Seasons and keys
  // An issue month -> { season, year }. January counts as the previous Christmas.
  function seasonOf(year, month) {
    const s = F.seasons.find((x) => x.months.includes(month));
    if (!s) return { season: null, year };
    return { season: s.id, year: s.id === 'christmas' && month === 1 ? year - 1 : year };
  }
  const keyOf = (mag, year, slot) => `${mag}|${year}|${slot}`;

  // Known issues, indexed by their slot (a season, or "m11" for a non-seasonal month).
  const KNOWN = new Map();
  F.issues.forEach((it) => {
    const [y, m] = it.date.split('-').map(Number);
    const s = seasonOf(y, m);
    const k = keyOf(it.mag, s.year, s.season || 'm' + m);
    KNOWN.set(k, Object.assign({ year: y, month: m }, it));
  });

  // ── Archive scans: public-domain microfilm on the Internet Archive, by slot.
  const SCANS = new Map();
  Object.entries(window.FASHION_SCANS || {}).forEach(([mag, run]) => {
    run.issues.forEach(([date, rest]) => {
      const [y, m, d] = date.split('-').map(Number);
      const s = seasonOf(y, m);
      const k = keyOf(mag, s.year, s.season || 'm' + m);
      if (!SCANS.has(k)) SCANS.set(k, []);
      SCANS.get(k).push({ date, id: run.prefix + rest, month: m, day: d || 0 });
    });
  });
  // A slot's default scan: the last issue before Christmas, otherwise the first.
  function pickScan(k, list) {
    if (k.endsWith('|christmas')) {
      const dec = list.filter((x) => x.month === 12 && x.day <= 25);
      if (dec.length) return dec[dec.length - 1];
    }
    return list[0];
  }
  const SEASONAL_SCANS = [...SCANS.keys()].filter((k) => SEASON.has(k.split('|')[2]));
  const thumbUrl = (id) => `https://archive.org/services/img/${id}`;
  const bigUrl = (id) => `https://archive.org/download/${id}/page/n0_w600.jpg`;
  function fmtDate(d) {
    const [y, m, day] = d.split('-').map(Number);
    return day ? `${MONTHS[m - 1].slice(0, 3)} ${day}, ${y}` : `${MONTHS[m - 1]} ${y}`;
  }

  // ── Your own cover photos, kept in this browser (IndexedDB).
  const PHOTOS = new Map();
  let dbP = null;
  const idb = () => dbP || (dbP = new Promise((res, rej) => {
    const r = indexedDB.open('fashion-longbox', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('photos');
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  }));
  function photoTx(fn) {
    return idb().then((db) => new Promise((res, rej) => {
      const tx = db.transaction('photos', 'readwrite');
      fn(tx.objectStore('photos'));
      tx.oncomplete = res;
      tx.onerror = () => rej(tx.error);
    })).catch(() => { /* storage unavailable: the photo lasts until reload */ });
  }
  function loadPhotos() {
    return idb().then((db) => new Promise((res) => {
      const tx = db.transaction('photos');
      const rq = tx.objectStore('photos').openCursor();
      rq.onsuccess = () => { const c = rq.result; if (c) { PHOTOS.set(c.key, c.value); c.continue(); } };
      tx.oncomplete = res;
      tx.onerror = res;
    })).catch(() => {});
  }
  function savePhoto(k, url) { PHOTOS.set(k, url); return photoTx((st) => st.put(url, k)); }
  function removePhoto(k) { PHOTOS.delete(k); return photoTx((st) => st.delete(k)); }
  // Shrink a photo to at most 900px so lots of them fit in storage.
  function resizeImage(file) {
    return new Promise((res, rej) => {
      const url = URL.createObjectURL(file);
      const im = new Image();
      im.onload = () => {
        const sc = Math.min(1, 900 / Math.max(im.width, im.height));
        const c = document.createElement('canvas');
        c.width = Math.round(im.width * sc);
        c.height = Math.round(im.height * sc);
        c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);
        res(c.toDataURL('image/jpeg', 0.85));
      };
      im.onerror = () => { URL.revokeObjectURL(url); rej(new Error('That file is not an image')); };
      im.src = url;
    });
  }

  function entry(k) {
    const [mag, y, slot] = k.split('|');
    const year = +y;
    const known = KNOWN.get(k) || null;
    const mine = cells[k] || {};
    const season = SEASON.has(slot) ? slot : null;
    const scans = SCANS.get(k) || [];
    const scan = (mine.scan && scans.find((x) => x.id === mine.scan)) || (scans.length ? pickScan(k, scans) : null);
    const own = PHOTOS.get(k) || mine.image || '';
    const month = known ? known.month : scan ? scan.month : season ? SEASON.get(season).months[0] : +slot.slice(1);
    return {
      key: k, mag, year, season, month, known, mine, scans, scan,
      img: own || (scan ? thumbUrl(scan.id) : ''),
      imgBig: own || (scan ? bigUrl(scan.id) : ''),
      own: !!own,
      cover: mine.cover || (known && known.cover) || '',
      photographer: mine.photographer || (known && known.photographer) || '',
      status: mine.status || ''
    };
  }
  function allEntries() {
    const keys = new Set([...KNOWN.keys(), ...PHOTOS.keys(), ...Object.keys(cells).filter((k) => hasContent(cells[k])), ...(state.scans ? SEASONAL_SCANS : [])]);
    return [...keys].map(entry).filter((e) => MAG.has(e.mag)).sort((a, b) => a.year - b.year || a.month - b.month);
  }
  const hasContent = (c) => !!(c && (c.status || c.cover || c.photographer || c.notes || c.price || c.where || c.image || c.scan));

  function slotLabel(e) {
    if (e.season === 'christmas') return `Christmas ${e.year}`;
    if (e.season) return `${SEASON.get(e.season).label} ${e.year}`;
    return `${MONTHS[e.month - 1]} ${e.year}`;
  }
  function editorAt(mag, year) {
    return (MAG.get(mag).editors || []).filter((ed) => ed.from <= year && (ed.to == null || year <= ed.to)).map((ed) => ed.name);
  }

  // ── Filters
  function matches(e) {
    if (state.mag && e.mag !== state.mag) return false;
    if (state.seasons.size && !state.seasons.has(e.season)) return false;
    if (state.status && e.status !== state.status) return false;
    if (state.q) {
      const m = MAG.get(e.mag);
      const hay = [m.title, m.country, e.cover, e.photographer, e.known && e.known.note, e.mine.notes, e.mine.where, slotLabel(e), e.scan && fmtDate(e.scan.date), ...editorAt(e.mag, e.year)].join(' ').toLowerCase();
      if (!state.q.split(/\s+/).every((w) => hay.includes(w))) return false;
    }
    return true;
  }

  // ── Cover card (drawn; we don't host magazine photos)
  function coverHtml(e, opts) {
    const m = MAG.get(e.mag);
    const tag = e.status ? `<span class="tag pill ${e.status}">${e.status}</span>` : '';
    const big = opts && opts.big;
    const img = e.img ? `<img src="${esc(big ? e.imgBig : e.img)}"${big && e.imgBig !== e.img ? ` data-fallback="${esc(e.img)}"` : ''} alt="" loading="lazy" decoding="async">` : '';
    return `<button type="button" class="cover${e.img ? ' has-img' : ''}" style="--c:${m.color}" data-open="${esc(e.key)}" aria-label="${esc(m.title + ', ' + slotLabel(e))}">
      ${img}${opts && opts.noTag ? '' : tag}
      <span class="mh">${esc(m.title)}</span>
      <span><span class="who">${esc(e.cover || (e.scan ? fmtDate(e.scan.date) : 'Cover unknown'))}</span><br><span class="when">${esc(slotLabel(e))}${m.country !== 'US' ? ' · ' + esc(m.country) : ''}</span></span>
    </button>`;
  }

  // ── Views
  function render() {
    document.querySelectorAll('.tab').forEach((b) => b.setAttribute('aria-current', b.dataset.view === state.view));
    $('#status').value = state.status;
    $('#mag').value = state.mag;
    const main = $('#main');
    if (state.view === 'hunt') main.innerHTML = huntHtml();
    else if (state.view === 'covers') main.innerHTML = coversHtml();
    else if (state.view === 'mags') main.innerHTML = magsHtml();
    else { main.innerHTML = timelineHtml(); scrollTimeline(); }
    counts();
  }

  function coversHtml() {
    const list = allEntries().filter(matches);
    if (!list.length) return '<p class="empty">No issues match. Mark issues in Hunt to add them here.</p>';
    const scanned = list.filter((e) => e.scan && !e.own).length;
    return `<p class="lede">Key issues, every issue you've marked or photographed${state.scans ? ', and the seasonal issues scanned by the Internet Archive' : ''}. ${list.length} shown${scanned ? `, ${scanned} with archive scans` : ''}.</p><div class="covers">${list.map((e) => `
      <div>${coverHtml(e)}<div class="card-meta"><b>${esc(MAG.get(e.mag).title)}</b> · ${esc(slotLabel(e))}${e.photographer ? '<br>' + esc(e.photographer) : e.scan && !e.own ? '<br>Issue of ' + esc(fmtDate(e.scan.date)) : ''}</div></div>`).join('')}</div>`;
  }

  const PX = 64; // pixels per year
  const MIN_Y = Math.min(...F.magazines.map((m) => m.founded)) - 2;
  function timelineHtml() {
    const mags = F.magazines.filter((m) => !state.mag || m.id === state.mag);
    const list = allEntries().filter(matches);
    const width = (NOW + 3 - MIN_Y) * PX;
    const x = (y) => (y - MIN_Y) * PX;
    let years = '';
    for (let y = Math.ceil(MIN_Y / 10) * 10; y <= NOW + 2; y += 10) years += `<span class="tl-year" style="left:${x(y)}px">${y}</span>`;
    const lanes = mags.map((m) => {
      const items = list.filter((e) => e.mag === m.id);
      const rowEnd = [];
      const placed = items.map((e) => {
        const left = x(e.year + (e.month - 1) / 12);
        let row = rowEnd.findIndex((end) => end < left);
        if (row < 0) { row = rowEnd.length; rowEnd.push(0); }
        rowEnd[row] = left + 62;
        return `<div class="tl-item" style="left:${left}px;top:${70 + row * 86}px">${coverHtml(e, { noTag: true })}</div>`;
      }).join('');
      const eds = (m.editors || []).map((ed) => `<span class="tl-ed" style="left:${x(ed.from)}px" title="${esc(ed.name)} ${ed.from}–${ed.to || ''}">${esc(ed.name)}</span>`).join('');
      const h = 76 + Math.max(0, rowEnd.length) * 86;
      return `<div class="tl-lane" style="height:${h}px">
        <span class="tl-name">${esc(m.title)}<small>${esc(m.country)} · since ${m.founded}</small></span>
        <span class="tl-run" style="left:${x(m.founded)}px;width:${x(m.ended || NOW + 1) - x(m.founded)}px"></span>
        ${eds}${placed}</div>`;
    }).join('');
    return `<p class="lede">Each lane is a magazine, from its first issue to today, with its editors underneath. Tap a cover for details and to track it down.</p>
      <div class="tl" id="tl"><div class="tl-in" style="width:${width}px"><div class="tl-years">${years}</div>${lanes}</div></div>`;
  }
  function scrollTimeline() {
    const tl = $('#tl');
    if (tl) tl.scrollLeft = (state.mag ? MAG.get(state.mag).founded - MIN_Y - 2 : 1960 - MIN_Y) * PX;
  }

  function huntHtml() {
    const m = MAG.get(state.mag) || F.magazines[0];
    const seasons = F.seasons.filter((s) => !state.seasons.size || state.seasons.has(s.id));
    const filtering = state.q || state.status;
    const rows = [];
    for (let y = NOW; y >= m.founded; y--) {
      const es = seasons.map((s) => entry(keyOf(m.id, y, s.id)));
      if (filtering && !es.some((e) => matches(Object.assign({}, e, { mag: m.id })) && (e.status || e.cover || hasContent(e.mine)))) continue;
      rows.push({ y, es });
    }
    const shown = filtering ? rows : rows.slice(0, state.huntRows);
    const body = shown.map(({ y, es }) => `<tr><td class="yr">${y}</td>${es.map((e) => `<td><button type="button" class="cell ${e.status}" data-open="${esc(e.key)}">
      ${e.img ? `<img class="cell-img" src="${esc(e.img)}" alt="" loading="lazy" decoding="async">` : ''}
      <span class="cell-txt">${e.cover ? `<span class="who${e.known ? ' known' : ''}">${esc(e.cover)}</span>` : e.img ? '' : '<span class="plus">+</span>'}
      ${e.status ? `<span class="pill ${e.status}">${e.status}</span>` : ''}</span></button></td>`).join('')}</tr>`).join('');
    const more = !filtering && rows.length > shown.length ? `<div class="more"><button type="button" class="btn" data-more>Show 30 earlier years</button> <span class="card-meta">back to ${m.founded}</span></div>` : '';
    return `<div class="hunt-head"><h2>${esc(m.title)}</h2><span class="card-meta">${esc(m.country)} · ${esc(m.publisher)} · since ${m.founded}</span></div>
      <p class="lede">Every seasonal issue, year by year. Tap a square to mark it want, hunting or have, note who's on the cover, and search for a copy.${state.mag ? '' : ' Pick a magazine above to switch.'}</p>
      ${shown.length ? `<div class="hunt-wrap"><table class="hunt"><colgroup><col class="yc">${seasons.map(() => '<col>').join('')}</colgroup><thead><tr><th>Year</th>${seasons.map((s) => `<th>${s.label}<small>${s.hint}</small></th>`).join('')}</tr></thead><tbody>${body}</tbody></table></div>${more}` : '<p class="empty">Nothing matches for this magazine.</p>'}`;
  }

  function magsHtml() {
    const all = allEntries();
    return `<div class="mags">${F.magazines.filter((m) => !state.mag || m.id === state.mag).map((m) => {
      const mine = all.filter((e) => e.mag === m.id);
      const have = mine.filter((e) => e.status === 'have').length;
      const want = mine.filter((e) => e.status === 'want' || e.status === 'hunting').length;
      return `<article class="mag">
        <h3>${esc(m.title)}</h3>
        <div class="sub">${esc(m.country)} · ${esc(m.publisher)} · ${m.founded}–${m.ended || 'today'}</div>
        <p>${esc(m.note)}</p>
        ${m.editors.length ? `<ul>${m.editors.map((ed) => `<li>${esc(ed.name)}, ${ed.from}–${ed.to || 'today'}</li>`).join('')}</ul>` : ''}
        <div class="sub">${have} owned · ${want} wanted · ${mine.filter((e) => e.known).length} key issues</div>
        <div class="row"><button type="button" class="btn primary" data-hunt="${m.id}">Hunt issues</button></div>
      </article>`;
    }).join('')}</div>`;
  }

  function counts() {
    const n = { want: 0, hunting: 0, have: 0 };
    Object.values(cells).forEach((c) => { if (n[c.status] != null) n[c.status]++; });
    $('#counts').textContent = `${n.have} owned · ${n.hunting} hunting · ${n.want} wanted`;
  }

  // ── Drawer
  let openKey = null;
  function findLinks(e) {
    const m = MAG.get(e.mag);
    const when = e.season === 'summer' && !e.known ? `summer ${e.year}` : `${MONTHS[e.month - 1]} ${e.season === 'christmas' && e.month === 1 ? e.year + 1 : e.year}`;
    const q = encodeURIComponent(`${m.title}${m.country !== 'US' ? ' ' + m.country : ''} magazine ${when}`);
    const links = [
      ['eBay', `https://www.ebay.com/sch/i.html?_nkw=${q}`],
      ['Etsy', `https://www.etsy.com/search?q=${q}`],
      ['AbeBooks', `https://www.abebooks.com/servlet/SearchResults?kn=${q}`],
      ['Google Images', `https://www.google.com/search?tbm=isch&q=${q}`]
    ];
    if (e.mag === 'vogue-us') links.push(['Vogue Archive', 'https://archive.vogue.com/']);
    return links.map(([t, u]) => `<a href="${u}" target="_blank" rel="noopener">${t}</a>`).join('');
  }
  function openDrawer(k) {
    openKey = k;
    const e = entry(k);
    const m = MAG.get(e.mag);
    const eds = editorAt(e.mag, e.year);
    const st = e.status || 'none';
    const field = (name, label, ph) => `<label class="field">${label}<input data-f="${name}" value="${esc(e.mine[name] || '')}" placeholder="${esc(ph || '')}"></label>`;
    $('#drawer-in').innerHTML = `
      <button type="button" class="close" data-close aria-label="Close">×</button>
      <div>${coverHtml(e, { noTag: true, big: true })}</div>
      ${e.scan && !e.own ? `<div class="fact"><span class="k">Cover</span>Internet Archive scan of the issue of ${esc(fmtDate(e.scan.date))}. <a href="https://archive.org/details/${esc(e.scan.id)}" target="_blank" rel="noopener">Read the whole issue</a></div>` : ''}
      ${e.scans.length > 1 ? `<div><span class="field">${e.scans.length} issues this ${e.season ? 'season' : 'month'}: pick the cover</span><div class="strip">${e.scans.map((x) => `<button type="button" class="strip-item" data-scan="${esc(x.id)}" aria-pressed="${!!(e.scan && x.id === e.scan.id && !e.own)}"><img src="${thumbUrl(x.id)}" alt="" loading="lazy"><span>${esc(fmtDate(x.date))}</span></button>`).join('')}</div></div>` : ''}
      <div class="photo-row"><label class="btn">${PHOTOS.has(k) ? 'Replace your photo' : 'Add your photo of the cover'}<input type="file" accept="image/*" data-photo hidden></label>${PHOTOS.has(k) ? '<button type="button" class="btn" data-rmphoto>Remove photo</button>' : ''}</div>
      <h2>${esc(m.title)}<br><span style="font-size:18px;color:var(--muted)">${esc(slotLabel(e))}${e.season ? ' · ' + esc(SEASON.get(e.season).hint) : ''}</span></h2>
      ${e.known ? `<div class="fact">${e.known.cover ? `<span class="k">On the cover</span>${esc(e.known.cover)}` : ''}${e.known.photographer ? `<br><span class="k">Photographer</span>${esc(e.known.photographer)}` : ''}${e.known.note ? `<p>${esc(e.known.note)}</p>` : ''}</div>` : ''}
      ${eds.length ? `<div class="fact"><span class="k">Editor that year</span>${esc(eds.join(', '))}</div>` : ''}
      <div class="status-row" role="group" aria-label="Status">${['none', 'want', 'hunting', 'have'].map((s) => `<button type="button" class="${s}" data-st="${s}" aria-pressed="${st === s}">${s === 'none' ? 'Not tracking' : s[0].toUpperCase() + s.slice(1)}</button>`).join('')}</div>
      ${field('cover', 'On the cover', e.known && e.known.cover ? e.known.cover : 'Who or what is on it')}
      ${field('photographer', 'Photographer', e.known && e.known.photographer ? e.known.photographer : '')}
      ${field('image', 'Cover image link', 'Paste a link to a cover image')}
      ${field('price', 'Price', 'Paid or asking')}
      ${field('where', 'Where', 'Seller, shop or link')}
      <label class="field">Notes<textarea data-f="notes" placeholder="Condition, inserts, gift guide, variant cover…">${esc(e.mine.notes || '')}</textarea></label>
      <div><span class="field">Find a copy</span><div class="links">${findLinks(e)}</div></div>`;
    $('#drawer').scrollTop = 0;
    $('#drawer').classList.add('open');
    $('#drawer').setAttribute('aria-hidden', 'false');
    $('#scrim').classList.add('open');
  }
  function closeDrawer() {
    if (!openKey) return;
    openKey = null;
    $('#drawer').classList.remove('open');
    $('#drawer').setAttribute('aria-hidden', 'true');
    $('#scrim').classList.remove('open');
    const x = $('#tl') && $('#tl').scrollLeft;
    render();
    if (x && $('#tl')) $('#tl').scrollLeft = x;
  }
  function setField(k, f, v) {
    const c = Object.assign({}, cells[k]);
    if (v) c[f] = v; else delete c[f];
    if (hasContent(c)) cells[k] = c; else delete cells[k];
    saveCells();
    counts();
  }

  // ── Controls
  $('#seasons').innerHTML = F.seasons.map((s) => `<button type="button" class="chip" data-season="${s.id}" aria-pressed="false" title="${esc(s.hint)}">${s.label}</button>`).join('');
  $('#mag').innerHTML = '<option value="">All magazines</option>' + F.magazines.map((m) => `<option value="${m.id}">${esc(m.title)}${m.country !== 'US' ? ' (' + esc(m.country) + ')' : ''}</option>`).join('');

  document.addEventListener('click', (ev) => {
    const t = ev.target.closest('button, [data-open]');
    if (!t) { if (ev.target.id === 'scrim') closeDrawer(); return; }
    if (t.dataset.view) { state.view = t.dataset.view; store.set('view', state.view); render(); }
    else if (t.dataset.season) {
      const s = t.dataset.season;
      state.seasons.has(s) ? state.seasons.delete(s) : state.seasons.add(s);
      t.setAttribute('aria-pressed', state.seasons.has(s));
      render();
    } else if (t.dataset.open) openDrawer(t.dataset.open);
    else if ('close' in t.dataset) closeDrawer();
    else if (t.dataset.st) {
      setField(openKey, 'status', t.dataset.st === 'none' ? '' : t.dataset.st);
      document.querySelectorAll('[data-st]').forEach((b) => b.setAttribute('aria-pressed', b === t));
    } else if ('more' in t.dataset) { state.huntRows += 30; render(); }
    else if (t.dataset.hunt) { state.mag = t.dataset.hunt; state.view = 'hunt'; state.huntRows = 30; store.set('mag', state.mag); store.set('view', 'hunt'); render(); }
    else if (t.id === 'export') exportList();
    else if (t.dataset.scan && openKey) { setField(openKey, 'scan', t.dataset.scan); openDrawer(openKey); }
    else if ('rmphoto' in t.dataset && openKey) { const k = openKey; removePhoto(k).then(() => openDrawer(k)); openDrawer(k); }
  });
  $('#drawer').addEventListener('change', (ev) => {
    const k = openKey;
    if (!k) return;
    if (ev.target.dataset.photo != null && ev.target.files[0]) {
      resizeImage(ev.target.files[0]).then((url) => savePhoto(k, url).then(() => { if (openKey === k) openDrawer(k); })).catch((err) => alert(err.message));
    } else if (ev.target.dataset.f === 'image') openDrawer(k);
  });
  // A cover that fails to load: try the smaller scan, then fall back to the drawn card.
  document.addEventListener('error', (ev) => {
    const im = ev.target;
    if (!(im instanceof HTMLImageElement)) return;
    if (im.dataset.fallback) { const f = im.dataset.fallback; delete im.dataset.fallback; im.src = f; return; }
    const cv = im.closest('.cover');
    if (cv) cv.classList.remove('has-img');
    im.remove();
  }, true);
  $('#scans').checked = state.scans;
  $('#scans').addEventListener('change', (ev) => { state.scans = ev.target.checked; store.set('scans', state.scans); render(); });
  $('#scrim').addEventListener('click', closeDrawer);
  document.addEventListener('keydown', (ev) => { if (ev.key === 'Escape') closeDrawer(); });
  $('#drawer').addEventListener('input', (ev) => { const f = ev.target.dataset.f; if (f && openKey) setField(openKey, f, ev.target.value.trim()); });
  let qT;
  $('#q').addEventListener('input', (ev) => { clearTimeout(qT); qT = setTimeout(() => { state.q = ev.target.value.trim().toLowerCase(); render(); }, 150); });
  $('#mag').addEventListener('change', (ev) => { state.mag = ev.target.value; state.huntRows = 30; store.set('mag', state.mag); render(); });
  $('#status').addEventListener('change', (ev) => { state.status = ev.target.value; render(); });

  // ── Export / import, so the list can move between devices
  function exportList() {
    const blob = new Blob([JSON.stringify({ app: 'fashion-longbox', version: 1, cells, photos: Object.fromEntries(PHOTOS) }, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'fashion-longbox.json';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  $('#import').addEventListener('change', (ev) => {
    const file = ev.target.files[0];
    if (!file) return;
    file.text().then((txt) => {
      const data = JSON.parse(txt);
      if (!data || typeof data.cells !== 'object') throw new Error('Not a Fashion Longbox file');
      Object.entries(data.cells).forEach(([k, v]) => { if (/^[\w-]+\|\d{4}\|[\w]+$/.test(k) && v && typeof v === 'object') cells[k] = Object.assign({}, cells[k], v); });
      saveCells();
      const ph = Object.entries(data.photos || {}).filter(([k, v]) => /^[\w-]+\|\d{4}\|\w+$/.test(k) && /^data:image\//.test(v));
      return Promise.all(ph.map(([k, v]) => savePhoto(k, v))).then(render);
    }).catch((err) => alert('Could not import: ' + err.message));
    ev.target.value = '';
  });

  if (!['timeline', 'hunt', 'covers', 'mags'].includes(state.view)) state.view = 'timeline';
  if (state.mag && !MAG.has(state.mag)) state.mag = '';
  render();
  loadPhotos().then(() => { if (PHOTOS.size) render(); });
})();
