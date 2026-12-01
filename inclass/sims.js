/* BIO 005 in-class simulations. Dr. Sharilyn Rennie.
   Each simulation registers a factory in window.SIMS. deck.js mounts it on a slide.
   A factory returns {el, play(change), reset(), pause(), resume(), destroy()}. */
(function(){
  'use strict';
  window.SIMS = window.SIMS || {};
  var NS = 'http://www.w3.org/2000/svg';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var FONT = "'DM Sans', system-ui, sans-serif";

  function svg(tag, attrs, parent, text){
    var e = document.createElementNS(NS, tag);
    for(var k in attrs) e.setAttribute(k, attrs[k]);
    if(text !== undefined) e.textContent = text;
    if(parent) parent.appendChild(e);
    return e;
  }
  function rand(a, b){ return a + Math.random() * (b - a); }

  /* ------------------------------------------------------------------
     Na+/K+ pump, leak channels and ATP supply.
     The dots are a model in relative units, not real concentrations.
     Normal cell: ATP is made at 0.5 per tick and the pump runs 0.5 cycles per tick
     (3 Na+ out, 2 K+ in, 1 ATP each). Leaks move ions down their gradients.
     Pump and leaks balance, so the gradients hold steady.
     Cyanide: ATP production stops. The pump stops once ATP runs out, the leaks keep
     going, and both ions drift toward equal amounts on each side (equilibrium).
  ------------------------------------------------------------------ */
  var THEME_MAP = {"#FFB3BC": "#F8D3C5", "#C23B4E": "#DD9579", "#FFF0C2": "#FFF6D6", "#C8962F": "#E9C969", "#5A5028": "#FFFDF3", "#262311": "#F6EBC8", "#0B1430": "#FFFFFF", "#132252": "#FDF4EF", "#1A1838": "#FFFDF5", "#0C1026": "#FBF4E0", "#7A2A3C": "#FAE6DD", "#3A1420": "#F0C6B4", "#FF8FA0": "#A0522D", "#F2CF7A": "#7A5A12", "#C9CED8": "#060B1A", "#8F97AB": "#4A5163", "#3B3220": "#F4EDDF", "#8A7444": "#D6C8A8", "#E9CF96": "#6B5A33", "#E9CF95": "#F4E5C0", "#9C7A39": "#D0B680", "#1E2A4A": "#FFFFFF", "#0A1024": "#F4EDDF", "#FFFFFF": "#060B1A", "#FFFFFD": "#060B1A", "#FF5A6E": "#C8102E", "#FFF6D8": "#FFFBEA", "#26304A": "#E3DED5", "#060B1B": "#060B1A", "#E6DAFF": "#EEE6F7", "#8E6CCF": "#B9A3D6", "#C9B5FF": "#5B4580", "#3A2F55": "#F3EEF9"};
  function T(hex){ return document.body.classList.contains('theme-light') ? (THEME_MAP[hex.toUpperCase()] || hex) : hex; }

  window.SIMS.naKPump = function(opts){
    opts = opts || {};
    var W = 1060, H = 440;
    var MEM_TOP = 180, MEM_BOT = 242;
    var OUT = {x0: 40, x1: 1020, y0: 76, y1: 104};
    var IN = {x0: 40, x1: 700, y0: 300, y1: 424};
    var CH = {na: 170, k: 370, pump: 650};
    var MITO = {x: 900, y: 345};
    var TICK = 450;

    var wrap = document.createElement('div');
    wrap.className = 'sim';
    wrap.innerHTML =
      '<div class="sim-top">' +
        '<div class="sim-banner" aria-live="polite"><span class="sim-dot" aria-hidden="true"></span><span data-banner></span></div>' +
        '<div class="sim-buttons">' +
          '<button type="button" data-act="normal">Run normal cell</button>' +
          '<button type="button" data-act="change">Add cyanide</button>' +
          '<button type="button" data-act="ouabain">Block the pump</button>' +
          '<button type="button" data-act="pause">Pause</button>' +
          '<button type="button" data-act="reset">Reset</button>' +
        '</div>' +
      '</div>' +
      '<div class="sim-main">' +
        '<div class="sim-stage"></div>' +
        '<aside class="sim-side" aria-label="Live readings">' +
          '<div class="sim-now"><span class="sim-label">Happening now</span><span data-now>Press Run to start.</span></div>' +
          '<div class="sim-gauges"></div>' +
          '<div class="sim-chart"><span class="sim-label">Inside vs outside difference over time</span><div data-chart></div></div>' +
        '</aside>' +
      '</div>' +
      '<p class="sim-key"><span class="sw na">Na⁺</span> sodium <span class="sw k">K⁺</span> potassium <span class="sw atp">ATP</span> energy from the mitochondrion. Dots are a model in relative units, not real concentrations.</p>' +
      '<p class="sr" aria-live="polite" data-status></p>';
    var stage = wrap.querySelector('.sim-stage');
    var bannerEl = wrap.querySelector('[data-banner]');
    var nowEl = wrap.querySelector('[data-now]');
    var statusEl = wrap.querySelector('[data-status]');
    var gaugesEl = wrap.querySelector('.sim-gauges');
    var chartEl = wrap.querySelector('[data-chart]');

    var s = svg('svg', {viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-label': 'Animated cell membrane. Outside the cell is on top and inside is below. A sodium leak channel, a potassium leak channel and a sodium potassium pump sit in the membrane. A mitochondrion inside the cell sends ATP to the pump.'}, stage);

    /* ---------- definitions: gradients and glows ---------- */
    var defs = svg('defs', {}, s);
    function radial(id, c1, c2){
      var g = svg('radialGradient', {id: id, cx: '35%', cy: '30%', r: '75%'}, defs);
      svg('stop', {offset: '0%', 'stop-color': c1}, g);
      svg('stop', {offset: '100%', 'stop-color': c2}, g);
    }
    function linear(id, stops, vertical){
      var g = svg('linearGradient', {id: id, x1: 0, y1: 0, x2: vertical ? 0 : 1, y2: vertical ? 1 : 0}, defs);
      stops.forEach(function(st){ svg('stop', {offset: st[0], 'stop-color': st[1]}, g); });
    }
    radial('g-na', T('#FFB3BC'), T('#C23B4E'));
    radial('g-k', T('#FFF0C2'), T('#C8962F'));
    radial('g-head', T('#E9CF95'), T('#9C7A39'));
    radial('g-mito', T('#5A5028'), T('#262311'));
    linear('g-out', [['0%', T('#0B1430')], ['100%', T('#132252')]], true);
    linear('g-in', [['0%', T('#1A1838')], ['100%', T('#0C1026')]], true);
    linear('g-pump', [['0%', T('#7A2A3C')], ['100%', T('#3A1420')]], true);
    var glow = svg('filter', {id: 'f-glow', x: '-50%', y: '-50%', width: '200%', height: '200%'}, defs);
    svg('feGaussianBlur', {stdDeviation: 5, result: 'b'}, glow);
    var m = svg('feMerge', {}, glow); svg('feMergeNode', {in: 'b'}, m); svg('feMergeNode', {in: 'SourceGraphic'}, m);
    var shadow = svg('filter', {id: 'f-shadow', x: '-30%', y: '-30%', width: '160%', height: '160%'}, defs);
    svg('feDropShadow', {dx: 0, dy: 2, stdDeviation: 2, 'flood-color': '#000', 'flood-opacity': 0.5}, shadow);
    function arrowHead(id, color){
      var mk = svg('marker', {id: id, viewBox: '0 0 10 10', refX: 5, refY: 5, markerWidth: 5, markerHeight: 5, orient: 'auto-start-reverse'}, defs);
      svg('path', {d: 'M 0 0 L 10 5 L 0 10 z', fill: color}, mk);
    }
    arrowHead('a-na', T('#FF8FA0')); arrowHead('a-k', T('#F2CF7A'));

    var labelsG = svg('g', {}); // appended last so labels sit above moving ions
    /* ---------- compartments ---------- */
    svg('rect', {x: 0, y: 0, width: W, height: MEM_TOP, fill: 'url(#g-out)'}, s);
    svg('rect', {x: 0, y: MEM_BOT, width: W, height: H - MEM_BOT, fill: 'url(#g-in)'}, s);
    svg('text', {x: 24, y: 36, fill: T('#C9CED8'), 'font-size': 18, 'font-family': FONT, 'font-weight': 700, 'letter-spacing': 3}, s, 'OUTSIDE THE CELL');
    svg('text', {x: 24, y: 56, fill: T('#8F97AB'), 'font-size': 14, 'font-family': FONT}, s, 'Extracellular fluid: lots of Na⁺, little K⁺');
    svg('text', {x: 24, y: MEM_BOT + 34, fill: T('#C9CED8'), 'font-size': 18, 'font-family': FONT, 'font-weight': 700, 'letter-spacing': 3}, s, 'INSIDE THE CELL');
    svg('text', {x: 24, y: MEM_BOT + 54, fill: T('#8F97AB'), 'font-size': 14, 'font-family': FONT}, s, 'Cytoplasm: lots of K⁺, little Na⁺');

    /* ---------- phospholipid bilayer ---------- */
    var mem = svg('g', {}, s);
    svg('rect', {x: 0, y: MEM_TOP + 12, width: W, height: MEM_BOT - MEM_TOP - 24, fill: T('#3B3220')}, mem);
    for(var x = 8; x < W; x += 15){
      svg('path', {d: 'M ' + (x - 2) + ' ' + (MEM_TOP + 12) + ' q 3 8 0 16', stroke: T('#8A7444'), 'stroke-width': 2, fill: 'none'}, mem);
      svg('path', {d: 'M ' + (x + 2) + ' ' + (MEM_TOP + 12) + ' q -3 8 0 16', stroke: T('#8A7444'), 'stroke-width': 2, fill: 'none'}, mem);
      svg('path', {d: 'M ' + (x - 2) + ' ' + (MEM_BOT - 12) + ' q 3 -8 0 -16', stroke: T('#8A7444'), 'stroke-width': 2, fill: 'none'}, mem);
      svg('path', {d: 'M ' + (x + 2) + ' ' + (MEM_BOT - 12) + ' q -3 -8 0 -16', stroke: T('#8A7444'), 'stroke-width': 2, fill: 'none'}, mem);
      svg('circle', {cx: x, cy: MEM_TOP + 7, r: 7, fill: 'url(#g-head)'}, mem);
      svg('circle', {cx: x, cy: MEM_BOT - 7, r: 7, fill: 'url(#g-head)'}, mem);
    }
    svg('text', {x: W - 20, y: MEM_TOP + 37, 'text-anchor': 'end', fill: T('#E9CF96'), 'font-size': 13, 'font-family': FONT, 'font-weight': 700, 'letter-spacing': 2}, mem, 'CELL MEMBRANE');

    /* ---------- channels ---------- */
    function channel(cx, color, label, sub, dir, marker){
      var g = svg('g', {filter: 'url(#f-shadow)'}, s);
      svg('rect', {x: cx - 30, y: MEM_TOP - 8, width: 22, height: MEM_BOT - MEM_TOP + 16, rx: 9, fill: T('#1E2A4A'), stroke: color, 'stroke-width': 2.5}, g);
      svg('rect', {x: cx + 8, y: MEM_TOP - 8, width: 22, height: MEM_BOT - MEM_TOP + 16, rx: 9, fill: T('#1E2A4A'), stroke: color, 'stroke-width': 2.5}, g);
      svg('rect', {x: cx - 8, y: MEM_TOP - 8, width: 16, height: MEM_BOT - MEM_TOP + 16, fill: T('#0A1024'), opacity: 0.7}, g);
      // direction arrow beside the channel
      var y1 = dir === 'in' ? MEM_TOP - 4 : MEM_BOT + 40, y2 = dir === 'in' ? MEM_BOT + 40 : MEM_TOP - 4;
      svg('line', {x1: cx + 52, y1: y1, x2: cx + 52, y2: y2, stroke: color, 'stroke-width': 4, 'stroke-dasharray': '6 6', 'marker-end': 'url(#' + marker + ')', class: 'sim-flow'}, s);
      svg('text', {class: 'lbl', x: cx, y: MEM_TOP - 40, 'text-anchor': 'middle', fill: T('#FFFFFF'), 'font-size': 16, 'font-family': FONT, 'font-weight': 700}, labelsG, label);
      svg('text', {class: 'lbl', x: cx, y: MEM_TOP - 22, 'text-anchor': 'middle', fill: color, 'font-size': 14, 'font-family': FONT, 'font-weight': 700}, labelsG, sub);
    }
    channel(CH.na, T('#FF8FA0'), 'Na⁺ leak channel', 'Na⁺ leaks in', 'in', 'a-na');
    channel(CH.k, T('#F2CF7A'), 'K⁺ leak channel', 'K⁺ leaks out', 'out', 'a-k');

    /* ---------- pump ---------- */
    var pumpG = svg('g', {filter: 'url(#f-shadow)'}, s);
    var pumpGlow = svg('ellipse', {cx: CH.pump, cy: (MEM_TOP + MEM_BOT) / 2, rx: 70, ry: 62, fill: T('#FF8FA0'), opacity: 0}, pumpG);
    var pumpBody = svg('path', {d: 'M ' + (CH.pump - 52) + ' ' + (MEM_TOP - 18) + ' h 104 a 14 14 0 0 1 14 14 v ' + (MEM_BOT - MEM_TOP + 8) + ' a 14 14 0 0 1 -14 14 h -104 a 14 14 0 0 1 -14 -14 v -' + (MEM_BOT - MEM_TOP + 8) + ' a 14 14 0 0 1 14 -14 z', fill: 'url(#g-pump)', stroke: T('#FF8FA0'), 'stroke-width': 3}, pumpG);
    svg('text', {class: 'lbl', x: CH.pump, y: MEM_TOP + 28, 'text-anchor': 'middle', fill: T('#FFFFFD'), 'font-size': 17, 'font-family': FONT, 'font-weight': 800}, pumpG, 'Na⁺/K⁺');
    svg('text', {class: 'lbl', x: CH.pump, y: MEM_TOP + 48, 'text-anchor': 'middle', fill: T('#FFFFFD'), 'font-size': 17, 'font-family': FONT, 'font-weight': 800}, pumpG, 'pump');
    svg('line', {x1: CH.pump - 86, y1: MEM_BOT + 40, x2: CH.pump - 86, y2: MEM_TOP - 4, stroke: T('#FF8FA0'), 'stroke-width': 4, 'marker-end': 'url(#a-na)'}, s);
    svg('text', {class: 'lbl', x: CH.pump - 96, y: MEM_TOP - 6, 'text-anchor': 'end', fill: T('#FF8FA0'), 'font-size': 14, 'font-family': FONT, 'font-weight': 700}, labelsG, '3 Na⁺ out');
    svg('line', {x1: CH.pump + 86, y1: MEM_TOP - 4, x2: CH.pump + 86, y2: MEM_BOT + 40, stroke: T('#F2CF7A'), 'stroke-width': 4, 'marker-end': 'url(#a-k)'}, s);
    svg('text', {class: 'lbl', x: CH.pump + 96, y: MEM_BOT + 36, fill: T('#F2CF7A'), 'font-size': 14, 'font-family': FONT, 'font-weight': 700}, labelsG, '2 K⁺ in');
    svg('text', {class: 'lbl', x: CH.pump, y: MEM_TOP - 50, 'text-anchor': 'middle', fill: T('#FFFFFF'), 'font-size': 16, 'font-family': FONT, 'font-weight': 700}, labelsG, 'Na⁺/K⁺ pump');
    svg('text', {class: 'lbl', x: CH.pump, y: MEM_TOP - 32, 'text-anchor': 'middle', fill: T('#F2CF7A'), 'font-size': 14, 'font-family': FONT, 'font-weight': 700}, labelsG, 'spends 1 ATP per cycle');

    /* ---------- mitochondrion ---------- */
    var mitoG = svg('g', {filter: 'url(#f-shadow)'}, s);
    var mitoBody = svg('ellipse', {cx: MITO.x, cy: MITO.y, rx: 104, ry: 48, fill: 'url(#g-mito)', stroke: T('#F2CF7A'), 'stroke-width': 3}, mitoG);
    svg('path', {d: 'M ' + (MITO.x - 84) + ' ' + MITO.y + ' q 12 -34 24 0 t 24 0 t 24 0 t 24 0 t 24 0 t 24 0 t 24 0', fill: 'none', stroke: T('#F2CF7A'), 'stroke-width': 2.5, opacity: 0.8}, mitoG);
    var mitoLabel = svg('text', {x: MITO.x, y: MITO.y + 74, 'text-anchor': 'middle', fill: T('#FFFFFF'), 'font-size': 16, 'font-family': FONT, 'font-weight': 700}, s, 'Mitochondrion makes ATP');
    var blockG = svg('g', {opacity: 0}, s);
    svg('circle', {cx: MITO.x, cy: MITO.y, r: 50, fill: 'none', stroke: T('#FF5A6E'), 'stroke-width': 8}, blockG);
    svg('line', {x1: MITO.x - 35, y1: MITO.y + 35, x2: MITO.x + 35, y2: MITO.y - 35, stroke: T('#FF5A6E'), 'stroke-width': 8, 'stroke-linecap': 'round'}, blockG);
    svg('rect', {x: MITO.x - 104, y: MITO.y + 54, width: 208, height: 30, rx: 3, fill: '#8B1E2D', filter: 'url(#f-glow)'}, blockG);
    svg('text', {x: MITO.x, y: MITO.y + 75, 'text-anchor': 'middle', fill: '#FFFFFE', 'font-size': 15, 'font-family': FONT, 'font-weight': 800, 'letter-spacing': 1.5}, blockG, 'CYANIDE: NO ATP MADE');

    var pumpBlockG = svg('g', {opacity: 0}, s);
    svg('line', {x1: CH.pump - 40, y1: MEM_TOP - 8, x2: CH.pump + 40, y2: MEM_BOT + 8, stroke: T('#FF5A6E'), 'stroke-width': 7, 'stroke-linecap': 'round'}, pumpBlockG);
    svg('line', {x1: CH.pump - 40, y1: MEM_BOT + 8, x2: CH.pump + 40, y2: MEM_TOP - 8, stroke: T('#FF5A6E'), 'stroke-width': 7, 'stroke-linecap': 'round'}, pumpBlockG);
    svg('rect', {x: CH.pump - 98, y: MEM_BOT + 50, width: 196, height: 28, rx: 3, fill: '#8B1E2D'}, pumpBlockG);
    svg('text', {x: CH.pump, y: MEM_BOT + 69, 'text-anchor': 'middle', fill: '#FFFFFE', 'font-size': 14, 'font-family': FONT, 'font-weight': 800, 'letter-spacing': 1}, pumpBlockG, 'OUABAIN: PUMP BLOCKED');
    var dotsG = svg('g', {}, s);
    var fxG = svg('g', {}, s);
    var atpG = svg('g', {}, s);
    s.appendChild(labelsG);
    Array.prototype.forEach.call(labelsG.querySelectorAll('text'), function(t){
      t.setAttribute('stroke', T('#0B1430')); t.setAttribute('stroke-width', 6);
      t.setAttribute('stroke-linejoin', 'round'); t.setAttribute('paint-order', 'stroke');
    });

    /* ---------- state ---------- */
    var markLabel = 'Cyanide', st, timer = null, raf = null, playing = false, anims = [], dots = [], atpTokens = [], history = [], cyanideAt = null, pending = null;
    var START = {naOut: 30, naIn: 4, kIn: 28, kOut: 3, atp: 4};
    var D0 = (START.naOut - START.naIn) + (START.kIn - START.kOut);

    function place(side){
      var r = side === 'out' ? OUT : IN, p, tries = 0;
      do { p = {x: rand(r.x0, r.x1), y: rand(r.y0, r.y1)}; tries++; }
      while(tries < 30 && side === 'in' && p.x > 600 && p.y > 290);
      return p;
    }
    function makeDot(ion, side){
      var p = place(side);
      var g = svg('g', {}, dotsG);
      svg('circle', {r: 13, fill: 'url(#g-' + ion + ')', stroke: '#060B1A', 'stroke-width': 1.5}, g);
      svg('text', {y: 4, 'text-anchor': 'middle', 'font-size': 10.5, 'font-family': FONT, 'font-weight': 800, fill: T('#060B1B')}, g, ion === 'na' ? 'Na⁺' : 'K⁺');
      var d = {ion: ion, side: side, el: g, busy: false};
      setPos(d, p.x, p.y);
      dots.push(d);
      return d;
    }
    function atpSlot(i){ return {x: MITO.x - 105 + (i % 6) * 38, y: MITO.y - 70 - Math.floor(i / 6) * 26}; }
    function makeAtp(fromMito){
      var g = svg('g', {}, atpG);
      svg('rect', {x: -17, y: -11, width: 34, height: 22, rx: 3, fill: T('#FFF6D8'), stroke: T('#F2CF7A'), 'stroke-width': 2, filter: 'url(#f-glow)'}, g);
      svg('text', {y: 4, 'text-anchor': 'middle', 'font-size': 11, 'font-family': FONT, 'font-weight': 800, fill: '#060B1A'}, g, 'ATP');
      var tok = {el: g, busy: false};
      setPos(tok, MITO.x, MITO.y);
      atpTokens.push(tok);
      return tok;
    }
    function setPos(o, x, y){ o.x = x; o.y = y; o.el.setAttribute('transform', 'translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ')'); }
    function animate(o, pts, ms, done){
      if(reduce){ var last = pts[pts.length - 1]; setPos(o, last.x, last.y); if(done) done(); return; }
      o.busy = true;
      anims.push({o: o, pts: [{x: o.x, y: o.y}].concat(pts), ms: ms, t0: performance.now(), done: done});
    }
    function ease(u){ return u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2; }
    function frame(now){
      for(var i = anims.length - 1; i >= 0; i--){
        var a = anims[i];
        var f = Math.min(1, (now - a.t0) / a.ms);
        var segs = a.pts.length - 1, pos = ease(f) * segs, k = Math.min(segs - 1, Math.floor(pos)), u = pos - k;
        var p = a.pts[k], q = a.pts[k + 1];
        setPos(a.o, p.x + (q.x - p.x) * u, p.y + (q.y - p.y) * u);
        if(f >= 1){ a.o.busy = false; anims.splice(i, 1); if(a.done) a.done(); }
      }
      if(playing && !reduce){
        dots.forEach(function(d){
          if(d.busy) return;
          var r = d.side === 'out' ? OUT : IN;
          var nx = Math.max(r.x0, Math.min(r.x1, d.x + rand(-1.1, 1.1)));
          var ny = Math.max(r.y0, Math.min(r.y1, d.y + rand(-1.1, 1.1)));
          if(d.side === 'in' && nx > 700) nx = 700;
          setPos(d, nx, ny);
        });
      }
      raf = requestAnimationFrame(frame);
    }

    function pick(ion, side){
      var c = dots.filter(function(d){ return d.ion === ion && d.side === side && !d.busy; });
      return c.length ? c[Math.floor(Math.random() * c.length)] : null;
    }
    function count(ion, side){ return dots.filter(function(d){ return d.ion === ion && d.side === side; }).length; }
    var sayAt = 0, sayPrio = 0;
    function say(t, prio){
      prio = prio || 1;
      var now = Date.now();
      if(prio < sayPrio && now - sayAt < 2200) return;
      sayAt = now; sayPrio = prio; nowEl.textContent = t;
    }
    function floatText(x, y, t, color){
      if(reduce) return;
      var e = svg('text', {x: x, y: y, 'text-anchor': 'middle', fill: color, 'font-size': 15, 'font-family': FONT, 'font-weight': 800, filter: 'url(#f-glow)'}, fxG, t);
      var o = {el: e, x: 0, y: 0};
      e.removeAttribute('x'); e.removeAttribute('y');
      setPos(o, x, y);
      animate(o, [{x: x, y: y - 40}], 1300, function(){ e.remove(); });
    }

    function leak(ion, from, quiet){
      var d = pick(ion, from); if(!d) return false;
      var to = from === 'out' ? 'in' : 'out';
      d.side = to;
      var cx = ion === 'na' ? CH.na : CH.k;
      animate(d, [
        {x: cx, y: from === 'out' ? MEM_TOP - 14 : MEM_BOT + 14},
        {x: cx, y: from === 'out' ? MEM_BOT + 14 : MEM_TOP - 14},
        place(to)
      ], 1000);
      if(!quiet) say(ion === 'na' ? 'Na⁺ leaks into the cell, down its gradient.' : 'K⁺ leaks out of the cell, down its gradient.');
      return true;
    }
    function pumpCycle(){
      if(st.ouabain) return false;
      var tok = atpTokens.filter(function(t){ return !t.busy; })[0];
      if(!tok) return false;
      var na = [], k = [];
      for(var i = 0; i < 3; i++){ var d = pick('na', 'in'); if(d){ d.busy = true; na.push(d); } }
      for(var j = 0; j < 2; j++){ var e = pick('k', 'out'); if(e){ e.busy = true; k.push(e); } }
      if(na.length < 3 || k.length < 2){ na.concat(k).forEach(function(x){ x.busy = false; }); return false; }
      tok.busy = true;
      var PY = (MEM_TOP + MEM_BOT) / 2;
      animate(tok, [{x: CH.pump + 30, y: MEM_BOT + 40}, {x: CH.pump, y: MEM_BOT + 14}], 700, function(){
        tok.el.remove(); atpTokens.splice(atpTokens.indexOf(tok), 1); layoutAtp();
        if(!reduce){ pumpGlow.setAttribute('opacity', 0.55); setTimeout(function(){ pumpGlow.setAttribute('opacity', 0); }, 350); }
        floatText(CH.pump, MEM_BOT + 64, 'ATP → ADP + Pᵢ', T('#F2CF7A'));
        na.forEach(function(d, n){ d.side = 'out'; animate(d, [{x: CH.pump - 24 + n * 24, y: MEM_BOT + 10}, {x: CH.pump - 24 + n * 24, y: PY}, {x: CH.pump - 24 + n * 24, y: MEM_TOP - 18}, place('out')], 1300); });
        k.forEach(function(d, n){ d.side = 'in'; animate(d, [{x: CH.pump - 12 + n * 24, y: MEM_TOP - 10}, {x: CH.pump - 12 + n * 24, y: PY}, {x: CH.pump - 12 + n * 24, y: MEM_BOT + 18}, place('in')], 1300); });
        say('The pump splits one ATP and moves 3 Na⁺ out and 2 K⁺ in, against their gradients.', 2);
      });
      return true;
    }
    function layoutAtp(){
      atpTokens.forEach(function(t, i){ if(!t.busy){ animate(t, [atpSlot(i)], 350); } });
    }

    function tick(){
      st.t++;
      if(!st.cyanide){
        st.atpAcc += 0.5;
        while(st.atpAcc >= 1){
          st.atpAcc -= 1;
          if(atpTokens.length < 6){ makeAtp(); layoutAtp(); floatText(MITO.x + 70, MITO.y - 20, '+ ATP', T('#F2CF7A')); }
        }
      }
      st.pumpAcc += 0.5;
      while(st.pumpAcc >= 1){ st.pumpAcc -= 1; if(!pumpCycle()){ st.pumpAcc = 0; if(st.cyanide && !atpTokens.length) say('No ATP left. The pump has stopped, but the leak channels are still open.', 3);
          else if(st.ouabain) say('The pump is blocked, so ATP cannot move any ions. The leak channels are still open.', 3); break; } }
      var naIn = count('na', 'in'), naOut = count('na', 'out'), kIn = count('k', 'in'), kOut = count('k', 'out');
      st.naAcc += 0.058 * (naOut - naIn);
      st.kAcc += 0.04 * (kIn - kOut);
      while(st.naAcc >= 1){ st.naAcc -= 1; leak('na', 'out'); }
      while(st.naAcc <= -1){ st.naAcc += 1; leak('na', 'in'); }
      while(st.kAcc >= 1){ st.kAcc -= 1; leak('k', 'in'); }
      while(st.kAcc <= -1){ st.kAcc += 1; leak('k', 'out'); }
      // two-way traffic: ions keep crossing in both directions even at equilibrium
      if(Math.random() < 0.1){ if(leak('na', 'out', true)) leak('na', 'in', true); }
      if(Math.random() < 0.1){ if(leak('k', 'in', true)) leak('k', 'out', true); }
      var diff = currentDiff();
      if((st.cyanide || st.ouabain) && diff <= 12 && !st.eqSaid){
        st.eqSaid = true;
        banner('The cell has run down toward equilibrium. The gradients are almost gone.');
        say('Ions still cross both ways, but there is no longer any net movement.', 4);
      }
      paint();
    }
    function currentDiff(){
      var naIn = count('na', 'in'), naOut = count('na', 'out'), kIn = count('k', 'in'), kOut = count('k', 'out');
      return Math.max(0, Math.round(100 * ((naOut - naIn) + (kIn - kOut)) / D0));
    }
    function banner(t){ bannerEl.textContent = t; }

    function gauge(label, val, max, shown, cls){
      var pct = Math.max(0, Math.min(100, 100 * val / max));
      return '<div class="g"><span class="gl">' + label + '</span><span class="gt" aria-hidden="true"><span class="gf ' + cls + '" style="width:' + pct + '%"></span></span><span class="gv">' + shown + '</span></div>';
    }
    function paint(){
      var naIn = count('na', 'in'), kIn = count('k', 'in');
      var diff = currentDiff();
      var atp = atpTokens.length;
      gaugesEl.innerHTML =
        gauge('ATP available', atp, 6, atp, 'atp') +
        gauge('Na⁺ inside', naIn, 34, naIn, 'na') +
        gauge('K⁺ inside', kIn, 31, kIn, 'k') +
        gauge('Difference', diff, 100, diff + '%', 'diff');
      history.push(diff);
      if(history.length > 90) history.shift();
      drawChart();
      if(st.t % 4 === 0) statusEl.textContent = 'ATP ' + atp + '. Sodium inside ' + naIn + '. Potassium inside ' + kIn + '. Difference ' + diff + ' percent of normal.';
    }
    function drawChart(){
      var w = 360, h = 120, n = 90;
      var pts = history.map(function(v, i){ return (i * w / (n - 1)).toFixed(1) + ',' + (h - 6 - v / 100 * (h - 14)).toFixed(1); }).join(' ');
      var mark = '';
      if(cyanideAt !== null){
        var idx = cyanideAt - (st.t - history.length + 1);
        if(idx >= 0){ var mx = idx * w / (n - 1); mark = '<line x1="' + mx + '" x2="' + mx + '" y1="0" y2="' + h + '" stroke="' + T('#FF5A6E') + '" stroke-width="2" stroke-dasharray="4 4"/><text x="' + (mx + 6) + '" y="16" fill="' + T('#FF8FA0') + '" font-size="12" font-family="DM Sans" font-weight="700">' + markLabel + '</text>'; }
      }
      chartEl.innerHTML = '<svg viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="Line graph of the inside versus outside difference over time">' +
        '<line x1="0" x2="' + w + '" y1="' + (h - 6 - (h - 14)) + '" y2="' + (h - 6 - (h - 14)) + '" stroke="' + T('#26304A') + '" stroke-dasharray="3 5"/>' +
        '<text x="' + (w - 4) + '" y="' + (h - 6 - (h - 14) + 14) + '" text-anchor="end" fill="' + T('#8F97AB') + '" font-size="11" font-family="DM Sans">normal</text>' +
        '<line x1="0" x2="' + w + '" y1="' + (h - 6) + '" y2="' + (h - 6) + '" stroke="' + T('#26304A') + '"/>' +
        '<text x="' + (w - 4) + '" y="' + (h - 10) + '" text-anchor="end" fill="' + T('#8F97AB') + '" font-size="11" font-family="DM Sans">equilibrium</text>' +
        mark + (history.length > 1 ? '<polyline points="' + pts + '" fill="none" stroke="' + T('#F2CF7A') + '" stroke-width="3" stroke-linejoin="round"/>' : '') + '</svg>';
    }

    function clearAll(){
      anims = [];
      dots.forEach(function(d){ d.el.remove(); }); dots = [];
      atpTokens.forEach(function(t){ t.el.remove(); }); atpTokens = [];
      while(fxG.firstChild) fxG.firstChild.remove();
      history = []; cyanideAt = null;
    }
    function reset(){
      stop(); clearTimeout(pending);
      clearAll();
      st = {t: 0, cyanide: false, ouabain: false, atpAcc: 0, pumpAcc: 0, naAcc: 0, kAcc: 0, eqSaid: false};
      pumpBlockG.setAttribute('opacity', 0);
      for(var i = 0; i < START.naOut; i++) makeDot('na', 'out');
      for(i = 0; i < START.naIn; i++) makeDot('na', 'in');
      for(i = 0; i < START.kIn; i++) makeDot('k', 'in');
      for(i = 0; i < START.kOut; i++) makeDot('k', 'out');
      for(i = 0; i < START.atp; i++) makeAtp();
      atpTokens.forEach(function(t, n){ var p = atpSlot(n); setPos(t, p.x, p.y); });
      blockG.setAttribute('opacity', 0);
      mitoLabel.setAttribute('opacity', 1);
      mitoBody.setAttribute('opacity', 1);
      wrap.classList.remove('sim-poisoned');
      banner('Normal cell. Press Run to start.');
      sayPrio = 0; say('Press Run to start.');
      paint();
    }
    function start(){ if(timer) return; playing = true; wrap.classList.add('sim-running'); timer = setInterval(tick, TICK); setPauseLabel(); }
    function stop(){ clearInterval(timer); timer = null; playing = false; wrap.classList.remove('sim-running'); setPauseLabel(); }
    function setPauseLabel(){ var b = wrap.querySelector('[data-act="pause"]'); if(b) b.textContent = playing ? 'Pause' : 'Resume'; }
    function addOuabain(){
      if(st.ouabain) return;
      st.ouabain = true;
      cyanideAt = st.t; markLabel = 'Pump blocked';
      pumpBlockG.setAttribute('opacity', 1);
      wrap.classList.add('sim-poisoned');
      banner('Ouabain added. The pump is blocked, but the mitochondrion still makes ATP.');
      say('ATP piles up with nothing to spend it on, and the leaks keep going.', 3);
      start();
    }
    function addCyanide(){
      if(st.cyanide) return;
      st.cyanide = true;
      cyanideAt = st.t; markLabel = 'Cyanide';
      blockG.setAttribute('opacity', 1);
      mitoLabel.setAttribute('opacity', 0);
      mitoBody.setAttribute('opacity', 0.5);
      wrap.classList.add('sim-poisoned');
      banner('Cyanide added. The mitochondrion stops making ATP.');
      say('Watch the ATP stock above the mitochondrion. Nothing new is being made.', 3);
      start();
    }
    function play(change){
      reset();
      banner('Normal cell. The pump spends ATP as fast as the leaks run down the gradients.');
      start();
      if(change) pending = setTimeout(change === 'ouabain' ? addOuabain : addCyanide, opts.delay || 5000);
    }

    wrap.addEventListener('click', function(e){
      var b = e.target.closest('button'); if(!b) return;
      var a = b.getAttribute('data-act');
      if(a === 'normal'){ clearTimeout(pending); play(false); }
      else if(a === 'change'){ clearTimeout(pending); if(!timer) start(); addCyanide(); }
      else if(a === 'ouabain'){ clearTimeout(pending); if(!timer) start(); addOuabain(); }
      else if(a === 'pause'){ if(playing) stop(); else start(); }
      else if(a === 'reset'){ reset(); }
      e.stopPropagation();
    });
    wrap.addEventListener('keydown', function(e){ if(e.key === ' ' || e.key === 'Enter') e.stopPropagation(); });

    reset();
    raf = requestAnimationFrame(frame);

    return {
      el: wrap, play: play, reset: reset, pause: stop, resume: start,
      destroy: function(){ stop(); clearTimeout(pending); cancelAnimationFrame(raf); wrap.remove(); }
    };
  };
})();

/* ------------------------------------------------------------------
   Digoxin in a heart muscle cell.
   Dots are a model in relative units, not real concentrations.
   The Na+/K+ pump keeps Na+ low inside. The Na+/Ca2+ exchanger (NCX) uses that Na+
   gradient to push Ca2+ out after each beat. Ca2+ enters with every beat.
   Digoxin blocks some pumps: Na+ inside rises, the Na+ gradient shrinks, NCX slows,
   Ca2+ builds up, and each beat is stronger. Too much: Ca2+ overload and extra beats.
   Low blood K+ lets digoxin bind more pumps (K+ and digoxin compete for the same site).
------------------------------------------------------------------ */
(function(){
  'use strict';
  var NS = 'http://www.w3.org/2000/svg';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var FONT = "'DM Sans', system-ui, sans-serif";
  function light(){ return document.body.classList.contains('theme-light'); }
  function svg(tag, attrs, parent, text){
    var e = document.createElementNS(NS, tag);
    for(var k in attrs) e.setAttribute(k, attrs[k]);
    if(text !== undefined) e.textContent = text;
    if(parent) parent.appendChild(e);
    return e;
  }
  function rand(a, b){ return a + Math.random() * (b - a); }

  window.SIMS.digoxin = function(opts){
    opts = opts || {};
    var L = light();
    var P = L ? {
      out1:'#FFFFFF', out2:'#FDF4EF', in1:'#FFFDF5', in2:'#FBF4E0', ink:'#060B1A', muted:'#4A5163', halo:'#FFFFFF',
      head1:'#F4E5C0', head2:'#D0B680', core:'#F4EDDF', tail:'#D6C8A8', memText:'#6B5A33',
      na1:'#F8D3C5', na2:'#DD9579', naLine:'#A0522D', ca1:'#EEE6F7', ca2:'#B9A3D6', caLine:'#5B4580', k:'#7A5A12',
      prot1:'#FAE6DD', prot2:'#F0C6B4', protLine:'#A0522D', protText:'#060B1A', chan:'#FFFFFF', pore:'#F4EDDF',
      muscle:'#F3D9CF', muscleLine:'#A0522D', bad:'#C8102E', badBox:'#8B1E2D', drug:'#0B1530', line:'#E3DED5', trace:'#8B1E2D'
    } : {
      out1:'#0B1430', out2:'#132252', in1:'#1A1838', in2:'#0C1026', ink:'#E7EAF0', muted:'#8F97AB', halo:'#0B1430',
      head1:'#E9CF95', head2:'#9C7A39', core:'#3B3220', tail:'#8A7444', memText:'#E9CF95',
      na1:'#FFB3BC', na2:'#C23B4E', naLine:'#FF8FA0', ca1:'#E6DAFF', ca2:'#8E6CCF', caLine:'#C9B5FF', k:'#F2CF7A',
      prot1:'#7A2A3C', prot2:'#3A1420', protLine:'#FF8FA0', protText:'#FFFFFF', chan:'#1E2A4A', pore:'#0A1024',
      muscle:'#5A2633', muscleLine:'#FF8FA0', bad:'#FF5A6E', badBox:'#8B1E2D', drug:'#D4AF6A', line:'#26304A', trace:'#F2CF7A'
    };
    var W = 1060, H = 440, MT = 180, MB = 242;
    var OUT = {x0: 40, x1: 1020, y0: 76, y1: 104};
    var IN = {x0: 40, x1: 760, y0: 300, y1: 424};
    var X = {leak: 140, pump: 330, ncx: 560, cach: 790};
    var TICK = 450;

    var wrap = document.createElement('div');
    wrap.className = 'sim';
    wrap.innerHTML =
      '<div class="sim-top">' +
        '<div class="sim-banner" aria-live="polite"><span class="sim-dot" aria-hidden="true"></span><span data-banner></span></div>' +
        '<div class="sim-buttons">' +
          '<button type="button" data-act="normal">Run normal cell</button>' +
          '<button type="button" data-act="digoxin">Add digoxin</button>' +
          '<button type="button" data-act="toxic">Toxic dose</button>' +
          '<button type="button" data-act="lowk">Low blood K⁺</button>' +
          '<button type="button" data-act="pause">Pause</button>' +
          '<button type="button" data-act="reset">Reset</button>' +
        '</div>' +
      '</div>' +
      '<div class="sim-main">' +
        '<div class="sim-stage"></div>' +
        '<aside class="sim-side" aria-label="Live readings">' +
          '<div class="sim-now"><span class="sim-label">Happening now</span><span data-now>Press Run to start.</span></div>' +
          '<div class="sim-gauges"></div>' +
          '<div class="sim-chart"><span class="sim-label">Strength of each beat</span><div data-chart></div></div>' +
        '</aside>' +
      '</div>' +
      '<p class="sim-key"><span class="sw na">Na⁺</span> sodium <span class="sw ca">Ca²⁺</span> calcium. K⁺ is not drawn, to keep the picture clear. Dots are a model in relative units, not real concentrations.</p>' +
      '<p class="sr" aria-live="polite" data-status></p>';
    var stage = wrap.querySelector('.sim-stage'), bannerEl = wrap.querySelector('[data-banner]'), nowEl = wrap.querySelector('[data-now]');
    var statusEl = wrap.querySelector('[data-status]'), gaugesEl = wrap.querySelector('.sim-gauges'), chartEl = wrap.querySelector('[data-chart]');

    var s = svg('svg', {viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-label': 'Animated heart muscle cell membrane with a sodium leak channel, a sodium potassium pump, a sodium calcium exchanger and a calcium channel. A strip of heart muscle inside the cell contracts with each beat.'}, stage);
    var defs = svg('defs', {}, s);
    function radial(id, a, b){ var g = svg('radialGradient', {id: id, cx: '35%', cy: '30%', r: '75%'}, defs); svg('stop', {offset: '0%', 'stop-color': a}, g); svg('stop', {offset: '100%', 'stop-color': b}, g); }
    function linear(id, a, b){ var g = svg('linearGradient', {id: id, x1: 0, y1: 0, x2: 0, y2: 1}, defs); svg('stop', {offset: '0%', 'stop-color': a}, g); svg('stop', {offset: '100%', 'stop-color': b}, g); }
    var uid = 'dg' + Math.random().toString(36).slice(2, 7);
    radial(uid + 'na', P.na1, P.na2); radial(uid + 'ca', P.ca1, P.ca2); radial(uid + 'hd', P.head1, P.head2);
    linear(uid + 'out', P.out1, P.out2); linear(uid + 'in', P.in1, P.in2); linear(uid + 'pr', P.prot1, P.prot2);
    var sh = svg('filter', {id: uid + 'sh', x: '-30%', y: '-30%', width: '160%', height: '160%'}, defs);
    svg('feDropShadow', {dx: 0, dy: 2, stdDeviation: 2, 'flood-color': '#000', 'flood-opacity': L ? 0.18 : 0.5}, sh);
    function mk(id, color){ var m = svg('marker', {id: id, viewBox: '0 0 10 10', refX: 5, refY: 5, markerWidth: 5, markerHeight: 5, orient: 'auto-start-reverse'}, defs); svg('path', {d: 'M 0 0 L 10 5 L 0 10 z', fill: color}, m); }
    mk(uid + 'an', P.naLine); mk(uid + 'ac', P.caLine);

    svg('rect', {x: 0, y: 0, width: W, height: MT, fill: 'url(#' + uid + 'out)'}, s);
    svg('rect', {x: 0, y: MB, width: W, height: H - MB, fill: 'url(#' + uid + 'in)'}, s);
    var labels = svg('g', {});
    function lbl(x, y, t, o){ o = o || {}; return svg('text', {x: x, y: y, 'text-anchor': o.a || 'middle', fill: o.c || P.ink, 'font-size': o.fs || 15, 'font-family': FONT, 'font-weight': o.fw || 700, 'letter-spacing': o.ls || 0}, labels, t); }
    lbl(24, 36, 'OUTSIDE THE CELL', {a: 'start', fs: 18, ls: 3});
    lbl(24, 56, 'Extracellular fluid: lots of Na⁺ and Ca²⁺', {a: 'start', fs: 14, fw: 400, c: P.muted});
    lbl(24, MB + 34, 'INSIDE A HEART MUSCLE CELL', {a: 'start', fs: 18, ls: 3});
    lbl(24, MB + 54, 'Little Na⁺ and very little Ca²⁺ between beats', {a: 'start', fs: 14, fw: 400, c: P.muted});
    // membrane
    var mem = svg('g', {}, s);
    svg('rect', {x: 0, y: MT + 12, width: W, height: MB - MT - 24, fill: P.core}, mem);
    for(var x = 8; x < W; x += 15){
      svg('path', {d: 'M ' + (x - 2) + ' ' + (MT + 12) + ' q 3 8 0 16 M ' + (x + 2) + ' ' + (MT + 12) + ' q -3 8 0 16 M ' + (x - 2) + ' ' + (MB - 12) + ' q 3 -8 0 -16 M ' + (x + 2) + ' ' + (MB - 12) + ' q -3 -8 0 -16', stroke: P.tail, 'stroke-width': 2, fill: 'none'}, mem);
      svg('circle', {cx: x, cy: MT + 7, r: 7, fill: 'url(#' + uid + 'hd)'}, mem);
      svg('circle', {cx: x, cy: MB - 7, r: 7, fill: 'url(#' + uid + 'hd)'}, mem);
    }
    lbl(W - 20, MT + 37, 'CELL MEMBRANE', {a: 'end', fs: 13, ls: 2, c: P.memText});
    function channel(cx, color, title, sub){
      var g = svg('g', {filter: 'url(#' + uid + 'sh)'}, s);
      svg('rect', {x: cx - 30, y: MT - 8, width: 22, height: MB - MT + 16, rx: 9, fill: P.chan, stroke: color, 'stroke-width': 2.5}, g);
      svg('rect', {x: cx + 8, y: MT - 8, width: 22, height: MB - MT + 16, rx: 9, fill: P.chan, stroke: color, 'stroke-width': 2.5}, g);
      svg('rect', {x: cx - 8, y: MT - 8, width: 16, height: MB - MT + 16, fill: P.pore, opacity: 0.7}, g);
      lbl(cx, MT - 40, title, {fs: 15}); lbl(cx, MT - 22, sub, {fs: 13, c: color});
      return g;
    }
    function protein(cx, w, color, title, sub, inner){
      var g = svg('g', {filter: 'url(#' + uid + 'sh)'}, s);
      var body = svg('rect', {x: cx - w / 2, y: MT - 16, width: w, height: MB - MT + 32, rx: 16, fill: 'url(#' + uid + 'pr)', stroke: color, 'stroke-width': 3}, g);
      lbl(cx, MT + 26, inner[0], {fs: 15, c: P.protText}); if(inner[1]) lbl(cx, MT + 44, inner[1], {fs: 15, c: P.protText});
      lbl(cx, MT - 40, title, {fs: 15}); lbl(cx, MT - 22, sub, {fs: 13, c: P.protLine});
      return body;
    }
    channel(X.leak, P.naLine, 'Na⁺ channel', 'Na⁺ leaks in');
    var pumpBody = protein(X.pump, 104, P.protLine, 'Na⁺/K⁺ pump', '3 Na⁺ out, 2 K⁺ in', ['Na⁺/K⁺', 'pump']);
    var ncxBody = protein(X.ncx, 120, P.caLine, 'Na⁺/Ca²⁺ exchanger', '3 Na⁺ in, 1 Ca²⁺ out', ['NCX', 'exchanger']);
    var cachG = channel(X.cach, P.caLine, 'Ca²⁺ channel', 'opens with each beat');
    // digoxin tags on the pump
    var digG = svg('g', {opacity: 0}, s);
    function digTag(dx, dy){ var g = svg('g', {transform: 'translate(' + (X.pump + dx) + ' ' + (MT + dy) + ')'}, digG);
      svg('path', {d: 'M -14 -8 L 0 -16 L 14 -8 L 14 8 L 0 16 L -14 8 Z', fill: P.drug, stroke: P.halo, 'stroke-width': 2}, g); return g; }
    var dig1 = digTag(-52, -14), dig2 = digTag(52, -14), dig3 = digTag(0, -26);
    var digLbl = lbl(X.pump, MB + 70, 'Digoxin bound: some pumps blocked', {fs: 14, c: P.bad});
    digLbl.setAttribute('opacity', 0);
    var lowKTag = svg('g', {opacity: 0}, s);
    svg('rect', {x: X.pump - 110, y: 20, width: 220, height: 26, rx: 3, fill: P.badBox}, lowKTag);
    svg('text', {x: X.pump, y: 38, 'text-anchor': 'middle', fill: '#FFFFFE', 'font-size': 13, 'font-family': FONT, 'font-weight': 800, 'letter-spacing': 1}, lowKTag, 'LOW BLOOD K⁺: MORE DIGOXIN BINDS');
    // muscle strip
    var MUS = {x: 800, y: 300, w: 230, h: 92};
    var musG = svg('g', {}, s);
    var musInner = svg('g', {}, musG);
    svg('rect', {x: 0, y: 0, width: MUS.w, height: MUS.h, rx: 14, fill: P.muscle, stroke: P.muscleLine, 'stroke-width': 2.5}, musInner);
    for(var i = 1; i < 10; i++) svg('line', {x1: i * MUS.w / 10, y1: 6, x2: i * MUS.w / 10, y2: MUS.h - 6, stroke: P.muscleLine, 'stroke-width': i % 2 ? 1.5 : 3, opacity: 0.7}, musInner);
    musInner.setAttribute('transform', 'translate(' + MUS.x + ' ' + MUS.y + ')');
    lbl(MUS.x + MUS.w / 2, MUS.y + MUS.h + 24, 'Heart muscle fibers', {fs: 15});
    var musNote = lbl(MUS.x + MUS.w / 2, MUS.y - 14, '', {fs: 14, c: P.bad});

    var dotsG = svg('g', {}, s);
    s.appendChild(labels);
    Array.prototype.forEach.call(labels.querySelectorAll('text'), function(t){ t.setAttribute('stroke', P.halo); t.setAttribute('stroke-width', 6); t.setAttribute('stroke-linejoin', 'round'); t.setAttribute('paint-order', 'stroke'); });

    /* ---------- state and motion ---------- */
    var st, timer = null, raf = null, playing = false, anims = [], dots = [], beats = [], pending = null, sayAt = 0, sayPrio = 0;
    function say(t, prio){ prio = prio || 1; var n = Date.now(); if(prio < sayPrio && n - sayAt < 2200) return; sayAt = n; sayPrio = prio; nowEl.textContent = t; }
    function banner(t){ bannerEl.textContent = t; }
    function place(side){ var r = side === 'out' ? OUT : IN; var p; var k = 0; do { p = {x: rand(r.x0, r.x1), y: rand(r.y0, r.y1)}; k++; } while(k < 20 && side === 'in' && p.x > 770); return p; }
    function setPos(o, x, y){ o.x = x; o.y = y; o.el.setAttribute('transform', 'translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ')'); }
    function makeDot(ion, side){
      var p = place(side), g = svg('g', {}, dotsG);
      svg('circle', {r: ion === 'na' ? 12 : 13, fill: 'url(#' + uid + ion + ')', stroke: L ? '#7A6E62' : '#060B1A', 'stroke-width': 1.2}, g);
      svg('text', {y: 4, 'text-anchor': 'middle', 'font-size': ion === 'na' ? 10 : 9, 'font-family': FONT, 'font-weight': 800, fill: '#060B1A'}, g, ion === 'na' ? 'Na⁺' : 'Ca²⁺');
      var d = {ion: ion, side: side, el: g, busy: false}; setPos(d, p.x, p.y); dots.push(d); return d;
    }
    function ease(u){ return u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2; }
    function animate(o, pts, ms, done){
      if(reduce){ var l = pts[pts.length - 1]; setPos(o, l.x, l.y); if(done) done(); return; }
      o.busy = true; anims.push({o: o, pts: [{x: o.x, y: o.y}].concat(pts), ms: ms, t0: performance.now(), done: done});
    }
    var squeeze = 0, squeezeT0 = 0, squeezeAmp = 0;
    function frame(now){
      for(var i = anims.length - 1; i >= 0; i--){
        var a = anims[i], f = Math.min(1, (now - a.t0) / a.ms), segs = a.pts.length - 1, pos = ease(f) * segs, k = Math.min(segs - 1, Math.floor(pos)), u = pos - k;
        var p = a.pts[k], q = a.pts[k + 1];
        setPos(a.o, p.x + (q.x - p.x) * u, p.y + (q.y - p.y) * u);
        if(f >= 1){ a.o.busy = false; anims.splice(i, 1); if(a.done) a.done(); }
      }
      if(playing && !reduce){
        dots.forEach(function(d){ if(d.busy) return; var r = d.side === 'out' ? OUT : IN;
          var nx = Math.max(r.x0, Math.min(r.x1, d.x + rand(-1.1, 1.1))), ny = Math.max(r.y0, Math.min(r.y1, d.y + rand(-1.1, 1.1)));
          if(d.side === 'in' && nx > 770) nx = 770; setPos(d, nx, ny); });
      }
      // muscle contraction: quick shorten, slower relax
      var e = (now - squeezeT0) / 600, sq = 0;
      if(e >= 0 && e < 1) sq = squeezeAmp * (e < 0.3 ? e / 0.3 : (1 - e) / 0.7);
      var sx = 1 - sq, cx = MUS.x + MUS.w / 2;
      musInner.setAttribute('transform', 'translate(' + (cx - MUS.w * sx / 2).toFixed(1) + ' ' + (MUS.y - sq * 10).toFixed(1) + ') scale(' + sx.toFixed(3) + ' ' + (1 + sq * 0.25).toFixed(3) + ')');
      raf = requestAnimationFrame(frame);
    }
    function pick(ion, side){ var c = dots.filter(function(d){ return d.ion === ion && d.side === side && !d.busy; }); return c.length ? c[Math.floor(Math.random() * c.length)] : null; }
    function count(ion, side){ return dots.filter(function(d){ return d.ion === ion && d.side === side; }).length; }
    function cross(d, cx, from, ms){
      var to = from === 'out' ? 'in' : 'out'; d.side = to;
      animate(d, [{x: cx, y: from === 'out' ? MT - 14 : MB + 14}, {x: cx, y: from === 'out' ? MB + 14 : MT - 14}, place(to)], ms || 1000);
    }

    function vmax(){
      var v = 1;
      if(st.dose === 1) v = 0.62; else if(st.dose === 2) v = 0.45;
      if(st.dose && st.lowK) v *= 0.75;
      return v;
    }
    function beat(extra){
      var caIn = count('ca', 'in');
      if(!st.dose && !extra) st.base = st.base ? st.base * 0.8 + caIn * 0.2 : caIn;
      var strength = Math.round(100 * caIn / (st.base || 4));
      squeezeAmp = Math.min(0.32, 0.12 * caIn / (st.base || 4.5)) * (extra ? 0.7 : 1); squeezeT0 = performance.now();
      beats.push({v: Math.min(400, strength), extra: !!extra, t: st.t});
      if(beats.length > 40) beats.shift();
      st.lastStrength = strength;
      if(extra){ musNote.textContent = 'Extra beat'; setTimeout(function(){ musNote.textContent = ''; }, 900); }
    }
    function tick(){
      st.t++;
      // pump: 3 Na+ out per cycle (2 K+ in, not drawn)
      var naIn = count('na', 'in');
      st.pa += 2 * vmax() * naIn / (naIn + 6);
      while(st.pa >= 1){ st.pa -= 1; if(count('na', 'in') >= 3){ var moved = 0;
        for(var i = 0; i < 3; i++){ var d = pick('na', 'in'); if(d){ cross(d, X.pump + (i - 1) * 22, 'in', 1200); moved++; } }
        if(moved){ pumpBody.setAttribute('stroke-width', 5); setTimeout(function(){ pumpBody.setAttribute('stroke-width', 3); }, 250); say('The pump moves 3 Na⁺ out (and 2 K⁺ in), using ATP.', 1); } } }
      // Na+ leak in
      st.la += 2 * 0.0208 * (count('na', 'out') - count('na', 'in'));
      while(st.la >= 1){ st.la -= 1; var n = pick('na', 'out'); if(n) cross(n, X.leak, 'out'); }
      // beat: Ca2+ enters through Ca2+ channels
      if(st.t % 3 === 0){
        for(var j = 0; j < 2; j++){ var c = pick('ca', 'out'); if(c) cross(c, X.cach + (j ? 8 : -8), 'out', 700); }
        setTimeout(function(){ beat(false); }, reduce ? 0 : 700);
        say('A beat: Ca²⁺ channels open, Ca²⁺ rushes in, and the fibers contract.', 2);
      }
      // NCX: Na+ gradient powers Ca2+ removal
      st.xa += 2 * 0.00463 * Math.max(0, count('na', 'out') - count('na', 'in')) * count('ca', 'in');
      while(st.xa >= 1){ st.xa -= 1; var ca = pick('ca', 'in'); if(ca && count('na', 'out') >= 3){
        cross(ca, X.ncx + 22, 'in', 1100);
        for(var q = 0; q < 3; q++){ var nn = pick('na', 'out'); if(nn) cross(nn, X.ncx - 26 + q * 12, 'out', 1100); }
        ncxBody.setAttribute('stroke-width', 5); setTimeout(function(){ ncxBody.setAttribute('stroke-width', 3); }, 250);
        say('The exchanger lets 3 Na⁺ in and pushes 1 Ca²⁺ out.', 1);
      } }
      // Ca2+ overload: extra beats between scheduled ones
      var caNow = count('ca', 'in');
      if(caNow >= 11 && st.t % 3 !== 0 && Math.random() < 0.3){ beat(true); st.extra++; say('Ca²⁺ overload: the cell fires extra, irregular beats. This is how digoxin toxicity causes arrhythmias.', 3); }
      paint();
    }
    function gauge(label, val, max, shown, cls){ var pct = Math.max(0, Math.min(100, 100 * val / max));
      return '<div class="g"><span class="gl">' + label + '</span><span class="gt" aria-hidden="true"><span class="gf ' + cls + '" style="width:' + pct + '%"></span></span><span class="gv">' + shown + '</span></div>'; }
    function paint(){
      var naIn = count('na', 'in'), caIn = count('ca', 'in'), pump = Math.round(100 * vmax());
      var str = st.lastStrength || 100;
      gaugesEl.innerHTML = gauge('Pump activity', pump, 100, pump + '%', 'atp') + gauge('Na⁺ inside', naIn, 24, naIn, 'na') +
        gauge('Ca²⁺ inside', caIn, 24, caIn, 'ca') + gauge('Beat strength', Math.min(str, 400), 400, str + '%', 'diff');
      drawChart();
      if(st.t % 4 === 0) statusEl.textContent = 'Pump activity ' + pump + ' percent. Sodium inside ' + naIn + '. Calcium inside ' + caIn + '. Last beat ' + str + ' percent of normal.';
    }
    function drawChart(){
      var w = 360, h = 130, n = 40, maxV = 400, y = function(v){ return h - 8 - v / maxV * (h - 20); };
      var bars = beats.map(function(b, i){ var bx = 8 + i * (w - 16) / n; return '<rect x="' + bx.toFixed(1) + '" y="' + y(b.v).toFixed(1) + '" width="' + ((w - 16) / n - 2).toFixed(1) + '" height="' + (h - 8 - y(b.v)).toFixed(1) + '" fill="' + (b.extra ? P.bad : P.trace) + '" rx="1"/>'; }).join('');
      chartEl.innerHTML = '<svg viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="Bar for each beat showing its strength compared with normal">' +
        '<line x1="0" x2="' + w + '" y1="' + y(100) + '" y2="' + y(100) + '" stroke="' + P.muted + '" stroke-dasharray="4 4"/>' +
        '<text x="' + (w - 4) + '" y="' + (y(100) - 5) + '" text-anchor="end" fill="' + P.muted + '" font-size="11" font-family="DM Sans">normal beat (100%)</text>' +
        '<line x1="0" x2="' + w + '" y1="' + (h - 8) + '" y2="' + (h - 8) + '" stroke="' + P.line + '"/>' + bars +
        '<text x="4" y="12" fill="' + P.bad + '" font-size="11" font-family="DM Sans">' + (beats.some(function(b){ return b.extra; }) ? 'red bars: extra beats' : '') + '</text></svg>';
    }
    function clearAll(){ anims = []; dots.forEach(function(d){ d.el.remove(); }); dots = []; beats = []; }
    function setDrug(){
      digG.setAttribute('opacity', st.dose ? 1 : 0);
      dig3.setAttribute('opacity', st.dose === 2 || (st.dose && st.lowK) ? 1 : 0);
      digLbl.setAttribute('opacity', st.dose ? 1 : 0);
      lowKTag.setAttribute('opacity', st.lowK ? 1 : 0);
      wrap.classList.toggle('sim-poisoned', st.dose === 2 || (st.dose && st.lowK));
    }
    function reset(){
      stop(); clearTimeout(pending); clearAll();
      st = {t: 0, dose: 0, lowK: false, pa: 0, la: 0, xa: 0, extra: 0, lastStrength: 100, base: 4.5};
      for(var i = 0; i < 30; i++) makeDot('na', 'out');
      for(i = 0; i < 6; i++) makeDot('na', 'in');
      for(i = 0; i < 25; i++) makeDot('ca', 'out');
      for(i = 0; i < 3; i++) makeDot('ca', 'in');
      setDrug(); banner('Normal heart muscle cell. Press Run to start.'); sayPrio = 0; say('Press Run to start.'); paint();
    }
    function setPauseLabel(){ var b = wrap.querySelector('[data-act="pause"]'); if(b) b.textContent = playing ? 'Pause' : 'Resume'; }
    function start(){ if(timer) return; playing = true; wrap.classList.add('sim-running'); timer = setInterval(tick, TICK); setPauseLabel(); }
    function stop(){ clearInterval(timer); timer = null; playing = false; wrap.classList.remove('sim-running'); setPauseLabel(); }
    function apply(change){
      if(change === 'digoxin'){ st.dose = Math.max(st.dose, 1); banner('Digoxin added. It blocks some of the Na⁺/K⁺ pumps.'); say('Watch Na⁺ inside, then Ca²⁺ inside, then the strength of each beat.', 3); }
      else if(change === 'toxic'){ st.dose = 2; banner('Toxic dose. Many more pumps are blocked.'); say('Watch for Ca²⁺ overload and extra beats.', 3); }
      else if(change === 'lowk'){ st.lowK = true; banner(st.dose ? 'Blood K⁺ is low, so digoxin binds more pumps. The same dose now acts like a bigger one.' : 'Blood K⁺ is low. Add digoxin to see how the two interact.'); say('K⁺ and digoxin compete for the same spot on the pump. Less K⁺ lets more digoxin bind.', 3); }
      setDrug(); start();
    }
    function play(change){
      reset(); banner('Normal heart muscle cell. The pump keeps Na⁺ low, so the exchanger can clear Ca²⁺ after each beat.'); start();
      if(change){ var list = String(change).split('+'); pending = setTimeout(function(){ list.forEach(apply); }, opts.delay || 6000); }
    }
    wrap.addEventListener('click', function(e){
      var b = e.target.closest('button'); if(!b) return; var a = b.getAttribute('data-act');
      if(a === 'normal'){ clearTimeout(pending); play(null); }
      else if(a === 'pause'){ if(playing) stop(); else start(); }
      else if(a === 'reset'){ reset(); }
      else { clearTimeout(pending); if(!timer) start(); apply(a); }
      e.stopPropagation();
    });
    wrap.addEventListener('keydown', function(e){ if(e.key === ' ' || e.key === 'Enter') e.stopPropagation(); });
    reset(); raf = requestAnimationFrame(frame);
    return {el: wrap, play: play, reset: reset, pause: stop, resume: start, destroy: function(){ stop(); clearTimeout(pending); cancelAnimationFrame(raf); wrap.remove(); }};
  };
})();
