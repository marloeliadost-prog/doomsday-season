/*
 * Untis – 12 Monats-Seasons. Die aktive Season folgt dem Kalendermonat und bestimmt
 * Hintergrund, Block-Design, Effekte, Bosse und die exklusiven Shop-Items.
 */
(function (root) {
  'use strict';
  var MONTHS = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];

  // scene = Hintergrund-Motiv, ambient = schwebende Partikel, blocks = Rahmen der Blöcke,
  // attacks = Angriffsfolge der Bosse dieser Season.
  var SEASONS = [
    { key: 'frost', month: 0, name: 'Frostnacht', tagline: 'Ewiges Eis und Schneetreiben',
      top: '#eaffff', bottom: '#35a8de', edge: '#c9f6ff', bg: ['#06121f', '#0c2a45', '#7fd6ff'], accent: '#7fd6ff', accent2: '#e8f7ff',
      scene: 'peaks', ambient: 'snow', blocks: 'frost', bosses: ['Glacius', 'Frost-Riese', 'Eisdrache'], attacks: ['spread', 'single', 'rain'] },
    { key: 'hearts', month: 1, name: 'Neon Hearts', tagline: 'Liebe im Neonlicht',
      top: '#ffc1e6', bottom: '#d93bd6', edge: '#ff5fb0', bg: ['#14041c', '#2c0a3a', '#ff5fb0'], accent: '#ff5fb0', accent2: '#8a4bff',
      scene: 'grid', ambient: 'heart', blocks: 'glow', bosses: ['Amora', 'Herzkönigin', 'Neon-Phantom'], attacks: ['double', 'aimed', 'spread'] },
    { key: 'bloom', month: 2, name: 'Frühlingsblüte', tagline: 'Alles schlägt aus',
      top: '#efffa7', bottom: '#54b62e', edge: '#ff9fcf', bg: ['#08170f', '#12331f', '#9be37a'], accent: '#9be37a', accent2: '#ff9fc4',
      scene: 'canopy', ambient: 'petal', blocks: 'soft', bosses: ['Flora Rex', 'Dornenkönig', 'Pollenfürst'], attacks: ['single', 'rain', 'double'] },
    { key: 'storm', month: 3, name: 'Sturmfront', tagline: 'Aprilgewitter',
      top: '#cfe0ff', bottom: '#3c4fc0', edge: '#ffe14d', bg: ['#070b18', '#131c3a', '#ffe14d'], accent: '#ffe14d', accent2: '#8fb0ff',
      scene: 'clouds', ambient: 'rain', blocks: 'bevel', bosses: ['Tempest', 'Donnerfalke', 'Sturmkoloss'], attacks: ['aimed', 'rain', 'aimed'] },
    { key: 'jungle', month: 4, name: 'Dschungel', tagline: 'Tief im Dickicht',
      top: '#d5ffab', bottom: '#14784b', edge: '#edff77', bg: ['#04140d', '#0a2a1a', '#c6f24a'], accent: '#c6f24a', accent2: '#ffb347',
      scene: 'canopy', ambient: 'leaf', blocks: 'pixel', bosses: ['Der Hüter', 'Lianenbestie', 'Tempelgeist'], attacks: ['double', 'spread', 'single'] },
    { key: 'sun', month: 5, name: 'Sommersonne', tagline: 'Mittsommerglut',
      top: '#fff5a4', bottom: '#ef8421', edge: '#fb4ba2', bg: ['#1f0f02', '#4a2205', '#ffc233'], accent: '#ffc233', accent2: '#fff1a8',
      scene: 'rays', ambient: 'spark', blocks: 'glow', bosses: ['Helios', 'Sonnenwächter', 'Glutwächter'], attacks: ['spread', 'aimed', 'spread'] },
    { key: 'ocean', month: 6, name: 'Ozean', tagline: 'Unter der Oberfläche',
      top: '#c7ffff', bottom: '#0787ad', edge: '#b4eaff', bg: ['#021220', '#04304a', '#3fe6d2'], accent: '#3fe6d2', accent2: '#ffe9a8',
      scene: 'waves', ambient: 'bubble', blocks: 'soft', bosses: ['Leviathan', 'Krakenfürst', 'Tiefenwächter'], attacks: ['rain', 'double', 'aimed'] },
    { key: 'dragon', month: 7, name: 'Drachenfeuer', tagline: 'Hochsommer im Vulkan',
      top: '#fff0a1', bottom: '#db421e', edge: '#ff8a2a', bg: ['#1a0402', '#451006', '#ff6a2a'], accent: '#ff6a2a', accent2: '#ffd27a',
      scene: 'peaks', ambient: 'ember', blocks: 'crack', bosses: ['Pyros', 'Magma-Titan', 'Drachenfürst'], attacks: ['rain', 'spread', 'aimed'] },
    { key: 'harvest', month: 8, name: 'Erntezeit', tagline: 'Goldener Herbst',
      top: '#f6d58a', bottom: '#d07a2a', edge: '#fff1cf', bg: ['#170d04', '#3a2109', '#f0a63a'], accent: '#f0a63a', accent2: '#f6d58a',
      scene: 'canopy', ambient: 'leaf', blocks: 'bevel', bosses: ['Der Schnitter', 'Kürbiskönig', 'Krähenfürst'], attacks: ['single', 'double', 'rain'] },
    { key: 'spook', month: 9, name: 'Spuknacht', tagline: 'Die Nacht der Geister',
      top: '#ffb347', bottom: '#6a2fd0', edge: '#c8ff5a', bg: ['#0a0612', '#1d0f33', '#ff8a1f'], accent: '#ff8a1f', accent2: '#c8ff5a',
      scene: 'crypt', ambient: 'wisp', blocks: 'pixel', bosses: ['Das Auge', 'Nebelgeist', 'Schattenkönig'], attacks: ['aimed', 'spread', 'double'] },
    { key: 'space', month: 10, name: 'Weltall', tagline: 'Zwischen den Sternen',
      top: '#f2d7ff', bottom: '#5425b8', edge: '#6df4ff', bg: ['#05051a', '#12103f', '#9c8cff'], accent: '#9c8cff', accent2: '#3ad0ff',
      scene: 'stars', ambient: 'star', blocks: 'glow', bosses: ['Singularis', 'Sternenwolf', 'Kristallbestie'], attacks: ['spread', 'rain', 'aimed'] },
    { key: 'doomsday', month: 11, name: 'Doomsday', tagline: 'Der letzte Monat der Welt',
      top: '#d9ffe0', bottom: '#1f8a45', edge: '#6dff8f', bg: ['#020805', '#0a2414', '#6dff8f'], accent: '#6dff8f', accent2: '#c9d4c0',
      scene: 'image', ambient: 'doom', blocks: 'doom', doom: true,
      image: '/__l5e/assets-v1/0479025f-c3f2-4050-ac68-3d2e0d2b9681/doomsday-backdrop.png',
      bosses: ['Eiserner Tyrann', 'Herr des Untergangs', 'Protokoll Omega'], attacks: ['spread', 'aimed', 'rain'] }
  ];

  function hexToRgb(hex) {
    var n = parseInt(hex.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function mix(a, b, t) {
    var x = hexToRgb(a), y = hexToRgb(b);
    function ch(i) { return Math.round(x[i] + (y[i] - x[i]) * t).toString(16).padStart(2, '0'); }
    return '#' + ch(0) + ch(1) + ch(2);
  }

  /** Alle exklusiven Items einer Season (14 Stück). */
  function buildItems(s) {
    var n = s.month + 1, pre = 'm-' + s.key + '-';
    var paddles = [
      { name: 'Signatur', top: s.top, bottom: s.bottom, edge: s.edge, price: 60000 },
      { name: 'Streifen', top: s.accent2, bottom: mix(s.bottom, '#000000', .25), edge: s.accent, pattern: 'stripes', price: 80000 },
      { name: 'Panzerplatte', top: mix(s.accent2, '#ffffff', .3), bottom: mix(s.bg[1], s.bottom, .4), edge: s.accent, pattern: 'plate', price: 100000 },
      { name: 'Puls', top: mix(s.bg[1], s.accent, .25), bottom: s.bg[0], edge: s.accent, pattern: 'pulse', price: 120000 },
      { name: 'Flammen', top: s.top, bottom: s.bottom, edge: mix(s.bottom, '#000000', .5), pattern: 'flame', flames: [mix(s.accent, '#ffffff', .6), s.accent], flameStyle: n % 5, price: 140000 }
    ].map(function (p, i) {
      return Object.assign(p, { id: pre + 'paddle-' + (i + 1), name: s.name + ' · ' + p.name, seasonKey: s.key, seasonNumber: n });
    });
    var balls = [
      { name: 'Kristall', top: '#ffffff', bottom: s.bottom, glow: s.accent, shape: 'diamond', price: 90000 },
      { name: 'Stern', top: mix(s.accent, '#ffffff', .7), bottom: s.accent, glow: s.accent2, shape: 'star', price: 115000 },
      { name: 'Kern', top: s.accent2, bottom: s.bg[1], glow: s.accent, shape: 'core', price: 150000 }
    ].map(function (b, i) {
      return Object.assign(b, { id: pre + 'ball-' + (i + 1), name: s.name + ' · ' + b.name, seasonKey: s.key, seasonNumber: n });
    });
    var effects = [
      { key: 'trail', id: pre + 'trail-1', name: s.name + ' · Schweif', colors: [s.accent], price: 45000 },
      { key: 'trail', id: pre + 'trail-2', name: s.name + ' · Doppelschweif', colors: [s.accent, s.accent2], wide: true, price: 70000 },
      { key: 'burst', id: pre + 'burst-1', name: s.name + ' · Splitter', colors: [s.accent, s.accent2, '#ffffff'], shape: 'shards', price: 40000 },
      { key: 'burst', id: pre + 'burst-2', name: s.name + ' · Schockringe', colors: [s.accent, s.accent2], shape: 'rings', price: 65000 },
      { key: 'theme', id: 'mseason-' + s.key, name: s.name + ' · Hintergrund', price: 85000 },
      { key: 'blocks', id: 'mblocks-' + s.key, name: s.name + ' · Block-Design', price: 85000 }
    ].map(function (e) { return Object.assign(e, { seasonKey: s.key, seasonNumber: n }); });
    return { paddles: paddles, balls: balls, effects: effects };
  }

  SEASONS.forEach(function (s) {
    var items = buildItems(s);
    s.number = s.month + 1;
    s.monthName = MONTHS[s.month];
    s.title = s.name;
    s.background = s.bg;
    s.paddles = items.paddles;
    s.balls = items.balls;
    s.effects = items.effects;
  });

  function seasonForMonth(month) {
    var m = ((Math.floor(month) % 12) + 12) % 12;
    return SEASONS[m];
  }
  function seasonForDate(date) { return seasonForMonth(date.getMonth()); }
  function seasonByKey(key) { for (var i = 0; i < SEASONS.length; i++) if (SEASONS[i].key === key) return SEASONS[i]; return null; }
  /** Ganze Tage bis zum Season-Wechsel (am letzten Tag mindestens 1). */
  function daysLeft(date) {
    var next = new Date(date.getFullYear(), date.getMonth() + 1, 1);
    return Math.max(1, Math.ceil((next.getTime() - date.getTime()) / 86400000));
  }
  /** Season-Items gibt es nur zu kaufen, solange ihre Season läuft. */
  function canBuy(item, date) {
    return !item.seasonKey || item.seasonKey === seasonForDate(date).key;
  }
  function findItem(id) {
    for (var i = 0; i < SEASONS.length; i++) {
      var s = SEASONS[i], lists = [s.paddles, s.balls, s.effects];
      for (var l = 0; l < lists.length; l++) for (var j = 0; j < lists[l].length; j++) if (lists[l][j].id === id) return lists[l][j];
    }
    return null;
  }

  root.UntisSeasons = { MONTHS: MONTHS, SEASONS: SEASONS, seasonForMonth: seasonForMonth, seasonForDate: seasonForDate, seasonByKey: seasonByKey, daysLeft: daysLeft, canBuy: canBuy, findItem: findItem, mix: mix };
})(typeof globalThis !== 'undefined' ? globalThis : this);
