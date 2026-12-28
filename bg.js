(function () {
  var themes = ['Bubbles', 'Stars', 'Snow', 'Fireflies', 'Off'];
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var theme = 'Off';
  var canvas = document.createElement('canvas'), ctx = canvas.getContext('2d');
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText = 'position:fixed;left:0;top:0;width:100%;height:100%;z-index:-1;pointer-events:none';
  var root = document.getElementById('top') || document.body;
  var css = document.createElement('style');
  css.textContent = '#top{position:relative;isolation:isolate;min-height:100vh;background:var(--mesh),var(--bg)!important}#top .mesh,#top section{background:transparent!important}';
  document.head.appendChild(css);
  root.appendChild(canvas);
  var w, h, dots = [], frame;
  function size() { w = canvas.width = window.innerWidth; h = canvas.height = window.innerHeight; }
  function make() {
    var n = Math.min(90, Math.round(w / 14));
    if (theme === 'Bubbles' || theme === 'Fireflies') n = Math.round(n / 2);
    dots = [];
    for (var i = 0; i < n; i++) dots.push({ x: Math.random() * w, y: Math.random() * h, s: Math.random(), p: Math.random() * 6.3 });
  }
  function draw(time) {
    var t = time / 1000;
    ctx.clearRect(0, 0, w, h);
    dots.forEach(function (d) {
      var r, color, alpha = .55;
      if (theme === 'Bubbles') {
        d.y -= .3 + d.s * .6; d.x += Math.sin(t + d.p) * .3;
        r = 6 + d.s * 22; color = '#8F7CFF'; alpha = .18;
      } else if (theme === 'Stars') {
        d.x += .05 + d.s * .1;
        r = .8 + d.s * 1.8; color = '#7C8CFF'; alpha = .25 + .6 * Math.abs(Math.sin(t * (.5 + d.s) + d.p));
      } else if (theme === 'Snow') {
        d.y += .4 + d.s; d.x += Math.sin(t + d.p) * .4;
        r = 1.5 + d.s * 3; color = '#8FB8E8';
      } else {
        d.x += Math.sin(t * .6 + d.p) * .8; d.y += Math.cos(t * .5 + d.p * 2) * .6;
        r = 2 + d.s * 2.5; color = '#E8A317'; alpha = .2 + .7 * Math.abs(Math.sin(t + d.p));
      }
      if (d.y < -30) d.y = h + 30;
      if (d.y > h + 30) d.y = -30;
      if (d.x < -30) d.x = w + 30;
      if (d.x > w + 30) d.x = -30;
      ctx.globalAlpha = alpha;
      ctx.fillStyle = color;
      ctx.shadowColor = color;
      ctx.shadowBlur = theme === 'Fireflies' ? 14 : 0;
      ctx.beginPath();
      ctx.arc(d.x, d.y, r, 0, Math.PI * 2);
      ctx.fill();
    });
    frame = requestAnimationFrame(draw);
  }
  function start() {
    cancelAnimationFrame(frame);
    ctx.clearRect(0, 0, w, h);
    if (theme === 'Off') return;
    make();
    frame = requestAnimationFrame(draw);
  }
  // The owner chooses the theme; everyone else only sees it
  window.setBackground = function (name) {
    theme = still ? 'Off' : (themes.indexOf(name) >= 0 ? name : 'Bubbles');
    start();
  };
  window.addEventListener('resize', function () { var old = w; size(); if (old !== w) start(); });
  size();
  if (!SUPABASE_URL || !SUPABASE_KEY) { window.setBackground(); return; }
  fetch(SUPABASE_URL + '/rest/v1/profile?id=eq.1&select=data', { headers: { apikey: SUPABASE_KEY } })
    .then(function (r) { return r.ok ? r.json() : []; })
    .then(function (rows) { window.setBackground(rows[0] && rows[0].data.background); })
    .catch(function () { window.setBackground(); });
})();
