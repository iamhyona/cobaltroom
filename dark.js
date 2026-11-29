/* 코발트룸 다크모드 (2026-11-29 실장님: "다크모드면 좋겠어")
   PLYSH 틀 · 공부 도구 · 기록 · 가계부 화면은 모두 밝은 색으로 만들어져 있어서,
   화면에 쓰인 색을 읽어 어두운 색으로 바꿔 줌 (원본 파일은 그대로, 코발트룸에서만).
   - 회색 계열(배경 · 카드 · 선 · 글자)은 밝기를 뒤집고 코발트 남색 한 계열로(날씨 화면과 같은 색): 배경 #f2f4f6 → #101318, 카드 #fff → #32312d, 글자 #191f28 → 밝은 미색 (2026-11-29 Claude 다크 톤에 맞춤)
   - 연한 색 배경(연파랑 · 연빨강 등)은 같은 색 계열의 어두운 색으로
   - 진한 색(빨강 · 파랑 강조)과 반투명 색(그림자 · 어둡게 덮는 막)은 그대로
   - 같은 주소의 iframe(공부 도구 · 기록 · 가계부)에도 똑같이 적용 */
(function () {
  if (window.__crDark) return; window.__crDark = 1;
  var PTS = [[0, .965], [.13, .955], [.36, .79], [.59, .58], [.72, .45], [.84, .3], [.91, .2], [.955, .078], [.975, .105], [1, .127]];
  var WH = 217 / 360, WS = .2;   // 2026-11-29 18:27 실장님 "코발트룸답게": 날씨 화면(study/weather) 다크 색감 — 배경 #101318 · 카드 #1a1f27 · 선 #2a313c
  function mapL(l) { for (var i = 1; i < PTS.length; i++) if (l <= PTS[i][0]) { var a = PTS[i - 1], b = PTS[i], t = (l - a[0]) / (b[0] - a[0] || 1); return a[1] + (b[1] - a[1]) * t; } return .13; }
  function hsl(r, g, b) { r /= 255; g /= 255; b /= 255; var mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, h = 0, s = 0, d = mx - mn;
    if (d) { s = l > .5 ? d / (2 - mx - mn) : d / (mx + mn); h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h /= 6; } return [h, s, l]; }
  function rgb(h, s, l) { if (!s) { var v = Math.round(l * 255); return [v, v, v]; } var q = l < .5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q;
    var f = function (t) { if (t < 0) t += 1; if (t > 1) t -= 1; return t < 1 / 6 ? p + (q - p) * 6 * t : t < .5 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; };
    return [Math.round(f(h + 1 / 3) * 255), Math.round(f(h) * 255), Math.round(f(h - 1 / 3) * 255)]; }
  var memo = {}, OUT = { '16,19,24': 1 }, KEEP = { '16,19,24': 1, '26,31,39': 1, '42,49,60': 1 };   // KEEP: 코발트룸 자체 어두운 색은 언제나 그대로
  function conv(r, g, b) {
    var k = r + ',' + g + ',' + b; if (memo[k]) return memo[k];
    var x = hsl(r, g, b), h = x[0], s = x[1], l = x[2], o;
    var blu = h > .5 && h < .7;
    if (s < .22 || l > .985 || l < .06 || (l < .3 && s < .4)) o = rgb(WH, WS, mapL(l));                       // 회색 계열 → 밝기 뒤집기, 색은 따뜻한 중성 회색 하나로
    else if (l > .82) o = blu ? rgb(h, Math.min(s, .35), .14 + (1 - l) * .3) : rgb(h, Math.min(s, .16), .14 + (1 - l) * .3);                 // 연한 색 배경 → 같은 계열이지만 채도를 확 낮춘 어두운 색(남색 판 없게)
    else if (l < .3) o = rgb(h, s, Math.min(.8, 1 - l));                                // 아주 진한 색 글자 → 밝게
    else o = [r, g, b];                                                                 // 강조색은 그대로
    var hex = '#' + o.map(function (v) { return ('0' + Math.max(0, Math.min(255, v)).toString(16)).slice(-2); }).join('');
    OUT[o.join(',')] = 1; return (memo[k] = hex);
  }
  var RX = /#([0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})\b|rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)\s*(?:[,/]\s*([\d.]+%?)\s*)?\)|\b(white|black)\b/g;
  function fix(v, once) {   // once: 스타일시트 규칙(한 번만 변환) → '이미 바꾼 색' 검사 안 함 (변환 결과와 원래 색이 겹쳐 #f2f4f6 바탕이 안 바뀌던 문제, 2026-11-29)
    if (!v || v.indexOf('url(') >= 0 && !/#|rgb|white|black/.test(v.replace(/url\([^)]*\)/g, ''))) return v;
    return v.replace(RX, function (m, hx, r, g, b, a, kw) {
      var R, G, B, A = 1;
      if (kw) { R = G = B = kw === 'white' ? 255 : 0; }
      else if (hx) { if (hx.length <= 4) hx = hx.split('').map(function (c) { return c + c; }).join(''); R = parseInt(hx.slice(0, 2), 16); G = parseInt(hx.slice(2, 4), 16); B = parseInt(hx.slice(4, 6), 16); if (hx.length === 8) A = parseInt(hx.slice(6, 8), 16) / 255; }
      else { R = +r; G = +g; B = +b; if (a != null) A = /%$/.test(a) ? parseFloat(a) / 100 : +a; }
      if (A < .98) {                                                                    // 반투명: 그림자 · 어둡게 덮는 막은 그대로, 밝은 유리판 · 진한 알림 상자는 바꿈
        var X = hsl(R, G, B), L = X[2];
        if (A <= .25 && X[1] > .3 && X[0] > .5 && X[0] < .7) return 'rgba(242,244,246,' + Math.min(.08, A * .8).toFixed(3) + ')'; // 옅은 파랑 바탕(선택 · 패널)은 어두운 화면에서 남색이 되니 따뜻한 회색 막으로
        if (A < .6 && L < .8) return m;
        if (KEEP[R + ',' + G + ',' + B] || (!once && OUT[R + ',' + G + ',' + B])) return m; var c = conv(R, G, B);
        return 'rgba(' + parseInt(c.slice(1, 3), 16) + ',' + parseInt(c.slice(3, 5), 16) + ',' + parseInt(c.slice(5, 7), 16) + ',' + A + ')';
      }
      if (KEEP[R + ',' + G + ',' + B] || (!once && OUT[R + ',' + G + ',' + B])) return m;                                          // 이미 바꾼 색은 다시 안 바꿈 (요소 style만)
      return conv(R, G, B);
    });
  }
  var COLOR_PROP = /color|background|border|outline|shadow|fill|stroke|^--|caret|decoration|column-rule/;
  function fixStyle(st, once) {
    for (var i = 0; i < st.length; i++) {
      var n = st[i]; if (!COLOR_PROP.test(n)) continue;
      var v = st.getPropertyValue(n), nv = fix(v, once); if (nv !== v) st.setProperty(n, nv, st.getPropertyPriority(n));
    }
  }
  function fixRules(rules, once) { for (var i = 0; i < rules.length; i++) { var r = rules[i]; if (r.style) fixStyle(r.style, once); if (r.cssRules) fixRules(r.cssRules, once); } }
  // once: 안에 들어간 앱(가계부·기록 등 iframe)의 시트만 — 원래 밝은 앱이라 모든 색을 한 번씩 바꿈. 코발트룸 바깥 화면은 직접 정한 어두운 색이 있어 예전 방식 유지
  function fixSheet(sh) { if (sh.__crd) return; try { var rr = sh.cssRules, od = sh.ownerNode && sh.ownerNode.ownerDocument; sh.__crd = 1; fixRules(rr, od && od.__crOnce ? 1 : 0); } catch (e) {} }
  function fixEl(el) {
    if (el.nodeType !== 1) return;
    if (el.closest && el.closest('[data-nodark]')) return;   // 2026-11-30: 약 모양 그림처럼 실제 색이 중요한 곳은 바꾸지 않음
    if (el.style && el.style.length) fixStyle(el.style);
    ['fill', 'stroke', 'stop-color', 'bgcolor', 'color'].forEach(function (a) { var v = el.getAttribute && el.getAttribute(a); if (v && /#|rgb|white|black/.test(v)) { var nv = fix(v); if (nv !== v) el.setAttribute(a, nv); } });
    if (el.tagName === 'IFRAME') hookFrame(el);
    if (el.tagName === 'STYLE' && el.sheet) { if (el.__crt === undefined) el.__crt = el.textContent; else if (el.__crt !== el.textContent) { el.__crt = el.textContent; el.sheet.__crd = 0; } fixSheet(el.sheet); }   // 처음 본 style은 내용 바뀐 것으로 치지 않음 (두 번 변환 방지)
    if (el.tagName === 'LINK' && el.rel === 'stylesheet') { if (el.sheet) fixSheet(el.sheet); el.addEventListener('load', function () { fixSheet(el.sheet); }); }
  }
  function fixTree(root) { fixEl(root); var all = root.querySelectorAll ? root.querySelectorAll('[style],[fill],[stroke],[stop-color],[bgcolor],iframe,style,link[rel=stylesheet]') : []; for (var i = 0; i < all.length; i++) fixEl(all[i]); }
  function run(doc) {
    if (!doc || !doc.documentElement || doc.__crDark) return; doc.__crDark = 1;
    try { doc.documentElement.style.colorScheme = 'dark'; doc.documentElement.classList.add('crdk'); } catch (e) {}
    var all = function () { for (var i = 0; i < doc.styleSheets.length; i++) fixSheet(doc.styleSheets[i]); fixTree(doc.documentElement); };
    all();
    // 2026-11-29 알림(토스트)이 밝은 상자로 뜨던 것: 어두운 따뜻한 회색 상자 + 밝은 글자로 고정 (이 스타일은 변환하지 않음)
    try { var ov = doc.createElement('style'); ov.textContent = '.toast,#toast{background:rgba(38,45,56,.97)!important;color:#f2f4f6!important;border:1px solid #2a313c!important}';
      ov.__crt = ov.textContent; (doc.head || doc.documentElement).appendChild(ov); if (ov.sheet) ov.sheet.__crd = 1; } catch (e) {}
    var busy = false, q = [];
    new MutationObserver(function (M) {
      M.forEach(function (m) {
        if (m.type === 'attributes') { if (m.attributeName === 'style' && m.target.__crs === m.target.getAttribute('style')) return; q.push(m.target); }
        else { m.addedNodes.forEach(function (n) { if (n.nodeType === 1) q.push(n); else if (n.parentNode && n.parentNode.tagName === 'STYLE') q.push(n.parentNode); }); if (m.target.tagName === 'STYLE') q.push(m.target); }
      });
      if (!busy) { busy = true; (doc.defaultView || window).requestAnimationFrame(function () { busy = false; var L = q; q = [];
        L.forEach(function (n) { if (n.tagName === 'STYLE' || !n.querySelectorAll) fixEl(n); else fixTree(n); if (n.getAttribute) n.__crs = n.getAttribute('style'); });
        for (var i = 0; i < doc.styleSheets.length; i++) fixSheet(doc.styleSheets[i]); }); }
    }).observe(doc.documentElement, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['style', 'fill', 'stroke'] });
    var mt = doc.querySelector('meta[name=theme-color]'); if (mt) mt.setAttribute('content', '#101318');
    // 2026-11-29 가계부처럼 새 버전을 받으면 문서를 통째로 다시 쓰는 앱: 문서가 바뀌면 다시 변환
    var root0 = doc.documentElement, tk = setInterval(function () { try { if (doc.documentElement && doc.documentElement !== root0) { clearInterval(tk); doc.__crDark = 0; run(doc); } } catch (e) { clearInterval(tk); } }, 700);
  }
  function hookFrame(f) {
    if (f.__crh) return; f.__crh = 1;
    var go = function () { try { var d = f.contentDocument; if (d && d.documentElement) { if (!d.defaultView.__crDarkWin) { d.defaultView.__crDarkWin = 1; } d.__crDark = 0; runFrame(d); } } catch (e) {} };
    f.addEventListener('load', go); go();
  }
  function runFrame(d) {
    // 2026-11-29 날씨 화면(study/weather)은 자체 다크 테마(html.dk)를 늘 켜고 변환은 하지 않음 (밤에만 켜지는 테마와 변환이 겹쳐 글자가 사라지던 문제)
    try { if (/\/weather\//.test(d.location.pathname)) { var keep = function () { if (d.documentElement && !d.documentElement.classList.contains('dk')) d.documentElement.classList.add('dk'); };
      keep(); if (!d.__crWx) { d.__crWx = 1; new MutationObserver(keep).observe(d.documentElement, { attributes: true, attributeFilter: ['class'] }); d.addEventListener('DOMContentLoaded', keep); }
      try { d.documentElement.style.background = '#101318'; } catch (e) {} return; } } catch (e) {}
    // 날씨 화면(study/weather)은 자기 다크모드(html.dk)가 있어서, 이미 어두우면 다시 바꾸지 않음 (2026-11-29)
    var own = function () { try { return /\/weather\//.test(d.location.pathname) && d.documentElement.classList.contains('dk'); } catch (e) { return false; } };
    try { d.__crOnce = 1; } catch (e) {}
    if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', function () { if (!own()) run(d); }); else if (!own()) run(d);
    if (own()) return;
    // 문서가 처음 그려지기 전 흰 화면 번쩍임을 줄이려고 바탕부터 어둡게
    try { d.documentElement.style.background = '#101318'; } catch (e) {}
  }
  window.crDark = run;
  document.documentElement.style.background = '#101318';
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { run(document); }); else run(document);
})();
