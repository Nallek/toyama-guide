/* ==========================================================================
   TOYAMA WINTER FIELD GUIDE — Interactive Application Engine
   ========================================================================== */

(() => {
  const DATA = window.TOYAMA_DATA;
  const STORAGE_KEY = 'toyama_winter_guide_v1';

  // Default state — starts pre-loaded with the Balanced Classic 2N/3D itinerary
  // so the 3-Day Planner is immediately rich and editable!
  function createDefaultState() {
    const preset = DATA.presets[0];
    return {
      theme: 'light',
      dismissedPlaces: [],
      dismissedFoods: [],
      starredPlaces: ['amaharashi-coast', 'glass-museum', 'himi-banyagai', 'gokayama-ainokura', 'kansui-park'],
      visitedPlaces: [],
      mustFoods: ['food-kanburi', 'food-shiroebi', 'food-black-ramen', 'food-masuzushi'],
      eatenFoods: [],
      placeNotes: {},
      checkedPacking: [],
      ribbonDismissed: false,
      mapCollapsed: false,
      days: preset.days.map((d) => ({
        title: d.title,
        subtitle: d.subtitle,
        placeIds: [...d.placeIds],
        notes: ''
      }))
    };
  }

  let state = loadState();
  let activeView = 'explore';
  let activeZone = 'all';
  let activeQuickFilters = new Set();
  let searchQuery = '';
  let sortBy = 'priority';
  let activeFoodFilter = 'all';
  let activeScenario = 'clearJan1';
  let activeDayMapFilter = 'all';
  let lightboxItems = [];
  let lightboxIdx = 0;
  let undoStack = [];
  let toastTimer = null;

  const zoneMap = Object.fromEntries(DATA.zones.map((z) => [z.id, z]));
  const placeMap = Object.fromEntries(DATA.places.map((p) => [p.id, p]));
  const foodMap = Object.fromEntries(DATA.foods.map((f) => [f.id, f]));

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createDefaultState();
      const parsed = JSON.parse(raw);
      return { ...createDefaultState(), ...parsed };
    } catch {
      return createDefaultState();
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      console.warn('Could not save to localStorage:', e);
    }
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getAssignedDay(placeId) {
    for (let i = 0; i < state.days.length; i++) {
      if (state.days[i].placeIds.includes(placeId)) return i + 1;
    }
    return 0;
  }

  function setAssignedDay(placeId, dayNum) {
    state.days.forEach((d) => {
      d.placeIds = d.placeIds.filter((id) => id !== placeId);
    });
    if (dayNum >= 1 && dayNum <= 3) {
      state.days[dayNum - 1].placeIds.push(placeId);
      // If it was dismissed, automatically restore it
      state.dismissedPlaces = state.dismissedPlaces.filter((id) => id !== placeId);
      showToast(`Added "${placeMap[placeId].name}" to Day ${dayNum}`);
    } else {
      showToast(`Removed "${placeMap[placeId].name}" from itinerary`);
    }
    saveState();
    renderAll();
  }

  function dismissPlace(placeId, cardEl = null) {
    if (state.dismissedPlaces.includes(placeId)) return;
    const prevDay = getAssignedDay(placeId);

    const commit = () => {
      state.dismissedPlaces.push(placeId);
      state.days.forEach((d) => {
        d.placeIds = d.placeIds.filter((id) => id !== placeId);
      });
      undoStack.push({ type: 'place', id: placeId, prevDay });
      saveState();
      renderAll();
      showToast(`Dismissed "${placeMap[placeId].name}"`, true);
    };

    if (cardEl) {
      cardEl.classList.add('dismissing');
      setTimeout(commit, 210);
    } else {
      commit();
    }
  }

  function dismissFood(foodId) {
    if (state.dismissedFoods.includes(foodId)) return;
    state.dismissedFoods.push(foodId);
    undoStack.push({ type: 'food', id: foodId });
    saveState();
    renderAll();
    showToast(`Dismissed "${foodMap[foodId].name}"`, true);
  }

  function undoLastDismiss() {
    const last = undoStack.pop();
    if (!last) return;
    if (last.type === 'place') {
      state.dismissedPlaces = state.dismissedPlaces.filter((id) => id !== last.id);
      if (last.prevDay >= 1 && last.prevDay <= 3 && !state.days[last.prevDay - 1].placeIds.includes(last.id)) {
        state.days[last.prevDay - 1].placeIds.push(last.id);
      }
      showToast(`Restored "${placeMap[last.id].name}"`);
    } else if (last.type === 'food') {
      state.dismissedFoods = state.dismissedFoods.filter((id) => id !== last.id);
      showToast(`Restored "${foodMap[last.id].name}"`);
    } else if (last.type === 'bulk-closures') {
      last.ids.forEach((id) => {
        state.dismissedPlaces = state.dismissedPlaces.filter((x) => x !== id);
      });
      showToast('Restored winter closure notices');
    }
    saveState();
    renderAll();
  }

  function showToast(msg, withUndo = false) {
    const el = document.getElementById('toast');
    const msgEl = document.getElementById('toastMsg');
    const undoBtn = document.getElementById('toastUndo');
    msgEl.textContent = msg;
    undoBtn.hidden = !withUndo;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.hidden = true;
    }, withUndo ? 5500 : 3000);
  }

  /* ======================== THEME & VIEW NAVIGATION ======================== */
  function applyTheme() {
    document.documentElement.setAttribute('data-theme', state.theme);
    document.getElementById('themeIcon').textContent = state.theme === 'dark' ? '☀' : '☾';
  }

  function switchView(viewName, scrollToMain = false) {
    activeView = viewName;
    document.querySelectorAll('.nav-tab').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.view === viewName);
    });
    document.querySelectorAll('.view-section').forEach((sec) => {
      sec.classList.toggle('active', sec.id === `view-${viewName}`);
    });
    if (scrollToMain) {
      document.querySelector('.main-wrap').scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  /* ======================== HEADER COUNTERS ======================== */
  function renderCounters() {
    const activePlaces = DATA.places.filter((p) => !state.dismissedPlaces.includes(p.id));
    const activeFoods = DATA.foods.filter((f) => !state.dismissedFoods.includes(f.id));
    const plannedCount = state.days.reduce((sum, d) => sum + d.placeIds.length, 0);
    const totalDismissed = state.dismissedPlaces.length + state.dismissedFoods.length;
    const activeStars = state.starredPlaces.filter((id) => !state.dismissedPlaces.includes(id)).length;

    document.getElementById('navExploreCount').textContent = activePlaces.length;
    document.getElementById('navPlanCount').textContent = plannedCount;
    document.getElementById('navFoodCount').textContent = activeFoods.length;
    document.getElementById('headerStarCount').textContent = activeStars;
    document.getElementById('headerDismissCount').textContent = totalDismissed;
  }

  /* ======================== INTERACTIVE SVG MAP ======================== */
  function renderMap(filteredIds) {
    const layer = document.getElementById('mapPinsLayer');
    const stage = document.getElementById('mapStage');
    stage.classList.toggle('collapsed', !!state.mapCollapsed);
    document.getElementById('btnToggleMap').textContent = state.mapCollapsed ? 'Show Map' : 'Hide Map';

    const filteredSet = new Set(filteredIds);
    const activePlaces = DATA.places.filter((p) => !state.dismissedPlaces.includes(p.id));

    layer.innerHTML = activePlaces.map((p) => {
      const z = zoneMap[p.zone];
      const day = getAssignedDay(p.id);
      const isStar = state.starredPlaces.includes(p.id);
      const isDimmed = !filteredSet.has(p.id);

      let fill = z.color;
      if (day === 1) fill = 'var(--day1)';
      else if (day === 2) fill = 'var(--day2)';
      else if (day === 3) fill = 'var(--day3)';

      const stroke = isStar ? '#f4c542' : '#ffffff';
      const strokeW = isStar ? 3.2 : 2.2;
      const r = p.priority === 'must' ? 10 : 8;
      const label = day ? `D${day}` : (p.nyStatus === 'closed-winter' ? '✕' : '');

      return `
        <g class="map-pin ${isDimmed ? 'dimmed' : ''}" data-pin-id="${p.id}" transform="translate(${p.mapPos.x}, ${p.mapPos.y})" filter="url(#pinShadow)">
          ${isStar ? `<circle r="${r + 5}" fill="rgba(244, 197, 66, 0.28)" />` : ''}
          <circle class="pin-core" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${strokeW}" />
          ${label ? `<text y="3.5" text-anchor="middle" fill="#fff" font-size="8.5" font-weight="700" font-family="IBM Plex Mono, monospace" pointer-events="none">${label}</text>` : ''}
        </g>
      `;
    }).join('');
  }

  /* ======================== ZONE PILLS & EXPLORE GRID ======================== */
  function getFilteredPlaces() {
    const q = searchQuery.trim().toLowerCase();
    let list = DATA.places.filter((p) => !state.dismissedPlaces.includes(p.id));

    if (activeZone !== 'all') {
      list = list.filter((p) => p.zone === activeZone);
    }
    if (activeQuickFilters.has('must')) {
      list = list.filter((p) => p.priority === 'must');
    }
    if (activeQuickFilters.has('ny-open')) {
      list = list.filter((p) => p.nyStatus === 'open');
    }
    if (activeQuickFilters.has('indoor')) {
      list = list.filter((p) => p.vibes.includes('indoor'));
    }
    if (activeQuickFilters.has('starred')) {
      list = list.filter((p) => state.starredPlaces.includes(p.id));
    }
    if (activeQuickFilters.has('visited')) {
      list = list.filter((p) => state.visitedPlaces.includes(p.id));
    }
    if (q) {
      list = list.filter((p) => {
        const hay = `${p.name} ${p.jp} ${p.romaji} ${p.category} ${p.tagline} ${p.summary} ${p.transit} ${p.nyNote} ${zoneMap[p.zone].name}`.toLowerCase();
        return hay.includes(q);
      });
    }

    const prioRank = { must: 0, great: 1, bonus: 2, alert: 3 };
    const nyRank = { open: 0, limited: 1, 'closed-ny': 2, 'closed-winter': 3 };

    list.sort((a, b) => {
      if (sortBy === 'priority') {
        const starDiff = (state.starredPlaces.includes(b.id) ? 1 : 0) - (state.starredPlaces.includes(a.id) ? 1 : 0);
        if (starDiff !== 0) return starDiff;
        return prioRank[a.priority] - prioRank[b.priority];
      }
      if (sortBy === 'ny') return nyRank[a.nyStatus] - nyRank[b.nyStatus];
      if (sortBy === 'name') return a.name.localeCompare(b.name);
      return 0; // zone keeps curated data order
    });

    return list;
  }

  function renderZonePills() {
    const activePlaces = DATA.places.filter((p) => !state.dismissedPlaces.includes(p.id));
    const container = document.getElementById('zonePills');
    const allPill = `
      <button class="zone-pill ${activeZone === 'all' ? 'active' : ''}" data-zone="all">
        <span>All Toyama</span>
        <span class="z-cnt">${activePlaces.length}</span>
      </button>
    `;
    const zonePills = DATA.zones.map((z) => {
      const count = activePlaces.filter((p) => p.zone === z.id).length;
      if (count === 0 && activeZone !== z.id) return '';
      return `
        <button class="zone-pill ${activeZone === z.id ? 'active' : ''}" data-zone="${z.id}">
          <i class="zone-dot" style="background:${z.color}"></i>
          <span>${escapeHtml(z.name)}</span>
          <span class="z-cnt">${count}</span>
        </button>
      `;
    }).join('');
    container.innerHTML = allPill + zonePills;

    // Hide "Clear Winter Alerts" button if all winter alerts are already dismissed
    const remainingAlerts = activePlaces.filter((p) => p.zone === 'closed').length;
    const clearBtn = document.getElementById('btnDismissAllClosures');
    clearBtn.hidden = remainingAlerts === 0;
  }

  function nyBadgeHtml(p) {
    if (p.nyStatus === 'open') return '<span class="badge badge-ny-open">🎍 Open All NY</span>';
    if (p.nyStatus === 'limited') return '<span class="badge badge-ny-limited">◐ Partial NY</span>';
    if (p.nyStatus === 'closed-ny') return '<span class="badge badge-ny-closed">⚠ Closed Dec 29–Jan 1</span>';
    return '<span class="badge badge-ny-winter">❄ Closed All Winter</span>';
  }

  function renderExplore() {
    renderZonePills();
    const list = getFilteredPlaces();
    renderMap(list.map((p) => p.id));

    const grid = document.getElementById('placesGrid');
    const empty = document.getElementById('exploreEmpty');
    const totalActive = DATA.places.length - state.dismissedPlaces.length;

    document.getElementById('resultsSummary').textContent =
      `Showing ${list.length} of ${totalActive} active spots` +
      (state.dismissedPlaces.length ? ` · ${state.dismissedPlaces.length} dismissed` : '');

    if (list.length === 0) {
      grid.innerHTML = '';
      empty.hidden = false;
      return;
    }
    empty.hidden = true;

    grid.innerHTML = list.map((p) => {
      const z = zoneMap[p.zone];
      const isStar = state.starredPlaces.includes(p.id);
      const isVisited = state.visitedPlaces.includes(p.id);
      const day = getAssignedDay(p.id);
      const nyClass = p.nyStatus === 'open' ? '' : (p.nyStatus === 'limited' ? 'warn' : 'danger');
      const hasNote = !!(state.placeNotes[p.id] && state.placeNotes[p.id].trim());

      return `
        <article class="place-card ${isStar ? 'is-starred' : ''} ${isVisited ? 'is-visited' : ''} ${p.priority === 'alert' ? 'is-alert' : ''}" data-card-id="${p.id}">
          <div class="card-media" data-open-detail="${p.id}">
            <img src="${p.image}" alt="${escapeHtml(p.name)}" loading="lazy">
            <div class="card-badges-top">
              <span class="badge badge-zone"><i class="zone-dot" style="background:${z.color}"></i> ${escapeHtml(z.name)}</span>
              ${nyBadgeHtml(p)}
            </div>
            <div class="card-badges-bottom">
              <span class="card-jp">${escapeHtml(p.jp)}</span>
              ${p.priority === 'must' ? '<span class="badge-must">Must-See</span>' : ''}
            </div>
          </div>

          <div class="card-body" data-open-detail="${p.id}">
            <h3 class="card-title">${escapeHtml(p.name)}</h3>
            <p class="card-tagline">${escapeHtml(p.tagline)}</p>
            <div class="card-ny-line ${nyClass}">
              <strong>Winter / NY:</strong> ${escapeHtml(p.nyNote)}
            </div>
            <div class="card-meta-row">
              <span class="meta-pill">⏱ ${escapeHtml(p.duration)}</span>
              <span class="meta-pill">💴 ${escapeHtml(p.cost.split('(')[0].trim())}</span>
              ${hasNote ? '<span class="meta-pill">📝 Note saved</span>' : ''}
            </div>
          </div>

          <div class="card-actions">
            <div class="action-group">
              ${p.priority !== 'alert' ? `
                <select class="day-select ${day ? 'd' + day : ''}" data-day-select="${p.id}" aria-label="Assign to itinerary day">
                  <option value="0" ${day === 0 ? 'selected' : ''}>+ Add to Day…</option>
                  <option value="1" ${day === 1 ? 'selected' : ''}>📅 Day 1</option>
                  <option value="2" ${day === 2 ? 'selected' : ''}>📅 Day 2</option>
                  <option value="3" ${day === 3 ? 'selected' : ''}>📅 Day 3</option>
                </select>
                <button class="act-btn ${isStar ? 'active-star' : ''}" data-star="${p.id}" title="Shortlist Must-Do">${isStar ? '★' : '☆'}</button>
                <button class="act-btn ${isVisited ? 'active-visited' : ''}" data-visited="${p.id}" title="Mark as Visited">✓</button>
              ` : `<button class="act-btn" data-open-detail="${p.id}">Read Alternative</button>`}
            </div>
            <div class="action-group">
              <button class="act-btn dismiss-btn" data-dismiss-place="${p.id}" title="Dismiss this card (can restore anytime)">✕ Dismiss</button>
            </div>
          </div>
        </article>
      `;
    }).join('');
  }

  /* ======================== 2-NIGHT / 3-DAY PLANNER ======================== */
  function renderPlanner() {
    // Presets
    const presetsGrid = document.getElementById('presetsGrid');
    presetsGrid.innerHTML = DATA.presets.map((pr) => `
      <div class="preset-card">
        <span class="preset-badge">${escapeHtml(pr.badge)}</span>
        <h3>${escapeHtml(pr.name)}</h3>
        <p>${escapeHtml(pr.desc)}</p>
        <button class="btn-mini" data-load-preset="${pr.id}">Load This 3-Day Plan</button>
      </div>
    `).join('');

    // 3 Day Columns
    const board = document.getElementById('daysBoard');
    board.innerHTML = state.days.map((day, idx) => {
      const dayNum = idx + 1;
      const stopsHtml = day.placeIds.length
        ? day.placeIds.map((pid, sIdx) => {
            const p = placeMap[pid];
            if (!p) return '';
            const isWarn = p.nyStatus === 'closed-ny' || p.nyStatus === 'closed-winter';
            const isVis = state.visitedPlaces.includes(pid);
            return `
              <div class="day-stop-card">
                <div class="stop-top">
                  <div>
                    <span class="stop-num">STOP ${sIdx + 1} · ${escapeHtml(zoneMap[p.zone].name)}</span>
                    <div class="stop-name" data-open-detail="${pid}">${isVis ? '✓ ' : ''}${escapeHtml(p.name)}</div>
                  </div>
                  <button class="tiny-btn" data-remove-stop="${idx}:${pid}" title="Remove from Day ${dayNum}">✕</button>
                </div>
                <div class="stop-meta">⏱ ${escapeHtml(p.duration)} · 🚆 ${escapeHtml(p.transit.slice(0, 62))}${p.transit.length > 62 ? '…' : ''}</div>
                ${isWarn ? `<div class="stop-warn">⚠ ${escapeHtml(p.nyNote)}</div>` : ''}
                <div class="stop-controls">
                  <div class="stop-ctrl-btns">
                    <button class="tiny-btn" data-move-stop="${idx}:${sIdx}:-1" ${sIdx === 0 ? 'disabled' : ''} title="Move up">↑</button>
                    <button class="tiny-btn" data-move-stop="${idx}:${sIdx}:1" ${sIdx === day.placeIds.length - 1 ? 'disabled' : ''} title="Move down">↓</button>
                  </div>
                  <div class="stop-ctrl-btns">
                    ${[1, 2, 3].filter((n) => n !== dayNum).map((n) => `<button class="tiny-btn" data-shift-day="${pid}:${n}">→ D${n}</button>`).join('')}
                    <a class="tiny-btn" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(p.mapsQuery)}" target="_blank" rel="noopener" style="text-decoration:none;">Maps ↗</a>
                  </div>
                </div>
              </div>
            `;
          }).join('')
        : `<div class="day-empty">No stops yet for Day ${dayNum}.<br>Pick spots from Explore or tap a preset above!</div>`;

      return `
        <div class="day-col">
          <div class="day-head d${dayNum}">
            <span class="day-kicker">DAY ${dayNum} · ${day.placeIds.length} ${day.placeIds.length === 1 ? 'STOP' : 'STOPS'}</span>
            <input class="day-title-input" value="${escapeHtml(day.title)}" data-day-title="${idx}" aria-label="Day ${dayNum} title">
            <p class="day-subtitle">${escapeHtml(day.subtitle || '')}</p>
          </div>
          <div class="day-stops">${stopsHtml}</div>
          <div class="day-notes-wrap">
            <textarea placeholder="Day ${dayNum} notes (hotel, Shinkansen time, dinner reservation…)" data-day-notes="${idx}">${escapeHtml(day.notes || '')}</textarea>
          </div>
        </div>
      `;
    }).join('');

    // Unscheduled Shortlisted spots
    const scheduledSet = new Set(state.days.flatMap((d) => d.placeIds));
    const unsched = state.starredPlaces
      .filter((id) => !state.dismissedPlaces.includes(id) && !scheduledSet.has(id) && placeMap[id]);

    const unschedBox = document.getElementById('unscheduledBox');
    const unschedList = document.getElementById('unscheduledList');
    if (unsched.length === 0) {
      unschedBox.hidden = true;
    } else {
      unschedBox.hidden = false;
      unschedList.innerHTML = unsched.map((pid) => `
        <div class="unsched-chip">
          <span data-open-detail="${pid}" style="cursor:pointer;">★ ${escapeHtml(placeMap[pid].name)}</span>
          <button class="tiny-btn" data-shift-day="${pid}:1">+D1</button>
          <button class="tiny-btn" data-shift-day="${pid}:2">+D2</button>
          <button class="tiny-btn" data-shift-day="${pid}:3">+D3</button>
        </div>
      `).join('');
    }
  }

  /* ======================== FOOD & SAKE BUCKET LIST ======================== */
  function renderFood() {
    const active = DATA.foods.filter((f) => !state.dismissedFoods.includes(f.id));
    const eatenCnt = state.eatenFoods.filter((id) => !state.dismissedFoods.includes(id)).length;
    const mustCnt = state.mustFoods.filter((id) => !state.dismissedFoods.includes(id)).length;
    document.getElementById('foodStatsText').textContent =
      `${eatenCnt} eaten · ${mustCnt} must-eat · ${state.dismissedFoods.length} dismissed`;

    let shown = active;
    if (activeFoodFilter === 'must') shown = active.filter((f) => state.mustFoods.includes(f.id));
    if (activeFoodFilter === 'eaten') shown = active.filter((f) => state.eatenFoods.includes(f.id));

    const grid = document.getElementById('foodGrid');
    if (shown.length === 0) {
      grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1;"><p>No dishes match this filter. Switch back to <strong>All Active</strong> or check your Dismissed tray.</p></div>`;
      return;
    }

    grid.innerHTML = shown.map((f) => {
      const isMust = state.mustFoods.includes(f.id);
      const isEaten = state.eatenFoods.includes(f.id);
      return `
        <article class="food-card ${isMust ? 'is-must' : ''} ${isEaten ? 'is-eaten' : ''}">
          <div class="food-top">
            <div>
              <h3 class="food-title">${escapeHtml(f.name)}</h3>
              <span class="food-jp">${escapeHtml(f.jp)}</span>
            </div>
            <span class="food-price">${escapeHtml(f.price)}</span>
          </div>
          <div class="food-season">${escapeHtml(f.season)}</div>
          <p class="food-desc">${escapeHtml(f.summary)}</p>
          <div class="food-where"><strong>Where to get it:</strong> ${escapeHtml(f.whereToEat)}</div>
          <div class="food-tip"><strong>Pro tip:</strong> ${escapeHtml(f.tip)}</div>
          <div class="food-actions">
            <div class="action-group">
              <button class="act-btn ${isMust ? 'active-star' : ''}" data-food-must="${f.id}">${isMust ? '★ Must Eat' : '☆ Must Eat'}</button>
              <button class="act-btn ${isEaten ? 'active-visited' : ''}" data-food-eaten="${f.id}">${isEaten ? '✓ Eaten!' : '✓ Tried It'}</button>
            </div>
            <button class="act-btn dismiss-btn" data-dismiss-food="${f.id}">✕ Dismiss</button>
          </div>
        </article>
      `;
    }).join('');
  }

  /* ======================== WINTER & NY SURVIVAL VIEW ======================== */
  function renderSurvival() {
    document.getElementById('nyCalendarGrid').innerHTML = DATA.newYearCalendar.map((c) => `
      <div class="ny-day-card ${c.level}">
        <div class="ny-dates">${escapeHtml(c.dates)}</div>
        <div class="ny-status">${escapeHtml(c.status)}</div>
        <p class="ny-details">${escapeHtml(c.details)}</p>
      </div>
    `).join('');

    document.getElementById('transitGrid').innerHTML = DATA.transitGuide.map((t) => `
      <div class="transit-card">
        <h4>${escapeHtml(t.mode)}</h4>
        <div class="transit-route">${escapeHtml(t.route)}</div>
        <div class="transit-ic">IC / Ticket: ${escapeHtml(t.icCard)}</div>
        <p class="transit-tip">💡 ${escapeHtml(t.tip)}</p>
      </div>
    `).join('');

    const checkedSet = new Set(state.checkedPacking);
    document.getElementById('packProgress').textContent = `${checkedSet.size} / ${DATA.packingChecklist.length}`;
    document.getElementById('packingChecklist').innerHTML = DATA.packingChecklist.map((item) => {
      const checked = checkedSet.has(item.id);
      return `
        <label class="check-item ${checked ? 'checked' : ''}">
          <input type="checkbox" data-pack-id="${item.id}" ${checked ? 'checked' : ''}>
          <span>${escapeHtml(item.text)}</span>
          <span class="check-tag">${escapeHtml(item.tag)}</span>
        </label>
      `;
    }).join('');

    document.getElementById('phraseList').innerHTML = DATA.phrases.map((ph) => `
      <button class="phrase-item" data-copy-phrase="${escapeHtml(ph.jp)}">
        <span class="phrase-jp">${escapeHtml(ph.jp)}</span>
        <span class="phrase-romaji">${escapeHtml(ph.romaji)}</span>
        <span class="phrase-meaning">${escapeHtml(ph.meaning)}</span>
      </button>
    `).join('');
  }

  /* ======================== DETAIL MODAL ======================== */
  function openDetailModal(placeId) {
    const p = placeMap[placeId];
    if (!p) return;
    const z = zoneMap[p.zone];
    const isStar = state.starredPlaces.includes(p.id);
    const isVis = state.visitedPlaces.includes(p.id);
    const day = getAssignedDay(p.id);
    const note = state.placeNotes[p.id] || '';
    const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(p.mapsQuery)}`;

    document.getElementById('detailModalBody').innerHTML = `
      <div class="detail-hero">
        <img src="${p.image}" alt="${escapeHtml(p.name)}">
        <div class="detail-hero-text">
          <div style="display:flex;gap:0.45rem;flex-wrap:wrap;margin-bottom:0.35rem;">
            <span class="badge badge-zone"><i class="zone-dot" style="background:${z.color}"></i> ${escapeHtml(z.name)}</span>
            ${nyBadgeHtml(p)}
          </div>
          <h2 id="modalTitle">${escapeHtml(p.name)}</h2>
          <div style="opacity:0.88;font-size:0.88rem;">${escapeHtml(p.category)}</div>
        </div>
      </div>

      <div class="detail-body">
        <div class="jp-card">
          <div>
            <div class="jp-card-main">${escapeHtml(p.jp)}</div>
            <div class="jp-card-sub">${escapeHtml(p.romaji)} · Show to taxi / station staff</div>
          </div>
          <button class="btn-mini subtle" data-copy-text="${escapeHtml(p.jp)}">Copy JP</button>
        </div>

        <p style="margin:0;font-size:0.96rem;color:var(--ink-soft);">${escapeHtml(p.summary)}</p>

        ${getPlacePhotos(p.id).length > 1 ? `
          <div>
            <span class="section-kicker" style="margin-bottom:0.45rem;">MORE REAL PHOTOS (TAP TO ENLARGE)</span>
            <div class="detail-gallery-strip">
              ${getPlacePhotos(p.id).map((ph, pIdx) => `
                <button class="mini-gallery-thumb" data-open-lb="${p.id}:${pIdx}">
                  <img src="${ph.src}" alt="${escapeHtml(ph.caption)}" loading="lazy">
                  <span>${escapeHtml(ph.caption)}</span>
                </button>
              `).join('')}
            </div>
          </div>
        ` : ''}

        <div class="detail-callout">
          <strong>❄ Why in Winter &amp; New Year Notes:</strong><br>
          ${escapeHtml(p.whyWinter)} <strong>${escapeHtml(p.nyNote)}</strong>
        </div>

        <div class="detail-callout gold">
          <strong>✨ Insider Tip:</strong> ${escapeHtml(p.insiderTip)}
        </div>

        <div class="detail-grid">
          <div class="detail-kv"><span>Transit from Toyama</span><strong>${escapeHtml(p.transit)}</strong></div>
          <div class="detail-kv"><span>Hours</span><strong>${escapeHtml(p.hours)}</strong></div>
          <div class="detail-kv"><span>Suggested Time</span><strong>${escapeHtml(p.duration)}</strong></div>
          <div class="detail-kv"><span>Cost</span><strong>${escapeHtml(p.cost)}</strong></div>
        </div>

        <div class="detail-note-area">
          <label for="detailNoteInput">Personal Note (saved automatically)</label>
          <textarea id="detailNoteInput" data-place-note="${p.id}" placeholder="e.g., Reservation confirmation, bus time, what to order…">${escapeHtml(note)}</textarea>
        </div>

        ${p.photoCredit ? `<div class="muted" style="font-size:0.75rem;">📷 Real photo: ${p.photoUrl ? `<a href="${escapeHtml(p.photoUrl)}" target="_blank" rel="noopener">${escapeHtml(p.photoCredit)}</a>` : escapeHtml(p.photoCredit)}</div>` : ''}

        <div class="detail-footer-actions">
          <div class="action-group" style="flex-wrap:wrap;">
            ${p.priority !== 'alert' ? `
              <select class="day-select ${day ? 'd' + day : ''}" data-day-select="${p.id}">
                <option value="0" ${day === 0 ? 'selected' : ''}>+ Add to Day…</option>
                <option value="1" ${day === 1 ? 'selected' : ''}>📅 Day 1</option>
                <option value="2" ${day === 2 ? 'selected' : ''}>📅 Day 2</option>
                <option value="3" ${day === 3 ? 'selected' : ''}>📅 Day 3</option>
              </select>
              <button class="act-btn ${isStar ? 'active-star' : ''}" data-star="${p.id}">${isStar ? '★ Shortlisted' : '☆ Shortlist'}</button>
              <button class="act-btn ${isVis ? 'active-visited' : ''}" data-visited="${p.id}">${isVis ? '✓ Visited' : '✓ Mark Visited'}</button>
            ` : ''}
            <button class="act-btn dismiss-btn" data-dismiss-modal="${p.id}">✕ Dismiss</button>
          </div>
          <a class="btn btn-primary" href="${mapsUrl}" target="_blank" rel="noopener">Open in Google Maps ↗</a>
        </div>
      </div>
    `;
    document.getElementById('detailModal').hidden = false;
  }

  function closeDetailModal() {
    document.getElementById('detailModal').hidden = true;
  }

  /* ======================== DISMISSED DRAWER ======================== */
  function renderDismissedDrawer() {
    const list = document.getElementById('dismissedList');
    const places = state.dismissedPlaces.map((id) => placeMap[id]).filter(Boolean);
    const foods = state.dismissedFoods.map((id) => foodMap[id]).filter(Boolean);

    if (places.length === 0 && foods.length === 0) {
      list.innerHTML = `<div class="empty-state"><p>No dismissed items yet!<br>Hit <strong>✕ Dismiss</strong> on any place or dish you want to clear out of your way.</p></div>`;
      return;
    }

    let html = '';
    if (places.length) {
      html += `<span class="section-kicker">DISMISSED PLACES (${places.length})</span>`;
      html += places.map((p) => `
        <div class="dismissed-row">
          <div>
            <strong>${escapeHtml(p.name)}</strong>
            <span>${escapeHtml(zoneMap[p.zone].name)} · ${escapeHtml(p.category)}</span>
          </div>
          <button class="btn-mini" data-restore-place="${p.id}">Restore</button>
        </div>
      `).join('');
    }
    if (foods.length) {
      html += `<span class="section-kicker" style="margin-top:0.75rem;">DISMISSED FOOD &amp; DRINKS (${foods.length})</span>`;
      html += foods.map((f) => `
        <div class="dismissed-row">
          <div>
            <strong>${escapeHtml(f.name)}</strong>
            <span>${escapeHtml(f.jp)}</span>
          </div>
          <button class="btn-mini" data-restore-food="${f.id}">Restore</button>
        </div>
      `).join('');
    }
    list.innerHTML = html;
  }

  /* ======================== EXPORT / SHARE PLAN ======================== */
  function buildShareableMarkdown() {
    const lines = ['# Toyama 2-Night / 3-Day Winter Plan', ''];
    state.days.forEach((d, idx) => {
      lines.push(`## ${d.title}`);
      if (d.placeIds.length === 0) {
        lines.push('- (No stops planned yet)');
      } else {
        d.placeIds.forEach((pid, sIdx) => {
          const p = placeMap[pid];
          if (p) lines.push(`${sIdx + 1}. **${p.name}** (${p.jp}) — ${p.duration} | ${p.transit}`);
        });
      }
      if (d.notes && d.notes.trim()) lines.push(`> Notes: ${d.notes.trim()}`);
      lines.push('');
    });
    const mustEat = state.mustFoods.filter((id) => !state.dismissedFoods.includes(id) && foodMap[id]);
    if (mustEat.length) {
      lines.push('## Must-Eat Toyama Winter Food');
      mustEat.forEach((id) => lines.push(`- ${foodMap[id].name} (${foodMap[id].jp}) — ${foodMap[id].whereToEat}`));
    }
    return lines.join('\n');
  }

  /* ======================== PHOTO GALLERY HELPER & LIGHTBOX ======================== */
  function getPlacePhotos(placeId) {
    const p = placeMap[placeId];
    if (!p) return [];
    const list = [{
      src: p.image,
      caption: p.name,
      credit: p.photoCredit || 'Wikimedia Commons',
      url: p.photoUrl || ''
    }];
    if (Array.isArray(p.gallery)) {
      p.gallery.forEach((g) => list.push(g));
    }
    return list;
  }

  function openLightbox(items, idx = 0) {
    if (!items || !items.length) return;
    lightboxItems = items;
    lightboxIdx = (idx + items.length) % items.length;
    renderLightbox();
    document.getElementById('photoLightbox').hidden = false;
  }

  function renderLightbox() {
    const cur = lightboxItems[lightboxIdx];
    if (!cur) return;
    document.getElementById('lbImg').src = cur.src;
    document.getElementById('lbImg').alt = cur.caption || '';
    document.getElementById('lbCaption').textContent = `${cur.caption || ''} (${lightboxIdx + 1} / ${lightboxItems.length})`;
    document.getElementById('lbCredit').textContent = cur.credit ? `Real photo: ${cur.credit}` : '';
    document.getElementById('lbPrev').hidden = lightboxItems.length <= 1;
    document.getElementById('lbNext').hidden = lightboxItems.length <= 1;
  }

  function closeLightbox() {
    document.getElementById('photoLightbox').hidden = true;
  }

  function renderScenarioSwitcher() {
    const R = window.CUSTOM_ROUTE;
    const scList = Object.values(R.scenarios);
    const cur = R.scenarios[activeScenario] || scList[0];
    return `
      <div class="scenario-bar">
        <span class="section-kicker">WEATHER-FLEXIBLE SWITCHBOARD · CHECK SKY FORECAST &amp; FLIP ANYTIME</span>
        <div class="scenario-tabs">
          ${scList.map((sc) => `
            <button class="scenario-btn ${sc.id === cur.id ? 'active' : ''}" data-set-scenario="${sc.id}">
              <strong>${sc.id === 'clearJan1' ? '☀ ' : '❄ '}${escapeHtml(sc.label)}</strong>
              <span>${sc.id === 'clearJan1' ? 'Amaharashi Coast on Jan 1 afternoon (front-lit Alps!) · Unazuki Onsen Jan 2 AM' : 'Snowy Zuiryuji on Jan 1 · Unazuki AM + Clear Amaharashi on Jan 2 afternoon'}</span>
            </button>
          `).join('')}
        </div>
        <p class="scenario-summary">${escapeHtml(cur.summary)}</p>
      </div>
    `;
  }

  /* ======================== CUSTOM DEC 31 – JAN 2 ROUTE ======================== */
  function renderCustomRoute() {
    const container = document.getElementById('customRouteContainer');
    const R = window.CUSTOM_ROUTE;
    if (!container || !R) return;
    const sc = R.scenarios[activeScenario] || R.scenarios.clearJan1;

    const daysHtml = sc.days.map((d) => `
      <article class="route-day-block">
        <div class="route-day-head" style="background:linear-gradient(135deg, #132235, ${d.corridorColor});">
          <div>
            <span class="day-kicker">${escapeHtml(d.dateLabel)} · ${escapeHtml(d.corridor)}</span>
            <h3>${escapeHtml(d.title)}</h3>
            <p class="day-subtitle">${escapeHtml(d.paceNote)}</p>
          </div>
          <div class="route-day-costs">
            <span class="route-day-cost-tag">🚆 Transit: ${escapeHtml(d.estTransitCost)}</span>
            <span class="route-day-cost-tag">🎟 Entry/Food: ${escapeHtml(d.estActivityCost)}</span>
          </div>
        </div>

        <div class="route-timeline">
          ${d.stops.map((s) => {
            const photos = s.placeId ? getPlacePhotos(s.placeId) : [];
            const galleryStrip = photos.length > 1 ? `
              <div class="mini-gallery">
                ${photos.slice(0, 4).map((ph, pIdx) => `
                  <button class="mini-gallery-thumb" data-open-lb="${s.placeId}:${pIdx}" title="View full photo: ${escapeHtml(ph.caption)}">
                    <img src="${ph.src}" alt="${escapeHtml(ph.caption)}" loading="lazy">
                    <span>${escapeHtml(ph.caption)}</span>
                  </button>
                `).join('')}
              </div>
            ` : '';

            return `
              <div class="route-step ${s.isCore ? 'is-core' : ''}">
                <div class="route-step-media" ${s.placeId ? `data-open-detail="${s.placeId}" style="cursor:pointer;"` : ''}>
                  <img src="${s.img || 'assets/img/toyama-marche.jpg'}" alt="${escapeHtml(s.name)}" loading="lazy">
                  <span class="route-step-time">${escapeHtml(s.time)}</span>
                </div>
                <div class="route-step-body">
                  <div class="route-step-top">
                    <h4 class="route-step-title" ${s.placeId ? `data-open-detail="${s.placeId}" style="cursor:pointer;"` : ''}>${s.num}. ${escapeHtml(s.name)}</h4>
                    <div style="display:flex;gap:0.35rem;flex-wrap:wrap;">
                      <span class="dwell-pill">⏱ ${escapeHtml(s.dwell)}</span>
                      <span class="route-core-badge">${escapeHtml(s.badge)}</span>
                    </div>
                  </div>
                  <p style="margin:0;font-size:0.88rem;color:var(--ink-soft);">${escapeHtml(s.detail)}</p>
                  <div class="route-meta-boxes">
                    <div class="route-mini-box"><strong>🚆 Transit:</strong> ${escapeHtml(s.transit)}</div>
                    <div class="route-mini-box"><strong>💴 Est. Cost:</strong> ${escapeHtml(s.cost)}</div>
                  </div>
                  ${galleryStrip}
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </article>
    `).join('');

    container.innerHTML = `
      <div class="section-intro">
        <div>
          <span class="section-kicker">REVISED FOR DEC 31 (14:00 ARRIVAL) – JAN 2 · NO RENTAL CAR</span>
          <h2 class="section-title">Your Flexible 3-Day Toyama Schedule</h2>
          <p class="section-sub">Realistic dwell times (2h chill after arrival, ~1h Kansui Park, 25m Shogawa boat, ~1h15m Ainokura, ~1h afternoon Amaharashi, ~2h Unazuki Onsen) using Train + Bus + 1 pro-driven taxi. Tap any photo below to inspect full multi-angle real views!</p>
        </div>
        <div class="planner-export-btns">
          <button class="btn btn-primary" data-jump="daymaps">🗺 Open Day-by-Day Maps</button>
          <button class="btn btn-outline" id="btnApplyCustomRoute">✨ Load Into Planner</button>
          <button class="btn btn-outline" id="btnCopyCustomRoute">📋 Copy Schedule</button>
        </div>
      </div>

      <div class="trip-facts-strip">
        <div class="trip-fact-card">
          <span>Transport Mode</span>
          <strong>🚆 ${escapeHtml(R.tripMeta.transportMode)}</strong>
        </div>
        <div class="trip-fact-card">
          <span>3-Day Transit Estimate</span>
          <strong>💴 ${escapeHtml(R.tripMeta.totalTransit1P)} <small class="muted">(${escapeHtml(R.tripMeta.totalTransit2P)})</small></strong>
        </div>
        <div class="trip-fact-card">
          <span>Critical Holiday Notes</span>
          <strong style="font-size:0.83rem;font-weight:600;color:var(--ink-soft);">${escapeHtml(R.tripMeta.sunsetNote)}</strong>
        </div>
      </div>

      ${renderScenarioSwitcher()}
      ${daysHtml}
    `;
  }

  /* ======================== DAY-BY-DAY ROUTE MAPS VIEW ======================== */
  function buildDaySvg(day) {
    const vbParts = (day.mapViewBox || '120 190 760 560').split(/\s+/).map(Number);
    const sc = Math.max(0.55, Math.min(1.15, (vbParts[2] || 520) / 540));

    const modeStyle = {
      shinkansen: { stroke: '#c89b3c', dash: `${9*sc} ${5*sc}`, width: 4.2*sc, emoji: '🚄' },
      train:      { stroke: '#1d4f7a', dash: 'none',            width: 3.8*sc, emoji: '🚆' },
      bus:        { stroke: '#2f6b48', dash: `${7*sc} ${4.5*sc}`, width: 3.8*sc, emoji: '🚌' },
      taxi:       { stroke: '#c8422b', dash: `${4*sc} ${3.5*sc}`, width: 4.4*sc, emoji: '🚕' },
      walk:       { stroke: '#64748b', dash: `${3*sc} ${3.5*sc}`, width: 3.2*sc, emoji: '🚶' }
    };

    const stopByNum = Object.fromEntries(day.stops.map((s) => [s.num, s]));

    // Draw curved legs with arrowheads and proportionally scaled midpoint pill badges
    const legsSvg = day.legs.map((leg, idx) => {
      const a = stopByNum[leg.from];
      const b = stopByNum[leg.to];
      if (!a || !b) return '';
      const st = modeStyle[leg.mode] || modeStyle.train;
      const x1 = a.mapPos.x, y1 = a.mapPos.y;
      const x2 = b.mapPos.x, y2 = b.mapPos.y;
      const dx = x2 - x1, dy = y2 - y1;
      const dist = Math.hypot(dx, dy) || 1;
      const curve = (idx % 2 === 0 ? 1 : -1) * Math.min(54 * sc, Math.max(18 * sc, dist * 0.22));
      const mx = (x1 + x2) / 2 - (dy / dist) * curve;
      const my = (y1 + y2) / 2 + (dx / dist) * curve;

      const lx = 0.25 * x1 + 0.5 * mx + 0.25 * x2;
      const ly = 0.25 * y1 + 0.5 * my + 0.25 * y2;
      const pillText = `${st.emoji} ${leg.time} · ${leg.cost}`;
      const fSize = 8.4 * sc;
      const pillH = 18 * sc;
      const pillW = Math.max(66 * sc, pillText.length * 4.9 * sc + 12 * sc);

      return `
        <path d="M ${x1} ${y1} Q ${mx} ${my} ${x2} ${y2}"
              fill="none" stroke="${st.stroke}" stroke-width="${st.width}"
              ${st.dash !== 'none' ? `stroke-dasharray="${st.dash}"` : ''}
              stroke-linecap="round" marker-end="url(#arrow-${day.dayNum}-${leg.mode})" opacity="0.95" />
        <g transform="translate(${lx}, ${ly})">
          <rect x="${-pillW / 2}" y="${-pillH / 2}" width="${pillW}" height="${pillH}" rx="${pillH / 2}" fill="rgba(13,24,38,0.92)" stroke="${st.stroke}" stroke-width="${1.2 * sc}"/>
          <text y="${fSize * 0.35}" text-anchor="middle" fill="#fff" font-size="${fSize}" font-weight="600" font-family="IBM Plex Mono, monospace">${escapeHtml(pillText)}</text>
        </g>
      `;
    }).join('');

    // Draw numbered stop markers & proportionally scaled readable name pills
    const stopsSvg = day.stops.map((s) => {
      const fill = s.isCore ? '#c8422b' : '#163a5f';
      const ring = s.isCore ? '#f4c542' : '#ffffff';
      const shortName = s.name
        .replace('Arrive Toyama Station & Check-In / Decompress', 'Toyama Station (Hotel)')
        .replace('Fugan Canal Kansui Park & Scenic Starbucks', 'Kansui Park & Starbucks')
        .replace('Early NYE Dinner (Before 18:00 Closures!)', 'Toyama Marche Dinner')
        .replace('Midnight Hatsumode at Hie Shrine', 'Hie Shrine (Optional)')
        .replace('Toyama Sta. → Shin-Takaoka → Komaki Port', 'Toyama Station (Start)')
        .replace('Shogawa Gorge Winter Boat Cruise (Nagasaki Bridge)', 'Shogawa 10:20 Boat')
        .replace('Shogawa Gorge Winter Boat Cruise', 'Shogawa 10:20 Boat')
        .replace('Gokayama UNESCO Village (Ainokura)', 'Gokayama Ainokura')
        .replace('Amaharashi Coast & Onnaiwa Rock', 'Amaharashi Coast')
        .replace('Unazuki Onsen Snow-View Rotenburo & Red Bridge', 'Unazuki Onsen')
        .replace('National Treasure Zuiryuji Temple (Open Jan 1!)', 'Zuiryuji Temple')
        .replace('Back at Toyama Station · Kan-buri Lunch & Masuzushi Bento', 'Toyama Station (Finish)')
        .slice(0, 24);

      const r = 11 * sc;
      const fNum = 10 * sc;
      const fLbl = 8.8 * sc;
      const lblH = 16.5 * sc;
      const lblW = Math.max(70 * sc, shortName.length * 5.2 * sc + 12 * sc);
      const labelY = s.num === 2 ? -(r + lblH * 0.72) : (r + lblH * 0.78);

      return `
        <g transform="translate(${s.mapPos.x}, ${s.mapPos.y})" ${s.placeId ? `data-open-detail="${s.placeId}" style="cursor:pointer;"` : ''}>
          ${s.isCore ? `<circle r="${r * 1.48}" fill="rgba(244,197,66,0.34)" />` : ''}
          <circle r="${r}" fill="${fill}" stroke="${ring}" stroke-width="${2.4 * sc}" />
          <text y="${fNum * 0.36}" text-anchor="middle" fill="#fff" font-size="${fNum}" font-weight="700" font-family="IBM Plex Mono, monospace">${s.num}</text>
          <rect x="${-lblW / 2}" y="${labelY - lblH / 2}" width="${lblW}" height="${lblH}" rx="${4.5 * sc}" fill="rgba(255,255,255,0.95)" stroke="rgba(19,34,53,0.24)" stroke-width="${1 * sc}"/>
          <text y="${labelY + fLbl * 0.35}" text-anchor="middle" fill="#132235" font-size="${fLbl}" font-weight="700" font-family="Plus Jakarta Sans, sans-serif">${escapeHtml(shortName)}</text>
        </g>
      `;
    }).join('');

    const markers = Object.entries(modeStyle).map(([m, st]) => `
      <marker id="arrow-${day.dayNum}-${m}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
        <path d="M 0 1.5 L 10 5 L 0 8.5 z" fill="${st.stroke}"/>
      </marker>
    `).join('');

    return `
      <svg viewBox="${day.mapViewBox || '120 190 760 560'}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Route map for Day ${day.dayNum}">
        <defs>
          <linearGradient id="dmSea-${day.dayNum}" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="var(--map-sea-deep)"/>
            <stop offset="100%" stop-color="var(--map-sea-shallow)"/>
          </linearGradient>
          ${markers}
        </defs>
        <rect x="-260" y="0" width="1480" height="820" fill="url(#dmSea-${day.dayNum})"/>
        <path d="M-260,0 L285,0 L315,75 L340,165 L322,235 L335,295 L370,348 L430,378 L535,342 L615,358 L695,315 L775,245 L885,190 L1220,145 L1220,820 L-260,820 Z" fill="var(--map-land)" stroke="var(--map-coast)" stroke-width="2.2"/>
        <!-- Rivers -->
        <path d="M265,755 Q310,685 358,622 Q390,545 432,378" fill="none" stroke="var(--map-river)" stroke-width="2.5" opacity="0.55"/>
        <path d="M510,755 Q522,640 538,465 Q538,400 534,342" fill="none" stroke="var(--map-river)" stroke-width="2.5" opacity="0.55"/>
        <path d="M845,455 Q795,380 766,318 Q735,280 715,245" fill="none" stroke="var(--map-river)" stroke-width="2.5" opacity="0.55"/>
        <!-- Subtle rail reference -->
        <path d="M180,535 Q310,492 396,472 Q475,450 542,434 Q640,395 726,332 Q810,275 930,210" fill="none" stroke="#c89b3c" stroke-width="1.5" stroke-dasharray="5 5" opacity="0.35"/>
        <!-- Area Watermarks -->
        <text x="520" y="295" class="map-water-label" text-anchor="middle" opacity="0.7" style="font-size:15px;">TOYAMA BAY · 富山湾</text>
        <text x="392" y="454" class="map-area-label">TAKAOKA</text>
        <text x="558" y="446" class="map-area-label">TOYAMA STA.</text>
        <text x="232" y="725" class="map-area-label">GOKAYAMA</text>
        <text x="772" y="296" class="map-area-label">UNAZUKI</text>
        ${legsSvg}
        ${stopsSvg}
      </svg>
    `;
  }

  function renderDayMaps() {
    const container = document.getElementById('dayMapsContainer');
    const R = window.CUSTOM_ROUTE;
    if (!container || !R) return;
    const sc = R.scenarios[activeScenario] || R.scenarios.clearJan1;

    const shownDays = activeDayMapFilter === 'all'
      ? sc.days
      : sc.days.filter((d) => String(d.dayNum) === activeDayMapFilter);

    const modeEmoji = { shinkansen: '🚄', train: '🚆', bus: '🚌', taxi: '🚕', walk: '🚶' };

    const cardsHtml = shownDays.map((d) => {
      const stopByNum = Object.fromEntries(d.stops.map((s) => [s.num, s]));
      return `
        <article class="daymap-card">
          <div class="route-day-head" style="background:linear-gradient(135deg, #132235, ${d.corridorColor});">
            <div>
              <span class="day-kicker">${escapeHtml(d.dateLabel)} · ${escapeHtml(d.corridor)}</span>
              <h3>${escapeHtml(d.title)}</h3>
            </div>
            <div class="route-day-costs">
              <span class="route-day-cost-tag">🚆 ${escapeHtml(d.estTransitCost)}</span>
            </div>
          </div>

          <div class="daymap-split">
            <div class="daymap-canvas">${buildDaySvg(d)}</div>
            <div class="daymap-sidebar">
              <span class="section-kicker" style="margin:0;">STOPS &amp; DWELL TIMES (TAP ANY SPOT FOR PHOTOS)</span>
              ${d.stops.map((s) => `
                <div class="map-stop-row ${s.isCore ? 'is-core' : ''}" ${s.placeId ? `data-open-detail="${s.placeId}" style="cursor:pointer;"` : ''}>
                  <span class="stop-badge-num">${s.num}</span>
                  <div style="min-width:0;flex:1;">
                    <strong style="display:block;font-size:0.88rem;line-height:1.2;">${escapeHtml(s.name)}</strong>
                    <span class="muted" style="font-size:0.74rem;">${escapeHtml(s.time)} · ⏱ ${escapeHtml(s.dwell)}</span>
                  </div>
                  ${s.placeId ? '<span class="tiny-btn">Photos ↗</span>' : ''}
                </div>
              `).join('')}

              <span class="section-kicker" style="margin:0.45rem 0 0;">TRANSIT LEGS &amp; COSTS</span>
              ${d.legs.map((leg) => {
                const a = stopByNum[leg.from];
                const b = stopByNum[leg.to];
                return `
                  <div class="map-leg-row mode-${leg.mode}">
                    <div class="map-leg-top">
                      <span>${modeEmoji[leg.mode] || '🚆'} Stop ${leg.from} → Stop ${leg.to}</span>
                      <span style="font-family:var(--font-mono);font-size:0.74rem;">${escapeHtml(leg.time)} · ${escapeHtml(leg.cost)}</span>
                    </div>
                    <div class="muted" style="font-size:0.78rem;">${escapeHtml(leg.label)} (${escapeHtml((a?.name || '').split(' ')[0])} → ${escapeHtml((b?.name || '').split(' ')[0])})</div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        </article>
      `;
    }).join('');

    container.innerHTML = `
      <div class="section-intro">
        <div>
          <span class="section-kicker">VISUAL DAY-BY-DAY ROUTE MAPS · 各日の移動マップ</span>
          <h2 class="section-title">Every Stop &amp; Transit Leg Mapped Clearly</h2>
          <p class="section-sub">See exactly how each day flows across Toyama Prefecture with zero wasted backtracking. Switch weather scenarios anytime to compare Jan 1 vs Jan 2 layouts.</p>
        </div>
      </div>

      ${renderScenarioSwitcher()}

      <div class="daymap-controls">
        <div class="daymap-day-pills">
          <button class="chip ${activeDayMapFilter === 'all' ? 'active' : ''}" data-daymap-filter="all">All 3 Days</button>
          ${sc.days.map((d) => `
            <button class="chip ${activeDayMapFilter === String(d.dayNum) ? 'active' : ''}" data-daymap-filter="${d.dayNum}">Day ${d.dayNum} · ${escapeHtml(d.dateLabel.split('(')[0].trim())}</button>
          `).join('')}
        </div>
        <div class="daymap-legend">
          <span><i class="leg-swatch swatch-shinkansen"></i>Shinkansen</span>
          <span><i class="leg-swatch swatch-train"></i>Local Train</span>
          <span><i class="leg-swatch swatch-bus"></i>Bus</span>
          <span><i class="leg-swatch swatch-taxi"></i>Taxi</span>
          <span><i class="leg-swatch swatch-walk"></i>Walk</span>
        </div>
      </div>

      ${cardsHtml}
    `;
  }

  function buildCustomRouteMarkdown() {
    const R = window.CUSTOM_ROUTE;
    const sc = R.scenarios[activeScenario] || R.scenarios.clearJan1;
    const lines = [`# Toyama Flexible 3-Day Plan (${R.tripMeta.dates})`, `## ${sc.label}`, `> ${R.tripMeta.transportMode} | ${R.tripMeta.totalTransit1P} (${R.tripMeta.totalTransit2P})`, ''];
    sc.days.forEach((d) => {
      lines.push(`### ${d.dateLabel} — ${d.title}`);
      lines.push(`*Transit: ${d.estTransitCost} | Entry/Food: ${d.estActivityCost}*`);
      d.stops.forEach((s) => {
        lines.push(`- **${s.time} (${s.dwell}) — ${s.name}** [${s.badge}]`);
        lines.push(`  - Transit: ${s.transit}`);
        lines.push(`  - Cost: ${s.cost}`);
      });
      lines.push('');
    });
    return lines.join('\n');
  }

  function renderAll() {
    applyTheme();
    document.getElementById('advisoryRibbon').hidden = !!state.ribbonDismissed;
    renderCounters();
    renderExplore();
    renderCustomRoute();
    renderDayMaps();
    renderPlanner();
    renderFood();
    renderSurvival();
    if (!document.getElementById('dismissedDrawer').hidden) {
      renderDismissedDrawer();
    }
  }

  /* ======================== EVENT BINDINGS ======================== */
  function bindEvents() {
    // Nav tabs & hero jumps
    document.querySelectorAll('.nav-tab').forEach((btn) => {
      btn.addEventListener('click', () => switchView(btn.dataset.view, true));
    });
    document.querySelectorAll('[data-jump]').forEach((btn) => {
      btn.addEventListener('click', () => switchView(btn.dataset.jump, true));
    });

    // Header actions
    document.getElementById('btnThemeToggle').addEventListener('click', () => {
      state.theme = state.theme === 'dark' ? 'light' : 'dark';
      saveState();
      applyTheme();
    });
    document.getElementById('btnShortlistJump').addEventListener('click', () => {
      switchView('explore', true);
      activeQuickFilters.clear();
      activeQuickFilters.add('starred');
      activeZone = 'all';
      syncFilterChipUI();
      renderExplore();
    });
    document.getElementById('btnDismissedDrawer').addEventListener('click', () => {
      renderDismissedDrawer();
      document.getElementById('dismissedDrawer').hidden = false;
    });
    document.getElementById('btnCloseDrawer').addEventListener('click', () => {
      document.getElementById('dismissedDrawer').hidden = true;
    });
    document.getElementById('dismissedDrawer').addEventListener('click', (e) => {
      if (e.target.id === 'dismissedDrawer') e.target.hidden = true;
    });
    document.getElementById('btnRestoreAllDismissed').addEventListener('click', () => {
      state.dismissedPlaces = [];
      state.dismissedFoods = [];
      saveState();
      renderAll();
      showToast('Restored all dismissed items!');
    });

    // Advisory ribbon
    document.getElementById('btnFilterNYOpen').addEventListener('click', () => {
      switchView('explore', true);
      activeQuickFilters.clear();
      activeQuickFilters.add('ny-open');
      activeZone = 'all';
      syncFilterChipUI();
      renderExplore();
      showToast('Showing spots open right through New Year’s Day!');
    });
    document.getElementById('btnDismissRibbon').addEventListener('click', () => {
      state.ribbonDismissed = true;
      saveState();
      document.getElementById('advisoryRibbon').hidden = true;
    });

    // Map toggle + tooltip + click
    document.getElementById('btnToggleMap').addEventListener('click', () => {
      state.mapCollapsed = !state.mapCollapsed;
      saveState();
      renderMap(getFilteredPlaces().map((p) => p.id));
    });

    const mapSvg = document.getElementById('toyamaMapSvg');
    const tooltip = document.getElementById('mapTooltip');
    mapSvg.addEventListener('mousemove', (e) => {
      const pin = e.target.closest('.map-pin');
      if (!pin) {
        tooltip.hidden = true;
        return;
      }
      const p = placeMap[pin.dataset.pinId];
      if (!p) return;
      const rect = document.getElementById('mapStage').getBoundingClientRect();
      tooltip.innerHTML = `<strong>${escapeHtml(p.name)}</strong><span>${escapeHtml(zoneMap[p.zone].name)} · Click for details</span>`;
      tooltip.hidden = false;
      const x = Math.min(rect.width - 250, Math.max(12, e.clientX - rect.left + 14));
      const y = Math.min(rect.height - 70, Math.max(12, e.clientY - rect.top - 16));
      tooltip.style.left = `${x}px`;
      tooltip.style.top = `${y}px`;
    });
    mapSvg.addEventListener('mouseleave', () => { tooltip.hidden = true; });
    mapSvg.addEventListener('click', (e) => {
      const pin = e.target.closest('.map-pin');
      if (pin) openDetailModal(pin.dataset.pinId);
    });

    // Search, Quick Filters, Sort
    document.getElementById('searchInput').addEventListener('input', (e) => {
      searchQuery = e.target.value;
      renderExplore();
    });
    document.getElementById('sortSelect').addEventListener('change', (e) => {
      sortBy = e.target.value;
      renderExplore();
    });
    document.querySelectorAll('.quick-toggles [data-filter]').forEach((chip) => {
      chip.addEventListener('click', () => {
        const key = chip.dataset.filter;
        if (activeQuickFilters.has(key)) activeQuickFilters.delete(key);
        else activeQuickFilters.add(key);
        syncFilterChipUI();
        renderExplore();
      });
    });
    document.getElementById('btnDismissAllClosures').addEventListener('click', () => {
      const ids = DATA.places
        .filter((p) => p.zone === 'closed' && !state.dismissedPlaces.includes(p.id))
        .map((p) => p.id);
      if (!ids.length) return;
      state.dismissedPlaces.push(...ids);
      if (activeZone === 'closed') activeZone = 'all';
      undoStack.push({ type: 'bulk-closures', ids });
      saveState();
      renderAll();
      showToast(`Cleared ${ids.length} winter closure notices`, true);
    });
    document.getElementById('btnResetFilters').addEventListener('click', () => {
      activeZone = 'all';
      activeQuickFilters.clear();
      searchQuery = '';
      document.getElementById('searchInput').value = '';
      syncFilterChipUI();
      renderExplore();
    });
    document.getElementById('btnOpenDismissedFromEmpty').addEventListener('click', () => {
      renderDismissedDrawer();
      document.getElementById('dismissedDrawer').hidden = false;
    });

    // Food filters
    document.querySelectorAll('[data-food-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeFoodFilter = btn.dataset.foodFilter;
        document.querySelectorAll('[data-food-filter]').forEach((b) => b.classList.toggle('active', b === btn));
        renderFood();
      });
    });

    // Planner Export / Import
    document.getElementById('btnCopyPlan').addEventListener('click', async () => {
      const md = buildShareableMarkdown();
      try {
        await navigator.clipboard.writeText(md);
        showToast('Copied 3-Day Plan to clipboard — ready to paste & share!');
      } catch {
        showToast('Copy failed — try Export Backup instead');
      }
    });
    document.getElementById('btnExportJson').addEventListener('click', () => {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'toyama-trip-plan.json';
      a.click();
      URL.revokeObjectURL(url);
      showToast('Downloaded toyama-trip-plan.json');
    });
    document.getElementById('inputImportJson').addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(reader.result);
          state = { ...createDefaultState(), ...parsed };
          saveState();
          renderAll();
          showToast('Imported saved Toyama plan!');
        } catch {
          showToast('Invalid JSON backup file');
        }
      };
      reader.readAsText(file);
      e.target.value = '';
    });

    // Modal close, lightbox & toast undo
    document.getElementById('btnCloseDetail').addEventListener('click', closeDetailModal);
    document.getElementById('detailModal').addEventListener('click', (e) => {
      if (e.target.id === 'detailModal') closeDetailModal();
    });
    document.getElementById('btnCloseLightbox').addEventListener('click', closeLightbox);
    document.getElementById('photoLightbox').addEventListener('click', (e) => {
      if (e.target.id === 'photoLightbox') closeLightbox();
    });
    document.getElementById('lbPrev').addEventListener('click', () => {
      lightboxIdx = (lightboxIdx - 1 + lightboxItems.length) % lightboxItems.length;
      renderLightbox();
    });
    document.getElementById('lbNext').addEventListener('click', () => {
      lightboxIdx = (lightboxIdx + 1) % lightboxItems.length;
      renderLightbox();
    });
    document.getElementById('toastUndo').addEventListener('click', undoLastDismiss);

    // Full reset button
    document.getElementById('btnRestoreEverything').addEventListener('click', () => {
      if (!confirm('Reset all dismissals, shortlist stars, notes, and itinerary changes back to defaults?')) return;
      state = createDefaultState();
      saveState();
      renderAll();
      showToast('Reset everything to defaults');
    });

    // Delegated dynamic clicks
    document.addEventListener('click', async (e) => {
      const zoneBtn = e.target.closest('[data-zone]');
      if (zoneBtn) {
        activeZone = zoneBtn.dataset.zone;
        renderExplore();
        return;
      }

      const openEl = e.target.closest('[data-open-detail]');
      if (openEl) {
        openDetailModal(openEl.dataset.openDetail);
        return;
      }

      const starBtn = e.target.closest('[data-star]');
      if (starBtn) {
        const id = starBtn.dataset.star;
        if (state.starredPlaces.includes(id)) state.starredPlaces = state.starredPlaces.filter((x) => x !== id);
        else state.starredPlaces.push(id);
        saveState();
        renderAll();
        if (!document.getElementById('detailModal').hidden) openDetailModal(id);
        return;
      }

      const visBtn = e.target.closest('[data-visited]');
      if (visBtn) {
        const id = visBtn.dataset.visited;
        if (state.visitedPlaces.includes(id)) state.visitedPlaces = state.visitedPlaces.filter((x) => x !== id);
        else state.visitedPlaces.push(id);
        saveState();
        renderAll();
        if (!document.getElementById('detailModal').hidden) openDetailModal(id);
        return;
      }

      const disBtn = e.target.closest('[data-dismiss-place]');
      if (disBtn) {
        const id = disBtn.dataset.dismissPlace;
        const card = disBtn.closest('.place-card');
        dismissPlace(id, card);
        return;
      }

      const disModalBtn = e.target.closest('[data-dismiss-modal]');
      if (disModalBtn) {
        const id = disModalBtn.dataset.dismissModal;
        closeDetailModal();
        dismissPlace(id);
        return;
      }

      const resPlace = e.target.closest('[data-restore-place]');
      if (resPlace) {
        const id = resPlace.dataset.restorePlace;
        state.dismissedPlaces = state.dismissedPlaces.filter((x) => x !== id);
        saveState();
        renderAll();
        showToast(`Restored "${placeMap[id].name}"`);
        return;
      }

      const resFood = e.target.closest('[data-restore-food]');
      if (resFood) {
        const id = resFood.dataset.restoreFood;
        state.dismissedFoods = state.dismissedFoods.filter((x) => x !== id);
        saveState();
        renderAll();
        showToast(`Restored "${foodMap[id].name}"`);
        return;
      }

      const presetBtn = e.target.closest('[data-load-preset]');
      if (presetBtn) {
        const pr = DATA.presets.find((x) => x.id === presetBtn.dataset.loadPreset);
        if (!pr) return;
        state.days = pr.days.map((d, i) => ({
          title: d.title,
          subtitle: d.subtitle,
          placeIds: [...d.placeIds],
          notes: state.days[i]?.notes || ''
        }));
        // Ensure preset places are not dismissed
        const needed = new Set(pr.days.flatMap((d) => d.placeIds));
        state.dismissedPlaces = state.dismissedPlaces.filter((id) => !needed.has(id));
        saveState();
        renderAll();
        showToast(`Loaded "${pr.name}" into your 3-Day Plan!`);
        return;
      }

      const remStop = e.target.closest('[data-remove-stop]');
      if (remStop) {
        const [dIdx, pid] = remStop.dataset.removeStop.split(':');
        state.days[Number(dIdx)].placeIds = state.days[Number(dIdx)].placeIds.filter((id) => id !== pid);
        saveState();
        renderAll();
        return;
      }

      const moveStop = e.target.closest('[data-move-stop]');
      if (moveStop) {
        const [dIdx, sIdx, dir] = moveStop.dataset.moveStop.split(':').map(Number);
        const arr = state.days[dIdx].placeIds;
        const target = sIdx + dir;
        if (target >= 0 && target < arr.length) {
          [arr[sIdx], arr[target]] = [arr[target], arr[sIdx]];
          saveState();
          renderPlanner();
        }
        return;
      }

      const shiftBtn = e.target.closest('[data-shift-day]');
      if (shiftBtn) {
        const [pid, dayNum] = shiftBtn.dataset.shiftDay.split(':');
        setAssignedDay(pid, Number(dayNum));
        return;
      }

      const foodMust = e.target.closest('[data-food-must]');
      if (foodMust) {
        const id = foodMust.dataset.foodMust;
        if (state.mustFoods.includes(id)) state.mustFoods = state.mustFoods.filter((x) => x !== id);
        else state.mustFoods.push(id);
        saveState();
        renderFood();
        return;
      }

      const foodEaten = e.target.closest('[data-food-eaten]');
      if (foodEaten) {
        const id = foodEaten.dataset.foodEaten;
        if (state.eatenFoods.includes(id)) state.eatenFoods = state.eatenFoods.filter((x) => x !== id);
        else state.eatenFoods.push(id);
        saveState();
        renderFood();
        return;
      }

      const disFood = e.target.closest('[data-dismiss-food]');
      if (disFood) {
        dismissFood(disFood.dataset.dismissFood);
        return;
      }

      const copyBtn = e.target.closest('[data-copy-text], [data-copy-phrase]');
      if (copyBtn) {
        const text = copyBtn.dataset.copyText || copyBtn.dataset.copyPhrase;
        try {
          await navigator.clipboard.writeText(text);
          showToast(`Copied "${text}"`);
        } catch {
          showToast(text);
        }
        return;
      }

      if (e.target.closest('#btnApplyCustomRoute')) {
        const sc = window.CUSTOM_ROUTE.scenarios[activeScenario] || window.CUSTOM_ROUTE.scenarios.clearJan1;
        state.days = sc.days.map((d, i) => ({
          title: `${d.dateLabel} · ${d.title.split('·').slice(1).join('·').trim()}`,
          subtitle: d.paceNote,
          placeIds: [...new Set(d.stops.map((s) => s.placeId).filter(Boolean))],
          notes: state.days[i]?.notes || ''
        }));
        const needed = new Set(state.days.flatMap((d) => d.placeIds));
        state.dismissedPlaces = state.dismissedPlaces.filter((id) => !needed.has(id));
        saveState();
        renderAll();
        switchView('planner', true);
        showToast(`Loaded "${sc.shortLabel}" into your editable 3-Day Planner!`);
        return;
      }

      const scBtn = e.target.closest('[data-set-scenario]');
      if (scBtn) {
        activeScenario = scBtn.dataset.setScenario;
        renderCustomRoute();
        renderDayMaps();
        showToast(`Switched to ${window.CUSTOM_ROUTE.scenarios[activeScenario].shortLabel}`);
        return;
      }

      const dmBtn = e.target.closest('[data-daymap-filter]');
      if (dmBtn) {
        activeDayMapFilter = dmBtn.dataset.daymapFilter;
        renderDayMaps();
        return;
      }

      const lbBtn = e.target.closest('[data-open-lb]');
      if (lbBtn) {
        const [pid, idxStr] = lbBtn.dataset.openLb.split(':');
        openLightbox(getPlacePhotos(pid), Number(idxStr) || 0);
        return;
      }

      const jumpBtn = e.target.closest('[data-jump]');
      if (jumpBtn) {
        switchView(jumpBtn.dataset.jump, true);
        return;
      }

      if (e.target.closest('#btnCopyCustomRoute')) {
        try {
          await navigator.clipboard.writeText(buildCustomRouteMarkdown());
          showToast('Copied your full 3-Day Route & Costs to clipboard!');
        } catch {
          showToast('Copy failed — try again in HTTPS browser');
        }
      }
    });

    // Delegated changes & inputs
    document.addEventListener('change', (e) => {
      const daySel = e.target.closest('[data-day-select]');
      if (daySel) {
        const pid = daySel.dataset.daySelect;
        setAssignedDay(pid, Number(daySel.value));
        if (!document.getElementById('detailModal').hidden) openDetailModal(pid);
        return;
      }

      const packCb = e.target.closest('[data-pack-id]');
      if (packCb) {
        const id = packCb.dataset.packId;
        if (packCb.checked) {
          if (!state.checkedPacking.includes(id)) state.checkedPacking.push(id);
        } else {
          state.checkedPacking = state.checkedPacking.filter((x) => x !== id);
        }
        saveState();
        renderSurvival();
      }
    });

    document.addEventListener('input', (e) => {
      if (e.target.matches('[data-place-note]')) {
        state.placeNotes[e.target.dataset.placeNote] = e.target.value;
        saveState();
      } else if (e.target.matches('[data-day-title]')) {
        state.days[Number(e.target.dataset.dayTitle)].title = e.target.value;
        saveState();
      } else if (e.target.matches('[data-day-notes]')) {
        state.days[Number(e.target.dataset.dayNotes)].notes = e.target.value;
        saveState();
      }
    });

    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeLightbox();
        closeDetailModal();
        document.getElementById('dismissedDrawer').hidden = true;
      } else if (!document.getElementById('photoLightbox').hidden && e.key === 'ArrowRight') {
        lightboxIdx = (lightboxIdx + 1) % lightboxItems.length;
        renderLightbox();
      } else if (!document.getElementById('photoLightbox').hidden && e.key === 'ArrowLeft') {
        lightboxIdx = (lightboxIdx - 1 + lightboxItems.length) % lightboxItems.length;
        renderLightbox();
      } else if (e.key === '/' && document.activeElement.tagName !== 'INPUT' && document.activeElement.tagName !== 'TEXTAREA') {
        e.preventDefault();
        switchView('explore');
        document.getElementById('searchInput').focus();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && document.activeElement.tagName !== 'INPUT' && document.activeElement.tagName !== 'TEXTAREA') {
        if (undoStack.length) {
          e.preventDefault();
          undoLastDismiss();
        }
      }
    });
  }

  function syncFilterChipUI() {
    document.querySelectorAll('.quick-toggles [data-filter]').forEach((chip) => {
      chip.classList.toggle('active', activeQuickFilters.has(chip.dataset.filter));
    });
  }

  // Register offline Service Worker
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    });
  }

  bindEvents();
  renderAll();
  if (location.hash === '#route') {
    switchView('route', false);
  } else if (location.hash === '#daymaps') {
    switchView('daymaps', false);
  }
})();
