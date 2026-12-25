// Page background (chosen on the Owner page) and the three tabs on the home page.
(function () {
  if (!window.supabase || !SUPABASE_URL || !SUPABASE_KEY) return;
  var db = window.aanDb;
  var bucket = db.storage.from('media');
  function url(p) { return bucket.getPublicUrl(p).data.publicUrl; }
  function list(dir) {
    return bucket.list(dir, { limit: 100, sortBy: { column: 'created_at', order: 'desc' } }).then(function (r) {
      return (r.data || []).filter(function (f) { return f.id && /\.(jpe?g|png|webp|gif)$/i.test(f.name); });
    });
  }
  function layer(el) {
    el.classList.add('photo-bg');
    el.setAttribute('aria-hidden', 'true');
    document.body.prepend(el);
    document.body.classList.add('has-bg');
  }
  function image(src) {
    var d = document.createElement('div');
    d.style.backgroundImage = 'url("' + src + '")';
    layer(d);
  }
  function tabs(saved) {
    var cards = Array.from(document.querySelectorAll('#top>section .col'));
    if (cards.length !== 3) return;
    var panel = document.createElement('div');
    panel.className = 'tab-panel';
    panel.hidden = true;
    cards[0].parentNode.after(panel);
    var current = -1;
    cards.forEach(function (card, i) {
      var t = saved[i] || {};
      if (t.title) card.querySelector('h3').textContent = t.title;
      if (t.text) card.querySelector('p').textContent = t.text;
      card.classList.add('tab');
      list('tabs/' + i).then(function (files) {
        if (!files.length) return;
        card.style.setProperty('--cover', 'url("' + url('tabs/' + i + '/' + files[0].name) + '")');
        card.classList.add('covered');
      });
      card.tabIndex = 0;
      card.setAttribute('role', 'button');
      card.setAttribute('aria-expanded', 'false');
      function toggle() {
        current = current === i ? -1 : i;
        cards.forEach(function (c, n) { c.setAttribute('aria-expanded', String(n === current)); });
        panel.hidden = current < 0;
        panel.textContent = '';
        if (current < 0) return;
        list('tabs/' + i).then(function (files) {
          if (current !== i) return;
          panel.textContent = files.length ? '' : 'Photos coming soon.';
          files.forEach(function (f) {
            var img = document.createElement('img');
            img.src = url('tabs/' + i + '/' + f.name);
            img.alt = card.querySelector('h3').textContent;
            panel.appendChild(img);
          });
        });
      }
      card.onclick = toggle;
      card.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); } };
    });
  }
  db.from('profile').select('data').eq('id', 1).maybeSingle().then(function (r) {
    var d = (r.data && r.data.data) || {};
    if (document.body.classList.contains('home')) {
      tabs(d.tabs || []);
      var next = (d.plans || '').split('\n').filter(function (l) { return l.trim(); })[0];
      if (next) {
        var p = document.createElement('p');
        p.className = 'next-stop';
        p.textContent = 'Next on my list: ' + next.trim();
        document.querySelector('.home .mesh>section>div').appendChild(p);
      }
    }
    if (d.bgMode === 'none') return;
    if (d.bgMode === 'live' && d.live) {
      var v = document.createElement('video');
      v.muted = v.loop = v.playsInline = true;
      v.autoplay = !matchMedia('(prefers-reduced-motion: reduce)').matches;
      v.src = d.live;
      layer(v);
      document.body.classList.add('custom-bg');
    } else if (d.bgMode === 'wallpaper' && d.wallpaper) {
      image(d.wallpaper);
      document.body.classList.add('custom-bg');
    } else {
      list('').then(function (p) {
        if (p.length) image(url(p[Math.floor(Math.random() * Math.min(8, p.length))].name));
      });
    }
  });
})();
