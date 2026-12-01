/* BIO 005 in-class predict decks. Dr. Sharilyn Rennie.
   Shared engine. Each lesson page sets window.LESSON, then loads this file.
   Keys: Right/Space = next step, Left = back, N = notes, T = pause timer, P = presenter window, F = full screen. */
(function(){
  'use strict';
  var L = window.LESSON;
  var params = new URLSearchParams(location.search);
  var isPresenter = params.get('presenter') === '1';
  var chan = ('BroadcastChannel' in window) ? new BroadcastChannel('bio005-' + L.id) : null;

  var ARROW = {up:'↑ Up', down:'↓ Down', none:'0 No change'};
  var ARROW_SR = {up:'increases', down:'decreases', none:'no change'};
  function esc(s){return String(s);} // lesson text is authored HTML
  function ans(a){return ARROW[a] || a;}

  /* ---------- figures ---------- */
  function fig(f, revealCount, revealAll){
    if(!f) return '';
    var h = '<figure class="figure" aria-label="' + (f.cap || 'Figure') + '">';
    if(f.cap) h += '<figcaption class="fig-cap">' + f.cap + '</figcaption>';
    if(f.kind === 'chain'){
      h += '<div class="chain ' + (f.dir === 'row' ? 'row' : '') + '">';
      f.nodes.forEach(function(n, i){
        if(i) h += '<div class="arrow" aria-hidden="true">' + (f.dir === 'row' ? '→' : '↓') + '</div>';
        var shown = n.q && (revealAll || (n.r !== undefined && n.r < revealCount));
        h += '<div class="node' + (n.changed ? ' changed' : '') + '"><span>' + n.t + '</span>';
        if(n.changed) h += '<span class="tag">' + n.changed + '</span>';
        if(n.q) h += '<span class="q' + (shown ? ' shown' : '') + '">' + (shown ? (n.q === 'up' ? '↑' : n.q === 'down' ? '↓' : n.q === 'none' ? '0' : n.q) : '?') + '<span class="sr">' + (shown ? (ARROW_SR[n.q] || n.q) : 'prediction hidden') + '</span></span>';
        h += '</div>';
      });
      h += '</div>';
    } else if(f.kind === 'loop'){
      h += '<div class="loop"><div class="ring" aria-hidden="true"></div><div class="center">' + (f.center || '') + '</div>';
      var n = f.stops.length;
      f.stops.forEach(function(s, i){
        var ang = -Math.PI/2 + i * 2*Math.PI/n;
        var x = 50 + 40*Math.cos(ang), y = 50 + 40*Math.sin(ang);
        h += '<div class="stop" style="left:' + x + '%;top:' + y + '%"><span class="k">' + (i+1) + '. ' + s.k + '</span><span class="v">' + (s.v || '&nbsp;') + '</span></div>';
      });
      h += '</div>';
    } else if(f.kind === 'compare'){
      h += '<div class="compare' + (f.cols.length === 3 ? ' three' : '') + '">';
      f.cols.forEach(function(c){
        h += '<div class="ccard"><h3>' + c.h + '</h3><ul>' + c.items.map(function(x){return '<li>' + x + '</li>';}).join('') + '</ul></div>';
      });
      h += '</div>';
    } else if(f.kind === 'table'){
      h += '<table class="dtable"><thead><tr>' + f.head.map(function(x){return '<th scope="col">' + x + '</th>';}).join('') + '</tr></thead><tbody>';
      f.rows.forEach(function(r){ h += '<tr>' + r.map(function(x, j){return j ? '<td>' + x + '</td>' : '<th scope="row" style="text-transform:none;letter-spacing:0;font-size:22px;color:inherit">' + x + '</th>';}).join('') + '</tr>'; });
      h += '</tbody></table>';
    } else if(f.kind === 'bars'){
      h += '<div class="bars">';
      f.items.forEach(function(b){
        var pct = Math.max(2, Math.min(100, 100 * b.v / f.max));
        h += '<div class="bar"><span>' + b.l + '</span><span class="track" aria-hidden="true"><span class="fill' + (b.alt ? ' alt' : '') + '" style="display:block;width:' + pct + '%"></span></span><span class="val">' + (b.show || (b.v + ' ' + (f.unit || ''))) + '</span></div>';
      });
      h += '</div>';
    } else if(f.kind === 'trace'){
      h += '<div class="trace">' + traceSVG(f) + '</div>';
    }
    if(f.note) h += '<p style="font-size:19px;margin:12px 0 0;color:inherit;opacity:.9">' + f.note + '</p>';
    return h + '</figure>';
  }

  function traceSVG(f){
    var W = 760, H = 380, padL = 70, padR = 20, padT = 20, padB = 40;
    var xs = f.pts.map(function(p){return p[0];});
    var xmin = Math.min.apply(null, xs), xmax = Math.max.apply(null, xs);
    function X(x){return padL + (x - xmin) / (xmax - xmin) * (W - padL - padR);}
    function Y(y){return padT + (f.ymax - y) / (f.ymax - f.ymin) * (H - padT - padB);}
    var s = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + (f.alt || f.cap || 'Membrane potential tracing') + '">';
    s += '<line x1="' + padL + '" y1="' + padT + '" x2="' + padL + '" y2="' + (H - padB) + '" stroke="#4A5163" stroke-width="1.5"/>';
    (f.ticks || []).forEach(function(t){
      s += '<text x="' + (padL - 10) + '" y="' + (Y(t) + 6) + '" text-anchor="end" font-size="16" fill="#4A5163" font-family="DM Sans">' + t + '</text>';
    });
    if(f.yl) s += '<text x="16" y="' + (H/2) + '" font-size="15" fill="#4A5163" font-family="DM Sans" transform="rotate(-90 16 ' + (H/2) + ')" text-anchor="middle">' + f.yl + '</text>';
    (f.lines || []).forEach(function(l){
      s += '<line x1="' + padL + '" x2="' + (W - padR) + '" y1="' + Y(l.y) + '" y2="' + Y(l.y) + '" stroke="' + (l.c || '#B8924A') + '" stroke-dasharray="7 6" stroke-width="2"/>';
      s += '<text x="' + (W - padR - 4) + '" y="' + (Y(l.y) - 7) + '" text-anchor="end" font-size="16" fill="' + (l.tc || '#4A5163') + '" font-family="DM Sans" font-weight="700">' + l.l + '</text>';
    });
    var d = f.pts.map(function(p, i){return (i ? 'L' : 'M') + X(p[0]).toFixed(1) + ' ' + Y(p[1]).toFixed(1);}).join(' ');
    s += '<path d="' + d + '" fill="none" stroke="#060B1A" stroke-width="3.5" stroke-linejoin="round"/>';
    if(f.pts2) {
      var d2 = f.pts2.map(function(p, i){return (i ? 'L' : 'M') + X(p[0]).toFixed(1) + ' ' + Y(p[1]).toFixed(1);}).join(' ');
      s += '<path d="' + d2 + '" fill="none" stroke="#8B1E2D" stroke-width="3.5" stroke-dasharray="10 6" stroke-linejoin="round"/>';
    }
    (f.labels || []).forEach(function(l){
      s += '<circle cx="' + X(l.x) + '" cy="' + Y(l.y) + '" r="6" fill="#8B1E2D"/>';
      s += '<text x="' + (X(l.x) + (l.dx || 10)) + '" y="' + (Y(l.y) + (l.dy || -10)) + '" font-size="17" fill="#060B1A" font-family="DM Sans" font-weight="700" text-anchor="' + (l.anchor || 'start') + '">' + l.l + '</text>';
    });
    return s + '</svg>';
  }

  /* ---------- slides ---------- */
  var slides = [{type:'title'}].concat(L.slides);
  var predictNo = 0;
  slides.forEach(function(s){ if(s.type === 'predict' && !s.solver){ predictNo++; s.no = predictNo; } });
  var solverNo = 0;
  slides.forEach(function(s){ if(s.type === 'predict' && s.solver){ solverNo++; s.no = solverNo; } });

  function steps(s){
    if(s.type === 'flow') return s.steps.length;
    if(s.type !== 'predict') return 1;
    return (s.sim ? 3 : 2) + (s.rows ? s.rows.length : 1); // alone, team, (run it), reveal(s)
  }

  function compPill(s){
    var h = s.optional ? '<span class="pill pill-if">If time</span>' : (s.type === 'predict' ? '<span class="pill pill-core">Core</span>' : '');
    if(s.comp) h += '<span class="pill">' + s.comp + '</span>';
    return h;
  }

  function render(i, ph){
    var s = slides[i];
    var out = '';
    if(s.type === 'title'){
      out = '<section class="slide dark title-slide active" aria-labelledby="st">' +
        '<div class="coursebar"><b>BIO 005 Human Physiology</b><span>Module ' + L.module + ' \u00B7 ' + L.unit + '</span></div>' +
        '<div class="cardlabel">Lesson ' + L.id.replace('L', '') + '</div>' +
        '<div class="num" aria-hidden="true">' + L.id.replace('L','') + '</div>' +
        '<h1 id="st">' + L.title.replace(L.hl, '<span class="hl">' + L.hl + '</span>') + '</h1>' +
        '<div class="sub">' + (L.sub || '') + '</div>' +
        '<div class="comp-grid">' + L.comps.map(function(c){return '<div class="comp"><b>' + c[0] + '</b>' + c[1] + '</div>';}).join('') + '</div>' +
        '</section>';
    } else if(s.type === 'teach'){
      var title = s.hl ? s.title.replace(s.hl, '<span class="hl">' + s.hl + '</span>') : s.title;
      out = '<section class="slide active" aria-labelledby="st">' +
        '<div class="coursebar"><b>BIO 005 Human Physiology</b><span>' + L.id + ' \u00B7 ' + L.title + '</span></div>' +
        '<div class="topline"><div class="eyebrow">' + (s.eyebrow || L.title) + '</div><div class="pills">' + compPill(s) + '</div></div>' +
        '<h2 id="st">' + title + '</h2>' +
        '<div class="teach-body' + (s.fig && s.points ? '' : ' wide') + '">' +
          (s.points ? '<div><ul class="points">' + s.points.map(function(p){return '<li>' + p + '</li>';}).join('') + '</ul>' + (s.callout ? '<div class="callout">' + s.callout + '</div>' : '') + '</div>' : '') +
          (s.fig ? fig(s.fig, 0, true) : '') +
        '</div></section>';
    } else if(s.type === 'predict'){
      var revStart = s.sim ? 3 : 2;
      var nrev = Math.max(0, ph - (revStart - 1)); // number of rows revealed
      var simView = !!s.sim && (ph === 2 || forceSim);
      var phaseLabel = ph === 0 ? 'Predict on your own' : ph === 1 ? 'Talk with your team' : (s.sim && ph === 2) ? 'Run the simulation' : 'Cards up';
      var rows = '';
      if(s.rows){
        var hd = s.head || ['What happens to', 'Answer', 'Why'];
        rows = '<table class="ptable"><colgroup><col class="c1"><col class="c2"><col class="c3"></colgroup><thead><tr>' + hd.map(function(x){return '<th scope="col">' + x + '</th>';}).join('') + '</tr></thead><tbody>';
        s.rows.forEach(function(r, j){
          var shown = j < nrev;
          rows += '<tr class="' + (shown ? 'revealed' : '') + '"><td>' + r.v + '</td><td class="ans' + (shown ? '' : ' hidden-ans') + '">' + (shown ? ans(r.a) : '<span>hidden</span>') + '</td><td class="why' + (shown ? '' : ' hidden-ans') + '">' + (shown ? r.why : '<span>hidden</span>') + '</td></tr>';
        });
        rows += '</tbody></table>';
      } else {
        var rev = ph >= revStart;
        rows = '<ol class="options' + (rev ? ' revealed' : '') + '" style="list-style:none">';
        s.options.forEach(function(o, j){
          var letter = 'ABCDE'[j];
          rows += '<li class="opt' + (o.ok ? ' ok' : '') + '"><span class="letter" aria-hidden="true">' + letter + '</span><div><div class="txt"><span class="sr">Option ' + letter + '. </span>' + o.t + '</div><div class="why">' + (rev ? '<span class="verdict">' + (o.ok ? 'Correct' : 'Not this one') + '</span>' : '') + o.why + '</div></div></li>';
        });
        rows += '</ol>';
        rows = '<div class="' + (rev ? 'revealed' : '') + '">' + rows + '</div>';
      }
      var revealAll = s.rows ? nrev >= s.rows.length : ph >= revStart;
      var phases = '<span class="phase' + (ph === 0 ? ' on' : '') + '">1 · On your own</span><span class="phase' + (ph === 1 ? ' on' : '') + '">2 · ' + (s.solver ? 'Team' : 'Team, if split') + '</span>' +
        (s.sim ? '<span class="phase' + (ph === 2 ? ' on' : '') + '">3 · Run it</span>' : '') +
        '<span class="phase' + (ph >= revStart ? ' on' : '') + '">' + (s.sim ? '4' : '3') + ' · Cards up' + (s.rows && ph >= revStart ? ' · row ' + Math.min(nrev, s.rows.length) + ' of ' + s.rows.length : '') + '</span>' +
        (s.sim && ph !== 2 ? '<button type="button" class="sim-again" data-simview>' + (simView ? 'Back to the card (S)' : (ph < 2 ? 'Show the normal cell (S)' : 'Watch it again (S)')) + '</button>' : '');
      var vote = votable(s) && !simView ? (ph === 0 ?
        '<div class="qrbox"><div class="qr">' + qrSvg(voteUrl(i)) + '</div><div class="qrtxt"><b>Scan to vote</b><span data-vcount>0 votes</span></div></div>' :
        '<div class="tally" data-tally aria-live="polite"><p class="tally-wait">Loading votes</p></div>') : '';
      var body = simView ? '<div class="predict-body solo"><div class="sim-host"></div></div>' :
        '<div class="predict-body' + (s.fig ? '' : ' solo') + '">' + (s.fig ? fig(s.fig, nrev, revealAll) : '') + '<div>' + rows + '</div></div>';
      out = '<section class="slide dark active' + (simView ? ' simview' : '') + '" aria-labelledby="st">' +
        '<div class="coursebar"><b>BIO 005 Human Physiology</b><span>' + L.id + ' \u00B7 ' + L.title + '</span></div>' +
        '<div class="topline"><div class="eyebrow">' + (s.solver ? 'Problem solver' : 'Change the story') + ' · ' + (s.tag || 'Same logic, new case') + '</div><div class="pills">' + compPill(s) + '</div></div>' +
        '<div class="story-head"><div class="bignum" aria-hidden="true">' + String(s.no).padStart(2, '0') + '</div><div>' +
          '<div class="cardlabel">' + (s.solver ? 'Problem solver ' : 'Prediction ') + s.no + '</div>' +
          '<h2 id="st" class="sr">Prediction ' + s.no + '</h2>' +
          '<div class="scenario">' + s.scenario + '</div>' +
          '<div class="ask">' + s.ask + '</div>' +
        '</div>' + (vote && ph === 0 ? vote : '') + '</div>' +
        '<div class="phases">' + phases + '<span class="timer" id="timer" aria-hidden="true"></span></div>' +
        (vote && ph > 0 && ph < (s.sim ? 3 : 2) ? '<div class="predict-body solo">' + vote + '</div>' : body) +
        '<p class="sr" aria-live="polite">' + phaseLabel + '</p>' +
        '</section>';
    } else if(s.type === 'flow'){
      var simOn = !!s.sim && forceSim;
      var act = flowView !== null ? flowView : ph;
      var ftitle = s.hl ? s.title.replace(s.hl, '<span class="hl">' + s.hl + '</span>') : s.title;
      var nodes = '<ol class="flow" aria-label="Mechanism steps">';
      s.steps.forEach(function(st, j){
        var shown = j <= ph || flowView !== null;
        nodes += '<li class="fstep' + (shown ? ' shown' : '') + (j === act ? ' active' : '') + '" style="--row:' + j + '">' +
          (j ? '<span class="farrow" aria-hidden="true">\u2193</span>' : '') +
          '<button type="button" class="fnode" data-node="' + j + '"' + (shown ? '' : ' tabindex="-1" aria-hidden="true"') + '><span class="fnum">' + String(j + 1).padStart(2, '0') + '</span><span class="ftxt">' + st.t + '</span></button></li>';
      });
      nodes += '</ol>';
      var a = s.steps[act];
      var pop = a ? '<div class="fpop" style="--row:' + act + '" role="note" aria-live="polite"><div class="fpop-n">Step ' + (act + 1) + ' of ' + s.steps.length + '</div><div class="fpop-t">' + a.t + '</div><p>' + a.pop + '</p>' + (a.key ? '<p class="fpop-key"><b>Key point:</b> ' + a.key + '</p>' : '') + (a.clin ? '<p class="fpop-key"><b>Clinical tie:</b> ' + a.clin + '</p>' : '') + '</div>' : '';
      out = '<section class="slide active flow-slide' + (simOn ? ' simview' : '') + '" aria-labelledby="st">' +
        '<div class="coursebar"><b>BIO 005 Human Physiology</b><span>' + L.id + ' \u00B7 ' + L.title + '</span></div>' +
        '<div class="topline"><div class="eyebrow">' + (s.eyebrow || 'The mechanism') + '</div><div class="pills">' + compPill(s) +
        (s.sim ? '<button type="button" class="sim-again" data-simview>' + (simOn ? 'Back to the flow chart (S)' : 'Watch it run (S)') + '</button>' : '') + '</div></div>' +
        '<h2 id="st">' + ftitle + '</h2>' +
        (simOn ? '<div class="predict-body solo"><div class="sim-host"></div></div>' : '<div class="flow-body">' + nodes + pop + '</div>') +
        '</section>';
    } else if(s.type === 'challenge'){
      var C = (window.CHALLENGES || {})[s.id] || {caseText: [], labs: [], clues: [], questions: []};
      out = '<section class="slide active challenge-slide" aria-labelledby="st">' +
        '<div class="coursebar"><b>BIO 005 Human Physiology</b><span>' + L.id + ' \u00B7 ' + L.title + '</span></div>' +
        '<div class="topline"><div class="eyebrow">Challenge \u00B7 ' + C.patient + '</div><div class="pills">' + (C.comps || []).map(function(c){ return '<span class="pill">' + c + '</span>'; }).join('') + '</div></div>' +
        '<h2 id="st">' + C.title + '</h2>' +
        '<div class="ch-body"><div class="ch-main">' +
          '<div class="ch-case">' + C.caseText.map(function(p){ return '<p>' + p + '</p>'; }).join('') +
          '<table class="ch-labs"><thead><tr><th scope="col">Finding</th><th scope="col">His value</th><th scope="col">Normal range</th></tr></thead><tbody>' +
          C.labs.map(function(r){ return '<tr><th scope="row">' + r[0] + '</th><td>' + r[1] + '</td><td>' + r[2] + '</td></tr>'; }).join('') + '</tbody></table></div>' +
          '<ol class="ch-q">' + C.questions.map(function(q){ return '<li>' + q + '</li>'; }).join('') + '</ol>' +
        '</div><aside class="ch-clues" aria-label="Clue bank"><div class="cardlabel">Clue bank</div><ul>' + C.clues.map(function(c){ return '<li>' + c + '</li>'; }).join('') + '</ul></aside></div>' +
        '</section>';
    } else if(s.type === 'set'){
      out = '<section class="slide set-slide active" aria-labelledby="st">' +
        '<div class="coursebar"><b>BIO 005 Human Physiology</b><span>' + L.id + ' \u00B7 ' + L.title + '</span></div>' +
        '<div class="eyebrow">Set ' + s.n + (s.minutes ? ' \u00B7 about ' + s.minutes + ' minutes' : '') + '</div>' +
        '<div class="num" aria-hidden="true">' + String(s.n).padStart(2, '0') + '</div>' +
        '<h1 id="st">' + (s.hl ? s.title.replace(s.hl, '<span class="hl">' + s.hl + '</span>') : s.title) + '</h1>' +
        (s.comps ? '<div class="set-comps">' + s.comps.map(function(c){ var m = L.comps.filter(function(x){ return x[0] === c; })[0]; return '<div class="comp"><b>' + c + '</b>' + (m ? m[1] : '') + '</div>'; }).join('') + '</div>' : '') +
        (s.plan ? '<ol class="set-plan">' + s.plan.map(function(p){ return '<li>' + p + '</li>'; }).join('') + '</ol>' : '') +
        '</section>';
    } else if(s.type === 'wrap'){
      out = '<section class="slide active" aria-labelledby="st">' +
        '<div class="coursebar"><b>BIO 005 Human Physiology</b><span>' + L.id + ' \u00B7 ' + L.title + '</span></div>' +
        '<div class="topline"><div class="eyebrow">' + (s.eyebrow || 'Before you leave') + '</div></div>' +
        '<h2 id="st">' + (s.hl ? s.title.replace(s.hl, '<span class="hl">' + s.hl + '</span>') : s.title) + '</h2>' +
        '<div class="wrap-grid">' + s.cards.map(function(c, j){return '<div class="wcard"><div class="n" aria-hidden="true">' + String(j+1).padStart(2, '0') + '</div><p>' + c + '</p></div>';}).join('') + '</div>' +
        '</section>';
    }
    return out;
  }

  /* ---------- state ---------- */
  var idx = 0, ph = 0, timerSec = 0, timerOn = false, tick = null, forceSim = false, simCache = {}, lastIdx = -1, lastPh = -1, flowView = null, coreOnly = false;
  /* ---------- clicker (QR voting) ---------- */
  var CK = window.CLICKER || {};
  var section = params.get('section') ? '-' + params.get('section').replace(/[^A-Za-z0-9]/g, '').slice(0, 8) : '';
  var today = new Date(); var session = L.id + '-' + today.getFullYear() + '-' + String(today.getMonth() + 1).padStart(2, '0') + '-' + String(today.getDate()).padStart(2, '0') + section;
  var pollTimer = null;
  function votable(s){
    if(!CK.url || s.type !== 'predict') return false;
    if(s.options) return true;
    return !!s.rows && s.rows.every(function(r){ return r.a === 'up' || r.a === 'down' || r.a === 'none'; });
  }
  function voteUrl(i){
    var file = location.pathname.split('/').pop();
    return new URL('vote.html', location.href).href.split('#')[0] + '#f=' + encodeURIComponent(file) + '&c=' + i + '&s=' + encodeURIComponent(session);
  }
  function qrSvg(text){
    if(typeof qrcode !== 'function') return '';
    var q = qrcode(0, 'M'); q.addData(text); q.make();
    return q.createSvgTag({cellSize: 4, margin: 2, scalable: true, alt: 'QR code to vote on your phone'});
  }
  function correctKey(s){
    if(s.options){ var j = s.options.findIndex(function(o){ return o.ok; }); return 'abcde'[j]; }
    return s.rows.map(function(r){ return r.a === 'up' ? 'u' : r.a === 'down' ? 'd' : 'n'; });
  }
  function renderTally(s, data){
    var el = stage.querySelector('[data-tally]'); if(!el) return;
    var n = data.n || 0, t = data.tally || {};
    var cnt = stage.querySelector('[data-vcount]'); if(cnt) cnt.textContent = n + (n === 1 ? ' vote' : ' votes');
    if(!n){ el.innerHTML = '<p class="tally-wait">Waiting for votes</p>'; return; }
    var key = correctKey(s), pct, bars = '';
    if(s.options){
      var right = t[key] || 0; pct = Math.round(100 * right / n);
      s.options.forEach(function(o, j){ var c = 'abcde'[j], v = t[c] || 0, p = Math.round(100 * v / n);
        bars += '<div class="tb"><span class="tl">' + 'ABCDE'[j] + '</span><span class="tt"><span class="tf" style="width:' + p + '%"></span></span><span class="tv">' + p + '%</span></div>'; });
    } else {
      var ok = 0, total = 0, rowsTally = s.rows.map(function(){ return {u: 0, d: 0, n: 0}; });
      Object.keys(t).forEach(function(choice){ var parts = choice.split(','), m = t[choice];
        parts.forEach(function(c, j){ if(rowsTally[j] && rowsTally[j][c] !== undefined){ rowsTally[j][c] += m; total += m; if(c === key[j]) ok += m; } }); });
      pct = total ? Math.round(100 * ok / total) : 0;
      s.rows.forEach(function(r, j){ var rt = rowsTally[j], sum = rt.u + rt.d + rt.n || 1;
        bars += '<div class="tr"><span class="tl">Row ' + (j + 1) + '</span>' + ['u', 'd', 'n'].map(function(c){ var p = Math.round(100 * rt[c] / sum); return '<span class="tc">' + (c === 'u' ? '\u2191' : c === 'd' ? '\u2193' : '0') + ' ' + p + '%</span>'; }).join('') + '</div>'; });
    }
    var advice = pct < 30 ? 'Most of the room missed it. Skip the team step, run it, then reteach from the flow chart.' :
      pct <= 70 ? 'The room is split. Use the team step, then vote again if you like.' :
      'Most of the room has it. Skip the team step and go to the run or the reveal.';
    el.innerHTML = '<div class="tally-head">' + pct + '% ' + (s.options ? 'picked the right answer' : 'of row answers right') + '</div>' + bars + '<p class="tally-advice">' + advice + '</p>' +
      (CK.key ? '<button type="button" class="tally-clear" data-clear>Clear votes</button>' : '');
    var cb = el.querySelector('[data-clear]');
    if(cb) cb.onclick = function(){ fetch(CK.url + '?action=reset&session=' + encodeURIComponent(session) + '&card=' + idx + '&key=' + encodeURIComponent(CK.key)).then(function(){ poll(); }); };
  }
  function poll(){
    var s = slides[idx];
    if(!votable(s)) return;
    fetch(CK.url + '?action=counts&session=' + encodeURIComponent(session) + '&card=' + idx).then(function(r){ return r.json(); }).then(function(d){ if(slides[idx] === s) renderTally(s, d); }).catch(function(){});
  }
  function startPolling(){
    clearInterval(pollTimer); pollTimer = null;
    if(votable(slides[idx])){ poll(); pollTimer = setInterval(poll, 3000); }
  }

  var mode = 'all'; // all | record | class
  var MODES = {all: 'Mode: full deck', record: 'Mode: record lecture', 'class': 'Mode: class'};
  function skippable(i){
    var t = slides[i].type;
    if(coreOnly && slides[i].optional) return true;
    if(mode === 'record' && t === 'predict') return true;
    if(mode === 'class' && t === 'teach') return true;
    return false;
  }
  function toggleMode(){
    mode = mode === 'all' ? 'record' : mode === 'record' ? 'class' : 'all';
    var b = document.getElementById('b-mode');
    if(b) b.textContent = MODES[mode];
    if(idx > 0 && skippable(idx)){ next(); } else { draw(); }
  }

  function mountSim(){
    var s = slides[idx];
    Object.keys(simCache).forEach(function(k){ if(+k !== idx){ simCache[k].destroy(); delete simCache[k]; } });
    var host = stage.querySelector('.sim-host');
    if(!host || !s.sim || !window.SIMS || !window.SIMS[s.sim.name]) return;
    var inst = simCache[idx];
    if(!inst){ inst = simCache[idx] = window.SIMS[s.sim.name](s.sim); inst.started = false; }
    host.appendChild(inst.el);
    var enteringRun = s.type === 'predict' && ph === 2 && !forceSim && !(lastIdx === idx && lastPh === 2);
    if(enteringRun){ inst.play(s.sim.change); inst.started = true; }
    else if(!inst.started){ inst.play(false); inst.started = true; }
  }
  function placePop(){
    var pop = stage.querySelector('.fpop'), body = stage.querySelector('.flow-body'), act = stage.querySelector('.fstep.active .fnode');
    if(!pop || !body || !act) return;
    var sc = stage.getBoundingClientRect().height / 900 || 1;
    var br = body.getBoundingClientRect(), ar = act.getBoundingClientRect(), sr = stage.getBoundingClientRect();
    var nodeTop = (ar.top - br.top) / sc, nodeMid = nodeTop + (ar.height / sc) / 2;
    var limit = 900 - 48 - (br.top - sr.top) / sc - 8;
    var top = Math.max(0, Math.min(nodeTop - 6, limit - pop.offsetHeight));
    pop.style.top = top + 'px';
    pop.style.setProperty('--tip', Math.max(16, Math.min(pop.offsetHeight - 30, nodeMid - top - 9)) + 'px');
  }
  function toggleTheme(){
    var light = document.body.classList.toggle('theme-light');
    try{ localStorage.setItem('bio005-theme', light ? 'light' : 'dark'); }catch(e){}
    Object.keys(simCache).forEach(function(k){ simCache[k].destroy(); delete simCache[k]; });
    lastPh = -1;
    draw();
  }
  function toggleSim(){
    var s = slides[idx];
    if(!s.sim) return;
    forceSim = !forceSim;
    draw();
  }
  var stage, notesEl, countEl;

  function defaultTime(){
    var s = slides[idx];
    if(s.type !== 'predict') return 0;
    if(ph === 0) return s.alone || 45;
    if(ph === 1) return s.team || 90;
    return 0;
  }

  function draw(fromSync){
    stage.innerHTML = render(idx, ph);
    var s = slides[idx];
    mountSim();
    lastIdx = idx; lastPh = ph;
    var sb = stage.querySelector('[data-simview]');
    if(sb) sb.onclick = toggleSim;
    placePop();
    startPolling();
    Array.prototype.forEach.call(stage.querySelectorAll('.fnode'), function(b){
      b.onclick = function(){ var j = +b.getAttribute('data-node'); if(j <= ph || flowView !== null){ flowView = j; draw(); var nb = stage.querySelector('.fnode[data-node="' + j + '"]'); if(nb) nb.focus(); } };
    });
    var n = s.notes || [];
    if(s.type === 'challenge' && window.CHALLENGES && window.CHALLENGES[s.id]){ var CC = window.CHALLENGES[s.id]; n = ['Answer key (for you, not shown to students):'].concat(CC.key.map(function(k, j){ return (j + 1) + '. ' + k; })).concat(CC.keyNotes || []).concat(s.notes || []); }
    if(s.type === 'title') n = L.titleNotes || ['Run each prediction in three steps: students predict on their own and commit, teams talk and agree, then all teams show their cards at the same time before you explain.'];
    notesEl.innerHTML = '<h2>Notes · slide ' + (idx + 1) + '</h2>' + n.map(function(p){return '<p>' + p + '</p>';}).join('') +
      '<p class="keys">Right arrow or Space: next step. Left arrow: back. N: notes. T: pause timer. P: presenter window. F: full screen. S: show or hide the simulation. L: light or dark slides. O: skip If time slides. M: switch between full deck, record mode and class mode.</p>';
    countEl.textContent = (idx + 1) + ' / ' + slides.length;
    history.replaceState(null, '', '#' + (idx + 1) + (ph ? '.' + ph : ''));
    timerSec = defaultTime(); timerOn = timerSec > 0;
    paintTimer();
    if(!fromSync && chan) chan.postMessage({i: idx, ph: ph, sim: forceSim});
  }

  function paintTimer(){
    var t = document.getElementById('timer');
    if(!t) return;
    if(!timerSec && !timerOn){ t.textContent = ''; return; }
    var m = Math.floor(timerSec / 60), s = timerSec % 60;
    t.textContent = timerSec > 0 ? (m + ':' + String(s).padStart(2, '0') + (timerOn ? '' : ' ‖')) : 'Time';
  }

  function next(){
    var s = slides[idx];
    forceSim = false;
    if(flowView !== null && s.type === 'flow'){ flowView = null; ph = steps(s) - 1; }
    if(ph < steps(s) - 1){ ph++; }
    else if(idx < slides.length - 1){ var j = idx + 1; while(j < slides.length - 1 && skippable(j)) j++; idx = j; ph = 0; }
    flowView = null;
    draw();
  }
  function prev(){
    forceSim = false; flowView = null;
    if(ph > 0){ ph--; }
    else if(idx > 0){ var j = idx - 1; while(j > 0 && skippable(j)) j--; idx = j; ph = steps(slides[idx]) - 1; }
    draw();
  }
  function toggleCore(){
    coreOnly = !coreOnly;
    var b = document.getElementById('b-core');
    if(b){ b.textContent = coreOnly ? 'Core only: on' : 'Core only: off'; b.setAttribute('aria-pressed', coreOnly ? 'true' : 'false'); }
  }

  function fit(){
    var vp = document.querySelector('.viewport');
    var sc = Math.min(vp.clientWidth / 1600, vp.clientHeight / 900);
    stage.style.transform = 'scale(' + sc + ')';
  }

  function build(){
    document.title = L.id + ' ' + L.title + ' · BIO 005 in-class';
    if(isPresenter) document.body.classList.add('presenter');
    var savedTheme = null;
    try{ savedTheme = localStorage.getItem('bio005-theme'); }catch(e){}
    if(params.get('theme') !== 'dark' && !(params.get('theme') !== 'light' && savedTheme === 'dark')) document.body.classList.add('theme-light');
    document.body.insertAdjacentHTML('afterbegin',
      '<a class="skip" href="#controls">Skip to slide controls</a>' +
      '<main class="viewport" aria-label="Slide"><div class="stage" id="stage"></div></main>' +
      '<aside class="notes' + (isPresenter ? ' open' : '') + '" id="notes" aria-label="Presenter notes" aria-live="polite"></aside>' +
      '<nav class="controls" id="controls" aria-label="Slide controls">' +
        '<button type="button" id="b-prev" aria-label="Previous step">Back</button>' +
        '<button type="button" id="b-next" aria-label="Next step">Next</button>' +
        '<button type="button" id="b-notes" aria-expanded="' + (isPresenter ? 'true' : 'false') + '" aria-controls="notes">Notes</button>' +
        '<button type="button" id="b-timer" aria-label="Pause or start timer">Timer</button>' +
        '<button type="button" id="b-pres" aria-label="Open presenter window">Presenter</button>' +
        '<button type="button" id="b-full" aria-label="Full screen">Full screen</button>' +
        '<button type="button" id="b-core" aria-pressed="false" title="Skip slides marked If time">Core only: off</button>' +
        '<button type="button" id="b-mode" title="Full deck, record the lecture slides only, or class without the lecture slides">Mode: full deck</button>' +
        '<a href="index.html" target="_top">All lessons</a>' +
        '<span class="count" id="count" aria-live="polite"></span>' +
      '</nav>');
    stage = document.getElementById('stage');
    notesEl = document.getElementById('notes');
    countEl = document.getElementById('count');
    document.getElementById('b-prev').onclick = prev;
    document.getElementById('b-next').onclick = next;
    document.getElementById('b-notes').onclick = toggleNotes;
    document.getElementById('b-timer').onclick = toggleTimer;
    document.getElementById('b-pres').onclick = openPresenter;
    document.getElementById('b-full').onclick = full;
    document.getElementById('b-core').onclick = toggleCore;
    document.getElementById('b-mode').onclick = toggleMode;
    window.addEventListener('resize', fit);
    document.addEventListener('keydown', function(e){
      if(e.altKey || e.ctrlKey || e.metaKey) return;
      var tag = (e.target.tagName || '').toLowerCase();
      if(e.key === 'ArrowRight' || e.key === 'PageDown' || (e.key === ' ' && tag !== 'button' && tag !== 'a')){ e.preventDefault(); next(); }
      else if(e.key === 'ArrowLeft' || e.key === 'PageUp'){ e.preventDefault(); prev(); }
      else if(e.key === 'n' || e.key === 'N'){ toggleNotes(); }
      else if(e.key === 't' || e.key === 'T'){ toggleTimer(); }
      else if(e.key === 'p' || e.key === 'P'){ openPresenter(); }
      else if(e.key === 'f' || e.key === 'F'){ full(); }
      else if(e.key === 's' || e.key === 'S'){ toggleSim(); }
      else if(e.key === 'l' || e.key === 'L'){ toggleTheme(); }
      else if(e.key === 'o' || e.key === 'O'){ toggleCore(); }
      else if(e.key === 'm' || e.key === 'M'){ toggleMode(); }
      else if(e.key === 'Home'){ idx = 0; ph = 0; forceSim = false; draw(); }
      else if(e.key === 'End'){ idx = slides.length - 1; ph = 0; forceSim = false; draw(); }
    });
    if(chan) chan.onmessage = function(m){ idx = m.data.i; ph = m.data.ph; forceSim = !!m.data.sim; draw(true); };
    var h = (location.hash || '').replace('#', '').split('.');
    if(h[0] && !isNaN(+h[0])){ idx = Math.min(slides.length - 1, Math.max(0, +h[0] - 1)); ph = Math.min(steps(slides[idx]) - 1, +(h[1] || 0)); }
    tick = setInterval(function(){ if(timerOn && timerSec > 0){ timerSec--; if(!timerSec) timerOn = false; paintTimer(); } }, 1000);
    draw(); fit();
  }

  function toggleNotes(){
    var open = notesEl.classList.toggle('open');
    document.getElementById('b-notes').setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  function toggleTimer(){ if(timerSec > 0){ timerOn = !timerOn; paintTimer(); } }
  function openPresenter(){ window.open(location.pathname + '?presenter=1#' + (idx + 1) + (ph ? '.' + ph : ''), 'bio005-presenter-' + L.id, 'width=1400,height=850'); }
  function full(){ if(!document.fullscreenElement){ document.documentElement.requestFullscreen && document.documentElement.requestFullscreen(); } else { document.exitFullscreen(); } }

  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build); else build();
})();

/* iframe height sender */
(function(){
  var id = (window.LESSON && window.LESSON.id) || 'bio005-deck';
  function send(){ try{ parent.postMessage({id: id, height: Math.max(document.documentElement.scrollHeight, window.innerHeight)}, '*'); }catch(e){} }
  window.addEventListener('load', send);
  window.addEventListener('resize', send);
  if('ResizeObserver' in window){ new ResizeObserver(send).observe(document.documentElement); }
})();
