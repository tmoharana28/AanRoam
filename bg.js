// One of the 8 newest gallery photos behind the page, a random pick on each visit.
(function () {
  if (!window.supabase || !SUPABASE_URL || !SUPABASE_KEY) return;
  var bucket = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY).storage.from('media');
  bucket.list('', { limit: 100, sortBy: { column: 'created_at', order: 'desc' } }).then(function (r) {
    if (r.error) return;
    var photos = r.data.filter(function (f) { return f.id && /\.(jpe?g|png|webp|gif)$/i.test(f.name); }).slice(0, 8);
    if (!photos.length) return;
    var pick = photos[Math.floor(Math.random() * photos.length)];
    var layer = document.createElement('div');
    layer.className = 'photo-bg';
    layer.setAttribute('aria-hidden', 'true');
    layer.style.setProperty('--photo', 'url("' + bucket.getPublicUrl(pick.name).data.publicUrl + '")');
    document.body.prepend(layer);
    document.body.classList.add('has-bg');
  });
})();
