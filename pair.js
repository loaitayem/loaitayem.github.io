/* (c) 2026 FABROQ LLC. Terms of use: https://loaitayem.github.io/fabroq-free-tools/terms/ */
(function (root) {
  'use strict';
  var LONG = 200;
  var NAMES = { 9: 'a tab', 32: 'a space', 45: 'a hyphen', 160: 'a no-break space', 173: 'a soft hyphen', 8203: 'a zero-width space', 8204: 'a zero-width non-joiner', 8205: 'a zero-width joiner', 8206: 'a left-to-right mark', 8207: 'a right-to-left mark', 8208: 'a Unicode hyphen', 8209: 'a no-break hyphen', 8210: 'a figure dash', 8211: 'an en dash', 8212: 'an em dash', 8216: 'a curly quote ‘', 8217: 'a curly quote ’', 8239: 'a narrow no-break space', 8722: 'a minus sign', 65279: 'a zero-width no-break space' };
  var cutter = typeof Intl !== 'undefined' && Intl.Segmenter ? new Intl.Segmenter('en', { granularity: 'grapheme' }) : null;
  // what a reader counts as one character; an invisible mark glued to a letter still counts by itself
  function split(t) {
    var l = cutter ? Array.from(cutter.segment(t), function (g) { return g.segment; }) : Array.from(t);
    return l.reduce(function (o, g) { return o.concat(/\p{Extended_Pictographic}|\p{Script=Arabic}|\p{Script=Hebrew}|\p{Script=Devanagari}/u.test(g) ? [g] : g.split(/([\p{Cf}])/u).filter(Boolean)); }, []);
  }
  function script(c) { return /^\p{Script=Cyrillic}/u.test(c) ? 'Cyrillic' : /^\p{Script=Greek}/u.test(c) ? 'Greek' : ''; }
  function hex(c) { return 'U+' + c.codePointAt(0).toString(16).toUpperCase().padStart(4, '0'); }
  function name(c, besides) {
    var n = c.codePointAt(0), one = Array.from(c).length === 1;
    if (one && NAMES[n]) return NAMES[n];
    if (script(c)) return script(c) + ' ' + c;
    if (one && n > 0xff00 && n < 0xff5f) return 'a full-width ' + c;
    if (one && /\p{Z}/u.test(c)) return 'an unusual space (' + hex(c) + ')';
    if (one && /\p{C}/u.test(c)) return 'an invisible character (' + hex(c) + ')';
    return (besides && script(besides) && /^[a-z]/i.test(c) ? 'Latin ' : '') + (/^[a-z]/i.test(c) && besides && script(besides) ? c : '“' + c + '”');
  }
  // Excel's lookups pay no attention to capitals
  function same(x, y) { return x === y || x.toLowerCase() === y.toLowerCase(); }
  // the two texts side by side, character for character; a missing one is null
  function pairUp(a, b) {
    var A = split(a), B = split(b), d = [], i, j, l = [];
    for (i = 0; i <= A.length; i++) for (d[i] = [], j = 0; j <= B.length; j++) d[i][j] = !i ? j : !j ? i : Math.min(d[i - 1][j - 1] + (same(A[i - 1], B[j - 1]) ? 0 : 1), d[i - 1][j] + 1, d[i][j - 1] + 1);
    for (i = A.length, j = B.length; i || j;) {
      if (i && j && d[i][j] === d[i - 1][j - 1] + (same(A[i - 1], B[j - 1]) ? 0 : 1)) { i--; j--; l.push({ x: A[i], y: B[j], i: i, j: j, odd: !same(A[i], B[j]) }); }
      else if (i && d[i][j] === d[i - 1][j] + 1) { i--; l.push({ x: A[i], y: null, i: i, j: j, odd: true }); }
      else { j--; l.push({ x: null, y: B[j], i: i, j: j, odd: true }); }
    }
    return l.reverse();
  }
  function where(k, n) { return k === 0 ? 'at the start' : k === n - 1 ? 'at the end' : 'as character ' + (k + 1); }
  function tooLong(a, b) { return a.length > LONG || b.length > LONG; }
  function explain(a, b) {
    if (!a || !b) return 'Put one code in each box.';
    if (tooLong(a, b)) return 'That’s too long for this box. It takes up to ' + LONG + ' characters.';
    var wild = /[*?~]/.test(a) ? ' VLOOKUP reads *, ? and ~ in your order as wildcards, so it may find something else.' : '';
    var l = pairUp(a, b), odd = l.filter(function (p) { return p.odd; }), nA = split(a).length, nB = split(b).length;
    if (!odd.length) {
      if (wild) return 'The text is the same.' + wild;
      if (a !== b) return 'Only the capitals differ, and VLOOKUP ignores capitals.';
      return 'The text is the same.' + (/^\s*[-+]?[\d.,]+\s*$/.test(a) ? ' If VLOOKUP still finds nothing, one of them may be stored as a number and the other as text.' : '');
    }
    var foreign = script(odd[0].x || '') ? 'x' : script(odd[0].y || '') ? 'y' : '';
    // look-alikes only: Т beside T, never Ж beside Q
    var twins = { 'А': 'A', 'В': 'B', 'Е': 'E', 'К': 'K', 'М': 'M', 'Н': 'H', 'О': 'O', 'Р': 'P', 'С': 'C', 'Т': 'T', 'У': 'Y', 'Х': 'X', 'І': 'I', 'Ј': 'J', 'Ѕ': 'S', 'а': 'a', 'е': 'e', 'о': 'o', 'р': 'p', 'с': 'c', 'у': 'y', 'х': 'x', 'і': 'i', 'ј': 'j', 'ѕ': 's', 'Α': 'A', 'Β': 'B', 'Ε': 'E', 'Ζ': 'Z', 'Η': 'H', 'Ι': 'I', 'Κ': 'K', 'Μ': 'M', 'Ν': 'N', 'Ο': 'O', 'Ρ': 'P', 'Τ': 'T', 'Υ': 'Y', 'Χ': 'X', 'ο': 'o' };
    if (foreign && odd.every(function (p) { return p.x !== null && p.y !== null && script(p[foreign]) === script(odd[0][foreign]) && twins[p[foreign]] === p[foreign === 'x' ? 'y' : 'x']; })) {
      var seen = odd.map(function (p) { return twins[p[foreign]]; }).filter(function (c, k, all) { return all.indexOf(c) === k; });
      return 'The ' + (seen.length < 2 && odd.length > 1 ? seen[0] + 's' : seen.join(', ').replace(/, ([^,]*)$/, ' and $1')) + ' in ' + (foreign === 'x' ? 'your order' : 'the price list') + (odd.length > 1 ? ' are ' : ' is a ') + script(odd[0][foreign]) + (odd.length > 1 ? ' letters' : ' letter') + '. Excel sees two different codes.' + wild;
    }
    if (odd.length > 3) return odd.length + ' differences, your order first: ' + odd.map(function (p) { return (p.x === null ? 'nothing' : name(p.x, p.y)) + ' / ' + (p.y === null ? 'nothing' : name(p.y, p.x)); }).join(', ') + '.' + wild;
    return odd.map(function (p) {
      if (p.y === null) return 'Your order has ' + name(p.x) + ' ' + where(p.i, nA) + '. The price list doesn’t.';
      if (p.x === null) return 'The price list has ' + name(p.y) + ' ' + where(p.j, nB) + '. Your order doesn’t.';
      if (p.x.normalize() === p.y.normalize()) return 'Both have “' + p.y + '” ' + where(p.i, nA) + ', stored in two different ways. Excel may not match them.';
      return 'Your order has ' + name(p.x, p.y) + ' ' + where(p.i, nA) + '. The price list has ' + name(p.y, p.x) + ' ' + (p.i === p.j ? 'there' : where(p.j, nB)) + '.';
    }).join(' ') + wild;
  }
  root.fabroqPair = { pairUp: pairUp, explain: explain, split: split };
  if (typeof document === 'undefined') return;

  var form = document.querySelector('.codes'), order = document.getElementById('order'), prices = document.getElementById('list'), out = form.querySelector('output'), wait;
  function paint(input, side, pairs) {
    var layer = input.previousElementSibling, hits = {};
    pairs.forEach(function (p) { if (p.odd && p[side] !== null) hits[side === 'x' ? p.i : p.j] = 1; });
    layer.textContent = '';
    split(input.value).forEach(function (c, k) { var n = document.createElement(hits[k] ? 'mark' : 'i'); n.textContent = c; layer.append(n); });
    layer.scrollLeft = input.scrollLeft;
  }
  function show(rest) {
    var pairs = tooLong(order.value, prices.value) ? [] : pairUp(order.value, prices.value);
    paint(order, 'x', pairs); paint(prices, 'y', pairs);
    clearTimeout(wait); // read out once the typing rests
    wait = setTimeout(function () { out.textContent = explain(order.value, prices.value); }, rest);
  }
  form.addEventListener('submit', function (e) { e.preventDefault(); show(0); });
  [order, prices].forEach(function (n) {
    n.readOnly = false;
    n.addEventListener('input', function () { show(250); });
    n.addEventListener('scroll', function () { n.previousElementSibling.scrollLeft = n.scrollLeft; });
  });
  form.querySelector('button').hidden = false;
  out.textContent = 'Or paste two codes of your own.';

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
