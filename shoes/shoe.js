/* Each day of the week the room shows another mess, and its clues lead to the shoe or to the boot. Press the wrong one and the other giggles; press the right one and the monster looks out and its story stands. Nothing is kept, nothing is sent. */
(function () {
  var $ = function (i) { return document.getElementById(i); }, who = document.querySelector('.who'), story = $('psst'), where = $('where'), NAME = { shoe: 'red shoe', boot: 'yellow boot' }, day, DAY, at, found, missed, busy, late;
  function w(d, color, width) { return '<path d="' + d + '" stroke="' + color + '" stroke-width="' + (width || 7) + '"/>'; }
  var Y = '#ffd45e', O = '#ff8a2a', V = '#c07bff', P = '#ff8fb8', W = '#fff3d6', B = '#7cc7ff';
  function hat(y, c) { return w('M420 ' + y + 'h130M446 ' + (y - 4) + 'l6-42 66 0 7 42M452 ' + (y - 14) + 'l62-26M456 ' + (y - 32) + 'l44-12M470 ' + (y - 6) + 'l50-22', c, 8); }
  /* shut, with the handle up */
  function umbrella(x, lean, c) { return '<g transform="rotate(' + lean + ' ' + x + ' 300)">' + w('M' + (x - 22) + ' 122q-2-22 14-20 10 2 8 20v44M' + x + ' 160l-20 22 20 128 20-128zM' + (x - 8) + ' 186l8 96M' + (x + 8) + ' 186l-6 80M' + (x - 17) + ' 222h34M' + x + ' 310v14', c, 8) + '</g>'; }
  function rings(l) { var C = [O, P, B, W]; return l.map(function (a, i) { return '<ellipse cx="' + a[0] + '" cy="' + a[1] + '" rx="13" ry="9" stroke="' + C[i % 4] + '" stroke-width="7"/>'; }).join(''); }
  /* purple feet, on their way to where it hides */
  function feet(l) { return l.map(function (a) { var x = a[0], y = a[1]; return w('M' + x + ' ' + y + 'q12-20 24 0q-12 18-24 0M' + (x - 2) + ' ' + (y - 18) + 'l1-5M' + (x + 12) + ' ' + (y - 24) + 'l0-5M' + (x + 26) + ' ' + (y - 18) + 'l1-5', V, 7); }).join(''); }
  function five(x) { return w('M' + x + ' 40l4 92M' + (x + 26) + ' 36l2 94M' + (x + 52) + ' 42l-2 90M' + (x + 78) + ' 38l2 94M' + (x - 16) + ' 112l112-58', W, 9); }
  /* Sunday first: where it hides, the mess, the mess in words, the question, and what it did */
  var DAYS = [
    ['shoe', hat(392, O) + hat(338, B) + hat(284, P) + hat(230, Y) + feet([[392, 158], [326, 128], [258, 136], [196, 168]]), 'Four hats in a tower. Purple footprints lead to the red shoe.', 'Who stacked the hats?', 'The monster tried on every hat in the hall. None of them fit over its horns.'],
    ['boot', w('M392 236l112-28 30 118-112 28zM410 258l96-24M418 290l66-17', Y, 9) + rings([[438, 318], [474, 309], [506, 300], [556, 300], [590, 338], [556, 352], [520, 372], [486, 384], [562, 246], [590, 208], [624, 176], [662, 158], [700, 168]]), 'A cereal box, tipped over. A trail of cereal leads to the yellow boot.', 'Who spilled the cereal?', 'The monster read the cereal box. Twice. Then it looked inside.'],
    ['boot', w('M630 148h44l-44 40h44', W, 9) + w('M664 76h54l-54 48h54', W, 10) + w('M610 32h34l-34 28h34', W, 8), 'The letters Z Z Z rise from the yellow boot.', 'Who is snoring?', 'The monster stayed up to teach the boot to snore. Then it fell asleep first.'],
    ['shoe', w('M440 236h56v84l52 30q18 14 4 30q-10 10-30 4l-70-30q-14-6-12-24zM444 256h50M446 290l46-34M446 316l46-32M456 340l44-32M484 356l30-24M510 370l26-20', V, 8) + feet([[458, 186], [396, 146], [330, 126], [262, 136], [198, 168]]), 'A sock, painted purple. Purple footprints lead to the red shoe.', 'Who painted that sock?', 'The monster painted one sock purple. The other sock said no.'],
    ['boot', umbrella(360, 16, B) + umbrella(462, 20, P) + umbrella(560, 24, Y), 'Three shut umbrellas, all bowing to the yellow boot.', 'What are the umbrellas doing here?', 'The monster called a meeting with the umbrellas. Not one of them opened up.'],
    ['boot', w('M300 26q80 22 140 80t200 62M296 48q78 24 138 80t190 62M304 74q70 22 128 74t164 54', V, 11) + w('M258 16l20 10M248 40l22 2M254 66l20-10M664 160l20-8M668 178l24 2M658 194l18 12', V, 8), 'A purple streak down the wall. It ends at the yellow boot.', 'Who left a streak down the wall?', 'The monster slid down the wall until two in the morning. Then it tried sliding back up.'],
    ['shoe', five(366) + five(506) + w('M646 38l2 94', W, 9) + feet([[332, 186], [266, 156], [200, 176]]), 'Eleven strokes on the wall. Purple footprints lead to the red shoe.', 'Who has been counting on the wall?', 'The monster counted your shoes. It got eleven, so one of them is hiding.']
  ];
  function morning() {
    day = new Date().getDay(); DAY = DAYS[day]; at = DAY[0]; found = missed = busy = false; clearTimeout(late); document.documentElement.classList.remove('go'); who.classList.add('down'); $(at).prepend(who);
    $('mess').innerHTML = '<svg role="img" aria-label="' + DAY[2] + '" viewBox="0 0 900 450" preserveAspectRatio="xMidYMax slice"><filter id="wax" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".55" numOctaves="2" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="7" result="d"/><feColorMatrix in="n" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -7 4.6" result="g"/><feComposite in="d" in2="g" operator="in"/></filter><g fill="none" stroke-linecap="round" stroke-linejoin="round" filter="url(#wax)">' + DAY[1] + '</g></svg>';
    story.textContent = DAY[3] + ' Somebody is hiding in the shoe or the boot. Follow the clues and press one.'; where.textContent = '';
  }
  function giggle(x) { $(x).classList.remove('giggle'); void $(x).offsetWidth; $(x).classList.add('giggle'); }
  function rest(ms) { clearTimeout(late); late = setTimeout(function () { busy = false; }, ms); }
  function press(x) {
    document.documentElement.classList.add('go');
    /* a guess counts at once, also right after a wrong one */
    if (!found && x !== at) { missed = true; giggle(at); where.textContent = 'The ' + NAME[x] + ' is empty. But the ' + NAME[at] + ' is giggling!'; return; }
    if (!found) { found = busy = true; who.classList.remove('down'); story.textContent = DAY[4]; where.textContent = missed ? 'There it is, in the ' + NAME[at] + '!' : 'You found it! It’s in the ' + NAME[at] + '.'; return rest(700); }
    /* found: it hops to the other one, and its story stays */
    if (busy) return; busy = true; who.classList.add('down');
    late = setTimeout(function () { at = at === 'shoe' ? 'boot' : 'shoe'; $(at).prepend(who); void who.offsetWidth; who.classList.remove('down'); where.textContent = 'Now it’s in the ' + NAME[at] + '!'; rest(400); }, 190);
  }
  document.documentElement.classList.add('js'); morning(); document.querySelector('.daily').hidden = false;
  ['shoe', 'boot'].forEach(function (x) { $(x).disabled = false; $(x).addEventListener('click', function () { press(x); }); });
  /* a page left open overnight shows the new morning */
  document.addEventListener('visibilitychange', function () { if (!document.hidden && new Date().getDay() !== day) morning(); });
})();
