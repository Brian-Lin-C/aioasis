/* =========================================================
 * 我在修仙界送外卖 — 引擎
 * 纯前端 · localStorage 存档（键名前缀 cultexpress_）
 * v2.0：多结果摇号 + 因果链 + 气运/道心 + 灵眸改版 + 命名
 *       + 境界试炼 + 配送史册 + 彩蛋 + 实时 UI
 * v2.1：门派悬赏 + 五星连击 + 事件冷却防重复 + 因果标记清理
 *       + 10 个新事件 + App 式视口布局 + buff 实时计时
 * v2.2：配送神通（灵力/冷却）+ 路线选择 + 天机轮换 + 传奇分层
 *       + 行为标签/人脉/流派接口预埋 + 决策密度统计
 * v2.3：情报型事件（灵眸揭示）+ 人格影响事件池 + 失败剧情 + NPC 人脉基础版
 * v2.4：流派被动神通（9 大流派落地）+ 流派播报 + 路线偏好画像
 * v2.4.1：新手引导五步任务链 + 开局欢迎剧情 + 玩法说明 + 情境提示
 * v2.4.2：三档难度（清闲/标准/修罗）+ 高境界餐损加压 + 修罗道成就
 * v2.4.3：修复事件耗时符号反转（仙鹤引路等 7 处省时结果曾重置行程）；
 *       神速对进行中配送实时生效；buff 倒计时每 tick 刷新
 * ========================================================= */
