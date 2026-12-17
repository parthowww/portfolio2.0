/* Project page: fills the template from projects.js (?p=leaklens, etc.). */
(function () {
  'use strict';
  var $ = function (s) { return document.querySelector(s); };
  var SVGNS = 'http://www.w3.org/2000/svg';
  var key = new URLSearchParams(location.search).get('p');
  var projects = window.PROJECTS || {};
  var project = projects[key];

  if (!project) {
    document.title = 'Project not found | Parthasarathi Adhikary';
    $('#pName').textContent = 'Lost';
    $('#pageTitle').setAttribute('aria-label', 'Project not found');
    $('#pSummary').textContent = 'That project does not exist. Head back to the work and pick one.';
    ['#pBusiness', '#pShotsWrap', '#pUmlWrap', '#pRepo'].forEach(function (s) { $(s).hidden = true; });
    $('#pStack').closest('section').hidden = true;
    $('#pNextName').textContent = 'Back to work';
    return;
  }

  document.title = project.name + ' | Parthasarathi Adhikary';
  $('#pName').textContent = project.name;
  $('#pageTitle').setAttribute('aria-label', project.name);
  $('#pSummary').textContent = project.summary;
  $('#pCustomer').textContent = project.customer;
  $('#pOpportunity').textContent = project.opportunity;
  $('#pRepo').href = project.repo;

  var keys = Object.keys(projects);
  var nextKey = keys[(keys.indexOf(key) + 1) % keys.length];
  $('#pNext').href = 'project.html?p=' + nextKey;
  $('#pNextName').textContent = projects[nextKey].name;

  project.stack.forEach(function (pair) {
    var li = document.createElement('li'); li.className = 'facts__row';
    var b = document.createElement('b'); b.className = 'disp'; b.textContent = pair[0];
    var p = document.createElement('p'); p.textContent = pair[1];
    li.append(b, p);
    $('#pStack').append(li);
  });

  if (!project.shots.length) {
    $('#pShotsWrap').hidden = true;
  } else {
    project.shots.forEach(function (s) {
      var fig = document.createElement('figure'); fig.className = 'shot';
      var frame = document.createElement('div'); frame.className = 'frame';
      var img = document.createElement('img');
      img.src = s.src; img.alt = s.alt; img.width = s.width; img.height = s.height; img.loading = 'lazy';
      frame.append(img);
      var cap = document.createElement('figcaption'); cap.textContent = s.caption;
      fig.append(frame, cap);
      $('#pShots').append(fig);
    });
  }

  drawSequence($('#pUml'), project.uml);

  /* ---------- UML sequence diagram as inline SVG ---------- */
  function drawSequence(host, d) {
    if (!d || !d.participants || !d.messages) { $('#pUmlWrap').hidden = true; return; }
    var ROW = 52, TOP = 132;
    var n = d.participants.length;
    var W = Math.max(1100, n * 200 + 60);
    var H = TOP + d.messages.length * ROW + 36;
    var gap = n > 1 ? (W - 200) / (n - 1) : 0;
    var boxW = Math.min(190, gap - 14);
    var xs = {};
    d.participants.forEach(function (p, i) { xs[p.id] = 100 + i * gap; });

    var svg = document.createElementNS(SVGNS, 'svg');
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    svg.style.minWidth = Math.round(W * 0.75) + 'px';
    svg.setAttribute('role', 'img');
    var tid = 'uml-t-' + key, did = 'uml-d-' + key;
    svg.setAttribute('aria-labelledby', tid + ' ' + did);
    function make(tag, attrs, text) {
      var e = document.createElementNS(SVGNS, tag);
      for (var k in attrs) e.setAttribute(k, attrs[k]);
      if (text !== undefined) e.textContent = text;
      return e;
    }
    function add(tag, attrs, text) { svg.append(make(tag, attrs, text)); }
    function fit(text, perChar, max) {
      return text.length * perChar > max ? { textLength: max, lengthAdjust: 'spacingAndGlyphs' } : {};
    }
    function assign(a, b) { for (var k in b) a[k] = b[k]; return a; }
    function label(m) { return m.guard ? m.label + ' [' + m.guard + ']' : m.label; }

    svg.append(make('title', { id: tid }, project.name + ' sequence diagram'));
    svg.append(make('desc', { id: did }, d.messages.map(function (m, i) { return (i + 1) + '. ' + label(m); }).join('. ')));

    var defs = make('defs');
    var call = make('marker', { id: 'a-call-' + key, viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto' });
    call.append(make('path', { d: 'M 0 0 L 10 5 L 0 10 z', fill: '#efeae0' }));
    var ret = make('marker', { id: 'a-ret-' + key, viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto' });
    ret.append(make('path', { d: 'M 1 1 L 9 5 L 1 9', fill: 'none', stroke: '#efeae0', 'stroke-width': 1.5 }));
    defs.append(call, ret);
    svg.append(defs);

    if (d.fragment) {
      var f = d.fragment, fy = TOP + f.from * ROW - 20;
      add('rect', { x: 18, y: fy, width: W - 36, height: (f.to - f.from + 1) * ROW + 26, class: 'uml-frag' });
      add('rect', { x: 18, y: fy, width: 230, height: 25, class: 'uml-frag-bg' });
      add('text', { x: 28, y: fy + 17, class: 'uml-frag-t' }, f.label);
    }

    d.participants.forEach(function (p) {
      var x = xs[p.id];
      add('line', { x1: x, x2: x, y1: 108, y2: H - 18, class: 'uml-life' });
      if (p.type === 'actor') {
        add('circle', { cx: x, cy: 39, r: 9, class: 'uml-actor' });
        add('line', { x1: x, y1: 48, x2: x, y2: 71, class: 'uml-actor' });
        add('line', { x1: x - 13, y1: 56, x2: x + 13, y2: 56, class: 'uml-actor' });
        add('line', { x1: x, y1: 71, x2: x - 11, y2: 84, class: 'uml-actor' });
        add('line', { x1: x, y1: 71, x2: x + 11, y2: 84, class: 'uml-actor' });
        add('text', { x: x, y: 103, class: 'uml-name', 'text-anchor': 'middle' }, p.name);
      } else {
        add('rect', { x: x - boxW / 2, y: 18, width: boxW, height: 78, rx: 6, class: 'uml-box' });
        var parts = (p.role || 'component').split(' · '), type = parts[0], detail = parts[1], inner = boxW - 16;
        if (detail) {
          add('text', assign({ x: x, y: 38, class: 'uml-role', 'text-anchor': 'middle' }, fit(type, 6.4, inner)), type);
          add('text', assign({ x: x, y: 54, class: 'uml-role', 'text-anchor': 'middle' }, fit(detail, 6.4, inner)), detail);
          add('text', assign({ x: x, y: 80, class: 'uml-name', 'text-anchor': 'middle' }, fit(p.name, 8.6, inner)), p.name);
        } else {
          add('text', assign({ x: x, y: 43, class: 'uml-role', 'text-anchor': 'middle' }, fit(type, 6.4, inner)), type);
          add('text', assign({ x: x, y: 69, class: 'uml-name', 'text-anchor': 'middle' }, fit(p.name, 8.6, inner)), p.name);
        }
      }
    });

    d.messages.forEach(function (m, i) {
      var y = TOP + i * ROW, a = xs[m.from], b = xs[m.to];
      if (a == null || b == null) return;
      var isRet = m.type === 'return';
      add('line', {
        x1: a + (b > a ? 3 : -3), y1: y, x2: b - (b > a ? 3 : -3), y2: y,
        class: isRet ? 'uml-ret' : 'uml-call',
        'marker-end': 'url(#a-' + (isRet ? 'ret' : 'call') + '-' + key + ')'
      });
      var text = (i + 1) + '. ' + label(m);
      var w = Math.min(460, Math.max(92, text.length * 7.2 + 16)), mid = (a + b) / 2;
      add('rect', { x: mid - w / 2, y: y - 21, width: w, height: 18, class: 'uml-msg-bg' });
      add('text', { x: mid, y: y - 8, class: 'uml-msg', 'text-anchor': 'middle' }, text);
    });

    host.replaceChildren(svg);
  }
})();
