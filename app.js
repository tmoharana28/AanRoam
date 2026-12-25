// Shared by every page: one Supabase connection, theme memory and small, cacheable uploads.
(function () {
  window.aanDb = (window.supabase && SUPABASE_URL && SUPABASE_KEY) ? window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY) : null;
  var box = document.getElementById('theme');
  if (box) box.addEventListener('change', function () {
    try { localStorage.setItem('aan-theme', box.checked ? 'dark' : 'light'); } catch (e) {}
  });
  // Large photos are resized to at most 1920px before upload.
  async function shrink(file) {
    if (!/^image\/(jpeg|png|webp)$/.test(file.type) || file.size < 400000) return file;
    try {
      var img = await createImageBitmap(file, { imageOrientation: 'from-image' });
      var k = Math.min(1, 1920 / Math.max(img.width, img.height)), c = document.createElement('canvas');
      c.width = Math.round(img.width * k);
      c.height = Math.round(img.height * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      var out = await new Promise(function (ok) { c.toBlob(ok, 'image/webp', 0.82); });
      return out && out.size < file.size ? out : file;
    } catch (e) { return file; }
  }
  window.aanUpload = async function (path, file) {
    return window.aanDb.storage.from('media').upload(path, await shrink(file), { cacheControl: '31536000' });
  };
})();