(function () {
  'use strict';

  var KEY = 'cultexpress_save_v1';
  var $ = function (s) { return document.querySelector(s); };
  var rnd = function (a, b) { return a + Math.floor(Math.random() * (b - a + 1)); };
  var pick = function (arr) { return arr[Math.floor(Math.random() * arr.length)]; };
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };

  /* ---------------- 纯代码合成古风音效（零外部音频文件） ---------------- */
  var SFX = (function () {
    var ctx = null;
    var enabled = true;
    try { enabled = localStorage.getItem('cultexpress_sound') !== 'off'; } catch (e) {}
    function ac() {
      if (!enabled) return null;
      try {
        var AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        if (!ctx) ctx = new AC();
        if (ctx && ctx.state === 'suspended' && ctx.resume) ctx.resume();
        return ctx;
      } catch (e) { return null; }
    }
    function beep(freq, dur, type, vol, delay, endFreq) {
      var c = ac(); if (!c) return;
      try {
        var t = c.currentTime + (delay || 0);
        var o = c.createOscillator(), g = c.createGain();
        o.type = type || 'sine';
        o.frequency.setValueAtTime(freq, t);
        if (endFreq) o.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), t + dur);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(vol || 0.06, t + 0.008);
        g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        o.connect(g); g.connect(c.destination);
        o.start(t); o.stop(t + dur + 0.03);
      } catch (e) {}
    }
    function noise(dur, vol, freq) {
      var c = ac(); if (!c || !c.createBuffer) return;
      try {
        var len = Math.max(1, Math.floor(c.sampleRate * dur));
        var buf = c.createBuffer(1, len, c.sampleRate);
        var d = buf.getChannelData(0);
        for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 1.5);
        var src = c.createBufferSource(); src.buffer = buf;
        var f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq || 1600; f.Q.value = 1.2;
        var g = c.createGain(); g.gain.value = vol || 0.05;
        src.connect(f); f.connect(g); g.connect(c.destination);
        src.start();
      } catch (e) {}
    }
    return {
      isOn: function () { return enabled; },
      setOn: function (v) {
        enabled = !!v;
        try { localStorage.setItem('cultexpress_sound', enabled ? 'on' : 'off'); } catch (e) {}
        syncSoundButtons();
      },
      toggle: function () { this.setOn(!enabled); if (enabled) this.wood(); return enabled; },
      paper: function () { noise(0.07, 0.05, 1900); },
      click: function () { beep(880, 0.05, 'triangle', 0.035); },
      flip: function () { for (var i = 0; i < 3; i++) beep(1300 + i * 180, 0.045, 'triangle', 0.04, i * 0.065); },
      coin: function (streak) {
        var base = 1150 * Math.pow(1.059, Math.min(streak || 0, 10));
        beep(base, 0.2, 'sine', 0.07, 0);
        beep(base * 1.5, 0.26, 'sine', 0.05, 0.065);
      },
      wood: function () { beep(520, 0.15, 'sine', 0.075, 0, 410); beep(1040, 0.06, 'sine', 0.03, 0); },
      bad: function () { beep(170, 0.32, 'triangle', 0.08, 0, 78); noise(0.16, 0.04, 380); },
    };
  })();

  function syncSoundButtons() {
    var on = SFX.isOn();
    var b1 = document.getElementById('btnQuickSound');
    if (b1) { b1.textContent = on ? '音效·开' : '音效·关'; if (on) b1.classList.remove('off'); else b1.classList.add('off'); }
    var b2 = document.getElementById('btnSound');
    if (b2) b2.textContent = on ? '古风音效：开启中（点击关闭）' : '古风音效：已关闭（点击开启）';
  }

  /* ---------------- 全局宣纸 Tooltip ---------------- */
  (function () {
    var tipEl = null, activeTarget = null;
    function ensure() { tipEl = document.getElementById('tooltip'); return tipEl; }
    function place(x, y) {
      if (!tipEl) return;
      var w = tipEl.offsetWidth || 240, h = tipEl.offsetHeight || 80;
      var lx = x + 14, ly = y + 14;
      if (lx + w > window.innerWidth - 8) lx = Math.max(8, x - w - 14);
      if (ly + h > window.innerHeight - 8) ly = Math.max(8, y - h - 14);
      tipEl.style.left = lx + 'px'; tipEl.style.top = ly + 'px';
    }
    document.addEventListener('pointerover', function (e) {
      var t = e.target && e.target.closest ? e.target.closest('[data-tip]') : null;
      if (!t) return;
      var txt = t.getAttribute('data-tip');
      if (!txt) return;
      var el = ensure(); if (!el) return;
      activeTarget = t;
      el.innerHTML = '<div class="tip-body">' + txt + '</div>';
      el.classList.remove('hidden');
      place(e.clientX || 0, e.clientY || 0);
    });
    document.addEventListener('pointermove', function (e) {
      if (tipEl && activeTarget && !tipEl.classList.contains('hidden')) place(e.clientX || 0, e.clientY || 0);
    });
    document.addEventListener('pointerout', function (e) {
      if (!activeTarget) return;
      var to = e.relatedTarget;
      if (to && activeTarget.contains && activeTarget.contains(to)) return;
      if (tipEl) tipEl.classList.add('hidden');
      activeTarget = null;
    });
    document.addEventListener('click', function () {
      if (tipEl) tipEl.classList.add('hidden');
      activeTarget = null;
    }, true);
  })();

  /* ---------------- 快速打字机（<=220ms 快速书写，点击立即全显） ---------------- */
  var typeTimer = null;
  function stopType(fullText) {
    if (typeTimer) { clearInterval(typeTimer); typeTimer = null; }
    var mt = document.getElementById('modalText');
    if (mt) {
      if (fullText !== undefined) mt.textContent = fullText;
      mt.classList.remove('typing');
      mt.onclick = null;
    }
  }
  function typeText(mt, text) {
    stopType();
    if (!text) { mt.textContent = ''; return; }
    var total = text.length;
    var dur = Math.min(220, Math.max(60, total * 0.8));
    var elapsed = 0, lastLen = 0;
    mt.classList.add('typing');
    mt.onclick = function () { stopType(text); };
    typeTimer = setInterval(function () {
      elapsed += 20;
      var ratio = Math.min(1, elapsed / dur);
      var n = Math.floor(ratio * total);
      if (n > lastLen) { mt.textContent = text.slice(0, n); lastLen = n; }
      if (ratio >= 1) stopType(text);
    }, 20);
  }

  /* ---------------- 状态 ---------------- */
  function freshState(run, legacySpeed, achievements, endings) {
    return {
      stones: 30, merit: 0,
      good: 0, bad: 0, fiveStar: 0, total: 0,
      goodStreak: 0, badStreak: 0,
      exp: 0,
      luck: 50, resolve: 30,
      mount: 0,
      box: { warm: 0, seal: 0, space: 0 },
      arts: { shenfa: 0, hutu: 0, shenshi: 0, guixi: 0, dianjin: 0 },
      riders: 0, dispatch: 0,
      buffs: { speedUntil: 0, safeNext: 0 },
      flags: {},
      artsOwned: [],
      quests: [],
      personality: { kindness: 0, adventure: 0, business: 0, cautious: 0 }, // v2.2 预埋：行为标签
      relationships: {}, // v2.2 预埋：NPC 关系网（{ npcId: { level, trust, flags:[] } }）
      achievements: achievements || [],
      endings: endings || [],
      run: run || 1,
      legacySpeed: legacySpeed || 0,
      meditating: false,
    };
  }

  var S = freshState();
  var META = { marks: 0, talents: {}, name: '', history: [] }; // 跨轮回永久数据
  var orders = [];
  var delivery = null;
  var modalOpen = false;
  var activeTab = 'orders';
  var lastSeenSave = 0;
  var riderAcc = 0;
  var butterflyAt = Infinity;
  var rivalLineAt = Infinity;
  var pendingWrath = false;
  var statAcc = 0;
  var lastStones = null;

  /* ---------------- 存档 ---------------- */
  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify({ v: 1, s: S, meta: META, orders: orders, lastSeen: Date.now() }));
    } catch (e) { /* 隐私模式下静默失败 */ }
  }
  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return false;
      var data = JSON.parse(raw);
      if (!data || !data.s) return false;
      S = Object.assign(freshState(), data.s);
      S.box = Object.assign({ warm: 0, seal: 0, space: 0 }, data.s.box);
      S.arts = Object.assign({ shenfa: 0, hutu: 0, shenshi: 0, guixi: 0, dianjin: 0 }, data.s.arts);
      S.buffs = Object.assign({ speedUntil: 0, safeNext: 0 }, data.s.buffs);
      S.flags = data.s.flags || {};
      S.artsOwned = data.s.artsOwned || [];
      S.personality = Object.assign({ kindness: 0, adventure: 0, business: 0, cautious: 0 }, data.s.personality);
      S.relationships = data.s.relationships || {};
      META = Object.assign({ marks: 0, talents: {}, name: '', history: [] }, data.meta);
      META.talents = META.talents || {};
      META.history = Array.isArray(META.history) ? META.history : [];
      orders = Array.isArray(data.orders) ? data.orders : [];
      lastSeenSave = data.lastSeen || 0;
      return true;
    } catch (e) { return false; }
  }

  /* ---------------- 派生数值 ---------------- */
  function tLv(id) { return META.talents[id] || 0; }
  function rawLevel() {
    var lv = 1;
    for (var i = 0; i < DATA.LEVELS.length; i++) {
      if (S.exp >= DATA.LEVELS[i].exp) lv = i + 1;
    }
    return lv;
  }
  function level() {
    var lv = rawLevel();
    DATA.TRIALS.forEach(function (t) {
      if (lv >= t.gate && !S.flags['trial' + t.gate]) lv = t.gate - 1;
    });
    return lv;
  }
  function pendingGate() {
    var raw = rawLevel(), lv = level();
    return raw > lv ? lv + 1 : null;
  }
  function levelTitle() { return DATA.LEVELS[level() - 1].title; }
  function displayName() { return META.name || '你'; }
  function speed() {
    var v = DATA.MOUNTS[S.mount].spd * (1 + 0.12 * S.arts.shenfa) * (1 + S.legacySpeed) * (1 + 0.05 * tLv('feet'));
    if (hasBuild('铁壁快送流')) v *= 1.05;
    if (Date.now() < S.buffs.speedUntil) v *= 2;
    return v;
  }
  function timeMul() { return 1 + 0.12 * S.arts.guixi; }
  function payMul() { return (1 + 0.08 * S.box.space) * (1 + 0.02 * S.achievements.length); }
  function goodRate() {
    var rated = S.good + S.bad;
    return rated === 0 ? null : Math.round(S.good / rated * 100);
  }
  function unlockedAreas() {
    var lv = level();
    return DATA.AREAS.map(function (a, i) { return i; }).filter(function (i) {
      return DATA.AREAS[i].lv <= lv;
    });
  }
  function home() { if (!S.flags.home) S.flags.home = {}; return S.flags.home; }
  function homeLv(id) { return home()[id] || 0; }
  function maxMana() { return (homeLv('spring') >= 3 ? 130 : 100) + Math.round(20 * artLv('yangjian')); }
  function riderInterval() { return homeLv('shelf') >= 3 ? 34 : DATA.RIDERS.interval; }
  function offlineCapSec() { return (homeLv('shelf') >= 3 ? 12 : 8) * 3600; }
  function flagLv() { return S.flags.flagLv || 0; }
  function flagCost() { return Math.round(350 * Math.pow(1.5, flagLv())); }
  function orderSlots() { return 3 + tLv('eye') + (homeLv('shelf') >= 1 ? 1 : 0); }
  function regulars() { return S.flags.regulars || {}; }
  function regularCount() {
    var n = 0, rg = regulars();
    Object.keys(rg).forEach(function (k) { if (rg[k].good >= 3) n++; });
    return n;
  }
  function dodgeChance() {
    var bonus = (S.flags.lotusDodges || 0) > 0 ? 15 : 0;
    return clamp(85 - 20 * (S.flags.dodges || 0) + 5 * (S.arts.shenshi - 1) + bonus, 20, 95);
  }

  /* ---------------- 天机（修仙历 · 每 12 分钟轮换，突破境界立即易天） ---------------- */
  var WEATHER_PERIOD = 12 * 60 * 1000;
  function weatherWindow() { return Math.floor(Date.now() / WEATHER_PERIOD) + (S.flags.weatherShift || 0); }
  function weatherNextInSec() {
    var t = Date.now();
    return Math.max(1, Math.ceil(((Math.floor(t / WEATHER_PERIOD) + 1) * WEATHER_PERIOD - t) / 1000));
  }
  function currentWeather() {
    var w = weatherWindow();
    return DATA.WEATHERS[Math.abs(w * 7 + 3) % DATA.WEATHERS.length];
  }
  function foodTrait(foodName) {
    var list = DATA.FOOD_TRAITS || [];
    for (var i = 0; i < list.length; i++) {
      var keys = list[i].keys;
      for (var j = 0; j < keys.length; j++) {
        if (foodName.indexOf(keys[j]) >= 0) return list[i];
      }
    }
    return null;
  }
  function routeDef(id) {
    return DATA.ROUTES.find(function (r) { return r.id === id; });
  }
  function routeStats(route) {
    var w = currentWeather();
    var m = (w.mods && w.mods[route.id]) || {};
    var evtMul = route.event * (m.event || 1);
    // 铁牛护航：结识后魔修峡谷事件密度 -30%
    if (route.id === 'canyon' && relOf('biao').trust >= 1) evtMul *= 0.7;
    if (route.id === 'canyon' && relOf('demon').trust >= 10) evtMul *= 0.5;
    var timeMulR = route.time * (m.time || 1);
    // 天涯信使流：全路线耗时 -8%
    if (hasBuild('天涯信使流')) timeMulR *= 0.92;
    return {
      time: timeMulR,
      event: evtMul,
      pay: route.pay * (m.pay || 1),
      boosted: !!w.mods[route.id],
    };
  }
  function skillCost(sk) {
    var c = sk.cost;
    if (sk.id === 'dunying' && currentWeather().id === 'mist') c = Math.ceil(c / 2);
    if (sk.id === 'zhenshi' && hasBuild('金瞳铁壁流')) c -= 10;
    if (sk.id === 'yufeng' && hasBuild('赏金急脚流')) c -= 5;
    return Math.max(5, c);
  }
  function skillCd(sk) {
    var cd = sk.cd;
    if (sk.id === 'yufeng' && hasBuild('风行剑送流')) cd -= 3;
    if (sk.id === 'dunying' && hasBuild('洞玄静观流')) cd -= 10;
    return Math.max(5, cd);
  }
  function hasBuild(name) {
    var b = computeBuild();
    return !!(b && b.name === name);
  }
  /* ---------------- 难度（v2.4.2） ---------------- */
  function difficulty() {
    var id = S.flags.difficulty || 'easy';
    return DATA.DIFFICULTIES.find(function (d) { return d.id === id; }) || DATA.DIFFICULTIES[0];
  }
  function setDifficulty(id) {
    var d = DATA.DIFFICULTIES.find(function (x) { return x.id === id; });
    if (!d || (S.flags.difficulty || 'easy') === id) return;
    S.flags.difficulty = id;
    log(d.ico + ' 难度切换为「' + d.name + '」：' + d.desc, 'l-gold');
    toast(d.ico + ' 难度 · ' + d.name);
    save(); render();
  }

  /* ---------------- 行为标签 / 流派（v2.2 预埋接口） ---------------- */
  function bumpPersonality(key, n) {
    if (!S.personality) S.personality = { kindness: 0, adventure: 0, business: 0, cautious: 0 };
    S.personality[key] = (S.personality[key] || 0) + (n || 1);
  }
  function personalityTotal() {
    var p = S.personality || {};
    return (p.kindness || 0) + (p.adventure || 0) + (p.business || 0) + (p.cautious || 0);
  }
  function computeBuild() {
    // 取功法最高的两门（均 ≥2 层）查流派表；人格冒险值高时偏好「天涯信使流」
    var entries = Object.keys(S.arts).map(function (k) { return [k, S.arts[k]]; })
      .sort(function (a, b) { return b[1] - a[1]; });
    if (entries.length < 2 || entries[1][1] < 2) return null;
    var pair = [entries[0][0], entries[1][0]];
    var build = DATA.BUILDS.find(function (b) {
      return pair.indexOf(b.need[0]) >= 0 && pair.indexOf(b.need[1]) >= 0;
    });
    if (build && (S.personality.adventure || 0) >= 15 && S.arts.shenfa >= 3) {
      var alt = DATA.BUILDS.find(function (b) { return b.name === '天涯信使流'; });
      if (alt) return alt;
    }
    return build || null;
  }
  function countDecision() { S.flags.decisions = (S.flags.decisions || 0) + 1; }

  /* ---------------- 新手引导（v2.4.1） ---------------- */
  function guideStep() { return S.flags.guideStep || 0; }
  function guideDone() { return guideStep() >= DATA.GUIDES.length; }
  function guideAdvance(id) {
    if (guideDone()) return;
    var g = DATA.GUIDES[guideStep()];
    if (!g || g.id !== id) return;
    S.flags.guideStep = guideStep() + 1;
    var rw = [];
    if (g.reward.stones) { S.stones += g.reward.stones; rw.push(g.reward.stones + ' 灵石'); }
    if (g.reward.merit) { S.merit += g.reward.merit; rw.push(g.reward.merit + ' 功德'); }
    log('🎓 新手引导「' + g.name + '」完成！奖励 ' + rw.join(' + '), 'l-gold');
    toast('🎓 ' + g.name + ' · 奖励 ' + rw.join(' + '));
    pushHistory('🎓 完成新手引导「' + g.name + '」');
    if (guideDone()) {
      unlockAch('guide');
      log('🎓 新手引导全部完成！你已是一名合格的修仙骑手——流派、人脉、轮回……更大的世界等着你。', 'l-gold');
    }
  }
  function guideHtml() {
    if (guideDone()) return '';
    var g = DATA.GUIDES[guideStep()];
    var rw = [];
    if (g.reward.stones) rw.push(g.reward.stones + ' 灵石');
    if (g.reward.merit) rw.push(g.reward.merit + ' 功德');
    return '<div class="order special guide-order"><span class="o-seal">引</span><div class="o-head"><span class="o-name">新手引导 (' + (guideStep() + 1) + '/' + DATA.GUIDES.length + ') · ' + g.name + '</span>' +
      '<span class="o-area">奖励 ' + rw.join(' + ') + '</span></div>' +
      '<div class="o-body small">' + g.desc + '</div><div class="o-note">' + g.hint + '</div></div>';
  }
  function showWelcome() {
    var choices = DATA.DIFFICULTIES.map(function (d) {
      return {
        t: d.ico + ' ' + d.name,
        hint: d.desc,
        run: function () {
          S.flags.difficulty = d.id;
          log(d.ico + ' 你踏上了「' + d.name + '」之道：' + d.desc + '（设置页可随时更换）', 'l-gold');
          closeModal(); save(); render();
        },
      };
    });
    openModal('🌩️ 黄袍加身',
      '一道天雷把你劈进了修仙界。回家的日子遥遥无期，饭总得吃——\n好在你还有一门手艺：送外卖。\n\n核心循环一句话：接单 → 择路 → 应对途中变故 → 拿好评 → 赚灵石与功德 → 买坐骑、修功法 → 送更远更危险的单。\n\n跟着顶部「新手引导」五步走，每步都有奖励。\n\n上路之前，选择你的修行之道（之后可随时更换）：',
      choices);
  }
  function showHelp() {
    openModal('📖 玩法说明',
      '【目标】送单赚灵石、攒功德，提升境界，解锁更远的区域，最终达成结局（还乡/外卖帝国/功德飞升/隐藏结局）。结局后可轮回，保留成就并获得传承。\n\n' +
      '【接单】每次 3 张订单符任选：看报酬、时限、预计耗时。预计标红说明大概率超时，超时就别想好评了。\n' +
      '【择路】官道稳、山径快、峡谷险而多金；天机（天象）每 8 小时轮换，会改变各路线数值。\n' +
      '【变故】途中会触发事件：抉择影响餐品完整度与耗时，完整度决定星级。选项灰字是后果提示；修灵眸可看内幕、可消耗道心绕路。\n' +
      '【神通】配送中可放技能：御风诀冲刺、镇食诀保餐、遁影诀暗中观察。耗灵力（自动回复）、有冷却。\n' +
      '【养成】灵石买坐骑/外卖箱/骑手小弟（自动送单、离线也跑）；功德修功法，两门 2 层悟出流派神通。\n' +
      '【资源】气运影响随机事件好坏；道心是灵眸的燃料；好评/打坐回复道心，差评扣减。三连差评遭天谴⚡。\n' +
      '【难度】清闲/标准/修罗三档（设置页随时切换）：难度越高，时限越紧、餐损越快、变故越多、天谴越狠，但报酬也越高。\n' +
      '【其他】门派悬赏每天换着花样发奖；熟客报酬 +30%；骑手榜上压着燕十三就是榜一。',
      [{ t: '明白了', run: function () { closeModal(); render(); } }]);
  }

  /* ---------------- NPC 人脉 ---------------- */
  function npcDef(id) { return DATA.NPCS.find(function (n) { return n.id === id; }); }
  function relOf(id) { return S.relationships[id] || { trust: 0 }; }
  function npcLevel(npc, trust) {
    var lv = 0;
    npc.tiers.forEach(function (t) { if (trust >= t) lv++; });
    return lv;
  }
  function gainTrust(id, n) {
    var npc = npcDef(id);
    if (!npc) return;
    var rel = S.relationships[id] || { trust: 0 };
    var before = npcLevel(npc, rel.trust);
    rel.trust = Math.max(0, rel.trust + n);
    S.relationships[id] = rel;
    var after = npcLevel(npc, rel.trust);
    if (after > before) {
      log('🤝 ' + npc.name + '（' + npc.title + '）好感升至 ' + rel.trust + '：' + npc.perks[after - 1], 'l-gold');
      toast('🤝 ' + npc.name + ' 关系升温');
      pushHistory('🤝 与' + npc.name + '的关系更进一步（好感 ' + rel.trust + '）');
      if (id === 'pill' && after >= 1) {
        S.flags.pillBuff = (S.flags.pillBuff || 0) + 1;
        log('💊 温九塞给你一枚回春丹：下一单餐损减半。', 'l-gold');
      }
    }
  }

  /* ---------------- 门派悬赏（滚动任务） ---------------- */
  function questDef(id) {
    return DATA.QUESTS.find(function (d) { return d.id === id; });
  }
  function ensureQuests() {
    if (!Array.isArray(S.quests)) S.quests = [];
    S.quests = S.quests.filter(function (q) { return questDef(q.id); });
    var lv = level();
    var pool = DATA.QUESTS.filter(function (d) {
      return (!d.minLv || d.minLv <= lv) && !S.quests.some(function (q) { return q.id === d.id; });
    });
    while (S.quests.length < 3 && pool.length) {
      var d = pick(pool);
      pool = pool.filter(function (x) { return x !== d; });
      S.quests.push({ id: d.id, prog: 0 });
    }
  }
  function questProgress(key, n, absolute) {
    ensureQuests();
    var changed = false;
    S.quests.forEach(function (q) {
      var d = questDef(q.id);
      if (!d || d.key !== key || q.prog >= d.target) return;
      q.prog = absolute ? Math.max(q.prog, Math.min(d.target, n)) : Math.min(d.target, q.prog + (n || 1));
      if (q.prog >= d.target) {
        changed = true;
        var rw = d.reward || {};
        if (rw.ds) S.stones += rw.ds;
        if (rw.dm) S.merit += rw.dm;
        if (rw.dl) S.luck = clamp(S.luck + rw.dl, 0, 100);
        if (rw.dr) S.resolve = clamp(S.resolve + rw.dr, 0, 100);
        S.flags.questsDone = (S.flags.questsDone || 0) + 1;
        log('📜 悬赏完成「' + d.name + '」：灵石 +' + (rw.ds || 0) + '、功德 +' + (rw.dm || 0) + '！', 'l-gold');
        toast('📜 悬赏完成 · ' + d.name);
        pushHistory('📜 完成门派悬赏「' + d.name + '」');
        if (S.flags.questsDone >= 10) unlockAch('quest10');
      }
    });
    // 三张全部完成 → 全勤奖 + 换新一批
    if (S.quests.length === 3 && S.quests.every(function (q) {
      var d = questDef(q.id);
      return d && q.prog >= d.target;
    })) {
      S.quests = [];
      S.stones += 50;
      changed = true;
      log('📜 三张悬赏全部完成！门派发了 50 灵石全勤奖，新悬赏已贴出。', 'l-gold');
      ensureQuests();
    }
    if (changed) { save(); if (activeTab === 'orders' && !delivery) renderOrders(); }
  }

  /* ---------------- 骑手自动化 ---------------- */
  function riderCost() { return Math.round(DATA.RIDERS.baseCost * Math.pow(DATA.RIDERS.costMul, S.riders)); }
  function autoArea() { return Math.min(1 + S.dispatch, DATA.AREAS.length - 1); }
  function autoRouteMul() { var r = S.flags.autoRoute || 0; return r === 1 ? 1.2 : r === 2 ? 0.85 : 1.0; }
  function autoPay() {
    var a = DATA.AREAS[autoArea()];
    var eff = autoArea() <= 1 ? DATA.RIDERS.efficiency : DATA.DISPATCH[autoArea() - 2].eff;
    return Math.max(1, Math.round((a.payMin + a.payMax) / 2 * eff * (1 + 0.06 * flagLv()) * autoRouteMul()));
  }
  function completeAutoOrders(n) {
    if (n <= 0) return;
    var gain = autoPay() * n;
    var prev = S.flags.autoOrders || 0;
    S.stones += gain;
    S.flags.autoOrders = prev + n;
    // 放置反哺：代送单也能让东家涨经验与功德
    S.exp += n * 2;
    // 商路材料产出：民生线每6单1灵果；探秘线每4单1灵草或灵泉；贡品线不带材料
    var ar = S.flags.autoRoute || 0;
    if (ar === 0) {
      S.flags.fruitAcc = (S.flags.fruitAcc || 0) + n;
      while (S.flags.fruitAcc >= 6) { S.flags.fruitAcc -= 6; matsBag().fruit += 1; }
    } else if (ar === 2) {
      S.flags.matExpAcc = (S.flags.matExpAcc || 0) + n;
      while (S.flags.matExpAcc >= 4) { S.flags.matExpAcc -= 4; matsBag()[Math.random() < 0.5 ? 'herb' : 'water'] += 1; }
    }
    S.flags.autoMeritAcc = (S.flags.autoMeritAcc || 0) + n;
    var gotMerit = 0;
    while (S.flags.autoMeritAcc >= 8) { S.flags.autoMeritAcc -= 8; S.merit += 1; gotMerit++; }
    if (Math.floor(prev / 25) < Math.floor(S.flags.autoOrders / 25)) {
      log('🐣 小弟们已累计代送 ' + S.flags.autoOrders + ' 单（最近 +' + gain + ' 灵石，带队经验功德亦有所进）。', 'l-sys');
    }
    var lvB = S.flags.lastLevel || 1, lvA = level();
    if (lvA > lvB) {
      S.flags.lastLevel = lvA;
      log('🎉 带队有方！你在小弟们的奔波中受益良多，境界水到渠成突破至「' + DATA.LEVELS[lvA - 1].title + '」（试炼见订单页）！', 'l-gold');
    }
  }

  /* ---------------- 宿敌榜 ---------------- */
  function rivalScore() { return Math.floor(S.flags.rivalScore || 0); }
  function playerScore() {
    return S.total * 2 + (S.flags.autoOrders || 0) + S.fiveStar * 3 + Math.floor(S.merit / 10);
  }

  /* ---------------- 日志 / 提示 ---------------- */
  function log(msg, cls) {
    var el = $('#log');
    var line = document.createElement('div');
    if (cls) line.className = cls;
    line.textContent = msg;
    el.appendChild(line);
    while (el.children.length > 120) el.removeChild(el.firstChild);
    el.scrollTop = el.scrollHeight;
  }
  var toastTimer = null;
  function toast(msg) {
    var t = $('#toast');
    t.textContent = msg;
    t.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.add('hidden'); }, 2600);
  }
  function pushHistory(txt) {
    META.history.unshift(txt);
    META.history = META.history.slice(0, 40);
  }

  /* ---------------- 成就 ---------------- */
  function unlockAch(id) {
    if (S.achievements.indexOf(id) >= 0) return;
    var a = DATA.ACHIEVEMENTS.find(function (x) { return x.id === id; });
    if (!a) return;
    S.achievements.push(id);
    toast('成就解锁 · ' + a.name);
    log('🏅 成就「' + a.name + '」达成！', 'l-gold');
    save();
  }
  function checkAchievements() {
    if (S.total >= 1) unlockAch('first');
    if (S.total >= 50) unlockAch('orders50');
    if (S.total >= 200) unlockAch('orders200');
    if (S.fiveStar >= 30) unlockAch('five30');
    if (S.goodStreak >= 10) unlockAch('streak10');
    if (S.mount >= DATA.MOUNTS.length - 1) unlockAch('allmounts');
    if (S.merit >= 500) unlockAch('merit500');
    if (S.stones >= 5000) unlockAch('rich');
    if ((S.flags.demonServed || 0) >= 1) unlockAch('demon1');
    if (S.riders >= 1) unlockAch('hire1');
    if ((S.flags.butterflies || 0) >= 5) unlockAch('butterfly5');
    if (regularCount() >= 3) unlockAch('regular3');
    if (S.flags.trial4 || S.flags.trial6 || S.flags.trial8) unlockAch('trialpass');
  }

  /* ---------------- 订单生成 ---------------- */
  function baseTime(order) { return 10 + DATA.AREAS[order.area].dist * 10; }

  function genOrder(forceSpecial) {
    var lv = level();
    var avail = unlockedAreas();
    var weights = avail.map(function (i) { return 1 + i * 1.2; });
    var sum = weights.reduce(function (a, b) { return a + b; }, 0);
    var r = Math.random() * sum, areaIdx = avail[0];
    for (var i = 0; i < avail.length; i++) {
      r -= weights[i];
      if (r <= 0) { areaIdx = avail[i]; break; }
    }
    var area = DATA.AREAS[areaIdx];

    var sp = null;
    for (var j = 0; j < DATA.SPECIALS.length; j++) {
      var cand = DATA.SPECIALS[j];
      if (lv >= cand.minLv && cand.areas.indexOf(areaIdx) >= 0 && Math.random() < cand.chance) { sp = cand; break; }
    }
    if (forceSpecial) sp = forceSpecial;

    var customer;
    var npcId = null;
    if (!sp && Math.random() < (homeLv('teaRoom') >= 3 ? 0.12 : 0.06)) {
      // 招牌 NPC 亲自下单
      var cands = DATA.NPCS.filter(function (n) {
        return (n.id === 'sword' || n.id === 'pill') && DATA.AREAS[n.area].lv <= lv;
      });
      if (cands.length) {
        var npc = pick(cands);
        customer = npc.name;
        npcId = npc.id;
      }
    }
    // 铁牛结拜：镖局联营单（好感 6）
    var biaoLian = false;
    if (!sp && !npcId && relOf('biao').trust >= 6 && Math.random() < 0.2) {
      biaoLian = true;
    }
    if (sp && sp.customer) {
      customer = sp.customer;
    } else if (!customer) {
      var pool = [];
      DATA.CUSTOMERS.forEach(function (row, idx) {
        if (idx === areaIdx) for (var k = 1; k < row.length; k++) pool.push(row[k]);
      });
      customer = pick(pool);
    }

    var pay = rnd(area.payMin, area.payMax) * (sp ? sp.payMul : 1) * (biaoLian ? 1.4 : 1);
    var demonFavor = false;
    if (!sp && !biaoLian && areaIdx === 4 && relOf('demon').trust >= 3 && Math.random() < 0.25) {
      demonFavor = true;
      pay *= 1.5;
    }
    var limit = Math.ceil((10 + area.dist * 10) * (1.15 + Math.random() * 0.4) * difficulty().limitMul * (sp ? sp.timeMul : 1));

    var rg = regulars()[customer];
    var isRegular = !!(rg && rg.good >= 3);
    if (isRegular) pay *= 1.3;
    // 剑修急单：沈孤鸿好感 3+ 后他的单报酬 ×1.8、时限 ×0.8
    var swordRush = npcId === 'sword' && relOf('sword').trust >= 3;
    if (swordRush) {
      pay *= 1.8;
      limit = Math.ceil(limit * 0.8);
    }

    return {
      id: Date.now() + '_' + Math.random().toString(36).slice(2, 7),
      customer: customer,
      food: pick(DATA.FOODS),
      area: areaIdx,
      pay: Math.round(pay),
      limit: limit,
      special: sp ? sp.id : (biaoLian ? 'biaolian' : demonFavor ? 'demonfavor' : null),
      npc: npcId,
      regular: isRegular,
      note: sp ? sp.note : biaoLian ? '铁牛镖局联营单：兄弟照应，凶险减少、报酬 +40%。' : demonFavor ? '魔尊赏脸单：魔宫点名让你跑这一趟，报酬 ×1.5。' : (swordRush ? '🗡️ 剑修急单：报酬 ×1.8，时限更紧，师兄等着练剑前用膳。' : npcId ? '🤝 招牌人物的单：好评可提升你们的关系。' : isRegular ? '❤️ 熟客单：报酬 +30%，送达必有小费。' : null),
    };
  }

  function makeTrialOrder(gate) {
    var tr = DATA.TRIALS.find(function (t) { return t.gate === gate; });
    var area = DATA.AREAS[tr.area];
    return {
      id: 'trial_' + gate + '_' + Date.now(),
      customer: tr.customer,
      food: tr.food,
      area: tr.area,
      pay: Math.round((area.payMin + area.payMax) / 2 * 1.5),
      limit: Math.ceil((10 + area.dist * 10) * 1.5),
      special: 'trial',
      trial: gate,
      regular: false,
      note: '⚔️ ' + tr.title + '：' + tr.desc + '。好评送达即完成试炼，可突破至「' + DATA.LEVELS[gate - 1].title + '」！',
    };
  }

  function refillOrders() {
    var gate = pendingGate();
    while (orders.length < orderSlots()) orders.push(genOrder());
    if (gate) {
      var exist = null;
      orders.forEach(function (o) { if (o.trial) exist = o; });
      if (exist) {
        orders = orders.filter(function (o) { return o !== exist; });
      } else {
        exist = makeTrialOrder(gate);
      }
      orders.unshift(exist);
    }
    save();
  }

  /* ---------------- 配送流程 ---------------- */
  function startOrder(id) {
    if (delivery) return;
    var order = orders.find(function (o) { return o.id === id; });
    if (!order) return;
    var w = currentWeather();
    var choices = DATA.ROUTES.map(function (route) {
      var st = routeStats(route);
      var est = Math.ceil(baseTime(order) * st.time / speed());
      var risky = est > order.limit * timeMul();
      return {
        t: route.ico + ' ' + route.name + (st.boosted ? ' ✨' : ''),
        hint: route.desc + ' 预计 ' + est + 's' + (risky ? '（可能超时！）' : '') +
          ' · 事件密度 ×' + st.event.toFixed(1) + ' · 报酬 ×' + st.pay.toFixed(2),
        run: function () { closeModal(); beginDelivery(id, route.id); },
      };
    });
    choices.push({ t: '再想想', hint: '不着急，货比三家', run: closeModal });
    openModal('🗺️ 择路而行', '给「' + order.customer + '」送「' + order.food + '」（' + DATA.AREAS[order.area].name + '，时限 ' + Math.ceil(order.limit * timeMul()) + 's）\n\n当前天机：' + w.ico + ' ' + w.name + '——' + w.desc, choices);
  }

  function beginDelivery(id, routeId) {
    if (delivery) return;
    var idx = -1, order = null;
    if (String(id).indexOf('adv_') === 0) {
      order = getAdventureOrder(String(id).slice(4));
      if (!order) return;
      S.flags.adventure = null; // 奇遇冷却在选路线后按罗盘加成本一并计算
    } else {
      idx = orders.findIndex(function (o) { return o.id === id; });
      if (idx < 0) return;
      order = orders.splice(idx, 1)[0];
    }
    order.limit = Math.ceil(order.limit * timeMul());
    if ((S.flags.biguBuff || 0) > 0) {
      order.limit = Math.ceil(order.limit * 1.2);
      S.flags.biguBuff--;
      log('服下温九的辟谷丹：腹内暖暖，本单时限延长 20%！', 'l-good');
    }
    var route = routeDef(routeId) || DATA.ROUTES[0];
    var st = routeStats(route);
    if (order.chain && artLv('pangu') > 0) order.pay = Math.round(order.pay * (1 + 0.2 * artLv('pangu')));
    if (route.id !== 'road' && artLv('mazhang') > 0) order.pay = Math.round(order.pay * (1 + 0.03 * artLv('mazhang')));
    if (route.id !== 'road' && thoughtDone('bold')) order.pay = Math.round(order.pay * 1.12);
    if (thoughtDone('biz')) order.pay = Math.round(order.pay * 1.08);
    order.pay = Math.max(1, Math.round(order.pay * st.pay));
    var ft = foodTrait(order.food);
    if (ft) {
      if (ft.id === 'soup' && route.id === 'road') order.pay = Math.round(order.pay * 1.08);
      if (ft.id === 'spicy' && order.area >= 3) order.pay = Math.round(order.pay * 1.12);
    }
    if (order.chain) S.flags.adventureCd = Date.now() + (artLv('pangu') > 0 ? 75000 : 150000);
    var biaoOn = (S.flags.biaoEscort || 0) > 0;
    if (biaoOn) S.flags.biaoEscort--;

    var expect = baseTime(order) * st.time / speed();
    if (route.id !== 'road' && artLv('mazhang') > 0) expect = Math.max(3, expect * Math.max(0.5, 1 - 0.05 * artLv('mazhang')));
    if ((S.flags.brewStorm || 0) > 0) { expect = expect * 0.88; S.flags.brewStorm--; }
    var baseEvt = order.area <= 1 ? rnd(0, 1) : order.area <= 2 ? rnd(1, 2) : rnd(1, 3);
    var nEvt = clamp(Math.round(baseEvt * st.event * difficulty().eventMul), 0, 4);
    if (order.special === 'biaolian') nEvt = Math.max(0, nEvt - 1);
    if (order.chain && nEvt < 1) nEvt = 1;
    var fracs = [];
    for (var i = 0; i < nEvt; i++) fracs.push(0.18 + Math.random() * 0.64);
    fracs.sort(function (a, b) { return a - b; });
    if (order.chain && fracs.length) fracs[0] = 0.12 + Math.random() * 0.08;

    var safeMode = S.buffs.safeNext > 0;
    S.buffs.safeNext = 0;
    var initShield = false;
    if ((S.flags.prayShield || 0) > 0) { S.flags.prayShield--; initShield = true; }
    if ((S.flags.brewWake || 0) > 0) { S.flags.brewWake--; initShield = true; }
    if ((S.flags.springShieldNext || 0) > 0 && !initShield) { S.flags.springShieldNext--; initShield = true; }
    var pill = (S.flags.pillBuff || 0) > 0;
    if (pill) S.flags.pillBuff--;
    var iceOn = (S.flags.brewIce || 0) > 0;
    if (iceOn) S.flags.brewIce--;

    delivery = {
      order: order,
      route: route.id,
      start: Date.now(),
      speedAtStart: speed(),
      paused: 0,
      pauseStart: 0,
      expect: expect,
      integrity: 100,
      events: fracs,
      fired: 0,
      eventHurtMul: (1 - 0.2 * S.box.seal) * (pill ? 0.5 : 1),
      safeMode: safeMode,
      pill: pill,
      ice: iceOn,
      mana: 100,
      cds: {},
      yufengUntil: 0,
      shield: initShield,
      stealth: false,
      biaoEscort: biaoOn,
      foresight: false,
      chain: order.chain || null,
      chainNext: order.chain ? 's1' : null,
    };
    S.meditating = false;
    bumpPersonality(route.pers, 1);
    var ru = S.flags.routeUse || {};
    ru[route.id] = (ru[route.id] || 0) + 1;
    S.flags.routeUse = ru;
    countDecision();
    if (!S.flags.tipFirst) {
      S.flags.tipFirst = 1;
      log('💡 第一单上路：顶部进度条走完即送达；途中会跳出变故弹窗，抉择影响餐品完整度与耗时。配送暂停于弹窗期间，放心慢慢选。', 'l-sys');
    }
    guideAdvance('accept');

    log('📦 接单：给' + order.customer + '送「' + order.food + '」（' + DATA.AREAS[order.area].name + ' · ' + route.name + '，时限 ' + order.limit + 's）', 'l-evt');
    if (safeMode) log('🛡️ 平安符生效：本单餐品零损耗。', 'l-good');
    if (pill) log('💊 回春丹的温气护住餐箱：本单餐损减半（存 ' + (S.flags.pillBuff || 0) + ' 枚）。', 'l-good');
    if (biaoOn) log('铁牛大哥按刀随行：本单寻常劫道凶险一概由他挡下！', 'l-gold');
    if (initShield) log('🛡️ 一层微光裹住餐箱：本单开局自带餐品护盾。', 'l-good');
    refillOrders();
    render();
  }

  function elapsed(d) {
    var pauseTotal = d.paused + (d.pauseStart ? Date.now() - d.pauseStart : 0);
    return (Date.now() - d.start - pauseTotal) / 1000;
  }

  function eff(res) {
    var d = delivery;
    if (res.di !== undefined && d) {
      var di = res.di;
      if (di < 0) {
        if (d.shield) { d.shield = false; di = 0; res.log = (res.log || '') + '（镇食诀挡下了餐损）'; }
        else if (d.safeMode) { di = 0; res.log = (res.log || '') + '（平安符挡下了餐损）'; }
        else { var jadeMul = Math.max(0.15, 1 - 0.12 * artLv('yuxi')); di = Math.round(di * (d.eventHurtMul || 1) * (1 - 0.15 * S.arts.hutu) * jadeMul); }
      }
      d.integrity = clamp(d.integrity + di, 0, 100);
    }
    if (res.dt && d) d.expect = Math.max(5, d.expect + res.dt); // 耗时增减=剩余行程增减：省时进度前跳，耗时增速放缓（v2.4.3 修正符号）
    if (res.ds) S.stones = Math.max(0, S.stones + res.ds);
    if (res.dm) S.merit = Math.max(0, S.merit + res.dm);
    if (res.dl) S.luck = clamp(S.luck + res.dl, 0, 100);
    if (res.dr) S.resolve = clamp(S.resolve + res.dr, 0, 100);
    if (res.log) log(res.log, res.cls || 'l-sys');
    if (res.instant && d) d.instantPending = true;
    return res;
  }

  /* ---------------- 事件摇号（多结果 · 属性偏移） ---------------- */
  function calcOutWeights(outs, isWild, isDanger) {
    var wildBoost = (isWild && S.flags.beastToken) ? 1.7 : 1;
    var dangerBoost = isDanger ? (1 + 0.25 * artLv('yinlei') + (thoughtDone('bold') ? 0.15 : 0)) : 1;
    var luckF = 0.7 + S.luck / 100;              // 气运 50 → 1.2；100 → 1.7；0 → 0.7
    var badF = 1.3 - S.luck / 150;               // 气运 50 → 0.97；100 → 0.63；0 → 1.3
    var ji2 = S.arts.shenshi >= 2 ? 1.25 : 1;    // 灵眸 2 级：逢凶化吉
    return outs.map(function (o) {
      var w = o.w;
      if (o.good) w *= luckF * ji2 * wildBoost * dangerBoost;
      if (o.bad) w *= badF / ji2;
      return w;
    });
  }
  function oddsTag(ch, revealLv, isDanger) {
    if (!ch.outs || !ch.outs.length) return '';
    var ws = calcOutWeights(ch.outs, false, isDanger);
    var total = ws.reduce(function (a, b) { return a + b; }, 0) || 1;
    var g = 0, b = 0;
    ch.outs.forEach(function (o, i) { if (o.good) g += ws[i]; else if (o.bad) b += ws[i]; });
    var gp = Math.round(g / total * 100), bp = Math.round(b / total * 100);
    var mp = Math.max(0, 100 - gp - bp);
    if (revealLv >= 3) return '吉' + gp + '% · 平' + mp + '% · 凶' + bp + '%';
    if (revealLv === 1) return '把握 ' + (100 - bp) + '%';
    if (bp < 20) return '较稳';
    if (bp < 35) return '有险';
    if (bp < 50) return '凶险';
    return '大凶';
  }

  function rollOutcome(ch, ctx, isWild, isDanger) {
    var outs = ch.outs;
    var ws = calcOutWeights(outs, isWild, isDanger);
    var sum = ws.reduce(function (a, b) { return a + b; }, 0);
    var r = Math.random() * sum, out = outs[outs.length - 1];
    for (var i = 0; i < outs.length; i++) {
      r -= ws[i];
      if (r <= 0) { out = outs[i]; break; }
    }
    if (out.set) {
      Object.keys(out.set).forEach(function (k) { S.flags[k] = out.set[k]; });
    }
    if (out.rel && typeof gainTrust === 'function') gainTrust(out.rel.id, out.rel.n);
    var res = out.run ? out.run(ctx) : (out.res || {});
    eff(res);
    if (out.good) questProgress('evtgood', 1);
    return { out: out, log: res.log || '一切如常，继续赶路。', cls: out.bad ? 'r-bad' : (out.good ? 'r-gold' : (res.cls === 'l-bad' ? 'r-bad' : 'r-good')) };
  }

  function modifierTip(ch, evt) {
    if (!ch.outs) return esc(ch.hint || '稳妥的选择');
    var luckF = (0.7 + S.luck / 100).toFixed(2);
    var badF = (1.3 - S.luck / 150).toFixed(2);
    var lines = ['<b>' + esc(ch.t) + '</b>', esc(ch.hint || '')];
    if (ch.outs && ch.outs.length) {
      lines.push('当前修正明细：');
      lines.push('· 气运 ' + S.luck + '：吉象权重 ×' + luckF);
      lines.push('· 气运压制：凶象权重 ×' + badF);
      if (S.arts.shenshi >= 2) lines.push('· 灵眸 2 级「逢凶化吉」：吉象额外 ×1.25，凶象再降');
      if (S.flags.beastToken && evt && evt.tags && evt.tags.indexOf('wild') >= 0) lines.push('· 兽王令护佑：灵兽善缘权重 ×1.7');
    }
    return lines.filter(Boolean).join('<br>');
  }

  /* ---------------- 弹窗内检定结果展示（Disco Elysium 式：摇铜钱 → 出结果 → 继续） ---------------- */
  function showResultInModal(text, cls, btnLabel, onNext, sealChar) {
    var sealEl = document.getElementById('modalSeal');
    if (sealEl) sealEl.textContent = sealChar || (cls === 'r-bad' ? '凶' : cls === 'r-gold' ? '吉' : '缘');
    var box = document.getElementById('modalChoices');
    box.innerHTML = '';
    var panel = document.createElement('div');
    panel.className = 'result-panel';
    var rt = document.createElement('div');
    rt.className = 'result-text ' + (cls || 'r-good');
    rt.textContent = text;
    panel.appendChild(rt);
    var b = document.createElement('button');
    b.className = 'btn primary modal-choice';
    b.innerHTML = '<span class="choice-body"><span class="choice-title">' + (btnLabel || '继续赶路') + '</span></span><span class="keycap">Space</span>';
    b.addEventListener('click', function () {
      SFX.paper();
      var closeNow = onNext;
      closeModal();
      if (closeNow) { closeNow(); }
      else if (delivery && delivery.instantPending) { delivery.instantPending = false; finishDelivery(); }
      checkAchievements(); save(); render();
    });
    panel.appendChild(b);
    box.appendChild(panel);
    setTimeout(function () { b.focus(); }, 20);
  }

  function runChoiceFlow(chObj, ctx, opts) {
    opts = opts || {};
    if (opts.recordEvt) (S.flags.evtLast = S.flags.evtLast || {})[opts.recordEvt] = chObj.t;
    countDecision();
    if (chObj.pers) bumpPersonality(chObj.pers, 1);
    var isWild = !!opts.isWild;
    var isDanger = !!opts.isDanger;
    var isKind = !!opts.isKind;
    var perform = function () {
      var info = null;
      if (chObj.outs) info = rollOutcome(chObj, ctx, isWild, isDanger);
      else if (chObj.run) { var r = chObj.run(ctx); if (r && r.log) eff(r); info = { log: (r && r.log) || '一切如常，继续赶路。', cls: 'r-good' }; }
      else info = { log: '一切如常，继续赶路。', cls: 'r-good' };
      // 法宝与道念的后置协同
      if (delivery) {
        if (artLv('putuan') > 0) S.resolve = clamp(S.resolve + 1.5 * artLv('putuan'), 0, 100);
        if (info.out && info.out.good) {
          if (artLv('hongsheng') > 0) S.luck = clamp(S.luck + 2 * artLv('hongsheng'), 0, 100);
          if (isKind && thoughtDone('kind')) S.merit += 2;
        }
        // 途中顺手拾取灵材（小概率，丰富丹膳循环）
        if (!opts.noMat && Math.random() < 0.22) {
          var mk = pick(['herb', 'water', 'fruit']);
          matsBag()[mk] += 1;
          info.log += '\n（顺手在路边收了一份「' + DATA.MATS[mk].name + '」，可在修炼页秘制丹膳）';
        }
      }
      checkAchievements(); save(); render();
      var cls = info.cls || (info.out && info.out.bad ? 'r-bad' : info.out && info.out.good ? 'r-gold' : 'r-good');
      if (cls === 'r-bad') SFX.bad(); else SFX.wood();
      if (opts.onNextStage) {
        showResultInModal(info.log, cls, '继续探查', function () {
          if (delivery && delivery.instantPending) { delivery.instantPending = false; closeModal(); finishDelivery(); return; }
          opts.onNextStage(info.out && info.out.next);
        });
      } else {
        showResultInModal(info.log, cls, '继续赶路', null);
      }
    };
    if (opts.skipDice || !chObj.outs) { perform(); return; }
    SFX.flip();
    var box = document.getElementById('modalChoices');
    box.innerHTML = '<div class="coin-stage"><div class="coins"><div class="coin c1">铜钱</div><div class="coin c2">卦象</div></div><div class="coin-hint">铜钱掷地 · 卦象推演</div></div>';
    setTimeout(perform, 340);
  }

  /* ---------------- Balatro 式算盘结单演出 ---------------- */
  var settleTimers = [];
  function dismissSettle() {
    settleTimers.forEach(function (t) { clearTimeout(t); });
    settleTimers = [];
    var el = document.getElementById('settleCard');
    if (el) { el.classList.add('hidden'); el.classList.remove('hide-out'); }
  }
  function showSettlement(o, stars, ig, pay, tip, heat, trigArts) {
    dismissSettle();
    var el = document.getElementById('settleCard');
    if (!el) return;
    el.classList.remove('hidden');
    var starHtml = '';
    for (var i = 0; i < 5; i++) starHtml += '<span data-s="' + i + '">★</span>';
    var starMul = (0.4 + ig / 160) * (stars >= 4 ? 1.2 : stars === 3 ? 0.9 : 0.6);
    var lines = [{ label: '基准与路线酬金', val: o.pay, base: true }];
    lines.push({ label: stars >= 4 ? '好评与完整度加成' : (stars === 3 ? '平庸评价折算' : '差评折损'), val: '×' + starMul.toFixed(2), mult: true });
    var restMul = payMul() * (1 + Math.min(heat * 0.05, hasBuild('赏金急脚流') ? 0.35 : 0.25)) * difficulty().payMul;
    if (restMul > 1.005) lines.push({ label: '法宝、连击与难度加成', val: '×' + restMul.toFixed(2), mult: true });
    if (tip > 0) lines.push({ label: '客人打赏小费', val: '+' + tip, mult: false, green: true });
    (trigArts || []).forEach(function (t) {
      lines.push({ label: t.label, val: t.val, mult: !/^\+/.test(t.val) });
    });

    var html = '<div class="st-seal">' + (stars >= 4 ? '讫' : stars === 3 ? '平' : '忧') + '</div>' +
      '<div class="st-head"><span>结单回执 · ' + o.customer + '</span></div>' +
      '<div class="st-stars">' + starHtml + '</div><div class="st-lines">';
    lines.forEach(function (l) {
      html += '<div class="st-line' + (l.base ? ' base' : '') + '"><span>' + l.label + '</span><span class="mult"' + (l.green ? ' style="color:var(--pine)"' : '') + '>' + l.val + '</span></div>';
    });
    html += '</div><div class="st-total"><span>实收灵石</span><span class="num" id="settleNum">+' + (pay + tip) + '</span></div>';
    el.innerHTML = html;
    el.onclick = function () { SFX.click(); dismissSettle(); };

    var stepMs = 125;
    for (var s = 0; s < stars; s++) {
      (function (idx) {
        settleTimers.push(setTimeout(function () {
          var sp = el.querySelector('[data-s="' + idx + '"]');
          if (sp) { sp.className = 'lit'; sp.style.color = 'var(--gold)'; }
          if (idx === stars - 1 && stars === 5) {
            SFX.coin(heat);
            for (var c = 0; c < 12; c++) {
              var cf = document.createElement('div');
              cf.className = 'confetti';
              cf.style.left = (18 + Math.random() * 64) + '%';
              cf.style.background = c % 2 ? '#d3a24c' : '#b33628';
              cf.style.animationDelay = (Math.random() * 0.2) + 's';
              el.appendChild(cf);
            }
          }
        }, 120 + idx * stepMs));
      })(s);
    }
    var lineEls = el.querySelectorAll('.st-line');
    var baseDelay = 140 + stars * stepMs;
    for (var k = 0; k < lineEls.length; k++) {
      (function (le, dly, isLast) {
        settleTimers.push(setTimeout(function () { le.classList.add('show'); if (isLast) SFX.coin(heat + 2); }, dly));
      })(lineEls[k], baseDelay + k * 120, k === lineEls.length - 1);
    }
    var hideAt = baseDelay + lineEls.length * 120 + 4200;
    settleTimers.push(setTimeout(function () {
      el.classList.add('hide-out');
      settleTimers.push(setTimeout(dismissSettle, 260));
    }, hideAt));
  }

  function triggerEvent() {
    var d = delivery;
    if (d.chain && d.chainNext && DATA.CHAINS && DATA.CHAINS[d.chain]) {
      var chn = DATA.CHAINS[d.chain];
      if (chn.stages[d.chainNext]) { openChainStage(d.chain, d.chainNext); return; }
    }
    S.__lv = level();
    var ctx = { s: S, order: d.order, eff: eff };
    var recent = S.flags.recentEvents || [];
    var p = S.personality || {};
    // 人格偏移：善良者多遇求助，精明者多遇商机，冒险者多遇险境——世界开始认识你
    function persFactor(e) {
      if (!e.tags) return 1;
      var f = 1;
      e.tags.forEach(function (tag) {
        if (tag === 'kind') f *= 1 + 0.03 * (p.kindness || 0);
        else if (tag === 'biz') f *= 1 + 0.03 * (p.business || 0);
        else if (tag === 'danger') f *= 1 + 0.03 * (p.adventure || 0);
        else if (tag === 'wild') f *= 1 + 0.015 * (p.adventure || 0);
      });
      return Math.min(f, 2);
    }
    function evtWeight(e) {
      return e.w * (recent.indexOf(e.id) >= 0 ? 0.15 : 1) * persFactor(e);
    }
    var pool = DATA.EVENTS.filter(function (e) {
      if (d.biaoEscort && !e.flag && e.tags && e.tags.indexOf('danger') >= 0) return false;
      return e.areas.indexOf(d.order.area) >= 0 && (!e.cond || e.cond(ctx));
    });
    if (!pool.length) pool = DATA.EVENTS.filter(function (e) {
      return e.areas.indexOf(d.order.area) >= 0 && (!e.cond || e.cond(ctx));
    });
    // 事件冷却：最近 4 个出现过的事件降权，避免连续重复
    var totalW = pool.reduce(function (a, e) { return a + evtWeight(e); }, 0);
    var r = Math.random() * totalW, evt = pool[0];
    for (var i = 0; i < pool.length; i++) {
      r -= evtWeight(pool[i]);
      if (r <= 0) { evt = pool[i]; break; }
    }
    recent.push(evt.id);
    S.flags.recentEvents = recent.slice(-4);
    S.flags.evtCount = S.flags.evtCount || {};
    S.flags.evtCount[evt.id] = (S.flags.evtCount[evt.id] || 0) + 1;

    // 铁牛结拜认亲化解凶险（非因果事件）
    if (relOf('biao').trust >= 6 && !evt.flag && evt.tags && evt.tags.indexOf('danger') >= 0 && Math.random() < 0.4) {
      countDecision();
      openModal('山匪认亲 · 自己人！',
        '前路数名持刀汉子刚要围上来，为首之人忽然眯眼看清了你腰间的镖局铁牌——\n\n「等等！这不是铁牛大哥常提起的拜把子兄弟吗！」\n\n汉子们齐刷刷收了刀，抱拳让开道路，还有人往你餐箱边塞了两个灵果：「自家兄弟，这趟路我们替你看着！」',
        [{ t: '抱拳致谢，继续赶路', hint: '兄弟情面 · 凶险消解，功德道心微涨', run: function () {
          eff({ dm: 2, dr: 2, log: '铁牛兄弟的名号响彻黑道白道——劫匪变兄弟，连一杯茶都没耽误！', cls: 'l-gold' });
          closeModal(); save(); render();
        } }], { seal: '义' });
      return;
    }

    // 遁影诀：变故化为「暗中观察」——不参与事件本身，因果标记也不消耗
    if (d.stealth) {
      d.stealth = false;
      countDecision();
      openModal('暗中观察',
        '你隐去身形，远远望见前方——「' + evt.title + '」。\n' + evt.text,
        [
          { t: '悄悄绕开', hint: '耗时 +3s · 安然无恙', run: function () {
            eff({ dt: 3, log: '你隐在暗处等风波平息，悄然绕开了「' + evt.title + '」。', cls: 'l-sys' });
            save(); render();
            showResultInModal('你隐在暗处，静静看着前方「' + evt.title + '」的风波平息，随后收拢脚步，毫无波澜地绕了过去。（耗时 +3s）', 'r-good', '继续赶路', null);
          } },
          { t: '伺机而动', hint: '赌一把 · 或有旁观者红利', run: function () {
            var r = Math.random(), txt = '', cls = 'r-good';
            if (r < 0.4) { var g = rnd(15, 35); eff({ ds: g, log: '你趁乱摸到些好处——「' + evt.title + '」的旁观者红利。', cls: 'l-gold' }); txt = '你趁着他们闹得不可开交，悄悄摸到了些好处——旁观者的红利，灵石 +' + g + '！'; cls = 'r-gold'; }
            else if (r < 0.7) { eff({ dr: 3, log: '你静观风波起落，道心微有领悟。', cls: 'l-good' }); txt = '你静观这场风波的起落，旁人只道是麻烦，你却看出了几分道理，道心 +3。'; }
            else { eff({ di: -5, log: '你被发现了！仓促脱身，餐箱晃了一下。', cls: 'l-bad' }); txt = '你看得正入神，却不慎踢到了一颗石子！对方警觉回头，你仓促脱身，餐箱晃了一下。'; cls = 'r-bad'; }
            SFX.wood(); save(); render();
            showResultInModal(txt, cls, '继续赶路', null);
          } },
        ]);
      log('🫥 遁影诀生效：你暗中观察了「' + evt.title + '」。', 'l-evt');
      return;
    }

    // 因果链事件触发一次后清除标记，不会反复刷出
    if (evt.flag) S.flags[evt.flag] = 0;
    // 劫修报恩后，铁牛加入人脉（魔修峡谷护航）
    if (evt.id === 'robberReturn') gainTrust('biao', 1);

    var hadForesight = d.foresight;
    if (hadForesight) d.foresight = false;
    var revealLv = (hadForesight || S.arts.shenshi >= 3) ? 3 : (S.arts.shenshi >= 1 ? 1 : 0);
    var choices = evt.choices
      .filter(function (ch) { return !ch.cond || ch.cond(ctx); })
      .map(function (ch) {
        return {
          t: ch.t, hint: ch.hint, tag: oddsTag(ch, revealLv, !!(evt.tags && evt.tags.indexOf('danger') >= 0)), tip: modifierTip(ch, evt),
          run: function () {
            runChoiceFlow(ch, ctx, { recordEvt: evt.id, isWild: !!(evt.tags && evt.tags.indexOf('wild') >= 0), isDanger: !!(evt.tags && evt.tags.indexOf('danger') >= 0), isKind: !!(evt.tags && evt.tags.indexOf('kind') >= 0) });
          },
        };
      });

    // 灵眸 1 级：消耗道心的绕路（成功率随连用递减）
    if (S.arts.shenshi >= 1) {
      var cost = hasBuild('风行剑送流') ? 6 : 8;
      var dc = dodgeChance();
      var lotusOn = (S.flags.lotusDodges || 0) > 0;
      choices.unshift({
        t: '👁️ 灵眸绕路', disabled: S.resolve < cost,
        hint: S.resolve >= cost
          ? '消耗 ' + cost + ' 道心 · 当前成功率 ' + dc + '%' + (lotusOn ? '（莲灯护佑：剩余 ' + S.flags.lotusDodges + ' 次不递减）' : '（连续使用递减，失败遭反噬）')
          : '道心不足（需 ' + cost + ' 道心，打坐/好评可回复）',
        run: function () {
          if (S.resolve < cost) { toast('道心不足，灵眸无法施展'); return; }
          S.resolve -= cost;
          if ((S.flags.lotusDodges || 0) > 0) S.flags.lotusDodges--;
          else S.flags.dodges = (S.flags.dodges || 0) + 1;
          var ok = Math.random() * 100 < dc;
          if (ok) {
            eff({ dt: 4, log: '灵眸微光一闪，你提前绕开了这场麻烦（道心 -' + cost + '）。', cls: 'l-good' });
            SFX.wood();
            showResultInModal('灵眸微光一闪，你看穿了对方的意图，提前绕开了这场麻烦。（道心 -' + cost + '）', 'r-good', '继续赶路', null);
          } else {
            eff({ di: -5, log: '灵眸被识破！对方冷笑：「雕虫小技。」（道心 -' + cost + '）', cls: 'l-bad' });
            SFX.bad();
            showResultInModal('灵眸被识破！对方冷笑一声：「雕虫小技，也敢班门弄斧？」你只得狼狈退回原路，餐箱晃了一下。（道心 -' + cost + '）', 'r-bad', '继续赶路', null);
          }
          save(); render();
        },
      });
    }

    // 情报揭示：灵眸 1 级起可见事件内幕（灵眸 3 级或气运 70+ 看得更透）
    var evtText = evt.text;
    if (evt.intel && (S.arts.shenshi >= 1 || hadForesight)) {
      var clearView = S.arts.shenshi >= 3 || S.luck >= 70 || hadForesight;
      evtText += '\n\n👁️ ' + (clearView ? '灵眸观察：' + evt.intel : '灵眸微光一闪，你隐约觉得此事另有玄机……（灵眸 3 级或气运 70 可看清）');
    }
    if (!S.flags.tipEvent) {
      S.flags.tipEvent = 1;
      evtText = '【第一次遇到变故】你的抉择会影响餐品完整度与耗时，进而决定星级评价；选项下的灰字是后果提示。修炼「灵眸」后还能看破事件内幕。\n\n' + evtText;
    }
    // 极乐迪斯科式被动检定：属性足够时自动出现免费直觉选项（每单限一次，非因果宿怨局）
    if (!d.intuitionUsed && !evt.flag) {
      if (S.resolve >= 55) {
        choices.push({
          t: '☯ 道心检定 · 岿然不动', tag: '道心≥55 通过',
          hint: '被动检定已通过 · 不耗道心，微耗时但稳保餐品周全',
          run: function () {
            if (delivery) delivery.intuitionUsed = true;
            runFixedResult({ dt: 4, dr: 2, log: '你道心澄澈，任他风雨妖言，自岿然不动。旁人纷纷侧目让开一条道，你稳稳护着餐箱穿了过去。（道心被动检定通过）' });
          },
        });
      }
      if (S.arts.shenshi >= 2) {
        choices.push({
          t: '☯ 灵眸检定 · 洞若观火', tag: '灵眸2级 通过',
          hint: '被动检定已通过 · 凭过人眼力一眼识得其中油水与机锋',
          run: function () {
            if (delivery) delivery.intuitionUsed = true;
            runFixedResult({ dm: 3, ds: Math.round(14 + d.order.area * 6), log: '你灵眸微开，这桩局里谁心虚、谁藏私，一眼看得明明白白。对方被你看破心思，只得客客气气递上好处送你上路。（灵眸被动检定通过）' });
          },
        });
      }
    }

    // 「按惯例速办」：同一事件见过 3 次以上后提供一键沿用上回抉择
    var seenCnt = (S.flags.evtCount || {})[evt.id] || 0;
    var lastT = (S.flags.evtLast || {})[evt.id];
    if (seenCnt >= 3 && lastT) {
      var found = null;
      choices.forEach(function (c) { if (c.t === lastT && !c.disabled && !found && !c.t.includes('灵眸绕路')) found = c; });
      if (found) {
        var origChoice = null;
        evt.choices.forEach(function (oc) { if (oc.t === found.t) origChoice = oc; });
        choices.unshift({ t: '速办 · 沿用上次抉择', hint: '故事已熟，不必重读——直接按「' + lastT + '」处理', tag: found.tag, routine: true, run: function () {
          if (origChoice) runChoiceFlow(origChoice, ctx, { recordEvt: evt.id, isWild: !!(evt.tags && evt.tags.indexOf('wild') >= 0), isDanger: !!(evt.tags && evt.tags.indexOf('danger') >= 0), isKind: !!(evt.tags && evt.tags.indexOf('kind') >= 0), skipDice: true });
          else found.run();
        } });
      }
    }
    openModal(evt.title, evtText, choices, { seal: '险' });
    log('⚠️ 途中变故：' + evt.title, 'l-evt');
  }

  function checkThoughtProgress() {
    var aid = S.flags.thoughtActive;
    if (!aid) return;
    var t = DATA.THOUGHTS.find(function (x) { return x.id === aid; });
    if (!t) return;
    if (S.total - (S.flags.thoughtStartTotal || 0) >= t.needOrders) {
      S.flags.thoughts = S.flags.thoughts || {};
      S.flags.thoughts[t.id] = 1;
      delete S.flags.thoughtActive;
      log('🧘 道念圆满「' + t.name + '」！' + t.epiphany, 'l-gold');
      log('✦ 永久道念神通：' + t.perk, 'l-gold');
      toast('🧘 悟道 · ' + t.name);
      SFX.wood();
    }
  }

  function checkEndingReadyNotice() {
    S.flags.endNotified = S.flags.endNotified || {};
    ['home', 'tycoon', 'ascend', 'demon'].forEach(function (id) {
      if (endingAvailable(id) && !S.flags.endNotified[id]) {
        S.flags.endNotified[id] = 1;
        var e = DATA.ENDINGS.find(function (x) { return x.id === id; });
        if (e) {
          log('📜 结局机缘已至：你已满足「' + e.name + '」的条件！接单页顶部已挂出「结局机缘」卡，可随时证道，也可继续游历。', 'l-gold');
          toast('📜 可达成结局 · ' + e.name);
        }
      }
    });
  }

  function finishDelivery() {
    var d = delivery;
    delivery = null;
    var o = d.order;
    var late = elapsed(d) > o.limit;
    var ig = Math.round(d.integrity);

    var stars;
    if (ig >= 85) stars = 5;
    else if (ig >= 70) stars = 4;
    else if (ig >= 55) stars = 3;
    else if (ig >= 40) stars = 2;
    else stars = 1;
    var trigArts = [];
    var ft0 = foodTrait(o.food);
    if (late) {
      if (artLv('pojie') > 0) trigArts.push({ label: '法宝·破界金针', val: '免超时降星' });
      else {
        var capLate = (ft0 && ft0.id === 'cold') ? 2 : 3;
        if (thoughtDone('calm')) capLate = Math.max(capLate, 4);
        stars = Math.min(stars, capLate);
      }
    }
    if (stars <= 2 && artLv('zhiren') > 0 && Math.random() < 0.4 * artLv('zhiren')) {
      stars = 3; late = false;
      trigArts.push({ label: '法宝·替身纸人（焚毁）', val: '免差评' });
      log('🧻 替身纸人无火自燃，纸灰替你抹去了这单差评！', 'l-gold');
    }

    var good = stars >= 4 && !late;
    var bad = stars <= 2 || late;

    var heat = S.flags.heat || 0;
    var heatCap = hasBuild('赏金急脚流') ? 0.35 : 0.25; // 流派加成：连击封顶 25%→35%
    var heatMul = 1 + Math.min(heat * 0.05, heatCap); // 五星连击：每连 +5% 报酬
    var pay = o.pay * (0.4 + ig / 160) * (stars >= 4 ? 1.2 : stars === 3 ? 0.9 : 0.6) * payMul() * heatMul * difficulty().payMul;
    pay = Math.max(1, Math.round(pay));
    // 法宝对灵石报酬的构筑加成（逐项记录进结算回执）
    if (artLv('suanpan') > 0) {
      var spAdd = Math.round(12 * artLv('suanpan'));
      pay += spAdd; trigArts.push({ label: '法宝·玲珑算盘保底', val: '+' + spAdd });
    }
    if (S.flags.lastFive && artLv('xianglu') > 0) {
      var xlAdd = Math.round(pay * 0.22 * artLv('xianglu'));
      pay += xlAdd; trigArts.push({ label: '法宝·余温香炉（承接五星）', val: '+' + xlAdd });
    }
    if (artLv('chihun') > 0) {
      var chAdd = Math.round(pay * 0.35 * artLv('chihun'));
      pay += chAdd; trigArts.push({ label: '法宝·嗜血餐盒加成', val: '+' + chAdd });
    }
    if (artLv('shuangbei') > 0 && Math.random() < 0.18 * artLv('shuangbei')) {
      var sbAdd = Math.round(pay * 0.45);
      pay += sbAdd; trigArts.push({ label: '法宝·双倍食盒·豪客加菜', val: '+' + sbAdd });
    }
    S.flags.lastFive = (stars === 5);
    var tip = 0;
    var zhaoCai = Date.now() < (S.flags.zhaocaiUntil || 0);
    var tipChance = (0.15 + 0.12 * S.arts.dianjin + (hasBuild('因果商人流') ? 0.15 : 0) + 0.05 * artLv('tongqian') + (thoughtDone('biz') ? 0.08 : 0)) * (zhaoCai ? 2 : 1);
    if (good && (o.regular || Math.random() < tipChance)) {
      tip = Math.round(o.pay * (0.2 + Math.random() * 0.4) * (1 + 0.2 * artLv('tongqian')));
      if (hasBuild('因果商人流')) tip = Math.round(tip * 1.25);
      if (zhaoCai) tip = Math.round(tip * 1.3);
      if (homeLv('warmStove') >= 2) tip = Math.round(tip * 1.05);
      if (homeLv('teaRoom') >= 2 && o.regular) tip = Math.round(tip * 1.2);
    }

    var meritGain = 0;
    if (good) meritGain = 3 + o.area + (o.special === 'bigshot' ? 10 : 0) + (o.special === 'demon' ? 8 : 0) + (o.chain ? 6 : 0) + Math.round(artLv('muyu'));
    var expGain = 8 + o.area * 5 + (good ? 4 : 0) + (o.special ? 10 : 0);

    S.stones += pay + tip;
    S.merit += meritGain;
    S.exp += expGain;
    S.total++;

    var starStr = '★★★★★'.slice(0, stars) + '☆☆☆☆☆'.slice(0, 5 - stars);
    if (good) {
      S.good++; S.goodStreak++; S.badStreak = 0;
      if (stars === 5) {
        S.fiveStar++;
        if (Math.random() < 0.35) S.luck = clamp(S.luck + 1, 0, 100);
        S.flags.heat = heat + 1;
        if (S.flags.heat >= 2) log('🔥 五星连击 ×' + S.flags.heat + '！报酬加成 +' + Math.min(S.flags.heat * 5, Math.round(heatCap * 100)) + '%', 'l-gold');
        if (S.flags.heat >= 5) unlockAch('heat5');
      }
      S.resolve = clamp(S.resolve + 2, 0, 100);
      if (homeLv('teaRoom') >= 1) {
        S.flags.teaCnt = (S.flags.teaCnt || 0) + 1;
        if (S.flags.teaCnt >= 5) { S.flags.teaCnt = 0; S.resolve = clamp(S.resolve + 2, 0, 100); log('聚灵茶室茶香沁心：额外道心 +2。', 'l-good'); }
      }
      if (homeLv('spring') >= 2) {
        S.flags.springCnt = (S.flags.springCnt || 0) + 1;
        if (S.flags.springCnt >= 3) { S.flags.springCnt = 0; S.flags.springShieldNext = (S.flags.springShieldNext || 0) + 1; log('灵泉浴池滋养：下一次手动跑单自带餐品护盾。', 'l-good'); }
      }
      log('✅ 送达！' + starStr + ' 好评 +' + pay + ' 灵石' + (tip ? '（小费 +' + tip + '）' : '') + '，功德 +' + meritGain, 'l-good');
      if (o.special === 'demon') {
        S.flags.demonServed = (S.flags.demonServed || 0) + 1;
        S.flags.demonCount = (S.flags.demonCount || 0) + 1;
        if (S.flags.demonCount >= 3) log('🌙 魔尊似乎对你另眼相看了……', 'l-gold');
      }
    } else if (bad) {
      S.bad++; S.badStreak++; S.goodStreak = 0;
      S.flags.heat = 0;
      if (hasBuild('不动明王流')) {
        S.resolve = clamp(S.resolve - 2, 0, 100);
        S.luck = clamp(S.luck - 1, 0, 100);
      } else {
        S.resolve = clamp(S.resolve - 4, 0, 100);
        S.luck = clamp(S.luck - 2, 0, 100);
      }
      log('❌ 差评！' + starStr + (late ? '（超时）' : '') + ' 仅得 ' + pay + ' 灵石。' + o.customer + '扬言要给你点颜色看看。', 'l-bad');
    } else {
      S.goodStreak = 0; S.badStreak = 0;
      S.flags.heat = 0;
      log('😐 送达，' + starStr + ' 对方没给评价。+' + pay + ' 灵石。', 'l-sys');
    }

    // 门派悬赏进度
    questProgress('deliver', 1);
    if (good && stars === 5) questProgress('five', 1);
    if (good && o.area >= 3) questProgress('far', 1);
    if (!late && ig >= 90) questProgress('perfect', 1);
    if (tip > 0) questProgress('tip', 1);
    questProgress('streak', S.goodStreak, true);

    // 史册
    pushHistory((good ? '✅' : bad ? '❌' : '😐') + ' ' + DATA.AREAS[o.area].name + ' · ' + o.customer + ' ' + starStr + ' +' + (pay + tip) + ' 灵石');

    // 熟客好感累积
    var rgMap = S.flags.regulars || {};
    var wasRegular = !!(rgMap[o.customer] && rgMap[o.customer].good >= 3);
    var rg = rgMap[o.customer] || { n: 0, good: 0 };
    rg.n++;
    if (good) rg.good++;
    rgMap[o.customer] = rg;
    S.flags.regulars = rgMap;
    if (!wasRegular && rg.good >= 3) {
      log('❤️ ' + o.customer + '把你当成了熟客！以后他的单报酬 +30%，小费管够。', 'l-gold');
    }

    // NPC 人脉：招牌人物的单影响关系
    var npcId = o.npc || (o.special === 'demon' ? 'demon' : null);
    if (npcId) {
      if (good) gainTrust(npcId, stars === 5 ? 2 : 1);
      else if (bad) gainTrust(npcId, -1);
    }
    // 温九好感 8+：每 10 次好评赠一枚回春丹
    if (good && relOf('pill').trust >= 8) {
      S.flags.pillCounter = (S.flags.pillCounter || 0) + 1;
      if (S.flags.pillCounter % 10 === 0) {
        S.flags.pillBuff = (S.flags.pillBuff || 0) + 1;
        log('💊 温九又寄来一枚回春丹（存 ' + S.flags.pillBuff + ' 枚）。', 'l-gold');
      }
    }

    // 气运均值回归（防滚雪球焊死100，让惩罚机制重新有存在感）
    if (S.luck > 55) S.luck = Math.max(55, S.luck - 2);
    else if (S.luck < 45) S.luck = Math.min(45, S.luck + 1);

    // 试炼判定
    if (o.trial && good) {
      S.flags['trial' + o.trial] = 1;
      log('⚔️ 试炼通过！「' + DATA.LEVELS[o.trial - 1].title + '」之境为你敞开，新区域/装备解锁！', 'l-gold');
      toast('⚔️ 试炼通过 · ' + DATA.LEVELS[o.trial - 1].title);
    } else if (o.trial && !good) {
      log('⚔️ 试炼失败……接引者摇了摇头。试炼单会再次出现，备好状态再来。', 'l-bad');
    }

    // 传奇事件（分层 · 命格修正：气运/功德/人格越厚，概率越高）
    var fateP = Math.min(0.003, 0.0001 * (1 + S.luck / 50 + S.merit / 500 + personalityTotal() / 100));
    var legendP = 0.001 * (1 + S.luck / 100);
    var wonderP = 0.01 * (1 + S.luck / 200);
    var roll = Math.random();
    if (roll < fateP) {
      META.marks++;
      log('🌟🌟🌟 天命订单！你送的这一单，改变了修仙界的历史——天道降下金旨：永久天赋印记 +1！', 'l-gold');
      toast('🌟 天命订单 · 天道印记 +1');
      pushHistory('🌟 天命订单：天道印记 +1（第 ' + S.run + ' 世）');
      unlockAch('fate1');
    } else if (roll < fateP + legendP) {
      if (Math.random() < 0.5) {
        S.stones += 500;
        log('✨ 小传奇！客人竟是微服的长老，一出手就是 500 灵石打赏！', 'l-gold');
      } else {
        S.merit += 50;
        log('✨ 小传奇！你的善举被路过的游仙记入《功德异闻录》：功德 +50！', 'l-gold');
      }
      pushHistory('✨ 小传奇降临');
    } else if (roll < fateP + legendP + wonderP) {
      var egg = Math.random();
      if (egg < 0.4) {
        S.exp += 100; S.merit += 30;
        log('🥚 奇遇！餐箱夹层里掉出一页《配送真经》，你顿悟了：经验 +100，功德 +30！', 'l-gold');
      } else if (egg < 0.75) {
        S.stones += 200;
        log('🥚 奇遇！天降灵石雨，你张开餐箱接了满满一箱：灵石 +200！', 'l-gold');
      } else {
        S.luck = clamp(S.luck + 10, 0, 100);
        S.resolve = clamp(S.resolve + 20, 0, 100);
        log('🥚 奇遇！一道七彩霞光落在你头顶：气运 +10，道心 +20！', 'l-gold');
      }
    }

    // 区域首送成就
    if (o.area >= 3) unlockAch('area4');
    if (o.area >= 4) unlockAch('area5');

    checkThoughtProgress();
    showSettlement(o, stars, ig, pay, tip, S.flags.heat || 0, trigArts);
    guideAdvance('deliver');
    refillOrders();

    // 修罗道成就（v2.4.2）
    if (difficulty().id === 'hard') {
      S.flags.hardOrders = (S.flags.hardOrders || 0) + 1;
      if (S.flags.hardOrders >= 30) unlockAch('hard30');
    }

    // 境界提升提示
    var lvBefore = S.flags.lastLevel || 1;
    var lvNow = level();
    if (lvNow > lvBefore) {
      log('🎉 境界突破！你已是「' + levelTitle() + '」！', 'l-gold');
      toast('境界突破 · ' + levelTitle());
      S.flags.lastLevel = lvNow;
      S.flags.weatherShift = (S.flags.weatherShift || 0) + 1;
    }

    checkEndingReadyNotice();
    checkAchievements();
    save();
    render();

    // 失败剧情（25%）→ 渡劫（Lv.3 起）→ 天谴 → 魔尊结局链，按时序排队
    var proceed = function () {
      if (lvNow > lvBefore && lvNow >= 3) {
        pendingWrath = S.badStreak >= 3;
        showTribulation(lvNow);
      } else if (S.badStreak >= 3) {
        showWrath();
      } else {
        checkDemonEnding();
      }
    };
    var fs = pickFailureStory(late, bad);
    if (fs) setTimeout(function () { showFailureStory(fs, proceed); }, 350);
    else setTimeout(proceed, 350);
  }

  /* ---------------- 失败剧情（失败也是内容） ---------------- */
  function pickFailureStory(late, bad) {
    if (!late && !bad) return null;
    if (Math.random() > 0.25) return null;
    var pool = DATA.FAILURES.filter(function (f) {
      return (f.when === 'late' && late) || (f.when === 'bad' && bad);
    });
    if (!pool.length) return null;
    var total = pool.reduce(function (a, f) { return a + f.w; }, 0);
    var r = Math.random() * total;
    for (var i = 0; i < pool.length; i++) { r -= pool[i].w; if (r <= 0) return pool[i]; }
    return pool[pool.length - 1];
  }
  function showFailureStory(f, next) {
    var rawChoices = f.choices || [{ t: '擦擦餐箱，继续赶路', res: f.res, set: f.set }];
    var choices = rawChoices.map(function (ch) {
      return {
        t: ch.t, hint: ch.hint,
        run: function () {
          if (ch.pers) bumpPersonality(ch.pers, 1);
          if (ch.set) Object.keys(ch.set).forEach(function (k) { S.flags[k] = ch.set[k]; });
          if (ch.res) eff(ch.res);
          closeModal();
          save();
          render();
          next();
        },
      };
    });
    openModal('📖 ' + f.title, f.text, choices);
  }

  /* ---------------- 渡劫仪式 ---------------- */
  function showTribulation(lv) {
    var choices = [
      { t: '💪 硬抗天雷', hint: '赌！成则功德 +15、灵石 +80，败则 -60 灵石（身法提高胜率）', run: function () {
        var p = 0.55 + S.arts.shenfa * 0.1;
        if (Math.random() < p) {
          S.merit += 15; S.stones += 80;
          log('⚡ 你硬抗三道天雷毫发无损，天道叹服：功德 +15，灵石 +80！', 'l-gold');
        } else {
          var loss = Math.min(S.stones, 60);
          S.stones -= loss;
          log('⚡ 天雷把你劈成了爆炸头，灵石 -' + loss + '。好在境界还是突破了。', 'l-bad');
        }
        afterTribulation();
      } },
      { t: '💰 孝敬雷神', hint: '-60 灵石 · 功德 +10 + 神速 60s', run: function () {
        var cost = Math.min(S.stones, 60);
        S.stones -= cost;
        S.merit += 10;
        S.buffs.speedUntil = Date.now() + 60000;
        log('⚡ 雷神掂了掂你的灵石，点了点头：功德 +10，赐你 60 秒神速。', 'l-gold');
        afterTribulation();
      } },
      { t: '🙏 顺其自然', hint: '无奖无惩 · 道心 +5', run: function () {
        S.resolve = clamp(S.resolve + 5, 0, 100);
        log('⚡ 你盘坐受劫，雷过天晴，心如止水。道心 +5。', 'l-sys');
        afterTribulation();
      } },
    ];
    if (S.arts.hutu >= 1) {
      choices.splice(1, 0, { t: '🛡️ 金钟护体', hint: '金钟罩渡劫 · 稳妥功德 +8', run: function () {
        S.merit += 8;
        log('⚡ 金钟罩嗡鸣一声，天雷绕道而走。功德 +8。', 'l-good');
        afterTribulation();
      } });
    }
    openModal('⚡ 渡劫 · 突破「' + DATA.LEVELS[lv - 1].title + '」',
      '你的修为引来了劫云。渡得好，天道有奖；渡不好……也就是劈一下的事。\n\n选择你的渡劫方式：',
      choices);
  }
  function afterTribulation() {
    closeModal();
    save();
    render();
    if (pendingWrath) {
      pendingWrath = false;
      setTimeout(showWrath, 350);
    } else {
      checkDemonEnding();
    }
  }

  function showWrath() {
    if ((S.flags.wrathShield || 0) > 0) {
      S.flags.wrathShield--;
      S.badStreak = 0;
      log('🛡️ 天道庇护发动：劫云凝聚了一半，又悻悻散去。本次天谴免疫！', 'l-gold');
      toast('天道庇护 · 天谴免疫');
      checkDemonEnding();
      save();
      render();
      return;
    }
    var dwr = difficulty();
    var loss = Math.ceil(S.stones * dwr.wrathLoss);
    S.stones -= loss;
    S.merit = Math.max(0, S.merit - dwr.wrathMerit);
    S.luck = clamp(S.luck - 5, 0, 100);
    S.badStreak = 0;
    unlockAch('wrath');
    log('⚡ 天谴降临！灵石 -' + loss + '，功德 -' + dwr.wrathMerit + '，气运 -5。', 'l-bad');
    openModal('⚡ ' + DATA.WRATH.title, DATA.WRATH.text, [
      { t: '默默扶起餐箱，继续送单', run: function () { closeModal(); checkDemonEnding(); save(); render(); } },
    ]);
    save();
    render();
  }

  /* ---------------- P2 新玩法核心函数 ---------------- */
  function rerollCostVal() {
    var base = hasBuild('慧眼识珠流') ? 3 : 5;
    if (homeLv('shelf') >= 2) base = Math.max(1, base - 2);
    if (artLv('suanpan') > 0) base = Math.max(1, Math.round(base - 2 * artLv('suanpan')));
    return base;
  }
  /* ---------------- 法宝构筑核心（装备槽 · 行市 · 升星 · 混元放大） ---------------- */
  function artsList() { S.artsOwned = S.artsOwned || []; return S.artsOwned; }
  function artSlots() { return 3 + (S.flags.artSlotLv || 0); }
  function equippedArts() { return artsList().filter(function (a) { return a && a.on; }); }
  function artOwnedObj(id) {
    var list = artsList();
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }
  function artBaseLv(id) { var o = artOwnedObj(id); return (o && o.on) ? (o.lv || 1) : 0; }
  function artMulAll() { return 1 + 0.15 * artBaseLv('hundun'); }
  function artLv(id) {
    var b = artBaseLv(id);
    if (!b) return 0;
    return id === 'hundun' ? b : b * artMulAll();
  }
  function artDef(id) { return (DATA.ARTIFACTS || []).find(function (x) { return x.id === id; }); }
  function thoughtDone(id) { return !!(S.flags.thoughts && S.flags.thoughts[id]); }

  function ensureArtMarket() {
    S.flags.artMarket = Array.isArray(S.flags.artMarket) ? S.flags.artMarket.filter(function (id) { return !!artDef(id); }) : [];
    var guard = 0;
    while (S.flags.artMarket.length < 3 && guard++ < 60) {
      var pool = DATA.ARTIFACTS.filter(function (d) {
        if (S.flags.artMarket.indexOf(d.id) >= 0) return false;
        var o = artOwnedObj(d.id);
        return !o || (o.lv || 1) < 3;
      });
      if (!pool.length) break;
      S.flags.artMarket.push(pick(pool).id);
    }
  }

  function buyArtifact(id) {
    var def = artDef(id);
    if (!def) return;
    var owned = artOwnedObj(id);
    if (owned && (owned.lv || 1) >= 3) { toast('这件法宝已炼至三星圆满'); return; }
    var cost = owned ? Math.round(def.cost * 1.2 * (owned.lv || 1)) : def.cost;
    if (S.stones < cost) { toast('灵石不足（需 ' + cost + ' 灵石）'); return; }
    S.stones -= cost;
    if (owned) {
      owned.lv = (owned.lv || 1) + 1;
      log('✨ 法宝升星「' + def.name + '」炼至 ' + owned.lv + ' 星，效果增强！', 'l-gold');
      toast('✨ ' + def.name + ' 升至 ' + owned.lv + ' 星');
    } else {
      var autoOn = equippedArts().length < artSlots();
      artsList().push({ id: id, lv: 1, on: autoOn });
      log('☯ 购入法宝「' + def.name + '」（' + def.rarity + '）' + (autoOn ? '，已自动装入法宝槽！' : '，已收入乾坤袋。'), 'l-gold');
      toast('☯ 获得法宝 · ' + def.name);
    }
    SFX.wood();
    save(); render();
  }

  function rerollArtMarket() {
    if (S.stones < 12) { toast('灵石不足（需 12 灵石）'); return; }
    S.stones -= 12;
    S.flags.artMarket = [];
    ensureArtMarket();
    SFX.paper();
    save(); render();
  }

  function toggleArtOwned(idx) {
    var list = artsList(), it = list[idx];
    if (!it) return;
    if (it.on) it.on = false;
    else if (equippedArts().length < artSlots()) it.on = true;
    else { toast('法宝栏已满，请先卸下一件已装备的法宝'); return; }
    SFX.click();
    save(); render();
  }

  function sellArtOwned(idx) {
    var list = artsList(), it = list[idx];
    if (!it) return;
    var def = artDef(it.id);
    if (!def) return;
    var refund = Math.max(10, Math.round(def.cost * (it.lv || 1) * 0.6));
    S.stones += refund;
    list.splice(idx, 1);
    log('售出了一件「' + def.name + '」（' + (it.lv || 1) + '星），换回灵石 +' + refund + '。', 'l-sys');
    save(); render();
  }

  function expandArtSlot() {
    var cur = S.flags.artSlotLv || 0;
    if (cur >= DATA.ART_SLOT_COSTS.length) { toast('法宝栏位已扩至上限 6 格'); return; }
    var cost = DATA.ART_SLOT_COSTS[cur];
    if (S.stones < cost) { toast('灵石不足（需 ' + cost + ' 灵石）'); return; }
    S.stones -= cost;
    S.flags.artSlotLv = cur + 1;
    log('☯ 乾坤宝匣扩容成功！随身法宝栏位增至 ' + artSlots() + ' 格。', 'l-gold');
    SFX.wood(); save(); render();
  }

  /* ---------------- 道念参悟与秘制丹膳 ---------------- */
  function startThought(id) {
    if (thoughtDone(id)) return;
    if (S.flags.thoughtActive) { toast('已有一道念在参悟中，先把它参透吧'); return; }
    var t = DATA.THOUGHTS.find(function (x) { return x.id === id; });
    if (!t) return;
    if ((S.personality[t.pKey] || 0) < t.needP) { toast('性情「' + t.pName + '」不足 ' + t.needP + '（当前 ' + (S.personality[t.pKey] || 0) + '）'); return; }
    S.flags.thoughtActive = id;
    S.flags.thoughtStartTotal = S.total;
    log('🧘 道念初生！你开始参悟「' + t.name + '」，亲手送满 ' + t.needOrders + ' 单静心体悟。' + t.intro, 'l-evt');
    toast('入定参悟 · ' + t.name);
    save(); render();
  }

  function matsBag() {
    S.flags.mats = S.flags.mats || {};
    var m = S.flags.mats;
    if (m.herb === undefined) m.herb = 0;
    if (m.water === undefined) m.water = 0;
    if (m.fruit === undefined) m.fruit = 0;
    return m;
  }

  function buyMatPack() {
    if (S.stones < 20) { toast('灵石不足（需 20 灵石）'); return; }
    S.stones -= 20;
    var keys = ['herb', 'water', 'fruit'], m = matsBag(), got = [];
    for (var i = 0; i < 3; i++) {
      var k = pick(keys); m[k]++; got.push(DATA.MATS[k].name);
    }
    log('购得灵材小包：' + got.join('、') + '。可在「修炼」页的秘制小灶炼丹膳。', 'l-good');
    SFX.click(); save(); render();
  }

  function brewDish(id) {
    var def = (DATA.BREWS || []).find(function (x) { return x.id === id; });
    if (!def) return;
    var m = matsBag();
    for (var k in def.need) {
      if ((m[k] || 0) < def.need[k]) { toast('材料不足：需要 ' + DATA.MATS[k].name + ' ×' + def.need[k]); return; }
    }
    for (var k2 in def.need) m[k2] -= def.need[k2];
    S.flags.brewed = S.flags.brewed || {};
    S.flags.brewed[id] = (S.flags.brewed[id] || 0) + 1;
    log('🍲 秘制小灶炼成「' + def.name + '」一碟！可点击下方服用装入下一趟差事。', 'l-gold');
    SFX.wood(); save(); render();
  }

  function drinkBrew(id) {
    S.flags.brewed = S.flags.brewed || {};
    if ((S.flags.brewed[id] || 0) <= 0) { toast('丹囊中暂无这份秘制丹膳，先去小灶炼制'); return; }
    S.flags.brewed[id]--;
    if (id === 'storm') {
      S.flags.brewStorm = (S.flags.brewStorm || 0) + 1;
      log('服下「暴气灵散」：下一单配送脚力暴涨，预计耗时 -12%！', 'l-good');
    } else if (id === 'ice') {
      S.flags.brewIce = (S.flags.brewIce || 0) + 1;
      log('服下「冰心玉露糕」：下一单路途自然餐损减半！', 'l-good');
    } else if (id === 'wake') {
      if (delivery) {
        delivery.mana = maxMana();
        delivery.cds = {};
        log('喝下「醒神灵露茶」：灵力瞬间回满，所有神通冷却尽散！', 'l-gold');
        SFX.wood(); save(); render();
        toast('灵力回满 · 神通就绪');
        return;
      } else {
        S.flags.brewWake = (S.flags.brewWake || 0) + 1;
        log('饮下「醒神灵露茶」：下一单开局自动裹上一层餐品护盾！', 'l-good');
      }
    }
    SFX.wood(); save(); render();
  }

  function runFixedResult(res) {
    eff(res);
    SFX.wood();
    showResultInModal(res.log || '一切如常。', 'r-gold', '继续赶路', null);
    save(); render();
  }

  function buyFlag() {
    if (flagLv() >= 15) { toast('镖旗工装已臻化境（满级）'); return; }
    var c = flagCost();
    if (S.stones < c) { toast('灵石不足（需 ' + c + '）'); return; }
    S.stones -= c;
    S.flags.flagLv = flagLv() + 1;
    log('🚩 升级镖旗与骑手装备至 Lv.' + flagLv() + '：全队小弟效率 +6%（当前每单约 ' + autoPay() + ' 灵石）！', 'l-gold');
    save(); render();
  }

  function buyHome(id) {
    var def = (DATA.HOMESTEAD || []).find(function (x) { return x.id === id; });
    if (!def) return;
    var cur = homeLv(id);
    if (cur >= def.costs.length) { toast('已臻化境'); return; }
    var cost = def.costs[cur];
    if (S.stones < cost) { toast('灵石不足（需 ' + cost + ' 灵石）'); return; }
    S.stones -= cost;
    home()[id] = cur + 1;
    if (id === 'shelf') refillOrders();
    log('🏡 洞府修缮「' + def.name + '」至 ' + (cur + 1) + ' 级：' + def.descs[cur], 'l-gold');
    toast('🏡 修缮落成 · ' + def.name);
    save(); render();
  }

  function buyPray(id) {
    var def = (DATA.PRAYERS || []).find(function (x) { return x.id === id; });
    if (!def) return;
    S.flags.prayCd = S.flags.prayCd || {};
    var now = Date.now(), leftMs = (S.flags.prayCd[id] || 0) - now;
    if (leftMs > 0) { toast(def.name + ' 尚在灵验期，' + Math.ceil(leftMs / 60000) + ' 分钟后可再祈福'); return; }
    if (S.merit < def.cost) { toast('功德不足（需 ' + def.cost + ' 功德）'); return; }
    S.merit -= def.cost;
    S.flags.prayCd[id] = now + def.cd;
    if (id === 'pingan') S.flags.prayShield = 3;
    else if (id === 'zhaocai') S.flags.zhaocaiUntil = now + 60000;
    else if (id === 'gaiyun') {
      S.luck = S.luck >= 85 ? clamp(S.luck + 5, 0, 100) : 85;
      S.flags.offendedDemon = 0;
    } else if (id === 'lotus') {
      S.resolve = clamp(S.resolve + 25, 0, 100);
      S.flags.lotusDodges = 3;
    }
    var poem = pick(def.poems);
    log('🙏 祈福「' + def.name + '」已成（功德 -' + def.cost + '）：' + def.desc, 'l-gold');
    log('📿 签诗：' + poem, 'l-gold');
    toast('🙏 ' + def.name + ' · 心诚则灵');
    checkAchievements(); save(); render();
  }

  function usePill(kind) {
    if (kind === 'bigu') {
      if ((S.flags.biguPills || 0) <= 0) { toast('没有辟谷丹了'); return; }
      S.flags.biguPills--; S.flags.biguBuff = (S.flags.biguBuff || 0) + 1;
      log('💊 服下一枚辟谷丹：下一单配送时限 +20%（腹中暖意，脚力绵长）。', 'l-good');
    } else if (kind === 'qingxin') {
      if ((S.flags.qingxinPills || 0) <= 0) { toast('没有清心丹了'); return; }
      S.flags.qingxinPills--; S.resolve = clamp(S.resolve + 25, 0, 100);
      log('💊 服下一枚清心丹：灵台清明，道心 +25！', 'l-good');
    }
    save(); render();
  }

  function visitNpc(id) {
    var cfg = (DATA.VISITS || {})[id];
    if (!cfg) return;
    S.flags.visitCd = S.flags.visitCd || {};
    var now = Date.now(), leftMs = (S.flags.visitCd[id] || 0) - now;
    if (leftMs > 0) { toast('对方正在忙或已歇下，约 ' + Math.ceil(leftMs / 60000) + ' 分钟后可再走动'); return; }
    if (S.stones < cfg.cost) { toast('备礼的灵石不够（需 ' + cfg.cost + ' 灵石）'); return; }
    S.stones -= cfg.cost;
    S.flags.visitCd[id] = now + 4 * 60 * 1000; // 4 分钟现实冷却

    var curTrust = relOf(id).trust;
    var added = 0, gainMsg = '';
    if (curTrust < cfg.cap) {
      var maxAdd = cfg.cap - curTrust;
      added = Math.min(maxAdd, id === 'demon' ? cfg.gain : (Math.random() < 0.5 ? 1 : cfg.gain));
      if (added <= 0) added = 1;
      if (added > maxAdd) added = maxAdd;
      HgainTrustSafe(id, added);
      gainMsg = '好感 +' + added;
    } else {
      gainMsg = '情谊已至深交门槛，寻常薄礼难再增进（送 TA 的专属订单可更进一步）';
    }

    var extra = '';
    if (id === 'pill') {
      var r = Math.random();
      if (r < 0.4) { S.flags.pillBuff = (S.flags.pillBuff || 0) + 1; extra = '\n\n💊 温九回赠【回春丹】1 枚（自动生效：下一单餐损减半）。'; }
      else if (r < 0.7) { S.flags.biguPills = (S.flags.biguPills || 0) + 1; extra = '\n\n💊 温九回赠【辟谷丹】1 枚（可在下方点击服用，下一单时限 +20%）。'; }
      else { S.flags.qingxinPills = (S.flags.qingxinPills || 0) + 1; extra = '\n\n💊 温九回赠【清心丹】1 枚（可点击服用，立即回复 25 道心）。'; }
    }
    openModal('🤝 走动拜访 · ' + idToName(id), pick(cfg.lines) + '\n\n（' + gainMsg + '）' + extra, [
      { t: '告辞，接着忙活', run: closeModal },
    ], { seal: '谊' });
    checkAchievements(); save(); render();
  }

  function HgainTrustSafe(id, n) {
    if (typeof gainTrust === 'function') gainTrust(id, n);
  }
  function idToName(id) {
    var n = npcDef(id);
    return n ? n.name : id;
  }

  function readDemonLore() {
    if (relOf('demon').trust < 8) { toast('魔尊与你交情尚浅（需好感 8）'); return; }
    var cur = S.flags.demonLore || 0;
    if (cur >= 3) { toast('往事已尽数讲完'); return; }
    function show(idx) {
      if (idx >= DATA.DEMON_LORE.length) {
        S.flags.demonLore = 3;
        log('🌙 你听完了魔尊三千年的往事——隐藏结局「魔尊的深夜食堂」已解锁团圆番外。', 'l-gold');
        closeModal(); save(); render();
        return;
      }
      S.flags.demonLore = Math.max(S.flags.demonLore || 0, idx + 1);
      save(); render();
      var last = idx === DATA.DEMON_LORE.length - 1;
      openModal('🌙 魔尊往事（' + (idx + 1) + '/3）', DATA.DEMON_LORE[idx], [
        { t: last ? '陪他静一会儿（听完往事）' : '继续听下去……', run: function () {
          if (last) {
            S.flags.demonLore = 3;
            log('🌙 往事听罢——日后赴魔尊深夜食堂之约，将有别样结局。', 'l-gold');
            closeModal();
          } else show(idx + 1);
          save(); render();
        } },
      ], { seal: '忆' });
    }
    show(cur);
  }

  /* ---------------- 奇遇委托与多幕连环事件 ---------------- */
  function availableAdventure() {
    if (delivery) return null;
    var now = Date.now();
    if (S.flags.adventure && S.flags.adventure.chain) return S.flags.adventure.chain;
    if (now < (S.flags.adventureCd || 0)) return null;
    // 随机挑选一条奇遇（feast 需 Lv4 以上或去过魔域）
    var pool = ['cave', 'fox'];
    if (level() >= 4 || (S.flags.demonCount || 0) > 0) pool.push('feast', 'feast'); // feast 权重略高增加人脉线机会
    var pickId = pool[Math.floor(Math.random() * pool.length)];
    S.flags.adventure = { chain: pickId };
    save();
    return pickId;
  }

  function getAdventureOrder(chainId) {
    var ch = DATA.CHAINS[chainId];
    if (!ch) return null;
    // 选当前已解锁的最远区域做奇遇背景（报酬更匹配）
    var areas = unlockedAreas();
    var areaIdx = areas[areas.length - 1] || 0;
    var area = DATA.AREAS[areaIdx];
    return {
      id: 'adv_' + chainId,
      customer: '奇遇 · ' + ch.name.split(' · ')[0],
      food: '随行干粮与心意',
      area: areaIdx,
      pay: Math.round((area.payMin + area.payMax) / 2 * 1.6 * 1.2),
      limit: Math.ceil((10 + area.dist * 10) * 1.6),
      special: 'adventure',
      chain: chainId,
      note: ch.note,
    };
  }

  function startAdventure(chainId) {
    if (delivery) return;
    var ch = DATA.CHAINS && DATA.CHAINS[chainId];
    if (!ch) return;
    var order = getAdventureOrder(chainId);
    if (!order) return;
    var w = currentWeather();
    var choices = DATA.ROUTES.map(function (route) {
      var st = routeStats(route);
      var est = Math.ceil(baseTime(order) * st.time / speed());
      return {
        t: route.ico + ' ' + route.name + (st.boosted ? ' ✨' : ''),
        hint: route.desc + ' 预计 ' + est + 's · 事件密度 ×' + st.event.toFixed(1) + ' · 奇遇途中必定发生',
        run: function () { closeModal(); beginDelivery('adv_' + chainId, route.id); },
      };
    });
    choices.push({ t: '再想想（奇遇会留在榜上等你）', run: closeModal });
    openModal('✦ 奇遇委托 · ' + ch.name, order.note + '\n\n当前天机：' + w.ico + ' ' + w.name, choices, { seal: '奇' });
  }

  function openChainStage(chainId, stageId) {
    var ch = DATA.CHAINS[chainId];
    if (!ch || !delivery) return;
    var st = ch.stages[stageId];
    if (!st) { delivery.chainNext = null; closeModal(); return; }
    var ctx = { s: S, order: delivery.order, eff: eff };
    S.__lv = level();

    function advanceWithOut(chObj) {
      runChoiceFlow(chObj, ctx, {
        onNextStage: function (nextId) {
          if (nextId) {
            if (delivery) delivery.chainNext = nextId;
            save(); render();
            openChainStage(chainId, nextId);
          } else {
            if (delivery) delivery.chainNext = null;
            closeModal(); save(); render();
          }
        },
      });
    }

    var revealLv = (delivery.foresight || S.arts.shenshi >= 3) ? 3 : (S.arts.shenshi >= 1 ? 1 : 0);
    var choices = st.choices
      .filter(function (chObj) { return !chObj.cond || chObj.cond(ctx); })
      .map(function (chObj) {
        return {
          t: chObj.t, hint: chObj.hint, tag: oddsTag(chObj, revealLv),
          t: chObj.t, hint: chObj.hint, tag: oddsTag(chObj, revealLv), tip: modifierTip(chObj, null),
          run: function () { advanceWithOut(chObj); },
        };
      });

    if (S.arts.shenshi >= 1) {
      var cost = hasBuild('风行剑送流') ? 6 : 8;
      choices.unshift({
        t: '👁️ 灵眸绕路（放弃探查）', disabled: S.resolve < cost,
        hint: '消耗 ' + cost + ' 道心 · 不进奇遇直接抽身（后续奇遇结束）',
        run: function () {
          if (S.resolve < cost) return;
          S.resolve -= cost;
          delivery.chainNext = null;
          log('你运用灵眸避开是非之地，奇遇作罢，专心赶路。', 'l-sys');
          closeModal(); save(); render();
        },
      });
    }
    var txt = st.text;
    if (revealLv >= 3 && stageId === 's1') {
      txt += '\n\n👁️ 灵眸微光：奇遇自有定数，心怀善念或持名刺者往往能逢凶化吉。';
    }
    openModal(st.title, txt, choices, { seal: '奇' });
    log('✦ 奇遇连环：' + st.title, 'l-evt');
  }

  /* ---------------- 结局 ---------------- */
  function endingAvailable(id) {
    if (S.endings.indexOf(id) >= 0) return false;
    if (id === 'home') return S.stones >= 6666 && level() >= 6;
    if (id === 'tycoon') {
      var rate = goodRate();
      return S.stones >= 9999 && rate !== null && rate >= 85 && S.total >= 80;
    }
    if (id === 'ascend') return S.merit >= 1000;
    if (id === 'demon') return (S.flags.demonCount || 0) >= 3;
    return false;
  }
  function checkDemonEnding() {
    // 魔尊隐藏结局改为订单页「魔尊的邀约」由玩家主动赴约触发，绝不自动打断
    if (endingAvailable('demon') && !S.flags.demonInviteNotified) {
      S.flags.demonInviteNotified = 1;
      log('🌙 魔尊托人捎来一张请帖（已放在接单页顶部）：你可以随时赴约，也可以先把手头的事做完。', 'l-gold');
    }
  }
  function doEnding(id) {
    var e = DATA.ENDINGS.find(function (x) { return x.id === id; });
    if (!e) return;
    if (id === 'home') S.stones -= 6666;
    if (id === 'tycoon') S.stones -= 9999;
    S.endings.push(id);
    S.flags.lifeEndings = (S.flags.lifeEndings || 0) + 1;
    unlockAch('ending');
    log('📜 达成结局：' + e.name, 'l-gold');
    var txt = e.text;
    if (id === 'demon' && (S.flags.demonLore || 0) >= 3) {
      txt += '\n\n【团圆番外】\n他望着你，忽然笑了：「原来三千年前你送的不是粥……是一个人熬着的那口气。」\n「上一世你在人间给我送了五年的餐，这一世换我在魔宫等了你三千年的外卖。」\n他给你盛了一碗粥，又给自己盛了一碗。窗外的魔火，今夜不冷了。';
    }
    openModal('📜 ' + e.name, txt + '\n\n—— 第 ' + S.run + ' 世 · 完 ——', [
      { t: '继续这一世（自由模式）', run: function () { closeModal(); save(); render(); } },
      { t: '♻️ 满意了，进入轮回（结算天道印记重开）', run: reincarnate },
    ]);
    save();
    render();
  }
  function reincarnate() {
    var earned = 1 + (S.flags.lifeEndings || 0) + Math.floor(S.total / 100);
    META.marks += earned;

    var legacy = Math.min(0.5, S.legacySpeed + 0.05);
    var keepRegulars = tLv('bond') >= 1 ? (S.flags.regulars || {}) : null;

    S = freshState(S.run + 1, legacy, S.achievements, S.endings);
    S.stones += 150 * tLv('wealth');
    if (tLv('scout') >= 1) S.riders = 1;
    S.flags.wrathShield = tLv('shield');
    if (keepRegulars) S.flags.regulars = keepRegulars;

    delivery = null;
    orders = [];
    riderAcc = 0;
    pendingWrath = false;
    refillOrders();
    log('♻️ 第 ' + S.run + ' 世开始了。你带着一丝前世记忆——跑得比上一世快了一点。', 'l-gold');
    log('🌀 天道结算：获得 ' + earned + ' 枚天道印记（现有 ' + META.marks + ' 枚，可在「修炼」页兑换轮回天赋）。', 'l-gold');
    if (tLv('scout') >= 1) log('🐣 伯乐之眼生效：这一世开局便有一名骑手小弟追随你。', 'l-good');
    if (keepRegulars && Object.keys(keepRegulars).length) log('❤️ 前世旧识生效：老熟客们还记得你。', 'l-good');
    log(DATA.RIVAL.taunt, 'l-evt');
    closeModal();
    save();
    render();
  }

  /* ---------------- 商铺 ---------------- */
  function buyMount(i) {
    var m = DATA.MOUNTS[i];
    if (S.mount >= i || S.stones < m.cost || level() < m.lv) return;
    S.stones -= m.cost;
    S.mount = i;
    log('🐎 购入坐骑「' + m.name + '」！配送速度提升至 ' + speed().toFixed(2) + 'x。', 'l-gold');
    checkAchievements(); save(); render();
  }
  function buyBox(id) {
    var def = DATA.BOX.find(function (x) { return x.id === id; });
    var cur = S.box[id];
    if (cur >= def.max || S.stones < def.costs[cur]) return;
    S.stones -= def.costs[cur];
    S.box[id]++;
    log('🧰 外卖箱强化「' + def.name + '」升至 ' + S.box[id] + ' 级。', 'l-gold');
    save(); render();
  }
  function buyArt(id) {
    var def = DATA.ARTS.find(function (x) { return x.id === id; });
    var cur = S.arts[id];
    if (cur >= def.max || S.merit < def.costs[cur]) return;
    S.merit -= def.costs[cur];
    S.arts[id]++;
    log('📖 参悟功法「' + def.name + '」' + S.arts[id] + ' 层。', 'l-gold');
    guideAdvance('art');
    save(); render();
  }
  function buyRider() {
    if (S.riders >= DATA.RIDERS.max || S.stones < riderCost()) return;
    S.stones -= riderCost();
    S.riders++;
    log('🐣 第 ' + S.riders + ' 名骑手小弟入职！他会自动帮你送「' + DATA.AREAS[autoArea()].name + '」的单。', 'l-gold');
    checkAchievements(); save(); render();
  }
  function buyDispatch(i) {
    var dsp = DATA.DISPATCH[i];
    if (S.dispatch !== i || S.stones < dsp.cost) return;
    S.stones -= dsp.cost;
    S.dispatch = i + 1;
    log('🗺️ 购得「' + dsp.name + '」！小弟们现在能送「' + DATA.AREAS[dsp.area].name + '」的单了。', 'l-gold');
    save(); render();
  }
  function buyBiaoEscort() {
    if (relOf('biao').trust < 1) { toast('尚未结识铁牛'); return; }
    if ((S.flags.biaoEscort || 0) >= 3) { toast('押运符最多囤 3 张'); return; }
    var costB = relOf('biao').trust >= 3 ? 18 : 30;
    if (S.stones < costB) { toast('灵石不足（需 ' + costB + ' 灵石）'); return; }
    S.stones -= costB;
    S.flags.biaoEscort = (S.flags.biaoEscort || 0) + 1;
    log('购得铁牛押运符一张：下一趟寻常劫道凶险，铁牛替你摆平！', 'l-gold');
    save(); render();
  }
  function buyTalent(id) {
    var def = DATA.TALENTS.find(function (x) { return x.id === id; });
    var cur = tLv(id);
    if (!def || cur >= def.max || META.marks < def.costs[cur]) return;
    META.marks -= def.costs[cur];
    META.talents[id] = cur + 1;
    log('🌀 轮回天赋「' + def.name + '」升至 ' + (cur + 1) + ' 级，自下一世起生效。', 'l-gold');
    if (id === 'eye') refillOrders();
    save(); render();
  }

  /* ---------------- 灵蝶 · 天降机缘 ---------------- */
  function scheduleButterfly() {
    butterflyAt = Date.now() + rnd(DATA.BUTTERFLY.minGap, DATA.BUTTERFLY.maxGap) * 1000;
  }
  function spawnButterfly() {
    butterflyAt = Infinity;
    var b = document.createElement('button');
    b.className = 'butterfly';
    b.textContent = '🦋';
    b.style.left = rnd(8, 82) + 'vw';
    b.style.top = rnd(12, 62) + 'vh';
    b.title = '灵蝶！快点它！';
    b.addEventListener('click', function () {
      if (b.parentNode) b.parentNode.removeChild(b);
      butterflyReward();
      scheduleButterfly();
    });
    document.body.appendChild(b);
    setTimeout(function () {
      if (b.parentNode) {
        b.parentNode.removeChild(b);
        log('🦋 灵蝶扇了扇翅膀，飞走了。', 'l-sys');
      }
      scheduleButterfly();
    }, DATA.BUTTERFLY.life * 1000);
  }
  function butterflyReward() {
    var boost = S.luck >= 70 ? 1.5 : 1; // 气运旺盛，灵蝶也更慷慨
    var r = Math.random();
    if (r < 0.4) {
      var g = Math.round(clamp(Math.round(S.stones * 0.15) + 10, 10, 500) * boost);
      S.stones += g;
      toast('🦋 灵蝶赐福：灵石 +' + g);
      log('🦋 灵蝶落在你肩头，抖落一地灵石粉（+' + g + ' 灵石）。', 'l-gold');
    } else if (r < 0.65) {
      var m = Math.round(rnd(8, 15) * boost);
      S.merit += m;
      toast('🦋 灵蝶赐福：功德 +' + m);
      log('🦋 灵蝶绕你飞了三圈，功德 +' + m + '。', 'l-gold');
    } else if (r < 0.85) {
      S.buffs.speedUntil = Date.now() + 60000 * boost;
      toast('🦋 灵蝶赐福：神速 ' + Math.round(60 * boost) + ' 秒！');
      log('🦋 灵蝶翅膀上的风灌进你的鞋底——配送速度翻倍！', 'l-gold');
    } else {
      S.buffs.safeNext = 1;
      toast('🦋 灵蝶赐福：平安符（下一单零损耗）');
      log('🦋 灵蝶化作一道平安符贴在餐箱上：下一单餐品零损耗。', 'l-gold');
    }
    S.flags.butterflies = (S.flags.butterflies || 0) + 1;
    checkAchievements();
    save();
    render();
  }

  /* ---------------- 弹窗 ---------------- */
  function openModal(title, text, choices, opts) {
    dismissSettle();
    modalOpen = true;
    if (delivery && !delivery.pauseStart) delivery.pauseStart = Date.now();
    $('#modalTitle').textContent = title;
    stopType();
    var mt = $('#modalText');
    if (opts && opts.input) {
      mt.textContent = text;
      mt.appendChild(document.createElement('br'));
      var inp = document.createElement('input');
      inp.id = 'modalInput';
      inp.className = 'text-input';
      inp.maxLength = 12;
      inp.placeholder = opts.input.placeholder || '';
      inp.value = opts.input.value || '';
      mt.appendChild(inp);
      setTimeout(function () { inp.focus(); }, 60);
    } else {
      typeText(mt, text);
    }
    var sealEl = $('#modalSeal');
    if (sealEl) {
      var stxt = (opts && opts.seal) || '闻';
      if (title.indexOf('渡劫') >= 0 || title.indexOf('天谴') >= 0) stxt = '劫';
      else if (title.indexOf('结局') >= 0) stxt = '终';
      else if (title.indexOf('试炼') >= 0) stxt = '试';
      else if (title.indexOf('择路') >= 0) stxt = '路';
      else if (title.indexOf('暗中') >= 0) stxt = '隐';
      sealEl.textContent = stxt;
    }
    var keys = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
    var box = $('#modalChoices');
    box.innerHTML = '';
    choices.forEach(function (ch, idx) {
      var b = document.createElement('button');
      b.className = 'btn modal-choice' + (ch.routine ? ' routine-btn' : '');
      if (ch.disabled) b.disabled = true;
      if (ch.tip) b.setAttribute('data-tip', ch.tip);
      var inner = '<span class="choice-key">' + (idx < keys.length ? keys[idx] : (idx + 1)) + '</span><span class="choice-body">' +
        '<span class="choice-title">' + esc(ch.t) + '</span>';
      if (ch.tag) inner += '<span class="odds-pill">' + esc(ch.tag) + '</span>';
      if (ch.hint) inner += '<span class="hint">' + esc(ch.hint) + '</span>';
      inner += '</span><span class="keycap">' + (idx + 1) + '</span>';
      b.innerHTML = inner;
      b.addEventListener('click', function (ev) {
        if (b.disabled) return;
        if (ev) ev.stopPropagation();
        ch.run();
      });
      box.appendChild(b);
    });
    $('#modalMask').classList.remove('hidden');
  }
  function closeModal() {
    modalOpen = false;
    if (delivery && delivery.pauseStart) {
      delivery.paused += Date.now() - delivery.pauseStart;
      delivery.pauseStart = 0;
    }
    $('#modalMask').classList.add('hidden');
  }

  /* ---------------- 命名 ---------------- */
  function promptName() {
    openModal('🖋️ 敢问骑手尊姓大名？',
      '踏入修仙界，总得有个名号。它将刻在骑手榜上，与燕十三一争高下。',
      [{ t: '就叫这个了', run: function () {
        var inp = $('#modalInput');
        var v = (inp && inp.value || '').trim();
        META.name = v || '无名骑手';
        log('🖋️ 从此修仙界多了一位骑手：' + META.name + '。', 'l-gold');
        closeModal();
        save();
        render();
        if (!S.flags.welcomed) {
          S.flags.welcomed = 1;
          setTimeout(showWelcome, 350);
        }
      } }],
      { input: { placeholder: '输入你的骑手名号（12 字内）', value: '' } });
  }

  /* ---------------- 离线结算 ---------------- */
  function settleOffline() {
    if (!lastSeenSave || S.riders <= 0) return;
    var away = Math.min((Date.now() - lastSeenSave) / 1000, offlineCapSec());
    if (away < riderInterval()) return;
    var trips = Math.floor(away / riderInterval());
    var n = trips * S.riders;
    if (n <= 0) return;
    var perUnit = autoPay();
    var expB = S.exp, merB = S.merit;
    completeAutoOrders(n);
    var gain = S.stones - (S.stones - n * perUnit); // 灵石增量 = n * perUnit
    gain = n * perUnit;
    var hours = away >= 3600 ? (away / 3600).toFixed(1) + ' 小时' : Math.round(away / 60) + ' 分钟';
    openModal('🌙 你离开了 ' + hours,
      '你不在的这段时间，' + S.riders + ' 名骑手小弟替你送了 ' + n + ' 单。\n\n' +
      '灵石入账：+' + gain + '　带队经验：+' + (S.exp - expB) + '　功德：+' + (S.merit - merB) + '\n\n（离线收益上限 ' + (homeLv('shelf') >= 3 ? 12 : 8) + ' 小时；小弟代送也能帮你涨境界哦）',
      [{ t: '辛苦了，晚上加鸡腿', run: function () { closeModal(); save(); render(); } }]);
    log('🌙 离线结算：小弟代送 ' + n + ' 单，+' + gain + ' 灵石。', 'l-gold');
  }

  /* ---------------- 渲染 ---------------- */
  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function renderStats() {
    var st = $('#stStones');
    if (lastStones !== null && lastStones !== S.stones) {
      var p = st.parentNode;
      p.classList.remove('flash');
      void p.offsetWidth;
      p.classList.add('flash');
    }
    lastStones = S.stones;
    st.textContent = S.stones;
    $('#stMerit').textContent = S.merit;
    var rate = goodRate();
    $('#stRate').textContent = rate === null ? '--' : rate + '%';
    $('#stRate').className = 'v ' + (rate !== null && rate >= 85 ? 'green' : rate !== null && rate < 60 ? 'red' : '');
    $('#stLevel').textContent = levelTitle();
    $('#stMount').textContent = DATA.MOUNTS[S.mount].name;
    $('#stTotal').textContent = S.total + ' 单';
    $('#stLuck').textContent = S.luck;
    $('#stResolve').textContent = S.resolve;
    $('#runTag').textContent = (META.name ? META.name + (S.run > 1 ? ' · ' : '') : '') + (S.run > 1 ? '第 ' + S.run + ' 世' : '');
    var sn = document.getElementById('sideName');
    if (sn) sn.textContent = displayName();
    var eb = document.getElementById('sideExpBar'), et = document.getElementById('sideExpText');
    if (eb || et) {
      var rawLv = rawLevel();
      var curBase = DATA.LEVELS[rawLv - 1] ? DATA.LEVELS[rawLv - 1].exp : 0;
      var nextDef = DATA.LEVELS[rawLv] || null;
      var pct = nextDef ? clamp((S.exp - curBase) / Math.max(1, nextDef.exp - curBase) * 100, 0, 100) : 100;
      if (eb) eb.style.width = pct + '%';
      if (et) et.textContent = '修为 ' + S.exp + (nextDef ? ' / ' + nextDef.exp : ' · 已臻化境');
    }
    var lb = document.getElementById('barLuckSide'), rb = document.getElementById('barResolveSide');
    if (lb) lb.style.width = S.luck + '%';
    if (rb) rb.style.width = S.resolve + '%';
    var sg = document.getElementById('sideGear');
    if (sg) sg.innerHTML = '<div class="g-row"><span>坐骑速度</span><b>' + speed().toFixed(2) + 'x</b></div>' +
      '<div class="g-row"><span>保温结界</span><b>' + S.box.warm + '/3</b></div>' +
      '<div class="g-row"><span>定餐禁制</span><b>' + S.box.seal + '/3</b></div>' +
      '<div class="g-row"><span>乾坤扩容</span><b>' + S.box.space + '/3</b></div>' +
      ((S.flags.beastToken ? '<div class="g-row"><span class="pine">信物</span><b>兽王令</b></div>' : ''));
    // 灵石数值变化时轻微回弹
    var stNow = S.stones;
    if (renderStats._lastSt !== undefined && renderStats._lastSt !== stNow) {
      st.classList.remove('bump'); void st.offsetWidth; st.classList.add('bump');
    }
    renderStats._lastSt = stNow;
  }

  function renderBanner() {
    var b = $('#banner');
    if (!delivery) { b.classList.add('hidden'); renderBanner._lastTicks = null; renderSkills(); return; }
    b.classList.remove('hidden');
    var o = delivery.order;
    var el = elapsed(delivery);
    var prog = clamp(el / delivery.expect * 100, 0, 100);
    var left = Math.ceil(o.limit - el);
    $('#bannerOrder').innerHTML =
      '送给 <b>' + esc(o.customer) + '</b> · ' + esc(o.food) +
      ' <span class="muted small">（' + DATA.AREAS[o.area].name + '）</span>' +
      (modalOpen ? ' <span class="muted small">⏸ 抉择中</span>' : '');
    $('#barProg').style.width = prog + '%';
    $('#barFood').style.width = delivery.integrity + '%';
    $('#txtFood').textContent = '完整 ' + Math.round(delivery.integrity) + '%';
    var t = $('#txtTime');
    t.textContent = left >= 0 ? '剩 ' + left + 's' : '超时 ' + (-left) + 's';
    t.className = 'bar-num' + (left < 0 ? ' late' : '');
    var rr = document.getElementById('roadRunner');
    if (rr) rr.style.left = Math.min(95, prog * 0.88) + '%';
    var rt = document.getElementById('roadTicks');
    if (rt) {
      var thtml = '';
      delivery.events.forEach(function (efPos, idx) {
        var cls = idx < delivery.fired ? 'done' : 'pending';
        thtml += '<span class="road-tick ' + cls + '" style="left:' + (efPos * 88) + '%"></span>';
      });
      if (renderBanner._lastTicks !== thtml) { rt.innerHTML = thtml; renderBanner._lastTicks = thtml; }
    }
    renderSkills();
  }

  function buffLine() {
    var parts = [];
    if (Date.now() < S.buffs.speedUntil) parts.push('神速 · 速度×2（剩 ' + Math.ceil((S.buffs.speedUntil - Date.now()) / 1000) + 's）');
    if (S.buffs.safeNext > 0) parts.push('平安符 · 下一单零损耗');
    if ((S.flags.wrathShield || 0) > 0) parts.push('天道庇护 ×' + S.flags.wrathShield);
    if (Date.now() < (S.flags.zhaocaiUntil || 0)) parts.push('招财香 · 小费翻倍（剩 ' + Math.ceil(((S.flags.zhaocaiUntil || 0) - Date.now()) / 1000) + 's）');
    if ((S.flags.prayShield || 0) > 0) parts.push('平安醮 · 自带护盾单 ×' + S.flags.prayShield);
    if ((S.flags.biguBuff || 0) > 0) parts.push('辟谷丹 · 下 ' + S.flags.biguBuff + ' 单时限 +20%');
    return parts.length ? '<div class="small buff-line center">' + parts.join(' · ') + '</div>' : '';
  }
  function renderBuffs() {
    var bar = $('#buffBar');
    if (!bar) return;
    var html = buffLine();
    if (html) { bar.innerHTML = html; bar.classList.remove('hidden'); }
    else { bar.innerHTML = ''; bar.classList.add('hidden'); }
  }

  /* ---------------- 配送神通 ---------------- */
  var lastSkillsHtml = null;
  function availableSkills() {
    return DATA.SKILLS.filter(function (sk) {
      return !sk.npc || relOf(sk.npc).trust >= (sk.npcTrust || 0);
    });
  }
  function castSkill(id) {
    var d = delivery;
    if (!d) return;
    var sk = availableSkills().find(function (x) { return x.id === id; });
    if (!sk) return;
    var now = Date.now();
    var cost = skillCost(sk);
    var cdLeft = d.cds[id] ? Math.ceil((d.cds[id] - now) / 1000) : 0;
    if (cdLeft > 0) { toast(sk.name + '尚在调息（剩 ' + cdLeft + 's）'); return; }
    if (d.mana < cost) { toast('灵力不足（需 ' + cost + '）'); return; }
    d.mana -= cost;
    d.cds[id] = now + skillCd(sk) * 1000;
    countDecision();
    if (id === 'yufeng') {
      d.yufengUntil = now + sk.dur * 1000;
      log('🌀 御风诀！你足下生风，身法陡然加快（' + sk.dur + 's 速度 ×1.8）。', 'l-good');
    } else if (id === 'zhenshi') {
      d.shield = true;
      log('🛡️ 镇食诀！一层微光裹住餐箱：下一次餐损免疫。', 'l-good');
    } else if (id === 'dunying') {
      d.stealth = true;
      log('🫥 遁影诀！你身形淡去——下一个变故将被暗中观察。', 'l-good');
    } else if (id === 'suodi') {
      d.start -= d.expect * 0.18 * 1000;
      d.integrity = clamp(d.integrity - 4, 0, 100);
      log('缩地符燃尽，你一步跨出十丈远！行程推进 18%，餐品颠簸 -4%。', 'l-good');
    } else if (id === 'shenji') {
      d.foresight = true;
      log('神机诀起卦！卦象清明——本单下一次途中变故你将洞若观火。', 'l-gold');
    } else if (id === 'jianxian') {
      d.start -= d.expect * 0.35 * 1000;
      log('一道剑光撕裂云海！沈孤鸿御剑开路，提着你直飞出 35% 的路程，餐汤一滴未洒。', 'l-gold');
    }
    renderSkills(true);
  }
  function renderSkills(force) {
    var box = $('#skills');
    if (!box) return;
    if (!delivery) {
      if (lastSkillsHtml !== '') { box.innerHTML = ''; box.classList.add('hidden'); lastSkillsHtml = ''; }
      return;
    }
    var d = delivery, now = Date.now();
    var html = '<div class="mana-row">灵力 <b>' + Math.floor(d.mana) + '</b>/' + maxMana() + '</div>';
    availableSkills().forEach(function (sk) {
      var cost = skillCost(sk);
      var cdLeft = d.cds[sk.id] ? Math.ceil((d.cds[sk.id] - now) / 1000) : 0;
      var active = (sk.id === 'yufeng' && now < d.yufengUntil) ||
                   (sk.id === 'zhenshi' && d.shield) ||
                   (sk.id === 'dunying' && d.stealth) ||
                   (sk.id === 'shenji' && d.foresight);
      var dis = d.mana < cost || cdLeft > 0 || !!active;
      html += '<button class="skill-btn' + (active ? ' active' : '') + '" data-skill="' + sk.id + '"' +
        (dis ? ' disabled' : '') + ' title="' + esc(sk.desc) + '">' +
        '<span class="sk-ico">' + sk.ico + '</span><span>' + sk.name +
        (active ? ' · 生效中' : cdLeft > 0 ? '（' + cdLeft + 's）' : '') +
        '</span>' + (!active && cdLeft <= 0 ? '<span class="mana-cost">' + cost + '</span>' : '') +
        '</button>';
    });
    if (force || html !== lastSkillsHtml) {
      box.innerHTML = html;
      box.classList.remove('hidden');
      lastSkillsHtml = html;
    }
  }

  function questHtml() {
    ensureQuests();
    var html = '<div class="order quest"><div class="o-head"><span class="o-name">门派悬赏</span>' +
      '<span class="o-area">全清奖 50 灵石 · 自动刷新</span></div>';
    S.quests.forEach(function (q) {
      var d = questDef(q.id);
      if (!d) return;
      var done = q.prog >= d.target;
      html += '<div class="q-row' + (done ? ' done' : '') + '"><span><i class="q-mark">' + (done ? '毕' : '') + '</i>' + esc(d.name) + ' · ' + esc(d.desc) + '</span>' +
        '<span class="q-prog">' + Math.min(q.prog, d.target) + '/' + d.target + '</span></div>';
    });
    return html + '</div>';
  }

  function renderOrders() {
    var pane = $('#pane-orders');
    if (delivery) {
      pane.innerHTML =
        '<div class="paper-note center">餐箱已在途中，留意上方行程与餐品条。途中若有变故，会传音至你耳畔。</div>';
      return;
    }
    var html = '';
    var rate = goodRate();
    var readyEnds = ['home', 'tycoon', 'ascend', 'demon'].filter(function (eid) { return endingAvailable(eid); });
    if (readyEnds.length) {
      html += '<article class="order special foil-card"><span class="o-seal">缘</span>' +
        '<div class="o-head"><span class="o-name">结局机缘 · 已可证道</span><span class="o-area">可达成结局 ' + readyEnds.length + ' 个 · 由你决定何时收官</span></div>' +
        '<div class="o-body small">天道已认可你这一世的修行成果。你可以择一达成，也可以继续游历，把更多结局与故事收入囊中。</div>' +
        '<div class="end-btns">' + readyEnds.map(function (eid) {
          var ed = DATA.ENDINGS.find(function (x) { return x.id === eid; });
          return '<button class="btn o-btn" data-ending="' + eid + '" title="' + esc(ed.need) + '">证 · ' + esc(ed.name.split(' · ')[1] || ed.name) + '</button>';
        }).join('') + '</div></article>';
    }
    var advId = availableAdventure();
    if (advId && DATA.CHAINS && DATA.CHAINS[advId]) {
      var advO = getAdventureOrder(advId), advC = DATA.CHAINS[advId];
      html += '<article class="order special adv-order foil-card"><span class="o-seal">奇</span>' +
        '<div class="o-head"><span class="o-name">奇遇委托 · ' + advC.name + '</span><span class="o-area">多幕连环奇遇 · 报酬 ×1.6</span></div>' +
        '<div class="o-body"><span class="o-food">' + DATA.AREAS[advO.area].name + '方向 · 特殊差事</span></div>' +
        '<div class="o-note">' + advC.note + '</div>' +
        '<div class="o-foot"><div class="o-meta"><span>酬 <b class="o-pay">' + advO.pay + '</b></span><span>限 <b>' + advO.limit + 's</b></span></div>' +
        '<button class="btn primary o-btn" data-adventure="' + advId + '">接奇遇出发</button></div></article>';
    }
    var cw = currentWeather();
    var wMin = Math.ceil(weatherNextInSec() / 60);
    html += '<div class="weather-strip"><span class="w-seal">' + cw.ico + '</span><div class="w-body">' +
      '<div class="w-head"><b>' + cw.name + '</b><span>下次轮换约 ' + wMin + ' 分钟后 · 突破境界即刻易天</span></div>' +
      '<div class="w-desc">' + cw.desc + '</div></div></div>';
    html += guideHtml() + questHtml();
    orders.forEach(function (o) {
      var est = Math.ceil(baseTime(o) / speed());
      var risky = est > o.limit;
      var ft = foodTrait(o.food);
      var sealTxt = o.trial ? '试' : o.special === 'demon' ? '魔' : o.special === 'rush' ? '急' : o.special === 'bigshot' ? '约' : o.special === 'biaolian' ? '镖' : o.special === 'demonfavor' ? '赏' : o.regular ? '熟' : o.npc ? '友' : '';
      var sealHtml = sealTxt ? '<span class="o-seal">' + sealTxt + '</span>' : '';
      var tagHtml = ft ? '<span class="food-tag" title="' + esc(ft.name + '：' + ft.desc) + '">' + ft.tag + ' · ' + ft.name + '</span>' : '';
      html += '<article class="order' + (o.trial ? ' trial' : o.special ? ' special foil-card' : '') + '">' + sealHtml +
        '<div class="o-head"><span class="o-name">' + esc(o.customer) + '</span>' +
        '<span class="o-area">' + DATA.AREAS[o.area].name + ' · 距此 ' + DATA.AREAS[o.area].dist + ' 程</span></div>' +
        '<div class="o-body"><span class="o-food">' + esc(o.food) + '</span>' + tagHtml + '</div>' +
        (o.note ? '<div class="o-note">' + esc(o.note) + '</div>' : '') +
        '<div class="o-foot"><div class="o-meta">' +
        '<span>酬 <b class="o-pay">' + o.pay + '</b></span>' +
        '<span>限 <b>' + o.limit + 's</b></span>' +
        '<span>需 <b' + (risky ? ' class="red"' : '') + '>' + est + 's</b></span>' +
        '</div>' +
        '<button class="btn primary o-btn" data-accept="' + o.id + '">' + (o.trial ? '迎接试炼' : o.special ? '揭榜急送' : '揭榜起送') + '</button></div></article>';
    });
    var rerollCost = rerollCostVal();
    html += '<div class="row-btns">' +
      '<button class="btn" id="btnReroll">换一批榜文（-' + rerollCost + ' 灵石）</button>' +
      '<button class="btn' + (S.meditating ? ' primary' : '') + '" id="btnMeditate">' + (S.meditating ? '吐纳调息中…' : '打坐吐纳（功德与道心）') + '</button></div>';
    var ps = playerScore(), rs = rivalScore();
    html += '<div class="ledger-summary">' +
      '<div>难度 · ' + difficulty().name + '　好评率 ' + (rate === null ? '--' : rate + '%') +
      '　连好评 ' + S.goodStreak + '　连差评 ' + S.badStreak + '（三连差评遭天谴）</div>' +
      ((S.flags.heat || 0) >= 2 ? '<div class="heat-line">五星连击 ×' + S.flags.heat + ' · 报酬 +' + Math.min(S.flags.heat * 5, hasBuild('赏金急脚流') ? 35 : 25) + '%</div>' : '') +
      '<div>骑手榜 · ' + esc(displayName()) + ' <b>' + ps + '</b> 分' + (ps > rs ? '（榜首）' : '（次席）') + '　对　蓝袍宗·燕十三 <b>' + rs + '</b> 分</div>' +
      '</div>';
    pane.innerHTML = html;
  }

  function homeSvgHtml() {
    var w = homeLv('warmStove'), t = homeLv('teaRoom'), sh = homeLv('shelf'), sp = homeLv('spring');
    function lvTxt(n, x, y) { return n > 0 ? '<text x="' + x + '" y="' + y + '" font-size="10" fill="#8d281d" font-family="serif">' + '壹贰叁'.slice(n - 1, n) + '</text>' : ''; }
    return '<svg viewBox="0 0 600 175" class="home-svg" aria-label="我的洞府小院">' +
      '<rect x="2" y="2" width="596" height="171" fill="#f5efe1" stroke="#a89777" stroke-width="1"/>' +
      // 远山淡影
      '<path d="M10 42 Q60 14 110 40 T210 38 T320 40" fill="none" stroke="#cbbd9e" stroke-width="1.2"/>' +
      // 围墙与瓦顶
      '<path d="M30 130 V55 L40 50 L50 55 H560 L570 50 L580 55 V130" fill="none" stroke="#8a785f" stroke-width="1.3"/>' +
      // 月亮门
      '<circle cx="538" cy="90" r="22" fill="none" stroke="#8a785f" stroke-width="1.4"/>' +
      // 翠竹点缀
      '<path d="M46 126 L50 78 M53 126 L58 85 M50 96 L42 90 M54 104 L62 98" fill="none" stroke="#3b5c47" stroke-width="1.3"/>' +
      // 主屋
      '<path d="M230 130 V84 L200 88 L275 58 L350 88 L320 84 V130 Z" fill="none" stroke="#2a2016" stroke-width="1.6"/>' +
      '<rect x="262" y="100" width="26" height="30" fill="none" stroke="#2a2016" stroke-width="1.3"/>' +

      // 灵火暖灶（左下）
      (w > 0
        ? '<g><path d="M62 130 V104 L84 92 L106 104 V130" fill="none" stroke="#2a2016" stroke-width="1.5"/><path d="M96 98 V80 H102 V101" fill="none" stroke="#2a2016" stroke-width="1.3"/>' +
          '<path d="M' + (98 + 1) + ' 80 Q95 ' + (70 - w * 3) + ' 100 ' + (60 - w * 3) + '" fill="none" stroke="#9b8c72" stroke-width="1.2"/>' +
          (w >= 1 ? '<path d="M76 130 L80 118 L83 126 L87 114 L91 130 Z" fill="#b33628"/>' : '') +
          (w >= 3 ? '<circle cx="83" cy="122" r="14" fill="rgba(179,54,40,0.12)" stroke="none"/>' : '') + lvTxt(w, 72, 143) + '</g>'
        : '<g stroke="#cbbd9e" stroke-dasharray="3 3" fill="none"><rect x="62" y="104" width="44" height="26"/></g><text x="60" y="146" font-size="10" fill="#8a785f">暖灶未建</text>') +

      // 灵泉浴池（左上内院）
      (sp > 0
        ? '<g><ellipse cx="165" cy="118" rx="32" ry="13" fill="' + (sp >= 2 ? 'rgba(59,90,105,0.14)' : 'none') + '" stroke="#3b5a69" stroke-width="1.5"/>' +
          (sp >= 2 ? '<path d="M150 104 Q146 95 151 88 M165 103 Q161 94 166 86" fill="none" stroke="#3b5a69" stroke-width="1.1"/>' : '') +
          (sp >= 3 ? '<ellipse cx="165" cy="118" rx="20" ry="7" fill="none" stroke="#3b5a69" stroke-width="1.2"/>' : '') + lvTxt(sp, 158, 143) + '</g>'
        : '<g stroke="#cbbd9e" stroke-dasharray="3 3" fill="none"><ellipse cx="165" cy="118" rx="30" ry="11"/></g><text x="140" y="146" font-size="10" fill="#8a785f">浴池未建</text>') +

      // 乾坤货架（右侧仓廊）
      (sh > 0
        ? '<g><rect x="385" y="95" width="46" height="35" fill="none" stroke="#2a2016" stroke-width="1.4"/><path d="M385 ' + (sh >= 3 ? '106' : '112') + ' H431" stroke="#2a2016"/>' +
          (sh >= 2 ? '<path d="M385 ' + (sh >= 3 ? '117' : '123') + ' H431" stroke="#2a2016"/>' : '') +
          '<rect x="390" y="' + (sh >= 3 ? '98' : '114') + '" width="10" height="8" fill="rgba(140,95,24,0.25)" stroke="#8c5f18" stroke-width="1"/>' +
          '<rect x="404" y="' + (sh >= 3 ? '98' : '114') + '" width="10" height="8" fill="rgba(140,95,24,0.25)" stroke="#8c5f18" stroke-width="1"/>' +
          (sh >= 2 ? '<rect x="396" y="' + (sh >= 3 ? '109' : '125') + '" width="10" height="8" fill="rgba(140,95,24,0.25)" stroke="#8c5f18" stroke-width="1"/>' : '') +
          (sh >= 3 ? '<rect x="412" y="109" width="10" height="8" fill="rgba(140,95,24,0.25)" stroke="#8c5f18" stroke-width="1"/>' : '') +
          lvTxt(sh, 403, 143) + '</g>'
        : '<g stroke="#cbbd9e" stroke-dasharray="3 3" fill="none"><rect x="385" y="100" width="46" height="30"/></g><text x="380" y="146" font-size="10" fill="#8a785f">货架未建</text>') +

      // 聚灵茶室（右前）
      (t > 0
        ? '<g><path d="M448 112 L474 98 L500 112 Z" fill="none" stroke="#2a2016" stroke-width="1.4"/><path d="M454 112 V130 M494 112 V130" stroke="#2a2016" stroke-width="1.2"/>' +
          '<ellipse cx="474" cy="124" rx="11" ry="3" fill="none" stroke="#2a2016"/>' +
          (t >= 2 ? '<circle cx="474" cy="120" r="2.5" fill="none" stroke="#8c5f18"/>' : '') +
          (t >= 3 ? '<rect x="470" y="107" width="8" height="9" fill="#b33628"/>' : '') + lvTxt(t, 467, 143) + '</g>'
        : '<g stroke="#cbbd9e" stroke-dasharray="3 3" fill="none"><ellipse cx="474" cy="124" rx="22" ry="6"/></g><text x="454" y="146" font-size="10" fill="#8a785f">茶室未建</text>') +
      '</svg>';
  }

  function renderShop() {
    var pane = $('#pane-shop');
    guideAdvance('shop');
    var lv = level();
    var html = '<div class="sec-title">坐骑</div>';
    DATA.MOUNTS.forEach(function (m, i) {
      var owned = S.mount >= i;
      var locked = lv < m.lv;
      html += '<div class="item' + (owned ? ' owned' : '') + (locked ? ' locked' : '') + '">' +
        '<div class="i-info"><div class="i-name">' + m.name + '<span class="lv">速度 ' + m.spd + 'x</span></div>' +
        '<div class="i-desc">' + m.desc + '</div></div>' +
        (owned
          ? '<button class="btn" disabled>' + (S.mount === i ? '当前骑乘' : '已拥有') + '</button>'
          : locked
            ? '<button class="btn" disabled>需 ' + DATA.LEVELS[m.lv - 1].title + '</button>'
            : '<button class="btn" data-mount="' + i + '">' + m.cost + ' 灵石</button>') +
        '</div>';
    });

    html += '<div class="sec-title">外卖箱法宝</div>';
    DATA.BOX.forEach(function (b) {
      var cur = S.box[b.id];
      var maxed = cur >= b.max;
      html += '<div class="item' + (cur > 0 ? ' owned' : '') + '">' +
        '<div class="i-info"><div class="i-name">' + b.name + '<span class="lv">Lv.' + cur + '/' + b.max + '</span></div>' +
        '<div class="i-desc">' + b.desc + '</div></div>' +
        (maxed ? '<button class="btn" disabled>已满级</button>'
          : '<button class="btn" data-box="' + b.id + '">' + b.costs[cur] + ' 灵石</button>') +
        '</div>';
    });

    // 法宝行市（随机上架 3 件，买重复自动升星）
    ensureArtMarket();
    html += '<div class="sec-title">法宝行市<span class="muted small">　装备于「修炼」页法宝槽 · 买重复自动升星（最高 3 星）</span></div>';
    (S.flags.artMarket || []).forEach(function (aid) {
      var d = artDef(aid); if (!d) return;
      var own = artOwnedObj(aid);
      var price = own ? Math.round(d.cost * 1.2 * (own.lv || 1)) : d.cost;
      var statusTxt = own ? ('已有 ' + own.lv + ' 星 · 可升 ' + (own.lv + 1) + ' 星') : '未拥有 · 首次购买';
      html += '<div class="item art-item rar-' + d.rarity + '"><div class="i-info"><div class="i-name"><span class="art-ico">' + d.ico + '</span>' + d.name +
        '<span class="art-rar">' + d.rarity + ' · ' + d.tag + '</span><span class="lv">' + statusTxt + '</span></div>' +
        '<div class="i-desc">' + d.desc + '</div></div>' +
        (own && own.lv >= 3 ? '<button class="btn" disabled>已圆满</button>' : '<button class="btn' + (own ? '' : ' primary') + '" data-buyart="' + d.id + '">' + (own ? '升星 ' : '') + price + ' 灵石</button>') + '</div>';
    });
    html += '<div class="row-btns">' +
      '<button class="btn" data-art-reroll="1">换一批法宝摊位（-12 灵石）</button>' +
      '<button class="btn" data-matpack="1">买灵材小包（-20 灵石 · 3 份灵材）</button></div>';

    html += '<div class="sec-title">雇佣骑手与镖旗工装（自动配送 · 离线也跑单）</div>';
    var fLv = flagLv();
    html += '<div class="item"><div class="i-info"><div class="i-name">镖旗与骑手工装<span class="lv">Lv.' + fLv + '/15 · 全队效率 +' + (fLv * 6) + '%</span></div>' +
      '<div class="i-desc">花费灵石提升小弟装备，持续扩大收益。小弟代送单同时为你积攒带队经验（每单 +2 经验）与功德（每 8 单 +1），离线归来也有成长。</div></div>' +
      (fLv >= 15 ? '<button class="btn" disabled>已臻化境</button>'
        : '<button class="btn" data-flag="1">' + flagCost() + ' 灵石</button>') + '</div>';

    var full = S.riders >= DATA.RIDERS.max;
    html += '<div class="item' + (S.riders > 0 ? ' owned' : '') + '">' +
      '<div class="i-info"><div class="i-name">骑手小弟 ×' + S.riders + '<span class="lv">上限 ' + DATA.RIDERS.max + '</span></div>' +
      '<div class="i-desc">每名小弟每 ' + riderInterval() + 's 自动送一单，当前送往「' + DATA.AREAS[autoArea()].name +
      '」，约 ' + autoPay() + ' 灵石/单。离线也会继续跑单（上限 ' + (homeLv('shelf') >= 3 ? 12 : 8) + ' 小时）。</div></div>' +
      (full ? '<button class="btn" disabled>已满员</button>'
        : '<button class="btn" data-rider="1">' + riderCost() + ' 灵石</button>') +
      '</div>';
    var curAr = S.flags.autoRoute || 0;
    html += '<div class="item"><div class="i-info"><div class="i-name">商路派驻<span class="lv">决定小弟跑哪条线 · 挂机也能带回灵材</span></div>' +
      '<div class="i-desc">民生线：标准报酬，每 6 单带回灵果 ｜ 贡品线：报酬 +20%，不带材料 ｜ 探秘线：报酬 -15%，每 4 单带回灵草/灵泉。可在修炼页把灵材炼成秘制丹膳。</div></div>' +
      '<div class="row-btns" style="margin:0;flex:none;flex-wrap:nowrap">' +
      '<button class="btn' + (curAr === 0 ? ' primary' : '') + '" data-autoroute="0">民生</button>' +
      '<button class="btn' + (curAr === 1 ? ' primary' : '') + '" data-autoroute="1">贡品</button>' +
      '<button class="btn' + (curAr === 2 ? ' primary' : '') + '" data-autoroute="2">探秘</button></div></div>';
    DATA.DISPATCH.forEach(function (dsp, i) {
      var owned = S.dispatch > i;
      var needPrev = S.dispatch < i;
      html += '<div class="item' + (owned ? ' owned' : '') + (needPrev ? ' locked' : '') + '">' +
        '<div class="i-info"><div class="i-name">' + dsp.name + '</div>' +
        '<div class="i-desc">' + dsp.desc + '</div></div>' +
        (owned ? '<button class="btn" disabled>已持有</button>'
          : '<button class="btn" data-dispatch="' + i + '"' + (needPrev ? ' disabled' : '') + '>' + dsp.cost + ' 灵石</button>') +
        '</div>';
    });

    // 人脉往来：押运符 + 主动走动 + 丹药服用
    html += '<div class="sec-title">人脉往来 · 走动拜访</div>';
    if (relOf('biao').trust >= 1) {
      var biaoPrice = relOf('biao').trust >= 3 ? 18 : 30;
      html += '<div class="item"><div class="i-info"><div class="i-name">铁牛押运符<span class="lv">存 ' + (S.flags.biaoEscort || 0) + '/3 张' + (relOf('biao').trust >= 3 ? ' · 义气价' : '') + '</span></div>' +
        '<div class="i-desc">铁牛大哥亲自押车：下一趟所有寻常劫道凶险一概由他挡下（宿怨寻仇等因果局除外）。</div></div>' +
        '<button class="btn" data-biao="1"' + ((S.flags.biaoEscort || 0) >= 3 ? ' disabled' : '') + '>' + biaoPrice + ' 灵石</button></div>';
    }
    S.flags.visitCd = S.flags.visitCd || {};
    DATA.NPCS.forEach(function (npc) {
      var v = (DATA.VISITS || {})[npc.id];
      if (!v) return;
      var rel = relOf(npc.id);
      var cdLeft = Math.max(0, (S.flags.visitCd[npc.id] || 0) - Date.now());
      var capReached = rel.trust >= v.cap;
      var desc = v.label + '（' + v.cost + ' 灵石）· 4 分钟可走动一次。';
      if (capReached && npc.id !== 'pill') desc += ' 你们已至「' + v.cap + '」情谊门槛，送礼不再加好感；送 TA 专属订单或奇遇可突破。';
      else desc += ' 好感 ' + v.gain + ' 起（送礼最高至 ' + v.cap + '）。';
      html += '<div class="item"><div class="i-info"><div class="i-name">' + npc.ico + ' ' + npc.name + '<span class="lv">好感 ' + rel.trust + '</span></div>' +
        '<div class="i-desc">' + desc + '</div></div>' +
        '<button class="btn" data-visit="' + npc.id + '"' + (cdLeft > 0 ? ' disabled' : '') + '>' +
        (cdLeft > 0 ? Math.ceil(cdLeft / 60000) + ' 分钟后' : (capReached && npc.id !== 'pill' ? '叙旧' : '拜访')) + '</button></div>';
      if (npc.id === 'demon' && rel.trust >= 8 && (S.flags.demonLore || 0) < 3) {
        html += '<div class="item"><div class="i-info"><div class="i-name">魔尊的三千年往事<span class="lv">已听 ' + (S.flags.demonLore || 0) + '/3</span></div>' +
          '<div class="i-desc">他今夜似乎有兴致说些旧事。听他讲完三段往事，可解锁隐藏结局的特别番外。</div></div>' +
          '<button class="btn" data-lore="1">听他讲往事</button></div>';
      }
    });
    // 丹药包（温九回赠）
    var bg = S.flags.biguPills || 0, qx = S.flags.qingxinPills || 0, hc = S.flags.pillBuff || 0;
    if (bg > 0 || qx > 0 || hc > 0) {
      html += '<div class="item"><div class="i-info"><div class="i-name">温九赠药 · 随身丹囊<span class="lv">回春 ' + hc + '（自动）· 辟谷 ' + bg + ' · 清心 ' + qx + '</span></div>' +
        '<div class="i-desc">辟谷丹：下一单配送时限 +20%；清心丹：立即恢复 25 道心。</div></div>' +
        '<div class="row-btns" style="margin:0;gap:6px"><button class="btn" data-pill="bigu"' + (bg <= 0 ? ' disabled' : '') + '>服辟谷丹</button>' +
        '<button class="btn" data-pill="qingxin"' + (qx <= 0 ? ' disabled' : '') + '>服清心丹</button></div></div>';
    }

    // 洞府驿站装修（SVG 小院图可视化）
    html += '<div class="sec-title">洞府驿站 · 我的小院</div>' +
      '<div class="home-panel">' + homeSvgHtml() + '<div class="home-cap">你攒下的灵石，在这里盖成一座真正的小院。每一处修缮都永久生效。</div></div>';
    (DATA.HOMESTEAD || []).forEach(function (h) {
      var cur = homeLv(h.id);
      var maxed = cur >= h.costs.length;
      html += '<div class="item' + (cur > 0 ? ' owned' : '') + '"><div class="i-info"><div class="i-name">' + h.name +
        '<span class="lv">Lv.' + cur + '/3</span></div>' +
        '<div class="i-desc">' + (maxed ? h.descs[2] : '下一级：' + h.descs[cur]) + (cur > 0 && !maxed ? '<br>当前：' + h.descs[cur - 1] : '') + '</div></div>' +
        (maxed ? '<button class="btn" disabled>已圆满</button>'
          : '<button class="btn" data-home="' + h.id + '">' + h.costs[cur] + ' 灵石</button>') + '</div>';
    });

    html += '<div class="sec-title">传说之物</div>';
    var homeOk = endingAvailable('home');
    html += '<div class="item">' +
      '<div class="i-info"><div class="i-name">跨界回家符<span class="lv">结局道具</span></div>' +
      '<div class="i-desc">撕开即可回到你原来的世界。需 6666 灵石，骑手长老（Lv.6）方可催动。</div></div>' +
      (S.endings.indexOf('home') >= 0
        ? '<button class="btn" disabled>已达成</button>'
        : '<button class="btn' + (homeOk ? ' primary' : '') + '" data-ending="home"' + (homeOk ? '' : ' disabled') + '>6666 灵石</button>') +
      '</div>';
    var tycoonOk = endingAvailable('tycoon');
    html += '<div class="item">' +
      '<div class="i-info"><div class="i-name">坊市旺铺<span class="lv">结局道具</span></div>' +
      '<div class="i-desc">盘下这间铺面，开创你的外卖帝国。需 9999 灵石 + 好评率≥85% + 累计 80 单。</div></div>' +
      (S.endings.indexOf('tycoon') >= 0
        ? '<button class="btn" disabled>已达成</button>'
        : '<button class="btn' + (tycoonOk ? ' primary' : '') + '" data-ending="tycoon"' + (tycoonOk ? '' : ' disabled') + '>9999 灵石</button>') +
      '</div>';

    pane.innerHTML = html;
  }

  function renderCult() {
    var pane = $('#pane-cult');
    var lv = level();
    var raw = rawLevel();
    var next = raw < DATA.LEVELS.length ? DATA.LEVELS[raw] : null;
    var html = '';

    // ── 随身法宝构筑区 ──
    var eqN = equippedArts().length, slotsN = artSlots();
    html += '<div class="sec-title">随身法宝 · 构筑<span class="muted small">　已装 ' + eqN + ' / ' + slotsN + ' 槽（槽位满时可卸换或存乾坤袋）</span></div>';
    html += '<div class="pray-tip">法宝与符箓是你这一世的跑单 Build：自由搭配连击、小费、护盾、神通或风险流派。法宝的效果会在送达时的「算盘结算回执」里逐个跳出来！商铺「法宝行市」可购买与升星。</div>';
    if (slotsN < 6) {
      var slCost = DATA.ART_SLOT_COSTS[S.flags.artSlotLv || 0];
      html += '<div class="row-btns"><button class="btn" data-artslot="1">扩充宝匣栏位（' + slotsN + ' → ' + (slotsN + 1) + ' 格，-' + slCost + ' 灵石）</button></div>';
    }
    var ownList = artsList();
    var eqRows = '', bagRows = '';
    ownList.forEach(function (it, idx) {
      var d = artDef(it.id); if (!d) return;
      var refund = Math.max(10, Math.round(d.cost * (it.lv || 1) * 0.6));
      var mixNote = (it.id !== 'hundun' && artBaseLv('hundun') > 0) ? ' · 受混元珠 +' + Math.round(15 * artBaseLv('hundun')) + '% 加成中' : '';
      var rowHtml = '<div class="item art-item rar-' + d.rarity + '"><div class="i-info"><div class="i-name"><span class="art-ico">' + d.ico + '</span>' + d.name +
        '<span class="art-rar">' + d.rarity + ' · ' + d.tag + '</span><span class="lv">' + '★'.repeat(it.lv || 1) + '</span></div>' +
        '<div class="i-desc">' + d.desc + (mixNote ? '<b class="gold">' + mixNote + '</b>' : '') + '</div></div>' +
        '<div class="row-btns" style="margin:0;flex:none;gap:6px;flex-wrap:nowrap">' +
        '<button class="btn" data-arttoggle="' + idx + '">' + (it.on ? '卸下' : '装备') + '</button>' +
        '<button class="btn" data-artsell="' + idx + '" data-tip="出售此法宝可立即回收灵石">+' + refund + '</button></div></div>';
      if (it.on) eqRows += rowHtml; else bagRows += rowHtml;
    });
    if (!ownList.length) {
      html += '<div class="paper-note">你的法宝槽空空如也。去「商铺 → 法宝行市」淘几件法宝与符箓，搭一套属于你的跑单流派吧！</div>';
    } else {
      html += '<div class="sub-h">已装备（战斗中生效）</div>' + (eqRows || '<div class="muted small" style="padding:4px 0 8px">当前没有装备中的法宝。</div>');
      if (bagRows) html += '<div class="sub-h">乾坤袋（备用未装备）</div>' + bagRows;
    }

    // ── 道念参悟（思维阁） ──
    html += '<div class="sec-title">道念参悟 · 思维阁<span class="muted small">　性情驱动 · 亲手送单悟道</span></div>';
    var ps = S.personality || {};
    html += '<div class="muted small" style="margin-bottom:8px">当前性情：仁善 ' + (ps.kindness || 0) + ' · 冒险 ' + (ps.adventure || 0) + ' · 精明 ' + (ps.business || 0) + ' · 谨慎 ' + (ps.cautious || 0) +
      '<br>（性情由你在途中事件的选择与常走的路线决定：善举涨仁善，冒险近路涨冒险，经商交易涨精明，稳妥慢行涨谨慎）</div>';
    (DATA.THOUGHTS || []).forEach(function (t) {
      var done = thoughtDone(t.id);
      var active = S.flags.thoughtActive === t.id;
      var pVal = ps[t.pKey] || 0;
      if (done) {
        html += '<div class="item owned"><div class="i-info"><div class="i-name">' + t.name + '<span class="lv">已悟道</span></div><div class="i-desc">' + t.perk + '</div></div><button class="btn" disabled>已圆满</button></div>';
      } else if (active) {
        var prog = clamp(S.total - (S.flags.thoughtStartTotal || 0), 0, t.needOrders);
        html += '<div class="item"><div class="i-info"><div class="i-name">' + t.name + '<span class="lv">参悟中 ' + prog + '/' + t.needOrders + ' 单</span></div>' +
          '<div class="i-desc">亲手送满 ' + t.needOrders + ' 单即可悟道。悟道可得：' + t.perk + '</div><div class="mini-bar" style="margin-top:6px"><i style="width:' + (prog / t.needOrders * 100) + '%"></i></div></div>' +
          '<button class="btn" disabled>静心体悟中</button></div>';
      } else {
        var canStart = !S.flags.thoughtActive && pVal >= t.needP;
        html += '<div class="item"><div class="i-info"><div class="i-name">' + t.name + '<span class="lv">需' + t.pName + ' ≥' + t.needP + '（当前 ' + pVal + '）</span></div>' +
          '<div class="i-desc">' + t.intro + '<br><b>悟道神通：</b>' + t.perk + '</div></div>' +
          '<button class="btn' + (canStart ? ' primary' : '') + '" data-thought="' + t.id + '"' + (canStart ? '' : ' disabled') + '>入定参悟</button></div>';
      }
    });

    // ── 秘制小灶（丹膳） ──
    var mb = matsBag();
    html += '<div class="sec-title">秘制小灶 · 灵材丹膳<span class="muted small">　灵草 ' + mb.herb + ' · 灵泉 ' + mb.water + ' · 灵果 ' + mb.fruit + '</span></div>';
    html += '<div class="pray-tip">途中抉择有概率顺手采得灵材；商铺可买灵材小包，挂机小弟走「民生/探秘」商路也会带回材料。炼成丹膳后点击「服用」装入下一单差事！</div>';
    (DATA.BREWS || []).forEach(function (b) {
      var needStr = Object.keys(b.need).map(function (k) { return DATA.MATS[k].name + '×' + b.need[k]; }).join(' + ');
      var canB = Object.keys(b.need).every(function (k) { return (mb[k] || 0) >= b.need[k]; });
      var stock = (S.flags.brewed && S.flags.brewed[b.id]) || 0;
      html += '<div class="item"><div class="i-info"><div class="i-name"><span class="art-ico">' + b.ico + '</span>' + b.name + '<span class="lv">配方：' + needStr + '</span></div>' +
        '<div class="i-desc">' + b.desc + '</div></div>' +
        '<div class="row-btns" style="margin:0;flex:none;flex-wrap:nowrap;gap:6px">' +
        '<button class="btn" data-brew="' + b.id + '"' + (canB ? '' : ' disabled') + '>炼制</button>' +
        '<button class="btn' + (stock > 0 ? ' primary' : '') + '" data-drink="' + b.id + '"' + (stock > 0 ? '' : ' disabled') + '>服用(' + stock + ')</button></div></div>';
    });

    html += '<div class="sec-title">功德祈福<span class="muted small">　功德 ' + S.merit + ' / 1000 飞升线</span></div>' +
      '<div class="pray-tip">向城隍庙捐功德求一道庇佑。注意：祈福消耗的是当前功德，会推迟「功德满 1000」飞升结局的进度——请量力取舍。</div>';
    S.flags.prayCd = S.flags.prayCd || {};
    (DATA.PRAYERS || []).forEach(function (pr) {
      var leftMs = Math.max(0, (S.flags.prayCd[pr.id] || 0) - Date.now());
      var leftMin = Math.ceil(leftMs / 60000);
      var canAfford = S.merit >= pr.cost;
      html += '<div class="item"><div class="i-info"><div class="i-name">' + pr.name + '<span class="lv">' + pr.cost + ' 功德 · 灵验间隔 ' + pr.cdMin + ' 分钟</span></div>' +
        '<div class="i-desc">' + pr.desc + '</div></div>' +
        '<button class="btn' + (leftMs <= 0 && canAfford ? ' primary' : '') + '" data-pray="' + pr.id + '"' + (leftMs > 0 ? ' disabled' : '') + '>' +
        (leftMs > 0 ? leftMin + ' 分钟' : pr.cost + ' 功德') + '</button></div>';
    });
    html += '<div class="sec-title">修为</div>' +
      '<div class="item"><div class="i-info"><div class="i-name">' + levelTitle() + '<span class="lv">Lv.' + lv + '</span></div>' +
      '<div class="i-desc">经验 ' + S.exp + (next ? ' / ' + next.exp + '（下一境：' + next.title + '）' : '（已至化境）') +
      ' · 当前速度 ' + speed().toFixed(2) + 'x' + (S.legacySpeed ? '（含轮回传承 +' + Math.round(S.legacySpeed * 100) + '%）' : '') +
      '<br>气运 ' + S.luck + '（影响事件结果与机缘） · 道心 ' + S.resolve + '（灵眸绕路的燃料）</div></div></div>';

    var gate = pendingGate();
    if (gate) {
      var tr = DATA.TRIALS.find(function (t) { return t.gate === gate; });
      html += '<div class="item"><div class="i-info"><div class="i-name">⚔️ 突破受阻：' + tr.title + '</div>' +
        '<div class="i-desc">' + tr.desc + '。试炼单已派发到「接单」页，好评送达即可突破至「' + DATA.LEVELS[gate - 1].title + '」。</div></div></div>';
    }

    html += '<div class="sec-title">功法（消耗功德）</div>';
    DATA.ARTS.forEach(function (a) {
      var cur = S.arts[a.id];
      var maxed = cur >= a.max;
      html += '<div class="item' + (cur > 0 ? ' owned' : '') + '">' +
        '<div class="i-info"><div class="i-name">' + a.name + '<span class="lv">' + cur + '/' + a.max + ' 层</span></div>' +
        '<div class="i-desc">' + a.desc + '</div></div>' +
        (maxed ? '<button class="btn" disabled>已圆满</button>'
          : '<button class="btn" data-art="' + a.id + '">' + a.costs[cur] + ' 功德</button>') +
        '</div>';
    });

    html += '<div class="sec-title">轮回天赋（天道印记 ×' + META.marks + '）' +
      '<span class="muted small"> · 轮回时结算，跨世永久生效</span></div>';
    DATA.TALENTS.forEach(function (tl) {
      var cur = tLv(tl.id);
      var maxed = cur >= tl.max;
      html += '<div class="item' + (cur > 0 ? ' owned' : '') + '">' +
        '<div class="i-info"><div class="i-name">' + tl.name + '<span class="lv">' + cur + '/' + tl.max + ' 级</span></div>' +
        '<div class="i-desc">' + tl.desc + '</div></div>' +
        (maxed ? '<button class="btn" disabled>已圆满</button>'
          : '<button class="btn" data-talent="' + tl.id + '">' + tl.costs[cur] + ' 印记</button>') +
        '</div>';
    });

    html += '<div class="sec-title">飞升</div>';
    var ascOk = endingAvailable('ascend');
    html += '<div class="item">' +
      '<div class="i-info"><div class="i-name">功德飞升<span class="lv">结局</span></div>' +
      '<div class="i-desc">攒满 1000 功德，以配送之道证道飞升。当前功德 ' + S.merit + '。</div></div>' +
      (S.endings.indexOf('ascend') >= 0
        ? '<button class="btn" disabled>已飞升</button>'
        : '<button class="btn' + (ascOk ? ' primary' : '') + '" data-ending="ascend"' + (ascOk ? '' : ' disabled') + '>需 1000 功德</button>') +
      '</div>';

    pane.innerHTML = html;
  }

  function renderCodex() {
    var pane = $('#pane-codex');
    guideAdvance('codex');
    var html = '';

    // 流派称号（功法组合 + 人格自动生成）
    var build = computeBuild();
    html += '<div class="sec-title">流派</div>';
    if (build) {
      html += '<div class="ach done"><div class="a-ico">🥋</div><div><div class="a-name">' + build.name + '</div>' +
        '<div class="a-desc">' + build.desc + '</div>' +
        '<div class="a-desc" style="color:var(--gold)">✦ 流派神通：' + build.perk + '</div></div></div>';
    } else {
      html += '<div class="muted small">尚无流派——任意两门功法修至 2 层，自会悟出你的流派，并获得专属流派神通（被动加成）。</div>';
    }
    // 路线偏好画像（v2.4）
    var routeUse = S.flags.routeUse || {};
    var ruNames = { road: '官道', trail: '山径', canyon: '峡谷' };
    var ruBest = null, ruTotal = 0;
    Object.keys(routeUse).forEach(function (rid) {
      ruTotal += routeUse[rid];
      if (!ruBest || routeUse[rid] > routeUse[ruBest]) ruBest = rid;
    });
    if (ruBest && ruTotal >= 3) {
      html += '<div class="muted small center">惯走之路：' + (ruNames[ruBest] || ruBest) +
        '（' + Math.round(routeUse[ruBest] / ruTotal * 100) + '% 的行程都选了它）</div>';
    }
    var p = S.personality || {};
    if (personalityTotal() > 0) {
      html += '<div class="muted small center">性情：仁善 ' + (p.kindness || 0) + ' · 冒险 ' + (p.adventure || 0) +
        ' · 精明 ' + (p.business || 0) + ' · 谨慎 ' + (p.cautious || 0) + '</div>';
    }
    var playMin = (S.flags.playSecs || 0) / 60;
    if (playMin >= 1) {
      html += '<div class="muted small center">本世决策密度：' + ((S.flags.decisions || 0) / playMin).toFixed(1) + ' 次/分（' + (S.flags.decisions || 0) + ' 次决策）</div>';
    }

    html += '<div class="sec-title">成就（' + S.achievements.length + '/' + DATA.ACHIEVEMENTS.length + '）' +
      '<span class="muted small"> · 每个成就永久 +2% 报酬</span></div>';
    DATA.ACHIEVEMENTS.forEach(function (a) {
      var done = S.achievements.indexOf(a.id) >= 0;
      html += '<div class="ach' + (done ? ' done' : '') + '"><div class="a-ico">' + a.ico + '</div>' +
        '<div><div class="a-name">' + a.name + '</div><div class="a-desc">' + a.desc + '</div></div></div>';
    });
    var ps = playerScore(), rs = rivalScore();
    html += '<div class="sec-title">骑手榜</div>' +
      '<div class="muted small">🥇 ' + (ps > rs ? esc(displayName()) : '蓝袍宗·燕十三') + '：' + Math.max(ps, rs) + ' 分<br>' +
      '🥈 ' + (ps > rs ? '蓝袍宗·燕十三' : esc(displayName())) + '：' + Math.min(ps, rs) + ' 分<br>' +
      (ps > rs ? '你压他一头，继续保持。' : '他压你一头。手动送单、雇佣小弟、攒功德都能涨分。') +
      '<br>（得分 = 手动单×2 + 自动单×1 + 五星×3 + 功德÷10，每世重新计）</div>';

    var rg = regulars();
    var rgKeys = Object.keys(rg);
    html += '<div class="sec-title">人脉</div>';
    var metAny = false;
    DATA.NPCS.forEach(function (npc) {
      var rel = S.relationships[npc.id];
      if (!rel || rel.trust <= 0) return;
      metAny = true;
      var lv = npcLevel(npc, rel.trust);
      var nextT = npc.tiers[lv];
      html += '<div class="ach done"><div class="a-ico">' + npc.ico + '</div>' +
        '<div><div class="a-name">' + npc.name + ' · ' + npc.title + '</div>' +
        '<div class="a-desc">好感 ' + rel.trust + (nextT ? '/' + nextT : ' · 至交') +
        (lv > 0 ? ' · ' + npc.perks[lv - 1] : ' · 继续送他的单，会有故事') + '</div></div></div>';
    });
    if (!metAny) {
      html += '<div class="muted small">尚未结识招牌人物。多送内门、魔域的单，善待途中遇到的每一个人。</div>';
    }

    html += '<div class="sec-title">熟客（' + regularCount() + ' 位）</div>';
    if (!rgKeys.length) {
      html += '<div class="muted small">给同一位客人送出 3 次好评，他就会成为你的熟客。熟客单报酬 +30%，必给小费。</div>';
    }
    rgKeys.forEach(function (k) {
      var r = rg[k];
      var isR = r.good >= 3;
      html += '<div class="ach' + (isR ? ' done' : '') + '"><div class="a-ico">' + (isR ? '❤️' : '🙂') + '</div>' +
        '<div><div class="a-name">' + esc(k) + '</div>' +
        '<div class="a-desc">' + (isR ? '熟客 · 好评 ' + r.good + ' 次' : '好感 ' + r.good + '/3 · 累计 ' + r.n + ' 单') + '</div></div></div>';
    });

    html += '<div class="sec-title">史册（最近配送）</div>';
    if (!META.history.length) {
      html += '<div class="muted small">暂无记录，去送一单吧。</div>';
    }
    META.history.slice(0, 12).forEach(function (h) {
      html += '<div class="muted small">· ' + esc(h) + '</div>';
    });

    html += '<div class="sec-title">结局（' + S.endings.length + '/' + DATA.ENDINGS.length + '）</div>';
    DATA.ENDINGS.forEach(function (e) {
      var done = S.endings.indexOf(e.id) >= 0;
      html += '<div class="ach' + (done ? ' done' : '') + '"><div class="a-ico">' + (done ? '📜' : '🔒') + '</div>' +
        '<div><div class="a-name">' + (done ? e.name : '？？？') + '</div>' +
        '<div class="a-desc">' + (done ? '已达成' : e.need) + '</div></div></div>';
    });
    if (S.flags.beastToken) {
      html += '<div class="item"><div class="i-info"><div class="i-name">永久信物 · 兽王令<span class="lv">奇遇「铁链灵狐」赠礼</span></div>' +
        '<div class="i-desc">山林万兽认你作朋友：途中灵兽、仙鹤类事件好结果权重大幅提升。</div></div></div>';
    }
    if (S.flags.demonLore) {
      html += '<div class="muted small" style="margin-top:6px">已听魔尊往事：' + S.flags.demonLore + '/3 段' + (S.flags.demonLore >= 3 ? '（隐藏结局团圆番外已解锁）' : '') + '</div>';
    }
    html += '<div class="sec-title">生涯</div>' +
      '<div class="muted small">' + esc(displayName()) + ' · 第 ' + S.run + ' 世 · 手动 ' + S.total + ' 单 · 小弟代送 ' + (S.flags.autoOrders || 0) +
      ' 单 · 好评 ' + S.good + ' · 差评 ' + S.bad + ' · 五星 ' + S.fiveStar + ' 次 · 捕蝶 ' + (S.flags.butterflies || 0) +
      ' 次 · 天道印记 ' + META.marks + ' 枚</div>';
    pane.innerHTML = html;
  }

  function renderSettings() {
    var pane = $('#pane-settings');
    pane.innerHTML =
      '<div class="sec-title">骑手名号</div>' +
      '<div class="muted small">当前名号：<b>' + esc(displayName()) + '</b>（显示在顶栏与骑手榜，跨轮回保留）</div>' +
      '<div class="row-btns"><input id="nameBox" class="text-input" maxlength="12" placeholder="输入新名号（12 字内）">' +
      '<button class="btn" id="btnRename">✏️ 改名</button></div>' +
      '<div class="sec-title">存档</div>' +
      '<div class="muted small">进度自动保存在本浏览器（localStorage，键名前缀 cultexpress_）。可导出存档码迁移设备。</div>' +
      '<div class="row-btns"><button class="btn" id="btnExport">📤 导出存档</button>' +
      '<button class="btn" id="btnImport">📥 导入存档</button></div>' +
      '<textarea id="saveBox" placeholder="存档码会出现在这里；粘贴存档码后点「导入存档」"></textarea>' +
      '<div class="sec-title">音效与操作</div>' +
      '<div class="row-btns"><button class="btn" id="btnSound">' + (SFX.isOn() ? '古风音效：开启中（点击关闭）' : '古风音效：已关闭（点击开启）') + '</button>' +
      '<button class="btn" id="btnHelp">📖 玩法说明</button></div>' +
      '<div class="pray-tip" style="margin-top:4px">键盘快捷键（独立游戏操作手感）：<br>· 弹窗抉择时按 <b>1 ~ 9</b> 直接选择对应选项；<b>Space</b> 跳过文字/继续赶路；<b>Esc</b> 取消择路。<br>· 平时按 <b>Q / W / E / R / T</b> 切换「接单 / 商铺 / 修炼 / 图鉴 / 设置」。<br>· 鼠标悬停在数值、卦象概率标签或法宝名上，可查看加成来源与词条解释。</div>' +
      '<div class="sec-title">难度</div>' +
      '<div class="muted small">当前：' + difficulty().ico + ' ' + difficulty().name + '——' + difficulty().desc + '</div>' +
      '<div class="row-btns">' + DATA.DIFFICULTIES.map(function (d) {
        return '<button class="btn' + (difficulty().id === d.id ? ' primary' : '') + '" data-diff="' + d.id + '">' + d.ico + ' ' + d.name + '</button>';
      }).join('') + '</div>' +
      '<div class="sec-title">危险区</div>' +
      '<div class="row-btns"><button class="btn danger" id="btnReset">🗑️ 删除存档重新开始</button></div>' +
      '<div class="sec-title">关于</div>' +
      '<div class="muted small">《我在修仙界送外卖》v2.8.0 · 纯文字单机小游戏 · 无外链资源 · 无声音<br>' +
      '题材：修仙 × 外卖 · 玩法：择路配送 + 神通操作 + 情报事件 + 人脉经营 + 因果链 + 轮回天赋 + 多结局</div>';
  }

  function render() {
    renderStats();
    renderBanner();
    renderBuffs();
    // 流派变化播报（v2.4）
    var curBuild = computeBuild();
    var curBuildName = curBuild ? curBuild.name : '';
    if (curBuildName !== (S.flags.buildName || '')) {
      if (curBuild) {
        log('🥋 你悟出了流派「' + curBuild.name + '」——' + curBuild.perk, 'l-gold');
        toast('🥋 自成一派 · ' + curBuild.name);
        pushHistory('悟出流派「' + curBuild.name + '」');
        unlockAch('build1');
      }
      S.flags.buildName = curBuildName;
    }
    if (activeTab === 'orders') renderOrders();
    else if (activeTab === 'shop') renderShop();
    else if (activeTab === 'cult') renderCult();
    else if (activeTab === 'codex') renderCodex();
    else if (activeTab === 'settings') renderSettings();
  }

  /* ---------------- 主循环 ---------------- */
  var lastTick = Date.now();
  var meditateAcc = 0;
  setInterval(function () {
    var now = Date.now();
    var dt = (now - lastTick) / 1000;
    lastTick = now;

    if (delivery) {
      // 灵力回复（弹窗时也回复）
      delivery.mana = clamp(delivery.mana + ((homeLv('spring') >= 1 ? 5 : 4) + 0.8 * artLv('yangjian')) * dt, 0, maxMana());
      if (!modalOpen) {
        var d = delivery;
        if (!d.safeMode) {
          var ftNow = foodTrait(d.order.food);
          var ftDecay = ftNow ? (ftNow.id === 'soup' ? 1.15 : ftNow.id === 'cold' ? 0.8 : 1) : 1;
          ftDecay *= (1 + 0.3 * artLv('chihun'));
          if (d.ice) ftDecay *= 0.5;
          if (thoughtDone('calm')) ftDecay *= 0.88;
          var stoveMul = homeLv('warmStove') >= 1 ? (1 - 0.08 * homeLv('warmStove')) : 1;
          if (homeLv('warmStove') >= 3 && ftNow && ftNow.id === 'soup') ftDecay = 1; // 暖灶3级抵消汤水易洒
          d.integrity = clamp(d.integrity - 0.22 * dt * difficulty().decayMul * (1 + 0.03 * Math.max(0, level() - 4)) * (1 - 0.25 * S.box.warm) * (d.pill ? 0.5 : 1) * ftDecay * stoveMul, 0, 100);
        }
        // 御风诀生效中：进度按 ×1.8 推进
        if (now < d.yufengUntil) d.start -= dt * 0.8 * 1000;
        // 神速等实时速度变化：按「当前速度 / 出发时速度」动态加减速（v2.4.3，起步价已含神速则不重复加速）
        var spdRatio = speed() / (d.speedAtStart || speed());
        if (spdRatio !== 1) d.start -= dt * (spdRatio - 1) * 1000;
        var prog = elapsed(d) / d.expect;
        if (d.fired < d.events.length && prog >= d.events[d.fired]) {
          d.fired++;
          triggerEvent();
        }
        if (delivery && elapsed(delivery) >= delivery.expect) {
          finishDelivery();
        }
      }
      renderBanner(); // 倒计时常驻实时刷新，弹窗时显示「抉择中」
    }

    // buff 倒计时每 tick 实时刷新（200ms）
    renderBuffs();

    // 顶栏资源每秒自动重绘（含骑手入账）
    statAcc += dt;
    if (statAcc >= 1) {
      statAcc = 0;
      renderStats();
    }

    // 骑手小弟自动配送（弹窗时也不停工）
    if (S.riders > 0) {
      riderAcc += dt;
      while (riderAcc >= riderInterval()) {
        riderAcc -= riderInterval();
        completeAutoOrders(S.riders);
      }
    }

    // 打坐：功德 + 道心
    if (S.meditating && !delivery) {
      meditateAcc += dt;
      if (meditateAcc >= (hasBuild('洞玄静观流') ? 6 : 8)) {
        meditateAcc = 0;
        var mg = (homeLv('spring') >= 3 ? 2 : 1);
        if (artLv('muyu') > 0 && Math.random() < Math.min(1, 0.15 * artLv('muyu'))) mg += 1;
        S.merit += mg;
        S.resolve = clamp(S.resolve + 1, 0, 100);
        log('🧘 打坐静修，功德 +1，道心 +1。', 'l-sys');
        questProgress('meditate', 1);
        renderStats();
        if (activeTab === 'cult') renderCult();
        save();
      }
    }

    // 灵蝶
    if (!modalOpen && now >= butterflyAt) spawnButterfly();

    // 宿敌：分数自然增长 + 传闻
    S.flags.rivalScore = (S.flags.rivalScore || 0) + dt * (3 + level()) / 60;
    S.flags.playSecs = (S.flags.playSecs || 0) + dt;

    // 天机轮换检测（修仙历 · 12 分钟一轮，突破易天）
    var ww = weatherWindow();
    if (S.flags.weatherWindow !== ww) {
      S.flags.weatherWindow = ww;
      var cw = currentWeather();
      log('【天机流转】' + cw.name + '——' + cw.desc, 'l-evt');
      toast('天机易变 · ' + cw.name);
      if (activeTab === 'orders' && !delivery && !modalOpen) renderOrders();
    }
    if (now >= rivalLineAt && !modalOpen) {
      rivalLineAt = now + rnd(200, 400) * 1000;
      log('📰 ' + pick(DATA.RIVAL.lines), 'l-sys');
    }
    var ahead = playerScore() > rivalScore();
    if (ahead && !S.flags.wasAhead) {
      S.flags.wasAhead = 1;
      log('🥇 你的骑手积分超过了燕十三，登顶骑手榜！黄袍宗扬眉吐气！', 'l-gold');
      unlockAch('top1');
      if (activeTab === 'orders' || activeTab === 'codex') render();
    } else if (!ahead && S.flags.wasAhead) {
      S.flags.wasAhead = 0;
      log('📰 燕十三反超了你，重回骑手榜第一。他托人捎来一句：「承让。」', 'l-sys');
      if (activeTab === 'orders' || activeTab === 'codex') render();
    }
  }, 200);

  setInterval(save, 10000);

  /* ---------------- 事件绑定 ---------------- */
  document.addEventListener('click', function (ev) {
    var t = ev.target.closest('[data-accept],[data-skill],[data-mount],[data-box],[data-art],[data-ending],[data-rider],[data-dispatch],[data-talent],[data-diff],[data-biao],#btnSound,[data-buyart],[data-art-reroll],[data-arttoggle],[data-artsell],[data-artslot],[data-thought],[data-brew],[data-drink],[data-matpack],[data-autoroute],[data-home],[data-pray],[data-visit],[data-pill],[data-lore],[data-flag],[data-adventure],#btnReroll,#btnMeditate,#btnExport,#btnImport,#btnReset,#btnRename,#btnHelp,.tab');
    if (!t) return;

    if (t.classList.contains('tab')) {
      activeTab = t.dataset.tab;
      document.querySelectorAll('.tab').forEach(function (x) { x.classList.toggle('active', x === t); });
      document.querySelectorAll('.pane').forEach(function (p) { p.classList.toggle('active', p.id === 'pane-' + activeTab); });
      render();
      return;
    }
    if (t.dataset.accept) { startOrder(t.dataset.accept); return; }
    if (t.dataset.skill) { castSkill(t.dataset.skill); return; }
    if (t.dataset.mount) { buyMount(parseInt(t.dataset.mount, 10)); return; }
    if (t.dataset.box) { buyBox(t.dataset.box); return; }
    if (t.dataset.art) { buyArt(t.dataset.art); return; }
    if (t.dataset.ending) { doEnding(t.dataset.ending); return; }
    if (t.dataset.rider) { buyRider(); return; }
    if (t.dataset.dispatch) { buyDispatch(parseInt(t.dataset.dispatch, 10)); return; }
    if (t.dataset.biao) { buyBiaoEscort(); return; }
    if (t.dataset.buyart) { buyArtifact(t.dataset.buyart); return; }
    if (t.dataset.artReroll) { rerollArtMarket(); return; }
    if (t.dataset.arttoggle) { toggleArtOwned(parseInt(t.dataset.arttoggle, 10)); return; }
    if (t.dataset.artsell) { sellArtOwned(parseInt(t.dataset.artsell, 10)); return; }
    if (t.dataset.artslot) { expandArtSlot(); return; }
    if (t.dataset.thought) { startThought(t.dataset.thought); return; }
    if (t.dataset.brew) { brewDish(t.dataset.brew); return; }
    if (t.dataset.drink) { drinkBrew(t.dataset.drink); return; }
    if (t.dataset.matpack) { buyMatPack(); return; }
    if (t.dataset.autoroute !== undefined) {
      S.flags.autoRoute = parseInt(t.dataset.autoroute, 10);
      log('商路改道：小弟们改跑「' + ['坊市民生线', '宗门贡品线', '秘境探秘线'][S.flags.autoRoute] + '」。', 'l-sys');
      save(); render(); return;
    }
    if (t.dataset.home) { buyHome(t.dataset.home); return; }
    if (t.dataset.pray) { buyPray(t.dataset.pray); return; }
    if (t.dataset.visit) { visitNpc(t.dataset.visit); return; }
    if (t.dataset.pill) { usePill(t.dataset.pill); return; }
    if (t.dataset.lore) { readDemonLore(); return; }
    if (t.dataset.flag) { buyFlag(); return; }
    if (t.dataset.adventure) { startAdventure(t.dataset.adventure); return; }
    if (t.dataset.talent) { buyTalent(t.dataset.talent); return; }
    if (t.dataset.diff) { setDifficulty(t.dataset.diff); return; }

    switch (t.id) {
      case 'btnReroll':
        var rc = rerollCostVal();
        if (S.stones < rc || delivery) return;
        S.stones -= rc;
        orders = [];
        if (homeLv('shelf') >= 2 && orders.length) {
          // 货架2级：换出的首批必有一张非试炼单时限宽裕 +20%
          for (var i0 = 0; i0 < orders.length; i0++) { if (!orders[i0].trial) { orders[i0].limit = Math.round(orders[i0].limit * 1.2); break; } }
        }
        refillOrders();
        log('🔄 换了新一批订单。', 'l-sys');
        render();
        break;
      case 'btnMeditate':
        if (delivery) return;
        S.meditating = !S.meditating;
        log(S.meditating ? '🧘 你盘腿坐下，开始吐纳灵气。' : '🧘 你站起身，拍拍道袍上的灰。', 'l-sys');
        render();
        break;
      case 'btnSound':
        SFX.toggle();
        render();
        break;
      case 'btnHelp':
        showHelp();
        break;
      case 'btnRename': {
        var v = ($('#nameBox') && $('#nameBox').value || '').trim();
        if (!v) { toast('先输入一个新名号'); return; }
        META.name = v;
        log('🖋️ 你换了名号：' + META.name + '。骑手榜同步更新。', 'l-gold');
        save();
        render();
        break;
      }
      case 'btnExport':
        try {
          $('#saveBox').value = btoa(unescape(encodeURIComponent(JSON.stringify({ s: S, meta: META, orders: orders }))));
          toast('存档码已生成，可复制保存');
        } catch (e) { toast('导出失败'); }
        break;
      case 'btnImport': {
        var code = $('#saveBox').value.trim();
        if (!code) { toast('请先粘贴存档码'); return; }
        try {
          var data = JSON.parse(decodeURIComponent(escape(atob(code))));
          if (!data.s) throw new Error('bad');
          S = Object.assign(freshState(), data.s);
          S.box = Object.assign({ warm: 0, seal: 0, space: 0 }, data.s.box);
          S.arts = Object.assign({ shenfa: 0, hutu: 0, shenshi: 0, guixi: 0, dianjin: 0 }, data.s.arts);
          S.buffs = Object.assign({ speedUntil: 0, safeNext: 0 }, data.s.buffs);
          S.flags = data.s.flags || {};
          S.artsOwned = data.s.artsOwned || [];
          S.personality = Object.assign({ kindness: 0, adventure: 0, business: 0, cautious: 0 }, data.s.personality);
          S.relationships = data.s.relationships || {};
          META = Object.assign({ marks: 0, talents: {}, name: '', history: [] }, data.meta);
          META.talents = META.talents || {};
          META.history = Array.isArray(META.history) ? META.history : [];
          orders = Array.isArray(data.orders) ? data.orders : [];
          delivery = null;
          riderAcc = 0;
          pendingWrath = false;
          refillOrders();
          save();
          log('📥 存档导入成功。', 'l-gold');
          render();
        } catch (e) { toast('存档码无效'); }
        break;
      }
      case 'btnReset':
        openModal('🗑️ 确认删档？', '此操作会清空当前进度（成就、结局、天道印记、名号一并删除），不可恢复。', [
          { t: '确认删除，重新做人', run: function () {
            try { localStorage.removeItem(KEY); } catch (e) {}
            S = freshState();
            META = { marks: 0, talents: {}, name: '', history: [] };
            orders = [];
            delivery = null;
            riderAcc = 0;
            pendingWrath = false;
            refillOrders();
            closeModal();
            log('🌱 新的一世开始了。', 'l-sys');
            render();
            setTimeout(promptName, 400);
          } },
          { t: '再想想', run: closeModal },
        ]);
        break;
    }
  });

  /* ---------------- 滚轮隔离：防止滚轮穿透外层网页导致画面偏移 ---------------- */
  document.addEventListener('wheel', function (e) {
    var el = e.target;
    var scroller = null;
    while (el && el !== document.body && el !== document.documentElement) {
      if (el.nodeType === 1 && el.scrollHeight > el.clientHeight + 2) {
        var st = window.getComputedStyle ? window.getComputedStyle(el).overflowY : '';
        if (st === 'auto' || st === 'scroll') { scroller = el; break; }
      }
      el = el.parentNode;
    }
    if (!scroller) { e.preventDefault(); return; }
    var atTop = scroller.scrollTop <= 0;
    var atBottom = scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 1;
    if ((e.deltaY < 0 && atTop) || (e.deltaY > 0 && atBottom)) {
      // 阻止滚动链继续传给外层 iframe 父页面
      e.preventDefault();
    }
  }, { passive: false });

  /* ---------------- 键盘快捷键与桌面手感 ---------------- */
  document.addEventListener('keydown', function (e) {
    var tag = (e.target && e.target.tagName) || '';
    if (tag === 'INPUT' || tag === 'TEXTAREA') {
      if (e.key === 'Escape') e.target.blur();
      return;
    }
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    var modalOn = !document.getElementById('modalMask').classList.contains('hidden');
    if (modalOn) {
      if (e.key === 'Escape') {
        var cancelBtn = [...document.querySelectorAll('#modalChoices .modal-choice:not(:disabled)')].find(function (b) {
          return /再想想|再考虑一下|取消|先不接/.test(b.textContent);
        });
        if (cancelBtn) { e.preventDefault(); SFX.paper(); clickElSim(cancelBtn); }
        return;
      }
      if (e.key === ' ') {
        e.preventDefault();
        var mt = document.getElementById('modalText');
        if (mt && mt.classList.contains('typing') && mt.onclick) { mt.onclick(); return; }
        var all = [...document.querySelectorAll('#modalChoices .modal-choice:not(:disabled)')];
        if (!all.length) return;
        var cont = all.find(function (b) { return /继续赶路|继续探查|告辞|谢谢|明白|妥了|好/.test(b.textContent); }) || all[all.length - 1];
        clickElSim(cont);
        return;
      }
      if (/^[1-9]$/.test(e.key)) {
        e.preventDefault();
        var idx = parseInt(e.key, 10) - 1;
        var btns = [...document.querySelectorAll('#modalChoices .modal-choice')];
        if (btns[idx] && !btns[idx].disabled) clickElSim(btns[idx]);
      }
      return;
    }
    if (e.key === ' ') {
      var sc = document.getElementById('settleCard');
      if (sc && !sc.classList.contains('hidden')) { e.preventDefault(); dismissSettle(); }
      return;
    }
    var map = { q: 'orders', w: 'shop', e: 'cult', r: 'codex', t: 'settings' };
    var k = e.key.toLowerCase();
    if (map[k]) {
      var tabBtn = document.querySelector('.tab[data-tab="' + map[k] + '"]');
      if (tabBtn) { SFX.paper(); tabBtn.click(); }
    }
  });
  function clickElSim(el) { if (el && !el.disabled) el.click(); }

  document.addEventListener('click', function (e) {
    if (e.target.closest && e.target.closest('.btn, .tab, [data-accept], .skill-btn')) {
      if (!e.target.closest('#modalChoices .modal-choice')) SFX.click();
    }
  });

  // 卡牌鼠标视差浮起（仅精确指针设备）
  (function () {
    var fine = true;
    try { fine = !!(window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches); } catch (e) {}
    if (!fine) return;
    var main = document.getElementById('main');
    if (!main) return;
    main.addEventListener('pointermove', function (e) {
      var card = e.target && e.target.closest ? e.target.closest('.order') : null;
      if (!card) return;
      var r = card.getBoundingClientRect();
      if (!r.width || !r.height) return;
      var dx = (e.clientX - r.left) / r.width - 0.5;
      var dy = (e.clientY - r.top) / r.height - 0.5;
      card.style.setProperty('--ry', (dx * 3.2).toFixed(2) + 'deg');
      card.style.setProperty('--rx', (-dy * 3.2).toFixed(2) + 'deg');
    });
    main.addEventListener('pointerout', function (e) {
      var card = e.target && e.target.closest ? e.target.closest('.order') : null;
      if (!card) return;
      if (e.relatedTarget && card.contains(e.relatedTarget)) return;
      card.style.setProperty('--rx', '0deg');
      card.style.setProperty('--ry', '0deg');
    });
  })();

  syncSoundButtons();
  (function () { var qb = document.getElementById("btnQuickSound"); if (qb) qb.addEventListener("click", function () { SFX.toggle(); }); })();

  /* ---------------- 启动 ---------------- */
  var loaded = load();
  if (!loaded) {
    log('🌅 你，一个现代外卖小哥，被一道天雷劈进了修仙界。', 'l-sys');
    log('身上只剩下：一个餐箱，一部手机（没信号），和一身黄袍。', 'l-sys');
    log('坊市的告示牌写着：黄袍宗招骑手，计件结灵石，差评遭天谴。', 'l-sys');
    log('——先接一单糊口吧。', 'l-gold');
    log('📰 骑手榜上，蓝袍宗·燕十三的名字排在第一，已经很久了。', 'l-sys');
  } else {
    log('☀️ 欢迎回来，' + (META.name || levelTitle()) + '。餐箱还温着。', 'l-sys');
  }
  if (!S.flags.lastLevel) S.flags.lastLevel = level();
  refillOrders();
  render();
  settleOffline();
  scheduleButterfly();
  rivalLineAt = Date.now() + rnd(120, 240) * 1000;
  if (!META.name) setTimeout(promptName, 600);
})();
