/* 背景游走小桌宠：利用页面四周空白区域自由漫步 */
(function (global) {
  'use strict';

  var STYLE_ID = 'hajimi-roam-style';
  var CHIRPS = ['喵~', '啾啾!', '今天也要元气满满~', '陪你一起呀', '摸摸头~', '咻咻~', '加油哦!', '憩一会儿~'];

  function injectStyle() {
    if (document.getElementById(STYLE_ID)) return;
    var style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = [
      '.hm-roam-layer { position: fixed; inset: 0; z-index: 0; overflow: hidden; pointer-events: none; }',
      '.hm-roamer { position: fixed; left: 0; top: 0; width: 54px; height: 60px; pointer-events: auto; cursor: pointer; will-change: transform; }',
      '.hm-roamer .hm-bob { width: 100%; height: 100%; }',
      '.hm-roamer .hm-dir { width: 100%; height: 100%; transition: transform 0.18s ease; }',
      '.hm-roamer.dir-left .hm-dir { transform: scaleX(-1); }',
      '.hm-roamer.walking .hm-bob .hm-body { animation: hm-roam-step 0.34s ease-in-out infinite; }',
      '.hm-roamer .hm-shadow { position: absolute; bottom: 1px; left: 50%; width: 30px; height: 7px; transform: translateX(-50%); border-radius: 50%; background: rgba(180,130,160,0.18); pointer-events: none; }',
      '.hm-roamer.hm-hop .hm-dir { animation: hm-roam-hop 0.45s ease; }',
      '.hm-roamer .hm-bubble { position: absolute; left: 50%; bottom: calc(100% + 2px); transform: translateX(-50%); white-space: nowrap; padding: 4px 9px; border-radius: 10px; background: #fff; color: #5b4b6b; font-size: 11px; border: 1px solid #ffd6e5; box-shadow: 0 4px 12px rgba(180,130,160,0.2); pointer-events: none; opacity: 0; transition: opacity 0.2s ease; }',
      '.hm-roamer .hm-bubble.show { opacity: 1; }',
      '@keyframes hm-roam-step { 0%,100% { transform: translateY(0) rotate(-3deg); } 50% { transform: translateY(-4px) rotate(3deg); } }',
      '@keyframes hm-roam-hop { 0%,100% { transform: translateY(0); } 40% { transform: translateY(-12px) scale(1.05); } }',
      '@media (max-width: 720px) { .hm-roamer { width: 44px; height: 50px; } }'
    ].join('\n');
    document.head.appendChild(style);
  }

  function pickZone(appRect, vw, vh, size) {
    var zones = [];
    function add(x1, y1, x2, y2) {
      if (x2 - x1 >= size + 12 && y2 - y1 >= size + 12) {
        zones.push({ x1: x1, y1: y1, x2: x2, y2: y2, w: x2 - x1, h: y2 - y1 });
      }
    }
    if (appRect) {
      add(0, 0, appRect.left - 6, vh);                 // 左侧空白
      add(appRect.right + 6, 0, vw, vh);               // 右侧空白
      add(0, appRect.bottom + 6, vw, vh);              // 下方空白
      add(0, 0, vw, appRect.top - 6);                  // 上方空白
    }
    if (!zones.length) add(0, 0, vw, vh);              // 窄屏退化为整屏
    var total = zones.reduce(function (s, z) { return s + z.w * z.h; }, 0);
    var r = Math.random() * total;
    for (var i = 0; i < zones.length; i++) {
      r -= zones[i].w * zones[i].h;
      if (r <= 0) return zones[i];
    }
    return zones[zones.length - 1];
  }

  function start(options) {
    options = options || {};
    if (!global.HajimiMascot) return null;
    injectStyle();

    var layer = document.getElementById('petYard');
    if (!layer) {
      layer = document.createElement('div');
      layer.id = 'petYard';
      layer.className = 'hm-roam-layer';
      document.body.insertBefore(layer, document.body.firstChild);
    }
    layer.innerHTML = '';

    var characters = global.HajimiMascot.list().slice();
    // 洗牌，让游走的小家伙尽量不重样
    for (var s = characters.length - 1; s > 0; s--) {
      var j = Math.floor(Math.random() * (s + 1));
      var tmp = characters[s]; characters[s] = characters[j]; characters[j] = tmp;
    }
    var count = options.count || (window.innerWidth < 720 ? 3 : 7);
    var size = window.innerWidth < 720 ? 44 : 54;
    var pets = [];

    for (var i = 0; i < count; i++) {
      var character = characters[i % characters.length];
      var el = document.createElement('div');
      el.className = 'hm-roamer';
      el.setAttribute('data-pet', character.id);
      el.innerHTML =
        '<div class="hm-bubble"></div>' +
        '<div class="hm-dir"><div class="hm-bob hm-mascot">' + global.HajimiMascot.svg(character.id, 'idle') + '</div></div>' +
        '<div class="hm-shadow"></div>';
      layer.appendChild(el);

      var app = document.querySelector('.app');
      var appRect = app ? app.getBoundingClientRect() : null;
      var zone = pickZone(appRect, window.innerWidth, window.innerHeight, size);
      var pet = {
        el: el,
        bubble: el.querySelector('.hm-bubble'),
        x: zone.x1 + Math.random() * Math.max(0, zone.x2 - zone.x1 - size),
        y: zone.y1 + Math.random() * Math.max(0, zone.y2 - zone.y1 - size),
        tx: 0, ty: 0,
        speed: 26 + Math.random() * 28,
        pause: Math.random() * 1.5,
        dir: Math.random() < 0.5 ? -1 : 1,
        bubbleTimer: null,
        hopTimer: null
      };
      chooseTarget(pet);
      pets.push(pet);
    }

    function chooseTarget(pet, preferBlank) {
      var vw = window.innerWidth;
      var vh = window.innerHeight;
      var app = document.querySelector('.app');
      var appRect = app ? app.getBoundingClientRect() : null;
      var zone = preferBlank !== false
        ? pickZone(appRect, vw, vh, size)
        : { x1: 0, y1: 0, x2: vw, y2: vh };
      pet.tx = Math.min(Math.max(zone.x1, 0), Math.max(0, vw - size))
        + Math.random() * Math.max(0, Math.min(zone.x2, vw - size) - Math.min(Math.max(zone.x1, 0), Math.max(0, vw - size)));
      pet.ty = Math.min(Math.max(zone.y1, 0), Math.max(0, vh - size))
        + Math.random() * Math.max(0, Math.min(zone.y2, vh - size) - Math.min(Math.max(zone.y1, 0), Math.max(0, vh - size)));
    }

    function setDir(pet, dir) {
      if (dir === pet.dir) return;
      pet.dir = dir;
      pet.el.classList.toggle('dir-left', dir < 0);
    }

    function react(pet) {
      pet.el.classList.remove('hm-hop');
      void pet.el.offsetWidth;
      pet.el.classList.add('hm-hop');
      clearTimeout(pet.hopTimer);
      pet.hopTimer = setTimeout(function () { pet.el.classList.remove('hm-hop'); }, 480);
      pet.bubble.textContent = CHIRPS[Math.floor(Math.random() * CHIRPS.length)];
      pet.bubble.classList.add('show');
      clearTimeout(pet.bubbleTimer);
      pet.bubbleTimer = setTimeout(function () { pet.bubble.classList.remove('show'); }, 1800);
      pet.pause = 1.4;
      chooseTarget(pet, false);
    }

    pets.forEach(function (pet) {
      pet.el.addEventListener('click', function () { react(pet); });
    });

    function speakCare(pet) {
      if (!global.HajimiMascot || !global.HajimiMascot.pickCare) return;
      var modal = document.getElementById('remindModal');
      if (modal && !modal.hidden) return; // 提醒弹窗时不打扰
      pet.bubble.textContent = global.HajimiMascot.pickCare();
      pet.bubble.classList.add('show');
      clearTimeout(pet.bubbleTimer);
      pet.bubbleTimer = setTimeout(function () { pet.bubble.classList.remove('show'); }, 3600);
    }

    // 每只小桌宠用自己的定时器主动关心，避免同时开口太吵
    function scheduleCare(pet) {
      var wait = 25000 + Math.random() * 45000;
      pet.careTimer = setTimeout(function () {
        speakCare(pet);
        scheduleCare(pet);
      }, wait);
    }
    pets.forEach(scheduleCare);

    var last = performance.now();
    function frame(now) {
      var dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      var vw = window.innerWidth;
      var vh = window.innerHeight;
      pets.forEach(function (pet) {
        if (pet.pause > 0) {
          pet.pause -= dt;
          pet.el.classList.remove('walking');
          return;
        }
        var dx = pet.tx - pet.x;
        var dy = pet.ty - pet.y;
        var dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 4) {
          pet.pause = 0.4 + Math.random() * 2.2;
          pet.el.classList.remove('walking');
          chooseTarget(pet);
          return;
        }
        var step = Math.min(dist, pet.speed * dt);
        pet.x += dx / dist * step;
        pet.y += dy / dist * step;
        // 垂直移动为主时保留原朝向，水平移动则转向
        if (Math.abs(dx) > 6) setDir(pet, dx >= 0 ? 1 : -1);
        pet.el.classList.add('walking');
        pet.el.style.transform = 'translate3d(' + pet.x.toFixed(1) + 'px,' + pet.y.toFixed(1) + 'px,0)';
      });
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);

    window.addEventListener('resize', function () {
      pets.forEach(function (pet) {
        pet.x = Math.min(pet.x, Math.max(0, window.innerWidth - size));
        pet.y = Math.min(pet.y, Math.max(0, window.innerHeight - size));
        chooseTarget(pet);
      });
    });

    return { pets: pets };
  }

  global.HajimiRoam = { start: start };
})(window);
