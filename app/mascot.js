/* 哈吉米萌宠形象：多角色皮肤 + 通用表情系统，Web 核心与 Windows 悬浮桌宠共用 */
(function (global) {
  'use strict';

  var STYLE_ID = 'hajimi-mascot-style';
  var LINES = [
    '哈吉米陪你一起呀～',
    '点一下，给今天加加油 ✨',
    '慢慢来，一件一件完成就好',
    '今天也要元气满满哦！',
    '辛苦啦，休息一下下吧 🫧',
    '我一直在旁边守着哟～',
    '完成一件就超棒啦！',
    '摸摸头会更有干劲～'
  ];

  // 主动关心用户的对话语录
  var CARES = [
    '今天过得好嘛？',
    '有没有好好喝水呀～',
    '忙归忙，别忘了伸个懒腰哦',
    '累的话就歇一会儿，我陪着你',
    '今天也有在认真生活吧，好厉害',
    '外面天气怎么样呀？',
    '有没有吃点点心补充能量～',
    '别太勉强自己哦，慢慢来就好',
    '眼睛累了吧，看看远处放松一下',
    '不管今天顺不顺利，我都陪着你 🫧',
    '再坚持一下下，完成就轻松啦',
    '记得抬头看看窗外的天空呀',
    '辛苦啦，给自己一点小奖励吧',
    '有件小事想提醒：记得深呼吸～',
    '一个人忙碌也没关系，我在呢',
    '今天的心情，是晴天还是多云呀？',
    '肩膀放松一点，别绷太紧哦',
    '谢谢你今天也这么努力呀 ✨'
  ];

  // 通用表情部件（所有角色共用）
  var FACE = {
    blush: function (c) {
      return '<ellipse cx="41" cy="70" rx="7" ry="4.5" fill="' + c.blush + '" opacity="0.65"/>' +
        '<ellipse cx="79" cy="70" rx="7" ry="4.5" fill="' + c.blush + '" opacity="0.65"/>';
    },
    eyes: function (c) {
      var e = c.eye || '#5b4b6b';
      return '<g class="hm-eye hm-eye-open">' +
        '<ellipse cx="48" cy="60" rx="4" ry="5.5" fill="' + e + '"/><circle cx="49.4" cy="58" r="1.5" fill="#fff"/>' +
        '<ellipse cx="72" cy="60" rx="4" ry="5.5" fill="' + e + '"/><circle cx="73.4" cy="58" r="1.5" fill="#fff"/>' +
        '</g>' +
        '<g class="hm-eye-happy">' +
        '<path d="M43 61 Q48 54 53 61" fill="none" stroke="' + e + '" stroke-width="2.8" stroke-linecap="round"/>' +
        '<path d="M67 61 Q72 54 77 61" fill="none" stroke="' + e + '" stroke-width="2.8" stroke-linecap="round"/>' +
        '</g>' +
        '<g class="hm-eye-wide">' +
        '<circle cx="48" cy="60" r="6" fill="' + e + '"/><circle cx="50" cy="57.6" r="2" fill="#fff"/>' +
        '<circle cx="72" cy="60" r="6" fill="' + e + '"/><circle cx="74" cy="57.6" r="2" fill="#fff"/>' +
        '</g>';
    },
    mouth: function () {
      return '<path class="hm-mouth-smile" d="M55 70 Q60 75 65 70" fill="none" stroke="#5b4b6b" stroke-width="2.2" stroke-linecap="round"/>' +
        '<path class="hm-mouth-open" d="M54 69 Q60 80 66 69 Z" fill="#ff8fab" stroke="#5b4b6b" stroke-width="1.6"/>' +
        '<ellipse cx="60" cy="66" rx="2.6" ry="1.8" fill="#ff8fab"/>';
    },
    extras: function () {
      return '<g class="hm-spark" fill="#ffb703">' +
        '<path d="M22 40 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2 Z"/>' +
        '<path d="M98 34 l1.6 4 4 1.6 -4 1.6 -1.6 4 -1.6 -4 -4 -1.6 4 -1.6 Z"/>' +
        '</g>' +
        '<text class="hm-alert-mark" x="96" y="34" font-size="22" font-weight="bold" fill="#ff5c8a">!</text>';
    }
  };

  // 身体部件：返回 { ears, face, decor, mouth } 的 SVG 片段
  var BODY = {
    // 基础圆润身体 + 脸
    base: function (c) {
      return '<ellipse cx="60" cy="98" rx="30" ry="24" fill="' + c.body + '" stroke="' + c.stroke + '" stroke-width="2.5"/>' +
        '<circle cx="42" cy="102" r="7" fill="' + c.paw + '" stroke="' + c.stroke + '" stroke-width="2"/>' +
        '<circle cx="78" cy="102" r="7" fill="' + c.paw + '" stroke="' + c.stroke + '" stroke-width="2"/>' +
        '<ellipse cx="60" cy="62" rx="34" ry="30" fill="' + c.face + '" stroke="' + c.stroke + '" stroke-width="2.5"/>';
    },
    // 通用双耳：long 长耳 / pointy 尖耳 / round 圆耳 / droop 垂耳 / tiny 小圆耳
    longEar: function (c) {
      return '<g class="hm-ear-l"><path d="M40 48 C28 28 26 8 36 6 C45 5 50 26 50 44 Z" fill="' + c.face + '" stroke="' + c.stroke + '" stroke-width="2.5"/>' +
        '<path d="M40 42 C33 28 32 14 37 13 C42 12 45 28 45 40 Z" fill="' + c.inner + '"/></g>' +
        '<g class="hm-ear-r"><path d="M80 48 C92 28 94 8 84 6 C75 5 70 26 70 44 Z" fill="' + c.face + '" stroke="' + c.stroke + '" stroke-width="2.5"/>' +
        '<path d="M80 42 C87 28 88 14 83 13 C78 12 75 28 75 40 Z" fill="' + c.inner + '"/></g>';
    },
    pointyEar: function (c) {
      return '<g class="hm-ear-l"><path d="M36 48 L32 16 L56 36 Z" fill="' + c.face + '" stroke="' + c.stroke + '" stroke-width="2.5" stroke-linejoin="round"/>' +
        '<path d="M39 42 L36 24 L50 37 Z" fill="' + c.inner + '"/></g>' +
        '<g class="hm-ear-r"><path d="M84 48 L88 16 L64 36 Z" fill="' + c.face + '" stroke="' + c.stroke + '" stroke-width="2.5" stroke-linejoin="round"/>' +
        '<path d="M81 42 L84 24 L70 37 Z" fill="' + c.inner + '"/></g>';
    },
    roundEar: function (c, r, x, y) {
      r = r || 13; x = x || 36; y = y || 38;
      return '<g class="hm-ear-l"><circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + c.face + '" stroke="' + c.stroke + '" stroke-width="2.5"/>' +
        '<circle cx="' + x + '" cy="' + y + '" r="' + (r * 0.54) + '" fill="' + c.inner + '"/></g>' +
        '<g class="hm-ear-r"><circle cx="' + (120 - x) + '" cy="' + y + '" r="' + r + '" fill="' + c.face + '" stroke="' + c.stroke + '" stroke-width="2.5"/>' +
        '<circle cx="' + (120 - x) + '" cy="' + y + '" r="' + (r * 0.54) + '" fill="' + c.inner + '"/></g>';
    },
    droopEar: function (c) {
      return '<g class="hm-ear-l"><ellipse cx="24" cy="64" rx="11" ry="20" transform="rotate(16 24 64)" fill="' + c.inner + '" stroke="' + c.stroke + '" stroke-width="2.5"/></g>' +
        '<g class="hm-ear-r"><ellipse cx="96" cy="64" rx="11" ry="20" transform="rotate(-16 96 64)" fill="' + c.inner + '" stroke="' + c.stroke + '" stroke-width="2.5"/></g>';
    },
    topTuft: function (c) {
      return '<g class="hm-ear-l"><path d="M53 34 Q48 18 58 22 Q61 12 67 22 Q75 18 69 34 Z" fill="' + c.face + '" stroke="' + c.stroke + '" stroke-width="2.2" stroke-linejoin="round"/></g>';
    }
  };

  // 角色专属配饰（在脸部之后、五官之前绘制）
  var DECOR = {
    whiskers: function (c) {
      return '<g stroke="' + c.stroke + '" stroke-width="1.8" stroke-linecap="round">' +
        '<path d="M30 66 L16 63"/><path d="M30 71 L16 73"/>' +
        '<path d="M90 66 L104 63"/><path d="M90 71 L104 73"/></g>';
    },
    pandaEye: function (c) {
      return '<ellipse cx="47" cy="60" rx="8.5" ry="10" fill="' + c.inner + '" transform="rotate(-18 47 60)"/>' +
        '<ellipse cx="73" cy="60" rx="8.5" ry="10" fill="' + c.inner + '" transform="rotate(18 73 60)"/>';
    },
    chickBeak: function () {
      return '<path d="M55 69 Q60 76 65 69 Z" fill="#ff9f43" stroke="#e07b22" stroke-width="1.2"/>';
    },
    tigerStripe: function (c) {
      return '<path d="M56 38 L60 44 L64 38" fill="none" stroke="' + c.stroke + '" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<path d="M31 54 L38 56" stroke="' + c.stroke + '" stroke-width="2.4" stroke-linecap="round"/>' +
        '<path d="M89 54 L82 56" stroke="' + c.stroke + '" stroke-width="2.4" stroke-linecap="round"/>';
    },
    oxHorn: function (c) {
      return '<path d="M36 38 C26 34 24 18 32 16 C38 15 42 28 44 36 Z" fill="' + c.horn + '" stroke="' + c.stroke + '" stroke-width="2" stroke-linejoin="round"/>' +
        '<path d="M84 38 C94 34 96 18 88 16 C82 15 78 28 76 36 Z" fill="' + c.horn + '" stroke="' + c.stroke + '" stroke-width="2" stroke-linejoin="round"/>';
    },
    oxNose: function (c) {
      return '<ellipse cx="60" cy="71" rx="11" ry="7" fill="' + c.inner + '" stroke="' + c.stroke + '" stroke-width="1.6"/>' +
        '<circle cx="56" cy="71" r="1.6" fill="' + c.stroke + '"/><circle cx="64" cy="71" r="1.6" fill="' + c.stroke + '"/>';
    },
    pigSnout: function (c) {
      return '<ellipse cx="60" cy="71" rx="12" ry="8" fill="' + c.inner + '" stroke="' + c.stroke + '" stroke-width="1.8"/>' +
        '<ellipse cx="56" cy="71" rx="2" ry="3" fill="' + c.stroke + '"/><ellipse cx="64" cy="71" rx="2" ry="3" fill="' + c.stroke + '"/>';
    },
    dogPatch: function (c) {
      return '<ellipse cx="43" cy="58" rx="10" ry="11" fill="' + c.inner + '" opacity="0.8"/>';
    },
    dogTongue: function () {
      return '<path d="M56 74 Q60 82 64 74 Z" fill="#ff8fab" stroke="#5b4b6b" stroke-width="1.4"/>';
    },
    mouseEar: function (c) {
      return '<g class="hm-ear-l"><circle cx="32" cy="40" r="15" fill="' + c.face + '" stroke="' + c.stroke + '" stroke-width="2.5"/>' +
        '<circle cx="32" cy="40" r="9" fill="' + c.inner + '"/></g>' +
        '<g class="hm-ear-r"><circle cx="88" cy="40" r="15" fill="' + c.face + '" stroke="' + c.stroke + '" stroke-width="2.5"/>' +
        '<circle cx="88" cy="40" r="9" fill="' + c.inner + '"/></g>';
    },
    dragonHorn: function (c) {
      return '<g class="hm-ear-l"><path d="M42 40 C38 22 32 14 24 10 C30 20 36 30 40 42 Z" fill="' + c.horn + '" stroke="' + c.stroke + '" stroke-width="2"/></g>' +
        '<g class="hm-ear-r"><path d="M78 40 C82 22 88 14 96 10 C90 20 84 30 80 42 Z" fill="' + c.horn + '" stroke="' + c.stroke + '" stroke-width="2"/></g>' +
        '<path d="M34 66 L22 62 M86 66 L98 62" stroke="' + c.stroke + '" stroke-width="2" stroke-linecap="round"/>';
    },
    snakeTongue: function () {
      return '<path d="M60 72 L60 80 M60 80 L56 84 M60 80 L64 84" stroke="#ff5c8a" stroke-width="2" stroke-linecap="round" fill="none"/>';
    },
    horseMane: function (c) {
      return '<path d="M50 36 Q48 22 60 24 Q64 16 72 24 Q78 22 78 36 Q60 30 50 36 Z" fill="' + c.inner + '" stroke="' + c.stroke + '" stroke-width="2" stroke-linejoin="round"/>';
    },
    sheepWool: function (c) {
      return '<path d="M36 46 Q34 32 46 34 Q52 24 60 32 Q68 24 74 34 Q86 32 84 46 Q60 38 36 46 Z" fill="#fffaf3" stroke="' + c.stroke + '" stroke-width="2"/>';
    },
    sheepHorn: function (c) {
      return '<g class="hm-ear-l"><path d="M34 40 C22 38 18 24 28 22 C34 21 36 28 30 30" fill="none" stroke="' + c.horn + '" stroke-width="6" stroke-linecap="round"/></g>' +
        '<g class="hm-ear-r"><path d="M86 40 C98 38 102 24 92 22 C86 21 84 28 90 30" fill="none" stroke="' + c.horn + '" stroke-width="6" stroke-linecap="round"/></g>';
    },
    monkeyFace: function (c) {
      return '<ellipse cx="60" cy="68" rx="22" ry="17" fill="' + c.inner + '"/>';
    },
    monkeyEar: function (c) {
      return '<g class="hm-ear-l"><circle cx="26" cy="54" r="11" fill="' + c.face + '" stroke="' + c.stroke + '" stroke-width="2.5"/>' +
        '<circle cx="26" cy="54" r="6" fill="' + c.inner + '"/></g>' +
        '<g class="hm-ear-r"><circle cx="94" cy="54" r="11" fill="' + c.face + '" stroke="' + c.stroke + '" stroke-width="2.5"/>' +
        '<circle cx="94" cy="54" r="6" fill="' + c.inner + '"/></g>';
    },
    foxEar: function (c) {
      return '<g class="hm-ear-l"><path d="M34 52 L24 12 L54 38 Z" fill="' + c.stroke + '" stroke="' + c.stroke + '" stroke-width="2.5" stroke-linejoin="round"/>' +
        '<path d="M36 44 L30 22 L48 38 Z" fill="' + c.inner + '"/></g>' +
        '<g class="hm-ear-r"><path d="M86 52 L96 12 L66 38 Z" fill="' + c.stroke + '" stroke="' + c.stroke + '" stroke-width="2.5" stroke-linejoin="round"/>' +
        '<path d="M84 44 L90 22 L72 38 Z" fill="' + c.inner + '"/></g>';
    },
    foxCheek: function (c) {
      return '<path d="M30 64 Q38 78 60 80 Q82 78 90 64 Q78 72 60 72 Q42 72 30 64 Z" fill="' + c.inner + '"/>';
    },
    penguinBelly: function (c) {
      return '<ellipse cx="60" cy="98" rx="24" ry="20" fill="#ffffff"/>';
    },
    penguinWing: function (c) {
      return '<g class="hm-ear-l"><ellipse cx="30" cy="96" rx="7" ry="16" transform="rotate(18 30 96)" fill="' + c.body + '" stroke="' + c.stroke + '" stroke-width="2"/></g>' +
        '<g class="hm-ear-r"><ellipse cx="90" cy="96" rx="7" ry="16" transform="rotate(-18 90 96)" fill="' + c.body + '" stroke="' + c.stroke + '" stroke-width="2"/></g>';
    },
    koalaNose: function (c) {
      return '<ellipse cx="60" cy="66" rx="6" ry="10" fill="' + c.stroke + '"/>';
    },
    unicornHorn: function (c) {
      return '<path d="M60 32 L55 6 L65 6 Z" fill="' + c.horn + '" stroke="' + c.stroke + '" stroke-width="2" stroke-linejoin="round"/>';
    },
    unicornMane: function () {
      return '<path d="M34 44 Q40 30 52 36 Q58 26 68 34 Q80 30 84 44" fill="none" stroke="#ff9ec7" stroke-width="5" stroke-linecap="round"/>';
    },
    frogEye: function (c) {
      return '<g class="hm-ear-l"><circle cx="42" cy="40" r="12" fill="' + c.face + '" stroke="' + c.stroke + '" stroke-width="2.5"/>' +
        '<circle cx="42" cy="40" r="7" fill="#fff"/><circle cx="42" cy="40" r="3.8" fill="' + c.eye + '"/></g>' +
        '<g class="hm-ear-r"><circle cx="78" cy="40" r="12" fill="' + c.face + '" stroke="' + c.stroke + '" stroke-width="2.5"/>' +
        '<circle cx="78" cy="40" r="7" fill="#fff"/><circle cx="78" cy="40" r="3.8" fill="' + c.eye + '"/></g>';
    },
    owlEar: function (c) {
      return '<g class="hm-ear-l"><path d="M32 46 L26 18 L50 36 Z" fill="' + c.body + '" stroke="' + c.stroke + '" stroke-width="2.5" stroke-linejoin="round"/></g>' +
        '<g class="hm-ear-r"><path d="M88 46 L94 18 L70 36 Z" fill="' + c.body + '" stroke="' + c.stroke + '" stroke-width="2.5" stroke-linejoin="round"/></g>';
    },
    owlBrow: function (c) {
      return '<path d="M41 50 Q48 45 55 50" fill="none" stroke="' + c.stroke + '" stroke-width="2.4" stroke-linecap="round"/>' +
        '<path d="M65 50 Q72 45 79 50" fill="none" stroke="' + c.stroke + '" stroke-width="2.4" stroke-linecap="round"/>';
    },
    dinoSpike: function (c) {
      return '<path d="M48 38 L54 26 L60 36 L66 24 L72 38 Z" fill="' + c.horn + '" stroke="' + c.stroke + '" stroke-width="2" stroke-linejoin="round"/>';
    },
    catStripe: function (c) {
      return '<path d="M52 36 L55 44 M60 34 L60 43 M68 36 L65 44" stroke="' + c.stroke + '" stroke-width="2.2" stroke-linecap="round" fill="none"/>';
    }
  };

  // 角色配置表：十二生肖 + 大众喜爱的萌宠
  var ROLES = [
    // —— 十二生肖 ——
    { id: 'mouse', name: '米粒鼠', emoji: '🐭', body: '#ece9f2', face: '#f7f5fb', stroke: '#b8b0c8', inner: '#ffd6e5', blush: '#ffb3c1', eye: '#4a4458', paw: '#fff',
      ears: 'mouseEar', decor: ['whiskers'], mouth: 'mouse' },
    { id: 'ox', name: '哞哞牛', emoji: '🐮', body: '#fff8ef', face: '#fff8ef', stroke: '#c9a98c', inner: '#f5d8c0', blush: '#f0a0a0', eye: '#4a3b32', paw: '#fff', horn: '#f0dcc0',
      ears: 'roundEar', decor: ['oxHorn', 'oxNose'], mouth: 'none' },
    { id: 'tiger', name: '小老虎', emoji: '🐯', body: '#ffe3b8', face: '#ffefd6', stroke: '#e0a458', inner: '#ffd0d0', blush: '#ff9e9e', eye: '#5b4028', paw: '#fff6e8',
      ears: 'roundEar', decor: ['tigerStripe', 'whiskers'] },
    { id: 'bunny', name: '哈吉米兔', emoji: '🐰', body: '#fffaf3', face: '#fffaf3', stroke: '#ffb3cc', inner: '#ffd6e5', blush: '#ffb3cc', eye: '#5b4b6b', paw: '#fff',
      ears: 'longEar', decor: [] },
    { id: 'dragon', name: '团子龙', emoji: '🐲', body: '#c8f0d8', face: '#dff9e8', stroke: '#6fc795', inner: '#ffe08a', blush: '#ffb3c1', eye: '#2f5a44', paw: '#e8fff0', horn: '#ffd166',
      ears: 'dragonHorn', decor: [] },
    { id: 'snake', name: '小青蛇', emoji: '🐍', body: '#d4f2c8', face: '#e6fadf', stroke: '#8ccf7a', inner: '#ffe08a', blush: '#ffb3c1', eye: '#3b5e34', paw: '#e8ffdf',
      ears: 'none', decor: ['snakeTongue'], mouth: 'none' },
    { id: 'horse', name: '哒哒马', emoji: '🐴', body: '#f7e2cc', face: '#fbeadd', stroke: '#c99a6b', inner: '#a8734f', blush: '#f0a0a0', eye: '#4a3528', paw: '#fff8ef',
      ears: 'pointyEar', decor: ['horseMane'] },
    { id: 'goat', name: '绵绵羊', emoji: '🐑', body: '#fffaf3', face: '#fffdf7', stroke: '#d8c8b0', inner: '#ffe0e6', blush: '#ffb3c1', eye: '#5b4b4b', paw: '#fff', horn: '#d9b382',
      ears: 'sheepHorn', decor: ['sheepWool'] },
    { id: 'monkey', name: '桃子猴', emoji: '🐵', body: '#d9b08c', face: '#e8c7a6', stroke: '#a87955', inner: '#ffe0c8', blush: '#ff9e9e', eye: '#4a3222', paw: '#ffe0c8',
      ears: 'monkeyEar', decor: ['monkeyFace'], mouth: 'none' },
    { id: 'chick', name: '啾啾鸡', emoji: '🐣', body: '#fff2a8', face: '#fff6c4', stroke: '#f0be3c', inner: '#ffe07a', blush: '#ff9a8b', eye: '#5b4b2b', paw: '#fff8d6',
      ears: 'topTuft', decor: ['chickBeak'], mouth: 'none' },
    { id: 'dog', name: '汪汪狗', emoji: '🐶', body: '#f5e6d3', face: '#fbf1e4', stroke: '#c9a27a', inner: '#d9ae82', blush: '#ffa8a8', eye: '#4a3528', paw: '#fff8ef',
      ears: 'droopEar', decor: ['dogPatch', 'dogTongue'] },
    { id: 'pig', name: '粉粉猪', emoji: '🐷', body: '#ffd6e2', face: '#ffe2eb', stroke: '#f2a6bf', inner: '#ffb6cc', blush: '#ff9eb5', eye: '#5b3b48', paw: '#fff0f5',
      ears: 'bigEar', decor: ['pigSnout'], mouth: 'none' },

    // —— 大众喜爱的萌宠 ——
    { id: 'cat', name: '奶糖猫', emoji: '🐱', body: '#fff4e8', face: '#fff8f0', stroke: '#f0b27a', inner: '#ffd6b0', blush: '#ffa8a8', eye: '#5b4b6b', paw: '#fff',
      ears: 'pointyEar', decor: ['catStripe', 'whiskers'] },
    { id: 'bear', name: '布丁熊', emoji: '🐻', body: '#f3dcc4', face: '#f8e7d4', stroke: '#c99a6b', inner: '#e6c09a', blush: '#f0a0a0', eye: '#5b4030', paw: '#fff8ef',
      ears: 'roundEar', decor: [] },
    { id: 'panda', name: '团团熊猫', emoji: '🐼', body: '#ffffff', face: '#ffffff', stroke: '#5b5b6b', inner: '#3d3d4d', blush: '#ffb3c1', eye: '#1f1f2b', paw: '#3d3d4d',
      ears: 'pandaEar', decor: ['pandaEye'] },
    { id: 'fox', name: '橘子狐', emoji: '🦊', body: '#ffdcb8', face: '#fff0df', stroke: '#e89b5a', inner: '#fff6ea', blush: '#ff9e9e', eye: '#5b3a28', paw: '#fff6ea',
      ears: 'foxEar', decor: ['foxCheek'], mouth: 'none' },
    { id: 'shiba', name: '柴犬君', emoji: '🐕', body: '#f2c48c', face: '#fff4e2', stroke: '#c98f52', inner: '#fff4e2', blush: '#ffa8a8', eye: '#4a3222', paw: '#fff6ea',
      ears: 'pointyEar', decor: ['dogPatch', 'whiskers'] },
    { id: 'penguin', name: '企鹅仔', emoji: '🐧', body: '#4a5a75', face: '#ffffff', stroke: '#34425a', inner: '#ffb74d', blush: '#ffb3c1', eye: '#1f2638', paw: '#ffb74d',
      ears: 'penguinWing', decor: ['penguinBelly', 'chickBeak'], mouth: 'none' },
    { id: 'hamster', name: '糯米仓鼠', emoji: '🐹', body: '#ffe8c8', face: '#fff6e8', stroke: '#d9b48c', inner: '#ffd0d8', blush: '#ff9ea8', eye: '#4a3528', paw: '#fff',
      ears: 'roundEarSmall', decor: ['whiskers'] },
    { id: 'koala', name: '瞌睡考拉', emoji: '🐨', body: '#d7dce3', face: '#eef1f5', stroke: '#9aa5b4', inner: '#c3cad4', blush: '#ffb3c1', eye: '#3d4552', paw: '#eef1f5',
      ears: 'koalaEar', decor: ['koalaNose'], mouth: 'none' },
    { id: 'unicorn', name: '星梦独角兽', emoji: '🦄', body: '#fff6fb', face: '#fff9fd', stroke: '#e0a6d0', inner: '#ffd6f0', blush: '#ffb3d9', eye: '#6b4b7a', paw: '#fff', horn: '#ffd166',
      ears: 'pointyEar', decor: ['unicornHorn', 'unicornMane'] },
    { id: 'frog', name: '呱呱蛙', emoji: '🐸', body: '#b8e6a8', face: '#d6f2c8', stroke: '#7ec471', inner: '#ffe08a', blush: '#ffb3c1', eye: '#2f5a34', paw: '#e2f7d8',
      ears: 'frogEye', decor: [], mouth: 'frog' },
    { id: 'owl', name: '咕咕鸮', emoji: '🦉', body: '#d9c3a5', face: '#f5ead9', stroke: '#a88966', inner: '#ffb74d', blush: '#ffb3c1', eye: '#4a3528', paw: '#ffb74d',
      ears: 'owlEar', decor: ['owlBrow', 'chickBeak'], mouth: 'none' },
    { id: 'dinosaur', name: '小恐龙', emoji: '🦖', body: '#b4e3b8', face: '#d2f0d4', stroke: '#6eb87a', inner: '#ffe08a', blush: '#ffb3c1', eye: '#2f5a3a', paw: '#e0f5e2', horn: '#8ad49a',
      ears: 'dinoSpike', decor: [] },
    { id: 'lion', name: '暖阳狮', emoji: '🦁', body: '#f7d9a8', face: '#fff0d6', stroke: '#d9a45c', inner: '#e8b878', blush: '#ff9e9e', eye: '#4a3528', paw: '#fff6e8',
      ears: 'roundEar', decor: ['lionMane', 'whiskers'] }
  ];

  // 补齐上面引用到的专属耳朵与配饰
  BODY.bigEar = function (c) {
    return '<g class="hm-ear-l"><path d="M34 46 C18 32 14 16 30 18 C42 20 46 36 46 44 Z" fill="' + c.face + '" stroke="' + c.stroke + '" stroke-width="2.5" stroke-linejoin="round"/>' +
      '<path d="M33 41 C24 32 22 24 30 25 C37 26 40 36 40 41 Z" fill="' + c.inner + '"/></g>' +
      '<g class="hm-ear-r"><path d="M86 46 C102 32 106 16 90 18 C78 20 74 36 74 44 Z" fill="' + c.face + '" stroke="' + c.stroke + '" stroke-width="2.5" stroke-linejoin="round"/>' +
      '<path d="M87 41 C96 32 98 24 90 25 C83 26 80 36 80 41 Z" fill="' + c.inner + '"/></g>';
  };
  BODY.pandaEar = function (c) { return BODY.roundEar.call(null, Object.assign({}, c, { face: c.inner, inner: c.inner }), 13, 36, 38); };
  BODY.koalaEar = function (c) { return BODY.roundEar.call(null, Object.assign({}, c, { face: c.inner, inner: '#ffd6e5' }), 16, 32, 40); };
  BODY.roundEarSmall = function (c) { return BODY.roundEar.call(null, c, 11, 36, 38); };
  BODY.none = function () { return ''; };
  BODY.mouseEar = DECOR.mouseEar;
  BODY.foxEar = DECOR.foxEar;
  BODY.penguinWing = DECOR.penguinWing;
  BODY.frogEye = DECOR.frogEye;
  BODY.owlEar = DECOR.owlEar;
  BODY.dinoSpike = DECOR.dinoSpike;
  BODY.dragonHorn = DECOR.dragonHorn;
  BODY.sheepHorn = DECOR.sheepHorn;
  BODY.monkeyEar = DECOR.monkeyEar;
  DECOR.lionMane = function (c) {
    return '<g fill="' + c.stroke + '" opacity="0.55">' +
      '<circle cx="36" cy="46" r="11"/><circle cx="84" cy="46" r="11"/>' +
      '<circle cx="42" cy="34" r="10"/><circle cx="78" cy="34" r="10"/>' +
      '<circle cx="60" cy="30" r="11"/></g>';
  };

  var CHARACTERS = {};
  ROLES.forEach(function (r) { CHARACTERS[r.id] = r; });

  function injectStyle() {
    if (document.getElementById(STYLE_ID)) return;
    var style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = [
      '.hm-mascot { position: relative; display: inline-block; width: 92px; height: 100px; cursor: pointer; user-select: none; -webkit-user-select: none; }',
      '.hm-mascot svg { width: 100%; height: 100%; display: block; overflow: visible; }',
      '.hm-mascot .hm-body { transform-origin: 60px 96px; animation: hm-breathe 2.8s ease-in-out infinite; }',
      '.hm-mascot .hm-ear-l { transform-origin: 42px 44px; animation: hm-ear-l 3.6s ease-in-out infinite; }',
      '.hm-mascot .hm-ear-r { transform-origin: 78px 44px; animation: hm-ear-r 3.6s ease-in-out infinite; }',
      '.hm-mascot .hm-eye { transform-origin: center; animation: hm-blink 4.2s infinite; }',
      '.hm-mascot .hm-spark { opacity: 0; }',
      '.hm-mascot.mood-cheer .hm-body { animation: hm-hop 0.7s ease-in-out infinite; }',
      '.hm-mascot.mood-cheer .hm-spark { opacity: 1; animation: hm-twinkle 1.2s ease-in-out infinite; }',
      '.hm-mascot.mood-cheer .hm-eye-open { display: none; }',
      '.hm-mascot.mood-cheer .hm-eye-happy { display: inline; }',
      '.hm-mascot.mood-cheer .hm-mouth-smile { display: none; }',
      '.hm-mascot.mood-cheer .hm-mouth-open { display: inline; }',
      '.hm-mascot.mood-alert .hm-eye-open { display: none; }',
      '.hm-mascot.mood-alert .hm-eye-wide { display: inline; }',
      '.hm-mascot.mood-alert .hm-body { animation: hm-shake 0.45s ease-in-out infinite; }',
      '.hm-mascot.mood-alert .hm-alert-mark { display: inline; }',
      '.hm-mascot .hm-eye-happy, .hm-mascot .hm-eye-wide, .hm-mascot .hm-mouth-open, .hm-mascot .hm-alert-mark { display: none; }',
      '.hm-mascot.hm-poke .hm-body { animation: hm-hop 0.45s ease; }',
      '@keyframes hm-breathe { 0%,100% { transform: translateY(0) scaleY(1); } 50% { transform: translateY(-2px) scaleY(1.03); } }',
      '@keyframes hm-ear-l { 0%,100% { transform: rotate(0deg); } 50% { transform: rotate(-5deg); } }',
      '@keyframes hm-ear-r { 0%,100% { transform: rotate(0deg); } 50% { transform: rotate(5deg); } }',
      '@keyframes hm-blink { 0%,92%,100% { transform: scaleY(1); } 95% { transform: scaleY(0.1); } }',
      '@keyframes hm-hop { 0%,100% { transform: translateY(0); } 40% { transform: translateY(-11px) rotate(-2deg); } 70% { transform: translateY(-3px) rotate(2deg); } }',
      '@keyframes hm-shake { 0%,100% { transform: rotate(0); } 25% { transform: rotate(-6deg); } 75% { transform: rotate(6deg); } }',
      '@keyframes hm-twinkle { 0%,100% { opacity: 0.3; transform: scale(0.85); } 50% { opacity: 1; transform: scale(1.15); } }',
      '.hm-bubble { position: absolute; left: 50%; bottom: calc(100% + 6px); transform: translateX(-50%); white-space: nowrap; padding: 6px 11px; border-radius: 12px; background: #fff; color: #5b4b6b; font-size: 12px; box-shadow: 0 6px 18px rgba(180,130,160,0.22); border: 1px solid #ffd6e5; pointer-events: none; opacity: 0; transition: opacity 0.2s ease; z-index: 5; }',
      '.hm-bubble::after { content: ""; position: absolute; left: 50%; top: 100%; transform: translateX(-50%); border: 6px solid transparent; border-top-color: #fff; }',
      '.hm-bubble.show { opacity: 1; }'
    ].join('\n');
    document.head.appendChild(style);
  }

  function svg(petId, mood) {
    var c = CHARACTERS[petId] || CHARACTERS.bunny;
    var earFn = BODY[c.ears] || BODY.roundEar;
    var ears = earFn(c);
    var decor = (c.decor || []).map(function (k) {
      return DECOR[k] ? DECOR[k](c) : '';
    }).join('');
    var mouth;
    if (c.mouth === 'none') mouth = '';
    else if (c.mouth === 'mouse') mouth = '<circle cx="60" cy="68" r="3" fill="#ff9eb5"/><path d="M56 74 Q60 77 64 74" fill="none" stroke="#5b4b6b" stroke-width="1.8" stroke-linecap="round"/>';
    else if (c.mouth === 'frog') mouth = '<path d="M45 70 Q60 82 75 70" fill="none" stroke="#5b4b6b" stroke-width="2.4" stroke-linecap="round"/>';
    else mouth = FACE.mouth();

    return '<svg viewBox="0 0 120 130" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
      '<g class="hm-body">' +
        ears +
        BODY.base(c) +
        decor +
        FACE.blush(c) +
        FACE.eyes(c) +
        mouth +
        FACE.extras() +
      '</g>' +
    '</svg>';
  }

  function moodFor(done, total) {
    if (!total) return 'idle';
    if (done >= total) return 'cheer';
    return 'idle';
  }

  function create(container, options) {
    options = options || {};
    injectStyle();
    var bubbleEl = null;
    var bubbleTimer = null;
    var pokeTimer = null;
    var currentMood = 'idle';
    var currentPet = CHARACTERS[options.pet] ? options.pet : 'bunny';

    container.classList.add('hm-mascot');

    function setMood(mood) {
      currentMood = mood || 'idle';
      container.classList.remove('mood-idle', 'mood-cheer', 'mood-alert');
      container.classList.add('mood-' + currentMood);
    }

    function render() {
      container.innerHTML = svg(currentPet, currentMood) + '<div class="hm-bubble"></div>';
      bubbleEl = container.querySelector('.hm-bubble');
    }

    function setPet(petId) {
      if (!CHARACTERS[petId] || petId === currentPet) return;
      currentPet = petId;
      render();
      setMood(currentMood);
    }

    function say(text, duration) {
      if (!bubbleEl) return;
      bubbleEl.textContent = text;
      bubbleEl.classList.add('show');
      clearTimeout(bubbleTimer);
      bubbleTimer = setTimeout(function () {
        bubbleEl.classList.remove('show');
      }, duration || 2600);
    }

    function poke() {
      container.classList.remove('hm-poke');
      void container.offsetWidth;
      container.classList.add('hm-poke');
      clearTimeout(pokeTimer);
      pokeTimer = setTimeout(function () { container.classList.remove('hm-poke'); }, 500);
      say(LINES[Math.floor(Math.random() * LINES.length)]);
    }

    render();
    setMood(options.mood || 'idle');
    container.addEventListener('click', function () {
      poke();
      if (typeof options.onPoke === 'function') options.onPoke();
    });

    return {
      setMood: setMood,
      setPet: setPet,
      say: say,
      poke: poke,
      getMood: function () { return currentMood; },
      getPet: function () { return currentPet; },
      svg: svg
    };
  }

  var lastCare = -1;
  function pickCare() {
    if (!CARES.length) return '';
    var idx = Math.floor(Math.random() * CARES.length);
    if (idx === lastCare) idx = (idx + 1) % CARES.length;
    lastCare = idx;
    return CARES[idx];
  }

  global.HajimiMascot = {
    create: create,
    svg: svg,
    moodFor: moodFor,
    lines: LINES,
    cares: CARES,
    pickCare: pickCare,
    characters: CHARACTERS,
    list: function () {
      return ROLES.map(function (r) {
        return { id: r.id, name: r.name, emoji: r.emoji };
      });
    },
    injectStyle: injectStyle
  };
})(window);
