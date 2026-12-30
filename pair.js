/* (c) 2026 FABROQ LLC. Terms of use: https://loaitayem.github.io/fabroq-free-tools/terms/ */
(function (root) {
  'use strict';
  var NAMES = { 9: 'a tab', 10: 'a line break', 13: 'a line break', 32: 'a space', 160: 'a no-break space', 173: 'a soft hyphen', 8203: 'a zero-width space', 8208: 'another kind of hyphen', 8209: 'a non-breaking hyphen', 8211: 'a long dash', 8212: 'a long dash', 8239: 'a narrow no-break space', 8722: 'a minus sign', 65279: 'an invisible mark' };
  function blank(c) { return /[\p{C}\p{Z}]/u.test(c); }
  function script(c) { return /\p{Script=Cyrillic}/u.test(c) ? 'Cyrillic' : /\p{Script=Greek}/u.test(c) ? 'Greek' : ''; }
  function name(c) {
    var n = c.codePointAt(0);
    if (NAMES[n]) return NAMES[n];
    if (script(c)) return 'the ' + script(c) + ' letter ' + c;
    if (n > 0xff00 && n < 0xff5f) return 'a full-width ' + c;
    if (/\p{Z}/u.test(c)) return 'an unusual space';
    if (/\p{C}/u.test(c)) return 'an invisible character';
    return '“' + c + '”';
  }
  // Excel's lookups pay no attention to capitals
  function same(x, y) { return x.toLowerCase() === y.toLowerCase(); }
  // the two texts side by side, character for character; a missing one is null
  function pairUp(a, b) {
    var A = Array.from(a), B = Array.from(b), d = [], i, j, l = [];
    for (i = 0; i <= A.length; i++) for (d[i] = [], j = 0; j <= B.length; j++) d[i][j] = !i ? j : !j ? i : Math.min(d[i - 1][j - 1] + (same(A[i - 1], B[j - 1]) ? 0 : 1), d[i - 1][j] + 1, d[i][j - 1] + 1);
    for (i = A.length, j = B.length; i || j;) {
      if (i && j && d[i][j] === d[i - 1][j - 1] + (same(A[i - 1], B[j - 1]) ? 0 : 1)) { i--; j--; l.unshift({ x: A[i], y: B[j], i: i, j: j, odd: !same(A[i], B[j]) }); }
      else if (i && d[i][j] === d[i - 1][j] + 1) { i--; l.unshift({ x: A[i], y: null, i: i, j: j, odd: true }); }
      else { j--; l.unshift({ x: null, y: B[j], i: i, j: j, odd: true }); }
    }
    return l;
  }
  function list(l) { return l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' and ' + l[l.length - 1]; }
  function where(k, text) { var n = Array.from(text).length; return k === n - 1 ? ' at the end' : k === 0 ? ' at the start' : ' at position ' + (k + 1); }
  function explain(a, b) {
    if (!a || !b) return 'Put one code in each box.';
    var odd = pairUp(a, b).filter(function (p) { return p.odd; });
    if (!odd.length) return a === b ? 'Exact match. If VLOOKUP still finds nothing, one of the two may be stored as a number and the other as text.' : 'A match. VLOOKUP pays no attention to capitals.';
    var both = odd.every(function (p) { return p.x !== null && p.y !== null; }), from = both && script(odd[0].x);
    if (from && odd.length < 5 && odd.every(function (p) { return script(p.x) === from && /[a-z]/i.test(p.y); }))
      return 'The ' + list(odd.map(function (p) { return p.y; })) + ' in your order ' + (odd.length > 1 ? 'are ' + from + ' letters' : 'is a ' + from + ' letter') + '. Excel sees two different codes.';
    var said = odd.slice(0, 3).map(function (p) {
      if (p.y === null) return 'Your order has ' + name(p.x) + where(p.i, a) + ' that the price list doesn’t have.';
      if (p.x === null) return 'The price list has ' + name(p.y) + where(p.j, b) + ' that your order doesn’t have.';
      return 'Your order has ' + name(p.x) + where(p.i, a) + '. The price list has ' + name(p.y) + ' there.';
    });
    var more = odd.length - said.length;
    return said.join(' ') + (more ? ' ' + more + ' more ' + (more > 1 ? 'characters differ.' : 'character differs.') : '');
  }
  root.fabroqPair = { pairUp: pairUp, explain: explain };
  if (typeof document === 'undefined') return;

  var form = document.querySelector('.codes'), order = document.getElementById('order'), prices = document.getElementById('list'), out = form.querySelector('output'), wait;
  function paint(input, side) {
    var layer = input.previousElementSibling, hits = {};
    pairUp(order.value, prices.value).forEach(function (p) { if (p.odd && p[side] !== null) hits[side === 'x' ? p.i : p.j] = 1; });
    layer.textContent = '';
    Array.from(input.value).forEach(function (c, k) { var n = document.createElement(hits[k] ? 'mark' : 'i'); n.textContent = c; layer.append(n); });
    layer.scrollLeft = input.scrollLeft;
  }
  function show(slowly) {
    paint(order, 'x'); paint(prices, 'y');
    clearTimeout(wait); // read out once the typing rests
    wait = setTimeout(function () { out.textContent = explain(order.value, prices.value); }, slowly ? 250 : 0);
  }
  form.addEventListener('submit', function (e) { e.preventDefault(); show(false); });
  [order, prices].forEach(function (n) {
    n.addEventListener('input', function () { show(true); });
    n.addEventListener('scroll', function () { n.previousElementSibling.scrollLeft = n.scrollLeft; });
  });

  // the black bar slips when somebody can see it, not before
  var letter = document.querySelector('.letter');
  if (root.IntersectionObserver) {
    letter.classList.add('shut');
    var seen = new IntersectionObserver(function (l) {
      if (!l.some(function (e) { return e.isIntersecting; })) return;
      seen.disconnect(); letter.classList.add('lift'); letter.classList.remove('shut');
    }, { threshold: 0.9 });
    seen.observe(letter);
  }
})(typeof window === 'undefined' ? globalThis : window);
