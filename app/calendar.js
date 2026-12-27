/* 左上角日历：可展开月历，点亮每日打卡完成情况 */
(function (global) {
  'use strict';

  var STYLE_ID = 'hajimi-calendar-style';
  var WEEKDAYS = ['日', '一', '二', '三', '四', '五', '六'];

  function injectStyle() {
    if (document.getElementById(STYLE_ID)) return;
    var style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = [
      '.cal-trigger { width: 56px; height: 62px; flex: 0 0 auto; padding: 0; border: 2px solid var(--pink-soft); border-radius: 16px; background: var(--white); box-shadow: var(--shadow); overflow: hidden; cursor: pointer; display: flex; flex-direction: column; align-items: center; color: var(--ink); transition: transform 0.15s ease; }',
      '.cal-trigger:hover { transform: translateY(-2px); }',
      '.cal-trigger .cal-cap { width: 100%; background: var(--pink); color: #fff; font-size: 10px; font-weight: 700; padding: 3px 0; text-align: center; letter-spacing: 0.5px; }',
      '.cal-trigger .cal-day { font-size: 25px; font-weight: 700; line-height: 1.15; margin-top: 5px; }',
      '.cal-trigger .cal-wk { font-size: 10px; color: var(--muted); }',
      '.cal-popover { position: fixed; z-index: 60; width: 286px; padding: 16px; border-radius: 20px; background: #fff; border: 2px solid var(--white); box-shadow: 0 16px 42px rgba(180,130,160,0.26); color: var(--ink); user-select: none; }',
      '.cal-popover[hidden] { display: none; }',
      '.cal-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 10px; }',
      '.cal-title { font-size: 15px; font-weight: 700; }',
      '.cal-nav { display: flex; gap: 6px; }',
      '.cal-nav button { width: 28px; height: 28px; border: none; border-radius: 8px; background: #fff0f5; color: var(--pink); font-size: 16px; line-height: 1; cursor: pointer; }',
      '.cal-nav button:hover { background: #ffe0ec; }',
      '.cal-grid { display: grid; grid-template-columns: repeat(7, 1fr); gap: 3px; text-align: center; }',
      '.cal-week { font-size: 11px; color: var(--muted); padding-bottom: 4px; }',
      '.cal-cell { position: relative; height: 34px; display: flex; flex-direction: column; align-items: center; justify-content: center; font-size: 12px; border-radius: 10px; cursor: default; }',
      '.cal-cell.empty { visibility: hidden; }',
      '.cal-cell.today { background: var(--pink); color: #fff; font-weight: 700; }',
      '.cal-cell.has-log { background: #fff0f5; color: var(--ink); font-weight: 600; }',
      '.cal-cell.has-log.more { background: #ffd6e5; }',
      '.cal-cell.today.has-log { background: var(--pink); color: #fff; }',
      '.cal-cell.selected { outline: 2px solid var(--pink); outline-offset: -2px; }',
      '.cal-cell .cal-dot { position: absolute; bottom: 3px; width: 4px; height: 4px; border-radius: 50%; background: var(--pink); }',
      '.cal-cell.today .cal-dot { background: #fff; }',
      '.cal-foot { margin-top: 10px; padding-top: 9px; border-top: 1px dashed #f3d9e4; font-size: 11px; color: var(--muted); display: flex; justify-content: space-between; align-items: center; gap: 8px; }',
      '.cal-foot strong { color: var(--pink); }',
      '.cal-today-btn { width: 100%; margin-top: 10px; padding: 7px; border: none; border-radius: 10px; background: #fff0f5; color: var(--pink); font: inherit; font-size: 12px; font-weight: 700; cursor: pointer; }',
      '.cal-today-btn:hover { background: #ffe0ec; }',
      '@media (max-width: 480px) { .cal-popover { width: 260px; } }'
    ].join('\n');
    document.head.appendChild(style);
  }

  function keyOf(year, month, day) {
    return year + '-' + String(month + 1).padStart(2, '0') + '-' + String(day).padStart(2, '0');
  }

  function mount(trigger, getHistory, onSelect) {
    injectStyle();
    var popover = document.createElement('div');
    popover.className = 'cal-popover';
    popover.hidden = true;
    document.body.appendChild(popover);

    var now = new Date();
    var viewYear = now.getFullYear();
    var viewMonth = now.getMonth();
    var selectedKey = keyOf(now.getFullYear(), now.getMonth(), now.getDate());

    function renderTrigger() {
      var d = new Date();
      trigger.innerHTML =
        '<div class="cal-cap">' + (d.getMonth() + 1) + '月</div>' +
        '<div class="cal-day">' + d.getDate() + '</div>' +
        '<div class="cal-wk">周' + WEEKDAYS[d.getDay()] + '</div>';
    }

    function countOf(key, history) {
      var arr = history && history[key];
      return Array.isArray(arr) ? arr.length : 0;
    }

    function renderPopover() {
      var history = getHistory() || {};
      var todayKey = keyOf(now.getFullYear(), now.getMonth(), now.getDate());
      var first = new Date(viewYear, viewMonth, 1);
      var startWeek = first.getDay();
      var daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

      var monthDone = 0;
      for (var d = 1; d <= daysInMonth; d++) {
        if (countOf(keyOf(viewYear, viewMonth, d), history) > 0) monthDone++;
      }

      var html = '<div class="cal-head">' +
        '<span class="cal-title">' + viewYear + '年' + (viewMonth + 1) + '月</span>' +
        '<div class="cal-nav">' +
          '<button type="button" data-cal="prev" aria-label="上个月">‹</button>' +
          '<button type="button" data-cal="next" aria-label="下个月">›</button>' +
        '</div></div><div class="cal-grid">';
      WEEKDAYS.forEach(function (w) { html += '<div class="cal-week">' + w + '</div>'; });
      for (var i = 0; i < startWeek; i++) html += '<div class="cal-cell empty"></div>';
      for (var day = 1; day <= daysInMonth; day++) {
        var key = keyOf(viewYear, viewMonth, day);
        var count = countOf(key, history);
        var cls = 'cal-cell';
        if (key === todayKey) cls += ' today';
        if (count > 0) cls += ' has-log' + (count >= 3 ? ' more' : '');
        if (key === selectedKey) cls += ' selected';
        html += '<div class="' + cls + '" data-key="' + key + '" title="' + key + (count ? ' · 完成 ' + count + ' 件' : '') + '">' +
          day + (count > 0 ? '<span class="cal-dot"></span>' : '') + '</div>';
      }
      var selCount = countOf(selectedKey, history);
      html += '</div><div class="cal-foot"><span>本月打卡 <strong>' + monthDone + '</strong> 天</span>' +
        '<span>' + (selCount ? selectedKey.slice(5) + ' 完成 ' + selCount + ' 件' : '点日期查看当天备忘 ✨') + '</span></div>';
      html += '<button type="button" class="cal-today-btn" data-cal="today">回到今天</button>';
      popover.innerHTML = html;
    }

    function position() {
      var r = trigger.getBoundingClientRect();
      var left = Math.max(8, Math.min(r.left, window.innerWidth - popover.offsetWidth - 8));
      var top = r.bottom + 10;
      popover.style.left = left + 'px';
      popover.style.top = top + 'px';
    }

    function open() {
      viewYear = now.getFullYear();
      viewMonth = now.getMonth();
      renderPopover();
      popover.hidden = false;
      position();
    }

    function close() { popover.hidden = true; }

    trigger.addEventListener('click', function (e) {
      e.stopPropagation();
      if (popover.hidden) open(); else close();
    });
    popover.addEventListener('click', function (e) {
      e.stopPropagation();
      var nav = e.target.closest('[data-cal]');
      if (nav) {
        var kind = nav.getAttribute('data-cal');
        if (kind === 'today') {
          var d = new Date();
          viewYear = d.getFullYear();
          viewMonth = d.getMonth();
          selectedKey = keyOf(viewYear, viewMonth, d.getDate());
          renderPopover();
          if (typeof onSelect === 'function') onSelect(selectedKey);
          close();
          return;
        }
        if (kind === 'prev') {
          viewMonth--;
          if (viewMonth < 0) { viewMonth = 11; viewYear--; }
        } else {
          viewMonth++;
          if (viewMonth > 11) { viewMonth = 0; viewYear++; }
        }
        renderPopover();
        return;
      }
      var cell = e.target.closest('[data-key]');
      if (cell) {
        selectedKey = cell.getAttribute('data-key');
        renderPopover();
        if (typeof onSelect === 'function') onSelect(selectedKey);
        close();
      }
    });
    document.addEventListener('click', function (e) {
      if (!popover.hidden && !popover.contains(e.target) && !trigger.contains(e.target)) close();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !popover.hidden) close();
    });

    renderTrigger();
    return {
      refresh: function () { renderTrigger(); if (!popover.hidden) renderPopover(); },
      setSelected: function (key) { selectedKey = key; },
      open: open,
      close: close
    };
  }

  global.HajimiCalendar = { mount: mount };
})(window);
