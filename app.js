(() => {
  'use strict';

  const STORAGE_KEY = 'turnos_mvp_v1';

  const PRESET_COLORS = [
    '#3b82f6', // Blue
    '#10b981', // Emerald
    '#f59e0b', // Amber
    '#8b5cf6', // Violet
    '#ef4444', // Red
    '#06b6d4', // Cyan
    '#ec4899', // Pink
    '#64748b'  // Slate
  ];

  const DEFAULT_SHIFTS = [
    { id: 'manana', name: 'Mañana', start: '08:00', end: '16:00', color: '#3b82f6', position: 'bottom' },
    { id: 'intermedio', name: 'Intermedio', start: '11:00', end: '18:00', color: '#10b981', position: 'bottom' },
    { id: 'tarde', name: 'Tarde', start: '14:00', end: '22:00', color: '#f59e0b', position: 'top' },
    {
      id: 'partido',
      name: 'Partido',
      start: '08:00',
      end: '12:00',
      color: '#8b5cf6',
      color2: '#8b5cf6',
      isSplit: true,
      start2: '14:00',
      end2: '16:00',
      position: 'split'
    }
  ];

  const MONTH_NAMES = [
    'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
    'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'
  ];

  const state = {
    viewYear: new Date().getFullYear(),
    viewMonth: new Date().getMonth(),
    shifts: [],
    // assignments[isoDate] = { type: 'habitual', shiftId } OR { type: 'oneoff', name, start, end, color, position }
    assignments: {},
    // agenda[isoDate] = [{ id, title, time, note }]
    agenda: {},
    // activeTab: 'turnos' | 'agenda'
    activeTab: 'turnos',
    // mode: 'paint' | 'inspect' | 'erase'
    mode: 'inspect',
    activeShiftId: null,
    selectedDate: null,
    weekdaysSelectedShiftId: null,
    weekdaysSelectedDows: [0, 1, 2, 3, 4],
    compSelectedSourceDate: null,
    shiftFormPos: 'bottom',
    shiftFormColor: PRESET_COLORS[0],
    shiftFormColor2: PRESET_COLORS[0],
    shiftFormSplit: false,
    shiftFormPosManual: false,
    oneoffPos: 'bottom',
    oneoffColor: PRESET_COLORS[3],
    oneoffColor2: PRESET_COLORS[3],
    oneoffSplit: false,
    oneoffPosManual: false
  };

  // DOM refs
  const el = {
    monthTitle: document.getElementById('month-title'),
    tabTurnos: document.getElementById('tab-turnos'),
    tabAgenda: document.getElementById('tab-agenda'),
    calendarGrid: document.getElementById('calendar-grid'),
    summaryStats: document.getElementById('summary-stats'),
    summaryHint: document.getElementById('summary-hint'),
    compControls: document.getElementById('comp-controls'),
    compBalance: document.getElementById('comp-balance'),
    btnUseComp: document.getElementById('btn-use-comp'),
    turnosDock: document.getElementById('turnos-dock'),
    agendaDock: document.getElementById('agenda-dock'),
    btnAgendaNew: document.getElementById('btn-agenda-new'),
    shiftPalette: document.getElementById('shift-palette'),
    btnToday: document.getElementById('btn-today'),
    btnPrevMonth: document.getElementById('btn-prev-month'),
    btnNextMonth: document.getElementById('btn-next-month'),
    btnManageShifts: document.getElementById('btn-manage-shifts'),
    btnModeInspect: document.getElementById('btn-mode-inspect'),
    btnModeErase: document.getElementById('btn-mode-erase'),
    btnOpenWeekdays: document.getElementById('btn-open-weekdays'),
    backdrop: document.getElementById('sheet-backdrop'),
    sheetDay: document.getElementById('sheet-day'),
    sheetDayTitle: document.getElementById('sheet-day-title'),
    sheetDaySubtitle: document.getElementById('sheet-day-subtitle'),
    dayCurrentCard: document.getElementById('day-current-card'),
    dayCurrentSwatch: document.getElementById('day-current-swatch'),
    dayCurrentName: document.getElementById('day-current-name'),
    dayCurrentTime: document.getElementById('day-current-time'),
    btnDayClear: document.getElementById('btn-day-clear'),
    dayCompGenRow: document.getElementById('day-comp-gen-row'),
    dayCompGenCheck: document.getElementById('day-comp-gen-check'),
    dayCompGenNote: document.getElementById('day-comp-gen-note'),
    btnDayUseComp: document.getElementById('btn-day-use-comp'),
    btnDayAgenda: document.getElementById('btn-day-agenda'),
    dayHabitualList: document.getElementById('day-habitual-list'),
    formOneoff: document.getElementById('form-oneoff'),
    oneoffName: document.getElementById('oneoff-name'),
    oneoffStart: document.getElementById('oneoff-start'),
    oneoffEnd: document.getElementById('oneoff-end'),
    oneoffPosGroup: document.getElementById('oneoff-position-group'),
    oneoffColors: document.getElementById('oneoff-colors'),
    sheetShifts: document.getElementById('sheet-shifts'),
    shiftsListView: document.getElementById('shifts-list-view'),
    habitualShiftsList: document.getElementById('habitual-shifts-list'),
    btnNewShift: document.getElementById('btn-new-shift'),
    formShift: document.getElementById('form-shift'),
    shiftEditId: document.getElementById('shift-edit-id'),
    shiftName: document.getElementById('shift-name'),
    shiftStart: document.getElementById('shift-start'),
    shiftEnd: document.getElementById('shift-end'),
    shiftPosGroup: document.getElementById('shift-position-group'),
    shiftColors: document.getElementById('shift-colors'),
    btnCancelShiftForm: document.getElementById('btn-cancel-shift-form'),
    sheetWeekdays: document.getElementById('sheet-weekdays'),
    formWeekdays: document.getElementById('form-weekdays'),
    weekdaysShiftOptions: document.getElementById('weekdays-shift-options'),
    weekdaysDaysGroup: document.getElementById('weekdays-days-group'),
    btnPresetLv: document.getElementById('btn-preset-lv'),
    btnPresetClear: document.getElementById('btn-preset-clear'),
    weekdaysScope: document.getElementById('weekdays-scope'),
    weekdaysOnlyEmpty: document.getElementById('weekdays-only-empty'),
    weekdaysGenComp: document.getElementById('weekdays-gen-comp'),
    sheetComp: document.getElementById('sheet-comp'),
    formComp: document.getElementById('form-comp'),
    compTargetDate: document.getElementById('comp-target-date'),
    compSourceList: document.getElementById('comp-source-list'),
    sheetGuide: document.getElementById('sheet-guide'),
    btnOpenGuide: document.getElementById('btn-open-guide'),
    sheetAgenda: document.getElementById('sheet-agenda'),
    sheetAgendaSubtitle: document.getElementById('sheet-agenda-subtitle'),
    agendaEventsList: document.getElementById('agenda-events-list'),
    formAgenda: document.getElementById('form-agenda'),
    agendaEditId: document.getElementById('agenda-edit-id'),
    agendaFormLabel: document.getElementById('agenda-form-label'),
    agendaDate: document.getElementById('agenda-date'),
    agendaTime: document.getElementById('agenda-time'),
    agendaTitle: document.getElementById('agenda-title'),
    agendaNote: document.getElementById('agenda-note'),
    btnAgendaCancelEdit: document.getElementById('btn-agenda-cancel-edit'),
    btnAgendaSave: document.getElementById('btn-agenda-save'),
    toast: document.getElementById('toast')
  };

  let toastTimer = null;

  /* ---------- Utilities ---------- */

  function inferPositionFromStart(startTime) {
    if (!startTime || !startTime.includes(':')) return 'bottom';
    const hour = parseInt(startTime.split(':')[0], 10);
    return hour < 13 ? 'bottom' : 'top';
  }

  function toIsoDate(year, month, day) {
    const m = String(month + 1).padStart(2, '0');
    const d = String(day).padStart(2, '0');
    return `${year}-${m}-${d}`;
  }

  function parseIsoDate(iso) {
    const [y, m, d] = iso.split('-').map(Number);
    return new Date(y, m - 1, d);
  }

  function calcDurationHours(start, end) {
    if (!start || !end) return 0;
    const [sh, sm] = start.split(':').map(Number);
    const [eh, em] = end.split(':').map(Number);
    let mins = (eh * 60 + em) - (sh * 60 + sm);
    if (mins <= 0) mins += 24 * 60;
    return mins / 60;
  }

  function getContrastColor(hex) {
    if (!hex || !hex.startsWith('#') || hex.length < 7) return '#ffffff';
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    return luminance > 0.62 ? '#0f172a' : '#ffffff';
  }

  function formatCompactHours(start, end) {
    if (!start || !end) return '';
    const s = start.endsWith(':00') ? start.slice(0, 2) : start;
    const e = end.endsWith(':00') ? end.slice(0, 2) : end;
    return `${s}-${e}`;
  }

  function getShiftTotalHours(shift) {
    if (!shift) return 0;
    let hrs = calcDurationHours(shift.start, shift.end);
    if (shift.isSplit && shift.start2 && shift.end2) {
      hrs += calcDurationHours(shift.start2, shift.end2);
    }
    return hrs;
  }

  function formatShiftHoursText(shift) {
    if (!shift) return '';
    const base = `${shift.start} - ${shift.end}`;
    if (shift.isSplit && shift.start2 && shift.end2) {
      return `${shift.start}-${shift.end} · ${shift.start2}-${shift.end2}`;
    }
    return base;
  }

  function showToast(message) {
    el.toast.textContent = message;
    el.toast.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.toast.classList.add('hidden'), 2000);
  }

  /* ---------- Persistence ---------- */

  function loadData() {
    let shouldPersistMigration = false;
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed.shifts) && parsed.shifts.length > 0) {
          state.shifts = parsed.shifts.map(s => ({
            ...s,
            position: s.isSplit ? 'split' : (s.position || inferPositionFromStart(s.start))
          }));
          if (!parsed.defaultPartidoAdded && !state.shifts.some(s => s.id === 'partido')) {
            const partidoDefault = DEFAULT_SHIFTS.find(s => s.id === 'partido');
            if (partidoDefault) {
              state.shifts.push(structuredClone(partidoDefault));
              shouldPersistMigration = true;
            }
          }
        } else {
          state.shifts = structuredClone(DEFAULT_SHIFTS);
        }
        state.assignments = parsed.assignments && typeof parsed.assignments === 'object'
          ? parsed.assignments
          : {};
        state.agenda = parsed.agenda && typeof parsed.agenda === 'object'
          ? parsed.agenda
          : {};
      } else {
        state.shifts = structuredClone(DEFAULT_SHIFTS);
        state.assignments = {};
        state.agenda = {};
      }
    } catch {
      state.shifts = structuredClone(DEFAULT_SHIFTS);
      state.assignments = {};
      state.agenda = {};
    }
    state.activeShiftId = null;
    state.weekdaysSelectedShiftId = state.shifts[0]?.id || null;
    if (shouldPersistMigration) saveData();
  }

  function saveData() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      shifts: state.shifts,
      assignments: state.assignments,
      agenda: state.agenda,
      defaultPartidoAdded: true
    }));
  }

  function getDayAgenda(isoDate) {
    const list = state.agenda[isoDate];
    if (!Array.isArray(list)) return [];
    return [...list].sort((a, b) => (a.time || '99:99').localeCompare(b.time || '99:99'));
  }

  function switchTab(tab) {
    state.activeTab = tab;
    el.tabTurnos.classList.toggle('active', tab === 'turnos');
    el.tabAgenda.classList.toggle('active', tab === 'agenda');
    el.turnosDock.classList.toggle('hidden', tab !== 'turnos');
    el.agendaDock.classList.toggle('hidden', tab !== 'agenda');
    el.compControls.classList.toggle('hidden', tab !== 'turnos');
    renderCalendar();
  }

  function resolveAssignedShift(isoDate) {
    const entry = state.assignments[isoDate];
    if (!entry || entry.type === 'comp') return null;
    if (entry.type === 'oneoff') {
      const isSplit = Boolean(entry.isSplit);
      return {
        name: entry.name,
        start: entry.start,
        end: entry.end,
        color: entry.color,
        isSplit,
        start2: entry.start2 || '',
        end2: entry.end2 || '',
        color2: entry.color2 || entry.color,
        position: isSplit ? 'split' : (entry.position || inferPositionFromStart(entry.start)),
        isOneoff: true
      };
    }
    const shift = state.shifts.find(s => s.id === entry.shiftId);
    if (!shift) return null;
    const isSplit = Boolean(shift.isSplit);
    return {
      ...shift,
      isSplit,
      color2: shift.color2 || shift.color,
      position: isSplit ? 'split' : (shift.position || inferPositionFromStart(shift.start)),
      isOneoff: false
    };
  }

  function formatShortDate(iso) {
    if (!iso) return '';
    const [, m, d] = iso.split('-');
    return `${d}/${m}`;
  }

  function getCompUsedBy(sourceIso) {
    for (const [iso, entry] of Object.entries(state.assignments)) {
      if (entry && entry.type === 'comp' && entry.sourceDate === sourceIso) {
        return iso;
      }
    }
    return null;
  }

  function getPendingCompensatories() {
    return Object.keys(state.assignments)
      .sort()
      .reduce((acc, iso) => {
        const entry = state.assignments[iso];
        if (!entry || entry.type === 'comp' || !entry.generatesComp) return acc;
        const resolved = resolveAssignedShift(iso);
        if (!resolved || getCompUsedBy(iso)) return acc;
        acc.push({
          iso,
          name: resolved.name,
          start: resolved.start,
          end: resolved.end,
          color: resolved.color,
          color2: resolved.color2,
          isSplit: resolved.isSplit,
          start2: resolved.start2,
          end2: resolved.end2,
          position: resolved.position
        });
        return acc;
      }, []);
  }

  function clearAssignmentSafely(iso) {
    const existing = state.assignments[iso];
    if (!existing) return;
    if (existing.generatesComp) {
      const usedBy = getCompUsedBy(iso);
      if (usedBy) delete state.assignments[usedBy];
    }
    delete state.assignments[iso];
  }

  function updateCompSummary() {
    const pendingCount = getPendingCompensatories().length;
    el.compBalance.textContent = `Comp: ${pendingCount}`;
    el.compBalance.classList.toggle('has-balance', pendingCount > 0);
    el.btnUseComp.classList.toggle('hidden', pendingCount === 0);
  }

  function changeMonth(delta) {
    state.viewMonth += delta;
    if (state.viewMonth < 0) {
      state.viewMonth = 11;
      state.viewYear -= 1;
    } else if (state.viewMonth > 11) {
      state.viewMonth = 0;
      state.viewYear += 1;
    }
    renderCalendar();
  }

  /* ---------- UI Helpers ---------- */

  function createMiniBadge(color, position, color2 = null) {
    const wrap = document.createElement('span');
    wrap.className = 'mini-pos-badge';
    if (position === 'split') {
      const top = document.createElement('span');
      top.className = 'mini-pos-badge-fill pos-split-top';
      top.style.backgroundColor = color;
      const bot = document.createElement('span');
      bot.className = 'mini-pos-badge-fill pos-split-bottom';
      bot.style.backgroundColor = color2 || color;
      wrap.appendChild(top);
      wrap.appendChild(bot);
      return wrap;
    }
    const fill = document.createElement('span');
    fill.className = `mini-pos-badge-fill pos-${position || 'bottom'}`;
    fill.style.backgroundColor = color;
    wrap.appendChild(fill);
    return wrap;
  }

  function renderColorPicker(container, selectedColor, onSelect) {
    container.innerHTML = '';
    PRESET_COLORS.forEach(hex => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'color-swatch' + (selectedColor.toLowerCase() === hex.toLowerCase() ? ' active' : '');
      btn.style.backgroundColor = hex;
      btn.setAttribute('aria-label', `Color ${hex}`);
      btn.addEventListener('click', () => {
        onSelect(hex);
        renderColorPicker(container, hex, onSelect);
      });
      container.appendChild(btn);
    });

    const customInput = document.createElement('input');
    customInput.type = 'color';
    customInput.className = 'color-custom-input';
    customInput.value = selectedColor;
    customInput.title = 'Color personalizado';
    customInput.addEventListener('input', (e) => {
      onSelect(e.target.value);
    });
    customInput.addEventListener('change', (e) => {
      onSelect(e.target.value);
      renderColorPicker(container, e.target.value, onSelect);
    });
    container.appendChild(customInput);
  }

  function setSegmentedValue(groupEl, pos) {
    groupEl.querySelectorAll('.seg-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.pos === pos);
    });
  }

  /* ---------- Calendar Rendering ---------- */

  function renderCalendar() {
    const year = state.viewYear;
    const month = state.viewMonth;
    el.monthTitle.textContent = `${MONTH_NAMES[month]} ${year}`;

    const today = new Date();
    const todayIso = toIsoDate(today.getFullYear(), today.getMonth(), today.getDate());

    const firstDay = new Date(year, month, 1);
    const startWeekday = firstDay.getDay(); // 0 = Sunday ... 6 = Saturday
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const totalCells = Math.ceil((startWeekday + daysInMonth) / 7) * 7;

    el.calendarGrid.innerHTML = '';

    let monthAssignedDays = 0;
    let monthTotalHours = 0;
    let monthAgendaCount = 0;
    const isAgendaView = state.activeTab === 'agenda';

    for (let i = 0; i < totalCells; i++) {
      const dateObj = new Date(year, month, 1 - startWeekday + i);
      const cellYear = dateObj.getFullYear();
      const cellMonth = dateObj.getMonth();
      const cellDay = dateObj.getDate();
      const iso = toIsoDate(cellYear, cellMonth, cellDay);
      const isCurrentMonth = cellYear === year && cellMonth === month;

      const rawEntry = state.assignments[iso];
      const isCompDay = rawEntry?.type === 'comp';
      const resolved = resolveAssignedShift(iso);
      const dayEvents = getDayAgenda(iso);

      if (isCurrentMonth && resolved) {
        monthAssignedDays += 1;
        monthTotalHours += getShiftTotalHours(resolved);
      }
      if (isCurrentMonth) {
        monthAgendaCount += dayEvents.length;
      }

      const cell = document.createElement('button');
      cell.type = 'button';
      cell.className = 'day-cell';
      if (!isCurrentMonth) cell.classList.add('outside-month');
      if (iso === todayIso) cell.classList.add('is-today');
      if (isAgendaView) {
        cell.classList.add('agenda-cell');
      } else if (isCompDay) {
        cell.classList.add('is-comp');
      }

      const bgTop = document.createElement('span');
      bgTop.className = 'cell-bg-half cell-bg-top';
      const bgBottom = document.createElement('span');
      bgBottom.className = 'cell-bg-half cell-bg-bottom';

      const content = document.createElement('span');
      content.className = 'cell-content';

      const topRow = document.createElement('span');
      topRow.className = 'cell-top-row';

      const numSpan = document.createElement('span');
      numSpan.className = 'day-number';
      numSpan.textContent = String(cellDay);
      topRow.appendChild(numSpan);

      if (isAgendaView) {
        if (resolved || isCompDay) {
          const shiftRef = document.createElement('span');
          shiftRef.className = 'shift-ref-dot';
          shiftRef.style.backgroundColor = isCompDay ? '#0d9488' : resolved.color;
          topRow.appendChild(shiftRef);
        }
        content.appendChild(topRow);

        if (dayEvents.length > 0) {
          const listWrap = document.createElement('span');
          listWrap.className = 'cell-agenda-list';
          const first = dayEvents[0];
          const chip = document.createElement('span');
          chip.className = 'cell-agenda-chip';
          chip.textContent = first.time ? `${first.time} ${first.title}` : first.title;
          listWrap.appendChild(chip);

          if (dayEvents.length > 1) {
            const more = document.createElement('span');
            more.className = 'cell-agenda-more';
            more.textContent = `+${dayEvents.length - 1} más`;
            listWrap.appendChild(more);
          }
          content.appendChild(listWrap);
          cell.setAttribute('aria-label', `${cellDay} ${MONTH_NAMES[cellMonth]}: ${dayEvents.length} evento(s)`);
        } else {
          cell.setAttribute('aria-label', `${cellDay} ${MONTH_NAMES[cellMonth]}: sin eventos`);
        }
      } else {
        const shiftTag = document.createElement('span');
        shiftTag.className = 'cell-shift-tag';

        const appendAgendaDot = (marksEl) => {
          if (dayEvents.length === 0) return;
          const agDot = document.createElement('span');
          agDot.className = 'agenda-dot';
          agDot.title = `${dayEvents.length} evento(s) en Agenda`;
          marksEl.appendChild(agDot);
        };

        if (isCompDay) {
          if (dayEvents.length > 0) {
            const marks = document.createElement('span');
            marks.className = 'cell-top-marks';
            appendAgendaDot(marks);
            topRow.appendChild(marks);
          }
          content.appendChild(topRow);
          const compTag = document.createElement('span');
          compTag.className = 'cell-comp-tag';
          compTag.textContent = 'COMP';
          content.appendChild(compTag);
          const srcText = rawEntry.sourceDate ? ` (compensa ${formatShortDate(rawEntry.sourceDate)})` : '';
          cell.setAttribute('aria-label', `${cellDay} ${MONTH_NAMES[cellMonth]}: Compensatorio${srcText}`);
        } else if (resolved) {
          const pos = resolved.position;
          cell.classList.add(`pos-${pos}`);
          const contrast = getContrastColor(resolved.color);

          if (pos === 'bottom') {
            bgBottom.style.backgroundColor = resolved.color;
            shiftTag.style.color = contrast;
          } else if (pos === 'top') {
            bgTop.style.backgroundColor = resolved.color;
            numSpan.style.color = contrast;
            shiftTag.style.color = contrast;
          } else if (pos === 'full') {
            bgTop.style.backgroundColor = resolved.color;
            bgBottom.style.backgroundColor = resolved.color;
            numSpan.style.color = contrast;
            shiftTag.style.color = contrast;
          }

          if (resolved.isOneoff || rawEntry?.generatesComp || dayEvents.length > 0) {
            const marks = document.createElement('span');
            marks.className = 'cell-top-marks';
            if (resolved.isOneoff) {
              const dot = document.createElement('span');
              dot.className = 'oneoff-dot';
              dot.style.color = (pos === 'bottom' || pos === 'split') ? 'var(--text)' : contrast;
              dot.title = 'Turno puntual';
              marks.appendChild(dot);
            }
            if (rawEntry?.generatesComp) {
              const compMark = document.createElement('span');
              const usedBy = getCompUsedBy(iso);
              compMark.className = 'comp-gen-mark' + (usedBy ? ' used' : '');
              compMark.title = usedBy ? `Compensado el ${formatShortDate(usedBy)}` : 'Genera día compensatorio';
              marks.appendChild(compMark);
            }
            appendAgendaDot(marks);
            topRow.appendChild(marks);
          }

          content.appendChild(topRow);
          if (pos === 'split') {
            const bands = document.createElement('span');
            bands.className = 'cell-split-bands';

            const band1 = document.createElement('span');
            band1.className = 'cell-split-band';
            band1.style.backgroundColor = resolved.color;
            band1.style.color = contrast;
            band1.textContent = formatCompactHours(resolved.start, resolved.end) || resolved.name;

            const gap = document.createElement('span');
            gap.className = 'cell-split-gap';

            const color2 = resolved.color2 || resolved.color;
            const band2 = document.createElement('span');
            band2.className = 'cell-split-band';
            band2.style.backgroundColor = color2;
            band2.style.color = getContrastColor(color2);
            band2.textContent = (resolved.isSplit && resolved.start2 && resolved.end2)
              ? formatCompactHours(resolved.start2, resolved.end2)
              : '';

            bands.appendChild(band1);
            bands.appendChild(gap);
            bands.appendChild(band2);
            content.appendChild(bands);
          } else {
            shiftTag.textContent = formatCompactHours(resolved.start, resolved.end) || resolved.name;
            content.appendChild(shiftTag);
          }
          cell.setAttribute('aria-label', `${cellDay} ${MONTH_NAMES[cellMonth]}: ${resolved.name} ${formatShiftHoursText(resolved)}`);
        } else {
          if (dayEvents.length > 0) {
            const marks = document.createElement('span');
            marks.className = 'cell-top-marks';
            appendAgendaDot(marks);
            topRow.appendChild(marks);
          }
          content.appendChild(topRow);
          cell.setAttribute('aria-label', `${cellDay} ${MONTH_NAMES[cellMonth]}: libre`);
        }
      }

      cell.appendChild(bgTop);
      cell.appendChild(bgBottom);
      cell.appendChild(content);

      attachCellHandlers(cell, iso);
      el.calendarGrid.appendChild(cell);
    }

    if (isAgendaView) {
      el.summaryStats.textContent = `${monthAgendaCount} ${monthAgendaCount === 1 ? 'evento' : 'eventos'} este mes`;
      el.summaryHint.textContent = 'Toca un día para ver, crear o editar eventos';
    } else {
      const roundedHours = Math.round(monthTotalHours * 10) / 10;
      el.summaryStats.textContent = `${monthAssignedDays} ${monthAssignedDays === 1 ? 'turno' : 'turnos'} · ${roundedHours}h`;
      updateCompSummary();
      updateModeHint();
    }
  }

  function attachCellHandlers(cell, iso) {
    let pressTimer = null;
    let longPressed = false;
    let startX = 0;
    let startY = 0;

    cell.addEventListener('pointerdown', (e) => {
      longPressed = false;
      startX = e.clientX;
      startY = e.clientY;
      pressTimer = setTimeout(() => {
        longPressed = true;
        openDaySheet(iso);
      }, 450);
    });

    const cancelPress = () => clearTimeout(pressTimer);
    cell.addEventListener('pointermove', (e) => {
      if (Math.abs(e.clientX - startX) > 10 || Math.abs(e.clientY - startY) > 10) {
        cancelPress();
      }
    });
    cell.addEventListener('pointerup', cancelPress);
    cell.addEventListener('pointerleave', cancelPress);
    cell.addEventListener('pointercancel', cancelPress);

    cell.addEventListener('click', () => {
      if (longPressed) return;
      handleDayTap(iso);
    });
  }

  function handleDayTap(iso) {
    if (state.activeTab === 'agenda') {
      openAgendaSheet(iso);
      return;
    }

    if (state.mode === 'inspect') {
      openDaySheet(iso);
      return;
    }

    if (state.mode === 'erase') {
      if (state.assignments[iso]) {
        clearAssignmentSafely(iso);
        saveData();
        renderCalendar();
      }
      return;
    }

    // Paint mode: tapping a compensatory day opens its details so user can inspect or undo safely
    if (state.assignments[iso]?.type === 'comp') {
      openDaySheet(iso);
      return;
    }

    if (!state.activeShiftId) {
      openDaySheet(iso);
      return;
    }

    const current = state.assignments[iso];
    if (current && current.type === 'habitual' && current.shiftId === state.activeShiftId) {
      clearAssignmentSafely(iso);
    } else {
      clearAssignmentSafely(iso);
      state.assignments[iso] = { type: 'habitual', shiftId: state.activeShiftId };
    }

    saveData();
    renderCalendar();
  }

  /* ---------- Bottom Dock & Palette ---------- */

  function renderPalette() {
    el.shiftPalette.innerHTML = '';

    state.shifts.forEach(shift => {
      const chip = document.createElement('button');
      chip.type = 'button';
      const isActive = state.mode === 'paint' && state.activeShiftId === shift.id;
      chip.className = 'shift-chip' + (isActive ? ' active' : '');

      chip.appendChild(createMiniBadge(shift.color, shift.isSplit ? 'split' : shift.position, shift.color2));

      const textWrap = document.createElement('span');
      textWrap.className = 'chip-text';

      const nameEl = document.createElement('span');
      nameEl.className = 'chip-name';
      nameEl.textContent = shift.name;

      const hoursEl = document.createElement('span');
      hoursEl.className = 'chip-hours';
      hoursEl.textContent = shift.isSplit && shift.start2 && shift.end2
        ? `${formatCompactHours(shift.start, shift.end)} · ${formatCompactHours(shift.start2, shift.end2)}`
        : `${shift.start} - ${shift.end}`;

      textWrap.appendChild(nameEl);
      textWrap.appendChild(hoursEl);
      chip.appendChild(textWrap);

      chip.addEventListener('click', () => {
        if (state.mode === 'paint' && state.activeShiftId === shift.id) {
          state.mode = 'inspect';
        } else {
          state.mode = 'paint';
          state.activeShiftId = shift.id;
        }
        syncModeUI();
      });

      el.shiftPalette.appendChild(chip);
    });
  }

  function syncModeUI() {
    el.btnModeInspect.classList.toggle('active', state.mode === 'inspect');
    el.btnModeErase.classList.toggle('active', state.mode === 'erase');
    renderPalette();
    updateModeHint();
  }

  function updateModeHint() {
    if (state.mode === 'erase') {
      el.summaryHint.textContent = 'Modo borrar: toca un día para limpiarlo';
      return;
    }
    if (state.mode === 'inspect') {
      el.summaryHint.textContent = 'Modo editar: toca cualquier día';
      return;
    }
    const active = state.shifts.find(s => s.id === state.activeShiftId);
    el.summaryHint.textContent = active
      ? `Pintando "${active.name}" · toca días`
      : 'Selecciona un turno abajo para pintar';
  }

  /* ---------- Sheets Management ---------- */

  function closeAllSheets() {
    el.backdrop.classList.add('hidden');
    el.sheetDay.classList.add('hidden');
    el.sheetShifts.classList.add('hidden');
    el.sheetWeekdays.classList.add('hidden');
    el.sheetComp.classList.add('hidden');
    el.sheetAgenda.classList.add('hidden');
    el.sheetGuide.classList.add('hidden');
  }

  function openSheet(sheetEl) {
    closeAllSheets();
    el.backdrop.classList.remove('hidden');
    sheetEl.classList.remove('hidden');
  }

  /* ---------- Sheet 1: Day Detail & One-Off Shift ---------- */

  function openDaySheet(iso) {
    state.selectedDate = iso;
    const date = parseIsoDate(iso);
    const weekdayName = date.toLocaleDateString('es-ES', { weekday: 'long' });
    const fullDate = date.toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' });

    el.sheetDayTitle.textContent = `${weekdayName.charAt(0).toUpperCase() + weekdayName.slice(1)}`;
    el.sheetDaySubtitle.textContent = fullDate;

    const rawEntry = state.assignments[iso];
    const current = resolveAssignedShift(iso);
    const pendingComps = getPendingCompensatories();

    if (rawEntry?.type === 'comp') {
      el.dayCurrentCard.classList.remove('hidden');
      el.dayCurrentSwatch.className = 'mini-comp-badge';
      el.dayCurrentSwatch.innerHTML = 'COMP';
      el.dayCurrentName.textContent = 'Día compensatorio';
      const srcLabel = rawEntry.sourceLabel ? ` (${rawEntry.sourceLabel})` : '';
      el.dayCurrentTime.textContent = rawEntry.sourceDate
        ? `Compensa el día ${formatShortDate(rawEntry.sourceDate)}${srcLabel}`
        : 'Día disfrutado como compensatorio';
      el.btnDayClear.textContent = 'Deshacer';
      el.dayCompGenRow.classList.add('hidden');
      el.btnDayUseComp.classList.add('hidden');
    } else if (current) {
      el.dayCurrentCard.classList.remove('hidden');
      el.dayCurrentSwatch.className = 'mini-pos-badge';
      el.dayCurrentSwatch.innerHTML = '';
      el.dayCurrentSwatch.appendChild(createMiniBadge(current.color, current.position, current.color2).firstChild);
      if (current.position === 'split') {
        el.dayCurrentSwatch.innerHTML = '';
        const splitBadge = createMiniBadge(current.color, 'split', current.color2);
        while (splitBadge.firstChild) el.dayCurrentSwatch.appendChild(splitBadge.firstChild);
      }
      el.dayCurrentName.textContent = current.name + (current.isOneoff ? ' (Puntual)' : '');
      el.dayCurrentTime.textContent = formatShiftHoursText(current);
      el.btnDayClear.textContent = 'Quitar';

      el.dayCompGenRow.classList.remove('hidden');
      el.dayCompGenCheck.checked = Boolean(rawEntry?.generatesComp);
      const usedBy = getCompUsedBy(iso);
      el.dayCompGenCheck.disabled = Boolean(usedBy);
      el.dayCompGenNote.textContent = usedBy
        ? `Ya compensado el ${formatShortDate(usedBy)}`
        : 'Suma 1 al saldo de compensatorios disponibles';
      el.btnDayUseComp.classList.add('hidden');
    } else {
      el.dayCurrentCard.classList.add('hidden');
      el.dayCompGenRow.classList.add('hidden');
      el.btnDayUseComp.classList.toggle('hidden', pendingComps.length === 0);
    }

    const dayEvents = getDayAgenda(iso);
    if (dayEvents.length > 0) {
      el.btnDayAgenda.classList.remove('hidden');
      el.btnDayAgenda.textContent = `Agenda (${dayEvents.length}): ${dayEvents[0].title}${dayEvents.length > 1 ? ` +${dayEvents.length - 1}` : ''} · Ver`;
    } else {
      el.btnDayAgenda.classList.add('hidden');
    }

    // Habitual quick options
    el.dayHabitualList.innerHTML = '';
    state.shifts.forEach(shift => {
      const btn = document.createElement('button');
      btn.type = 'button';
      const isSelected = rawEntry?.type === 'habitual' && rawEntry.shiftId === shift.id;
      btn.className = 'quick-shift-btn' + (isSelected ? ' selected' : '');
      btn.appendChild(createMiniBadge(shift.color, shift.isSplit ? 'split' : shift.position, shift.color2));

      const txt = document.createElement('span');
      txt.className = 'chip-text';
      txt.innerHTML = `<span class="chip-name"></span><span class="chip-hours"></span>`;
      txt.querySelector('.chip-name').textContent = shift.name;
      txt.querySelector('.chip-hours').textContent = formatShiftHoursText(shift);
      btn.appendChild(txt);

      btn.addEventListener('click', () => {
        const keepGen = Boolean(state.assignments[iso]?.generatesComp);
        state.assignments[iso] = keepGen
          ? { type: 'habitual', shiftId: shift.id, generatesComp: true }
          : { type: 'habitual', shiftId: shift.id };
        saveData();
        renderCalendar();
        closeAllSheets();
        showToast(`Asignado "${shift.name}"`);
      });
      el.dayHabitualList.appendChild(btn);
    });

    // Pre-fill one-off form if day already has one-off, else sensible defaults
    state.oneoffPosManual = false;
    if (rawEntry?.type === 'oneoff') {
      el.oneoffName.value = rawEntry.name;
      el.oneoffStart.value = rawEntry.start;
      el.oneoffEnd.value = rawEntry.end;
      state.oneoffSplit = Boolean(rawEntry.isSplit);
      state.oneoffPos = state.oneoffSplit ? 'split' : (rawEntry.position || inferPositionFromStart(rawEntry.start));
      state.oneoffColor = rawEntry.color || PRESET_COLORS[3];
      state.oneoffColor2 = rawEntry.color2 || state.oneoffColor;
      if (splitControllers.oneoff) {
        splitControllers.oneoff.start2Input.value = rawEntry.start2 || '14:00';
        splitControllers.oneoff.end2Input.value = rawEntry.end2 || '18:00';
      }
    } else {
      el.oneoffName.value = '';
      el.oneoffStart.value = '09:00';
      el.oneoffEnd.value = '15:00';
      state.oneoffSplit = false;
      state.oneoffPos = inferPositionFromStart('09:00');
      state.oneoffColor = PRESET_COLORS[3];
      state.oneoffColor2 = PRESET_COLORS[3];
      if (splitControllers.oneoff) {
        splitControllers.oneoff.start2Input.value = '14:00';
        splitControllers.oneoff.end2Input.value = '18:00';
      }
    }
    setSegmentedValue(el.oneoffPosGroup, state.oneoffPos);
    renderColorPicker(el.oneoffColors, state.oneoffColor, (c) => { state.oneoffColor = c; });
    if (splitControllers.oneoff) splitControllers.oneoff.syncUI();

    openSheet(el.sheetDay);
  }

  /* ---------- Sheet 2: Manage Habitual Shifts ---------- */

  function openShiftsSheet() {
    showShiftsListView();
    openSheet(el.sheetShifts);
  }

  function showShiftsListView() {
    el.shiftsListView.classList.remove('hidden');
    el.formShift.classList.add('hidden');
    renderManageShiftsList();
  }

  function renderManageShiftsList() {
    el.habitualShiftsList.innerHTML = '';

    state.shifts.forEach(shift => {
      const item = document.createElement('div');
      item.className = 'manage-shift-item';

      const left = document.createElement('div');
      left.className = 'manage-shift-left';
      left.appendChild(createMiniBadge(shift.color, shift.isSplit ? 'split' : shift.position, shift.color2));

      const info = document.createElement('div');
      info.innerHTML = `<strong></strong><div class="muted-text"></div>`;
      info.querySelector('strong').textContent = shift.name;
      info.querySelector('.muted-text').textContent = formatShiftHoursText(shift);
      left.appendChild(info);

      const actions = document.createElement('div');
      actions.className = 'manage-shift-actions';

      const applyBtn = document.createElement('button');
      applyBtn.type = 'button';
      applyBtn.className = 'btn-small';
      applyBtn.textContent = 'Aplicar';
      applyBtn.addEventListener('click', () => openWeekdaysSheet(shift.id));

      const editBtn = document.createElement('button');
      editBtn.type = 'button';
      editBtn.className = 'btn-small';
      editBtn.textContent = 'Editar';
      editBtn.addEventListener('click', () => openShiftForm(shift));

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'btn-small danger';
      delBtn.textContent = 'Eliminar';
      delBtn.addEventListener('click', () => deleteHabitualShift(shift.id));

      actions.appendChild(applyBtn);
      actions.appendChild(editBtn);
      if (state.shifts.length > 1) {
        actions.appendChild(delBtn);
      }

      item.appendChild(left);
      item.appendChild(actions);
      el.habitualShiftsList.appendChild(item);
    });

    if (!state.shifts.some(s => s.id === 'partido')) {
      const restoreBtn = document.createElement('button');
      restoreBtn.type = 'button';
      restoreBtn.className = 'btn-restore-partido';
      restoreBtn.textContent = 'Restaurar turno "Partido" (08-12 / 14-16)';
      restoreBtn.addEventListener('click', () => {
        const partidoDefault = DEFAULT_SHIFTS.find(s => s.id === 'partido');
        if (!partidoDefault) return;
        state.shifts.push(structuredClone(partidoDefault));
        saveData();
        renderManageShiftsList();
        renderPalette();
        renderCalendar();
        showToast('Turno "Partido" restaurado');
      });
      el.habitualShiftsList.appendChild(restoreBtn);
    }
  }

  function openShiftForm(shift = null) {
    el.shiftsListView.classList.add('hidden');
    el.formShift.classList.remove('hidden');

    if (shift) {
      el.shiftEditId.value = shift.id;
      el.shiftName.value = shift.name;
      el.shiftStart.value = shift.start;
      el.shiftEnd.value = shift.end;
      state.shiftFormSplit = Boolean(shift.isSplit);
      state.shiftFormPos = state.shiftFormSplit ? 'split' : (shift.position || inferPositionFromStart(shift.start));
      state.shiftFormColor = shift.color;
      state.shiftFormColor2 = shift.color2 || shift.color;
      state.shiftFormPosManual = true;
      if (splitControllers.shift) {
        splitControllers.shift.start2Input.value = shift.start2 || '14:00';
        splitControllers.shift.end2Input.value = shift.end2 || '18:00';
      }
    } else {
      el.shiftEditId.value = '';
      el.shiftName.value = '';
      el.shiftStart.value = '08:00';
      el.shiftEnd.value = '16:00';
      state.shiftFormSplit = false;
      state.shiftFormPos = inferPositionFromStart('08:00');
      state.shiftFormColor = PRESET_COLORS[state.shifts.length % PRESET_COLORS.length];
      state.shiftFormColor2 = state.shiftFormColor;
      state.shiftFormPosManual = false;
      if (splitControllers.shift) {
        splitControllers.shift.start2Input.value = '14:00';
        splitControllers.shift.end2Input.value = '18:00';
      }
    }

    setSegmentedValue(el.shiftPosGroup, state.shiftFormPos);
    renderColorPicker(el.shiftColors, state.shiftFormColor, (c) => { state.shiftFormColor = c; });
    if (splitControllers.shift) splitControllers.shift.syncUI();
  }

  function deleteHabitualShift(shiftId) {
    if (state.shifts.length <= 1) {
      showToast('Debe quedar al menos un turno habitual');
      return;
    }
    state.shifts = state.shifts.filter(s => s.id !== shiftId);
    Object.keys(state.assignments).forEach(iso => {
      const a = state.assignments[iso];
      if (a.type === 'habitual' && a.shiftId === shiftId) {
        clearAssignmentSafely(iso);
      }
    });
    if (state.activeShiftId === shiftId) {
      state.activeShiftId = state.shifts[0]?.id || null;
    }
    saveData();
    renderManageShiftsList();
    renderPalette();
    renderCalendar();
    showToast('Turno eliminado');
  }

  /* ---------- Sheet 3: Apply Mon-Fri ---------- */

  function getMonthWeeks(year, month) {
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const weeks = [];
    let currentWeek = [];

    for (let d = 1; d <= daysInMonth; d++) {
      const date = new Date(year, month, d);
      const dow = date.getDay(); // 0 = Sunday ... 6 = Saturday
      if (dow === 0 && currentWeek.length > 0) {
        weeks.push(currentWeek);
        currentWeek = [];
      }
      currentWeek.push(d);
    }
    if (currentWeek.length > 0) weeks.push(currentWeek);
    return weeks;
  }

  function syncWeekdayChipsUI() {
    el.weekdaysDaysGroup.querySelectorAll('.weekday-chip').forEach(btn => {
      const dow = parseInt(btn.dataset.dow, 10);
      btn.classList.toggle('active', state.weekdaysSelectedDows.includes(dow));
    });
  }

  function openWeekdaysSheet(preselectedShiftId = null) {
    if (preselectedShiftId && state.shifts.some(s => s.id === preselectedShiftId)) {
      state.weekdaysSelectedShiftId = preselectedShiftId;
    } else if (!state.shifts.some(s => s.id === state.weekdaysSelectedShiftId)) {
      state.weekdaysSelectedShiftId = state.activeShiftId || state.shifts[0]?.id;
    }
    renderWeekdaysShiftOptions();

    if (state.weekdaysSelectedDows.length === 0) {
      state.weekdaysSelectedDows = [0, 1, 2, 3, 4];
    }
    syncWeekdayChipsUI();
    el.weekdaysGenComp.checked = false;

    // Populate week scope dropdown
    el.weekdaysScope.innerHTML = '';
    const monthOpt = document.createElement('option');
    monthOpt.value = 'month';
    monthOpt.textContent = `Todo ${MONTH_NAMES[state.viewMonth]} ${state.viewYear}`;
    el.weekdaysScope.appendChild(monthOpt);

    const weeks = getMonthWeeks(state.viewYear, state.viewMonth);
    weeks.forEach((days, idx) => {
      const opt = document.createElement('option');
      opt.value = `week-${idx}`;
      const first = days[0];
      const last = days[days.length - 1];
      opt.textContent = `Semana ${idx + 1} (días ${first}${last !== first ? ` al ${last}` : ''})`;
      el.weekdaysScope.appendChild(opt);
    });

    openSheet(el.sheetWeekdays);
  }

  function renderWeekdaysShiftOptions() {
    el.weekdaysShiftOptions.innerHTML = '';
    state.shifts.forEach(shift => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'quick-shift-btn' + (state.weekdaysSelectedShiftId === shift.id ? ' selected' : '');
      btn.appendChild(createMiniBadge(shift.color, shift.isSplit ? 'split' : shift.position, shift.color2));

      const txt = document.createElement('span');
      txt.className = 'chip-text';
      txt.innerHTML = `<span class="chip-name"></span><span class="chip-hours"></span>`;
      txt.querySelector('.chip-name').textContent = shift.name;
      txt.querySelector('.chip-hours').textContent = formatShiftHoursText(shift);
      btn.appendChild(txt);

      btn.addEventListener('click', () => {
        state.weekdaysSelectedShiftId = shift.id;
        renderWeekdaysShiftOptions();
      });
      el.weekdaysShiftOptions.appendChild(btn);
    });
  }

  /* ---------- Sheet 4: Use Compensatory Day ---------- */

  function openCompSheet(preselectedTargetIso = null) {
    const pending = getPendingCompensatories();
    if (pending.length === 0) {
      showToast('No hay compensatorios disponibles');
      return;
    }

    const today = new Date();
    const defaultIso = (today.getFullYear() === state.viewYear && today.getMonth() === state.viewMonth)
      ? toIsoDate(today.getFullYear(), today.getMonth(), today.getDate())
      : toIsoDate(state.viewYear, state.viewMonth, 1);

    el.compTargetDate.value = preselectedTargetIso || defaultIso;
    if (!pending.some(p => p.iso === state.compSelectedSourceDate)) {
      state.compSelectedSourceDate = pending[0].iso;
    }

    renderCompSourceList(pending);
    openSheet(el.sheetComp);
  }

  function renderCompSourceList(pending) {
    el.compSourceList.innerHTML = '';
    pending.forEach(item => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'comp-source-item' + (state.compSelectedSourceDate === item.iso ? ' selected' : '');

      const left = document.createElement('div');
      left.className = 'manage-shift-left';
      left.appendChild(createMiniBadge(item.color, item.position, item.color2));

      const dateObj = parseIsoDate(item.iso);
      const dateStr = dateObj.toLocaleDateString('es-ES', { weekday: 'short', day: '2-digit', month: '2-digit' });
      const info = document.createElement('div');
      info.innerHTML = `<strong></strong><div class="muted-text"></div>`;
      info.querySelector('strong').textContent = `${dateStr} · ${item.name}`;
      info.querySelector('.muted-text').textContent = formatShiftHoursText(item);
      left.appendChild(info);

      btn.appendChild(left);
      btn.addEventListener('click', () => {
        state.compSelectedSourceDate = item.iso;
        renderCompSourceList(pending);
      });
      el.compSourceList.appendChild(btn);
    });
  }

  /* ---------- Sheet 5: Agenda Events ---------- */

  function resetAgendaForm(isoDate) {
    el.agendaEditId.value = '';
    el.agendaFormLabel.textContent = 'Añadir evento o cita';
    el.agendaDate.value = isoDate;
    el.agendaTime.value = '';
    el.agendaTitle.value = '';
    el.agendaNote.value = '';
    el.btnAgendaCancelEdit.classList.add('hidden');
    el.btnAgendaSave.textContent = 'Guardar evento';
  }

  function openAgendaSheet(iso = null) {
    const today = new Date();
    const targetIso = iso || (
      (today.getFullYear() === state.viewYear && today.getMonth() === state.viewMonth)
        ? toIsoDate(today.getFullYear(), today.getMonth(), today.getDate())
        : toIsoDate(state.viewYear, state.viewMonth, 1)
    );
    state.selectedDate = targetIso;
    resetAgendaForm(targetIso);
    renderAgendaSheetDay(targetIso);
    openSheet(el.sheetAgenda);
  }

  function renderAgendaSheetDay(iso) {
    const dateObj = parseIsoDate(iso);
    el.sheetAgendaSubtitle.textContent = dateObj.toLocaleDateString('es-ES', {
      weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
    });

    const events = getDayAgenda(iso);
    el.agendaEventsList.innerHTML = '';

    if (events.length === 0) {
      const empty = document.createElement('p');
      empty.className = 'muted-text';
      empty.textContent = 'Sin eventos para este día.';
      el.agendaEventsList.appendChild(empty);
      return;
    }

    events.forEach(ev => {
      const item = document.createElement('div');
      item.className = 'manage-shift-item';

      const left = document.createElement('div');
      left.style.minWidth = '0';
      const titleEl = document.createElement('strong');
      titleEl.textContent = ev.time ? `${ev.time} · ${ev.title}` : ev.title;
      left.appendChild(titleEl);
      if (ev.note) {
        const noteEl = document.createElement('div');
        noteEl.className = 'agenda-note-text';
        noteEl.textContent = ev.note;
        left.appendChild(noteEl);
      }

      const actions = document.createElement('div');
      actions.className = 'manage-shift-actions';

      const editBtn = document.createElement('button');
      editBtn.type = 'button';
      editBtn.className = 'btn-small';
      editBtn.textContent = 'Editar';
      editBtn.addEventListener('click', () => {
        el.agendaEditId.value = ev.id;
        el.agendaFormLabel.textContent = 'Editar evento';
        el.agendaDate.value = iso;
        el.agendaTime.value = ev.time || '';
        el.agendaTitle.value = ev.title;
        el.agendaNote.value = ev.note || '';
        el.btnAgendaCancelEdit.classList.remove('hidden');
        el.btnAgendaSave.textContent = 'Actualizar';
      });

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'btn-small danger';
      delBtn.textContent = 'Borrar';
      delBtn.addEventListener('click', () => {
        state.agenda[iso] = (state.agenda[iso] || []).filter(itemEv => itemEv.id !== ev.id);
        if (state.agenda[iso].length === 0) delete state.agenda[iso];
        saveData();
        renderAgendaSheetDay(iso);
        renderCalendar();
        showToast('Evento eliminado');
      });

      actions.appendChild(editBtn);
      actions.appendChild(delBtn);
      item.appendChild(left);
      item.appendChild(actions);
      el.agendaEventsList.appendChild(item);
    });
  }

  /* ---------- Event Listeners ---------- */

  function bindEvents() {
    el.tabTurnos.addEventListener('click', () => switchTab('turnos'));
    el.tabAgenda.addEventListener('click', () => switchTab('agenda'));
    el.btnAgendaNew.addEventListener('click', () => openAgendaSheet(null));
    el.btnDayAgenda.addEventListener('click', () => {
      if (state.selectedDate) openAgendaSheet(state.selectedDate);
    });
    el.btnPrevMonth.addEventListener('click', () => changeMonth(-1));
    el.btnNextMonth.addEventListener('click', () => changeMonth(1));

    // Horizontal swipe navigation on calendar grid
    let touchStartX = 0;
    let touchStartY = 0;
    el.calendarGrid.addEventListener('touchstart', (e) => {
      if (e.touches.length !== 1) return;
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
    }, { passive: true });

    el.calendarGrid.addEventListener('touchend', (e) => {
      if (e.changedTouches.length !== 1) return;
      const dx = e.changedTouches[0].clientX - touchStartX;
      const dy = e.changedTouches[0].clientY - touchStartY;
      if (Math.abs(dx) >= 50 && Math.abs(dx) > Math.abs(dy) * 1.2) {
        changeMonth(dx < 0 ? 1 : -1);
      }
    }, { passive: true });

    el.btnToday.addEventListener('click', () => {
      const now = new Date();
      state.viewYear = now.getFullYear();
      state.viewMonth = now.getMonth();
      renderCalendar();
    });

    el.btnModeInspect.addEventListener('click', () => {
      state.mode = state.mode === 'inspect' ? 'paint' : 'inspect';
      if (state.mode === 'paint' && !state.activeShiftId) {
        state.activeShiftId = state.shifts[0]?.id || null;
      }
      syncModeUI();
    });

    el.btnModeErase.addEventListener('click', () => {
      state.mode = state.mode === 'erase' ? 'paint' : 'erase';
      syncModeUI();
    });

    el.btnManageShifts.addEventListener('click', openShiftsSheet);
    el.btnOpenGuide.addEventListener('click', () => openSheet(el.sheetGuide));
    el.btnOpenWeekdays.addEventListener('click', () => openWeekdaysSheet(null));

    el.weekdaysDaysGroup.querySelectorAll('.weekday-chip').forEach(btn => {
      btn.addEventListener('click', () => {
        const dow = parseInt(btn.dataset.dow, 10);
        if (state.weekdaysSelectedDows.includes(dow)) {
          state.weekdaysSelectedDows = state.weekdaysSelectedDows.filter(d => d !== dow);
        } else {
          state.weekdaysSelectedDows.push(dow);
        }
        syncWeekdayChipsUI();
      });
    });

    el.btnPresetLv.addEventListener('click', () => {
      state.weekdaysSelectedDows = [0, 1, 2, 3, 4];
      syncWeekdayChipsUI();
    });

    el.btnPresetClear.addEventListener('click', () => {
      state.weekdaysSelectedDows = [];
      syncWeekdayChipsUI();
    });

    el.backdrop.addEventListener('click', closeAllSheets);
    document.querySelectorAll('[data-close-sheet]').forEach(btn => {
      btn.addEventListener('click', closeAllSheets);
    });

    // Day clear / undo button
    el.btnDayClear.addEventListener('click', () => {
      if (!state.selectedDate) return;
      const wasComp = state.assignments[state.selectedDate]?.type === 'comp';
      clearAssignmentSafely(state.selectedDate);
      saveData();
      renderCalendar();
      closeAllSheets();
      showToast(wasComp ? 'Compensatorio deshecho (+1 saldo)' : 'Día marcado como libre');
    });

    el.dayCompGenCheck.addEventListener('change', () => {
      if (!state.selectedDate) return;
      const entry = state.assignments[state.selectedDate];
      if (!entry || entry.type === 'comp') return;
      if (getCompUsedBy(state.selectedDate)) {
        el.dayCompGenCheck.checked = true;
        return;
      }
      if (el.dayCompGenCheck.checked) {
        entry.generatesComp = true;
        showToast('Genera +1 día compensatorio');
      } else {
        delete entry.generatesComp;
        showToast('Compensatorio desactivado');
      }
      saveData();
      renderCalendar();
    });

    el.btnDayUseComp.addEventListener('click', () => {
      if (!state.selectedDate) return;
      openCompSheet(state.selectedDate);
    });

    el.btnUseComp.addEventListener('click', () => openCompSheet(null));

    el.formComp.addEventListener('submit', (e) => {
      e.preventDefault();
      const targetIso = el.compTargetDate.value;
      const sourceIso = state.compSelectedSourceDate;
      if (!targetIso || !sourceIso) return;
      if (targetIso === sourceIso) {
        showToast('Elige una fecha distinta al día trabajado');
        return;
      }
      const sourceShift = resolveAssignedShift(sourceIso);
      const sourceLabel = sourceShift ? `${sourceShift.name} (${sourceShift.start}-${sourceShift.end})` : '';
      clearAssignmentSafely(targetIso);
      state.assignments[targetIso] = {
        type: 'comp',
        sourceDate: sourceIso,
        sourceLabel
      };
      const targetDate = parseIsoDate(targetIso);
      state.viewYear = targetDate.getFullYear();
      state.viewMonth = targetDate.getMonth();
      saveData();
      renderCalendar();
      closeAllSheets();
      showToast(`Compensatorio asignado al ${formatShortDate(targetIso)}`);
    });

    // One-off segmented position & start-time auto-hint
    el.oneoffPosGroup.querySelectorAll('.seg-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        state.oneoffPos = btn.dataset.pos;
        state.oneoffPosManual = true;
        setSegmentedValue(el.oneoffPosGroup, state.oneoffPos);
      });
    });

    el.oneoffStart.addEventListener('change', () => {
      if (!state.oneoffPosManual) {
        state.oneoffPos = inferPositionFromStart(el.oneoffStart.value);
        setSegmentedValue(el.oneoffPosGroup, state.oneoffPos);
      }
    });

    el.formOneoff.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!state.selectedDate) return;
      const name = el.oneoffName.value.trim();
      if (!name) return;

      const keepGen = Boolean(state.assignments[state.selectedDate]?.generatesComp);
      const isSplit = state.oneoffSplit;
      state.assignments[state.selectedDate] = {
        type: 'oneoff',
        name,
        start: el.oneoffStart.value,
        end: el.oneoffEnd.value,
        color: state.oneoffColor,
        position: isSplit ? 'split' : state.oneoffPos,
        ...(isSplit ? {
          isSplit: true,
          start2: splitControllers.oneoff.start2Input.value || '14:00',
          end2: splitControllers.oneoff.end2Input.value || '18:00',
          color2: state.oneoffColor2 || state.oneoffColor
        } : {}),
        ...(keepGen ? { generatesComp: true } : {})
      };
      saveData();
      renderCalendar();
      closeAllSheets();
      showToast(`Guardado "${name}"`);
    });

    // Manage shifts form
    el.btnNewShift.addEventListener('click', () => openShiftForm(null));
    el.btnCancelShiftForm.addEventListener('click', showShiftsListView);

    el.shiftPosGroup.querySelectorAll('.seg-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        state.shiftFormPos = btn.dataset.pos;
        state.shiftFormPosManual = true;
        setSegmentedValue(el.shiftPosGroup, state.shiftFormPos);
      });
    });

    el.shiftStart.addEventListener('change', () => {
      if (!state.shiftFormPosManual) {
        state.shiftFormPos = inferPositionFromStart(el.shiftStart.value);
        setSegmentedValue(el.shiftPosGroup, state.shiftFormPos);
      }
    });

    el.formShift.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = el.shiftName.value.trim();
      if (!name) return;

      const editId = el.shiftEditId.value;
      const isSplit = state.shiftFormSplit;
      const payload = {
        id: editId || `shift_${Date.now()}`,
        name,
        start: el.shiftStart.value,
        end: el.shiftEnd.value,
        color: state.shiftFormColor,
        position: isSplit ? 'split' : state.shiftFormPos,
        ...(isSplit ? {
          isSplit: true,
          start2: splitControllers.shift.start2Input.value || '14:00',
          end2: splitControllers.shift.end2Input.value || '18:00',
          color2: state.shiftFormColor2 || state.shiftFormColor
        } : {})
      };

      if (editId) {
        const idx = state.shifts.findIndex(s => s.id === editId);
        if (idx !== -1) state.shifts[idx] = payload;
        showToast('Turno actualizado');
      } else {
        state.shifts.push(payload);
        state.activeShiftId = payload.id;
        state.mode = 'paint';
        showToast('Turno creado');
      }

      saveData();
      showShiftsListView();
      syncModeUI();
      renderCalendar();
    });

    // Agenda events form
    el.agendaDate.addEventListener('change', () => {
      if (el.agendaDate.value && !el.agendaEditId.value) {
        state.selectedDate = el.agendaDate.value;
        renderAgendaSheetDay(state.selectedDate);
      }
    });

    el.btnAgendaCancelEdit.addEventListener('click', () => {
      resetAgendaForm(el.agendaDate.value || state.selectedDate);
    });

    el.formAgenda.addEventListener('submit', (e) => {
      e.preventDefault();
      const targetIso = el.agendaDate.value;
      const title = el.agendaTitle.value.trim();
      if (!targetIso || !title) return;

      const time = el.agendaTime.value || '';
      const note = el.agendaNote.value.trim();
      const editId = el.agendaEditId.value;

      if (editId) {
        Object.keys(state.agenda).forEach(k => {
          state.agenda[k] = state.agenda[k].filter(ev => ev.id !== editId);
          if (state.agenda[k].length === 0) delete state.agenda[k];
        });
      }

      if (!Array.isArray(state.agenda[targetIso])) {
        state.agenda[targetIso] = [];
      }
      state.agenda[targetIso].push({
        id: editId || `ag_${Date.now()}`,
        title,
        time,
        note
      });

      const dObj = parseIsoDate(targetIso);
      state.viewYear = dObj.getFullYear();
      state.viewMonth = dObj.getMonth();
      state.selectedDate = targetIso;

      saveData();
      resetAgendaForm(targetIso);
      renderAgendaSheetDay(targetIso);
      renderCalendar();
      showToast(editId ? 'Evento actualizado' : 'Evento guardado');
    });

    // Apply fixed shift rule form
    el.formWeekdays.addEventListener('submit', (e) => {
      e.preventDefault();
      const shiftId = state.weekdaysSelectedShiftId;
      if (!shiftId) return;
      if (state.weekdaysSelectedDows.length === 0) {
        showToast('Selecciona al menos un día de la semana');
        return;
      }

      const scope = el.weekdaysScope.value;
      const onlyEmpty = el.weekdaysOnlyEmpty.checked;
      const genComp = el.weekdaysGenComp.checked;
      const year = state.viewYear;
      const month = state.viewMonth;

      let targetDays = [];
      if (scope === 'month') {
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        for (let d = 1; d <= daysInMonth; d++) targetDays.push(d);
      } else {
        const weekIdx = parseInt(scope.replace('week-', ''), 10);
        const weeks = getMonthWeeks(year, month);
        targetDays = weeks[weekIdx] || [];
      }

      let applied = 0;
      targetDays.forEach(d => {
        const dow = (new Date(year, month, d).getDay() + 6) % 7;
        if (!state.weekdaysSelectedDows.includes(dow)) return;
        const iso = toIsoDate(year, month, d);
        if (onlyEmpty && state.assignments[iso]) return;
        clearAssignmentSafely(iso);
        state.assignments[iso] = genComp
          ? { type: 'habitual', shiftId, generatesComp: true }
          : { type: 'habitual', shiftId };
        applied += 1;
      });

      saveData();
      renderCalendar();
      closeAllSheets();
      showToast(`Aplicado en ${applied} ${applied === 1 ? 'día' : 'días'}`);
    });
  }

  /* ---------- Init ---------- */

  const splitControllers = { shift: null, oneoff: null };

  function mountSplitControls(cfg) {
    const { startInput, posGroup, getSplit, setSplit, getColor1, getColor2, setColor2, getPos, setPos } = cfg;
    const firstTimeRow = startInput.closest('.form-row');
    const posRow = posGroup.closest('.form-row');

    posGroup.classList.add('cols-4');
    const splitPosBtn = document.createElement('button');
    splitPosBtn.type = 'button';
    splitPosBtn.className = 'seg-btn';
    splitPosBtn.dataset.pos = 'split';
    splitPosBtn.textContent = '3 tramos';
    posGroup.appendChild(splitPosBtn);

    const modeRow = document.createElement('div');
    modeRow.className = 'form-row';
    modeRow.innerHTML = `<span class="field-title">Tipo de turno</span><div class="segmented-control cols-2"><button type="button" class="seg-btn active" data-split="0">Turno simple</button><button type="button" class="seg-btn" data-split="1">Turno partido</button></div>`;
    firstTimeRow.parentNode.insertBefore(modeRow, firstTimeRow);

    const splitBox = document.createElement('div');
    splitBox.className = 'split-fields-box hidden';
    splitBox.innerHTML = `
      <div class="form-row two-cols">
        <label class="field"><span>Inicio tramo 2</span><input type="time" value="14:00"></label>
        <label class="field"><span>Fin tramo 2</span><input type="time" value="18:00"></label>
      </div>
      <div class="form-row">
        <div class="split-color-head">
          <span class="field-title">Color tramo 2</span>
          <button type="button" class="btn-link-xs">Igual al tramo 1</button>
        </div>
        <div class="color-picker-row"></div>
      </div>`;
    firstTimeRow.parentNode.insertBefore(splitBox, firstTimeRow.nextSibling);

    const [start2Input, end2Input] = splitBox.querySelectorAll('input[type="time"]');
    const sameColorBtn = splitBox.querySelector('.btn-link-xs');
    const color2Container = splitBox.querySelector('.color-picker-row');
    const [simpleBtn, splitBtn] = modeRow.querySelectorAll('.seg-btn');

    function syncUI() {
      const activeSplit = getSplit();
      simpleBtn.classList.toggle('active', !activeSplit);
      splitBtn.classList.toggle('active', activeSplit);
      splitBox.classList.toggle('hidden', !activeSplit);
      posRow.classList.toggle('hidden', activeSplit);
      start2Input.required = activeSplit;
      end2Input.required = activeSplit;
      renderColorPicker(color2Container, getColor2() || getColor1(), setColor2);
    }

    simpleBtn.addEventListener('click', () => {
      setSplit(false);
      if (getPos() === 'split') {
        const inferred = inferPositionFromStart(startInput.value);
        setPos(inferred);
        setSegmentedValue(posGroup, inferred);
      }
      syncUI();
    });

    splitBtn.addEventListener('click', () => {
      setSplit(true);
      if (!getColor2()) setColor2(getColor1());
      syncUI();
    });

    sameColorBtn.addEventListener('click', () => {
      setColor2(getColor1());
      renderColorPicker(color2Container, getColor1(), setColor2);
    });

    return { start2Input, end2Input, syncUI };
  }

  function renderWeekdayHeaders() {
    const row = document.querySelector('.weekdays-row');
    if (!row) return;
    const labels = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
    row.innerHTML = '';
    labels.forEach((label, idx) => {
      const span = document.createElement('span');
      span.textContent = label;
      if (idx === 0 || idx === 6) span.className = 'weekend';
      row.appendChild(span);
    });
  }

  function init() {
    loadData();
    splitControllers.shift = mountSplitControls({
      startInput: el.shiftStart,
      posGroup: el.shiftPosGroup,
      getSplit: () => state.shiftFormSplit,
      setSplit: (v) => { state.shiftFormSplit = v; },
      getColor1: () => state.shiftFormColor,
      getColor2: () => state.shiftFormColor2,
      setColor2: (c) => { state.shiftFormColor2 = c; },
      getPos: () => state.shiftFormPos,
      setPos: (p) => { state.shiftFormPos = p; }
    });
    splitControllers.oneoff = mountSplitControls({
      startInput: el.oneoffStart,
      posGroup: el.oneoffPosGroup,
      getSplit: () => state.oneoffSplit,
      setSplit: (v) => { state.oneoffSplit = v; },
      getColor1: () => state.oneoffColor,
      getColor2: () => state.oneoffColor2,
      setColor2: (c) => { state.oneoffColor2 = c; },
      getPos: () => state.oneoffPos,
      setPos: (p) => { state.oneoffPos = p; }
    });
    renderWeekdayHeaders();
    bindEvents();
    syncModeUI();
    renderCalendar();
  }

  init();
})();
