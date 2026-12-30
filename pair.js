/* (c) 2026 FABROQ LLC. Terms of use: https://loaitayem.github.io/fabroq-free-tools/terms/ */
(function (root) {
  'use strict';
  var LONG = 200;
  var NAMES = { 9: 'a tab', 32: 'a space', 45: 'a hyphen', 160: 'a no-break space', 173: 'a soft hyphen', 8203: 'a zero-width space', 8204: 'a zero-width non-joiner', 8205: 'a zero-width joiner', 8206: 'a left-to-right mark', 8207: 'a right-to-left mark', 8208: 'a Unicode hyphen', 8209: 'a no-break hyphen', 8210: 'a figure dash', 8211: 'an en dash', 8212: 'an em dash', 8216: 'a curly quote ‘', 8217: 'a curly quote ’', 8239: 'a narrow no-break space', 8722: 'a minus sign', 65279: 'a zero-width no-break space' };
  // what a reader counts as one character: an emoji with all its parts, a letter with its accents, and each invisible mark by itself
  var ONE = /\p{RI}\p{RI}|\p{Extended_Pictographic}[\u{1F3FB}-\u{1F3FF}\uFE0F]*(?:\u200D\p{Extended_Pictographic}[\u{1F3FB}-\u{1F3FF}\uFE0F]*)*|\P{M}\p{M}*|\p{M}+/gu;
  function split(t) { return t.match(ONE) || []; }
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
  function same(x, y) { return x === y || (x.toLowerCase() === y && y.toUpperCase() === x) || (y.toLowerCase() === x && x.toUpperCase() === y); }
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
  function tooLong(a, b) { return a.length > 4000 || b.length > 4000 || split(a).length > LONG || split(b).length > LONG; }
  // look-alikes only: Т beside T, never Ж beside Q
  var TWINS = { 'А': 'A', 'В': 'B', 'Е': 'E', 'К': 'K', 'М': 'M', 'Н': 'H', 'О': 'O', 'Р': 'P', 'С': 'C', 'Т': 'T', 'У': 'Y', 'Х': 'X', 'І': 'I', 'Ј': 'J', 'Ѕ': 'S', 'а': 'a', 'е': 'e', 'о': 'o', 'р': 'p', 'с': 'c', 'у': 'y', 'х': 'x', 'і': 'i', 'ј': 'j', 'ѕ': 's', 'Α': 'A', 'Β': 'B', 'Ε': 'E', 'Ζ': 'Z', 'Η': 'H', 'Ι': 'I', 'Κ': 'K', 'Μ': 'M', 'Ν': 'N', 'Ο': 'O', 'Ρ': 'P', 'Τ': 'T', 'Υ': 'Y', 'Χ': 'X', 'ο': 'o' };
  // the change it may offer: look-alike letters for the Latin ones, and only where that makes the two texts the same
  function latin(a, b) {
    if (!a || !b || tooLong(a, b)) return null;
    var all = pairUp(a, b), odd = all.filter(function (p) { return p.odd; }); if (!odd.length || !lookalikes(odd, all)) return null;
    var side = script(odd[0].x) ? 'x' : 'y', other = side === 'x' ? 'y' : 'x', from = [], to = [];
    odd.forEach(function (p) { if (from.indexOf(p[side]) < 0) { from.push(p[side]); to.push(p[other]); } });
    return { side: side, text: all.map(function (p) { return p.odd ? p[other] : p[side]; }).join(''), kind: script(odd[0][side]), says: to.map(function (c) { return '“' + c + '”'; }).join(', ').replace(/, ([^,]*)$/, ' and $1'), many: to.length > 1 };
  }
  function lookalikes(odd, all) { // one sentence when every difference is such a letter in the same text, and no true Latin twin of it stands there too
    var side = script(odd[0].x || '') ? 'x' : 'y', other = side === 'x' ? 'y' : 'x', kind = script(odd[0][side] || '');
    if (!kind || !odd.every(function (p) { return p.x !== null && p.y !== null && script(p[side]) === kind && TWINS[p[side]] === p[other]; })) return '';
    var seen = odd.map(function (p) { return p[other]; }).filter(function (c, k, l) { return l.indexOf(c) === k; });
    if (all.some(function (p) { return !p.odd && seen.indexOf(p[side]) >= 0; })) return '';
    var says = seen.map(function (c) { return '“' + c + '”'; }).join(', ').replace(/, ([^,]*)$/, ' and $1');
    return 'The ' + says + ' in ' + (side === 'x' ? 'your order' : 'the price list') + (seen.length > 1 ? ' are ' + kind + ' letters' : ' is a ' + kind + ' letter') + '. Excel sees two different codes.';
  }
  function explain(a, b) {
    if (!a || !b) return 'Put one code in each box.';
    if (tooLong(a, b)) return 'That’s too long for this box. It takes up to ' + LONG + ' characters.';
    var wild = /[*?~]/.test(a) ? ' In a lookup, a question mark (?) in your order stands for any one character and an asterisk (*) for any text. A tilde (~) in front means the sign itself.' : '';
    var all = pairUp(a, b), odd = all.filter(function (p) { return p.odd; });
    if (!odd.length) return (a === b ? 'The text is the same.' : 'Only the capitals differ, and VLOOKUP ignores capitals.') + (a === b && /^\s*[-+]?(\d+([.,]\d+)*|[.,]\d+)\s*$/.test(a) ? ' If VLOOKUP still finds nothing, one of them may be stored as a number and the other as text.' : '') + wild;
    var twins = lookalikes(odd, all); if (twins) return twins + wild;
    if (odd.length > 3) return odd.length + ' differences, your order first: ' + odd.map(function (p) { return (p.x === null ? 'nothing' : name(p.x, p.y)) + ' / ' + (p.y === null ? 'nothing' : name(p.y, p.x)); }).join(', ') + '.' + wild;
    var extra = function (side, at) { return odd.filter(function (p) { return p[side] !== null && p[side === 'x' ? 'y' : 'x'] === null; }).map(function (p) { return name(p[side]) + ', character ' + (p[at] + 1); }).join('; '); };
    var mine = extra('x', 'i'), theirs = extra('y', 'j');
    return ((mine ? 'Extra in your order: ' + mine + '. ' : '') + (theirs ? 'Extra in the price list: ' + theirs + '. ' : '') + odd.filter(function (p) { return p.x !== null && p.y !== null; }).map(function (p) {
      return 'Character ' + (p.i + 1) + ' of your order is ' + name(p.x, p.y) + '. Character ' + (p.j + 1) + ' of the price list is ' + name(p.y, p.x) + '. ' + (p.x.normalize() === p.y.normalize() ? 'They are stored in two different ways, and Excel may not match them. ' : '');
    }).join('')).trim() + wild;
  }
  root.fabroqPair = { pairUp: pairUp, explain: explain, split: split, latin: latin };
  if (typeof document === 'undefined') return;

  var form = document.querySelector('.codes'), order = document.getElementById('order'), prices = document.getElementById('list'), out = form.querySelector('output'), press = form.querySelector('button'), swap = document.getElementById('swap'), till = document.getElementById('till'), wait, before = null, sample = [order.value, prices.value];
  function paint(input, side, pairs) {
    var layer = input.previousElementSibling, hits = {};
    layer.textContent = '';
    if (!pairs) return;
    pairs.forEach(function (p) { if (p.odd && p[side] !== null) hits[side === 'x' ? p.i : p.j] = 1; });
    split(input.value).forEach(function (c, k) { var n = document.createElement(hits[k] ? 'mark' : 'i'); n.textContent = c; layer.append(n); });
    layer.scrollLeft = input.scrollLeft;
  }
  // the price belongs to the sample alone: lost with the look-alikes, back with the Latin letters, gone with a visitor's own codes
  function price() {
    var own = prices.value !== sample[1] || (order.value !== sample[0] && order.value !== sample[1]), won = !own && order.value === sample[1];
    till.className = 'till' + (own ? ' own' : won ? ' won' : ''); till.lastChild.textContent = won ? '$13.60' : '#N/A'; return won;
  }
  function show(rest, says) {
    price();
    var pairs = tooLong(order.value, prices.value) ? null : pairUp(order.value, prices.value), can = before ? null : latin(order.value, prices.value);
    paint(order, 'x', pairs); paint(prices, 'y', pairs);
    swap.hidden = !before && !can; swap.textContent = before ? 'Undo' : 'Use Latin letters';
    clearTimeout(wait); // read out once the typing rests
    wait = setTimeout(function () { out.textContent = says || explain(order.value, prices.value) + (can ? ' Change ' + (can.many ? 'them to Latin letters?' : 'it to a Latin letter?') : ''); }, rest);
  }
  // Enter and Show me only compare. A code changes on the other button alone, and Undo brings it back
  form.addEventListener('submit', function (e) { e.preventDefault(); show(0); });
  swap.addEventListener('click', function () {
    if (before) { before.input.value = before.text; before = null; return show(0); }
    var can = latin(order.value, prices.value); if (!can) return;
    var input = can.side === 'x' ? order : prices; before = { input: input, text: input.value }; input.value = can.text;
    show(0, 'The ' + can.says + (can.many ? ' are Latin letters now. ' : ' is a Latin letter now. ') + (price() ? 'VLOOKUP finds the price: $13.60.' : explain(order.value, prices.value)));
  });
  [order, prices].forEach(function (n) {
    n.readOnly = false;
    n.addEventListener('input', function () { before = null; show(250); });
    n.addEventListener('scroll', function () { n.previousElementSibling.scrollLeft = n.scrollLeft; });
  });
  press.hidden = false;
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
