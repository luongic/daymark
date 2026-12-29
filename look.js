// Calendar styles and the custom background. Both stay in this browser.
window.DayMarkLook = (() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const {t, bind} = DayMarkText;
  const main = document.querySelector('main');
  const lookKey = 'dau-ngay:look:v1';
  const photoFlag = 'dau-ngay:photo:v1';
  const looks = [
    ['classic', 'Lò xo', 'Khoanh bút'],
    ['minimal', 'Tối giản', 'Chấm tròn'],
    ['notebook', 'Vở kẻ', 'Bút dạ quang'],
    ['night', 'Đêm sao', 'Vòng sáng'],
    ['pixel', 'Pixel', 'Khung vuông'],
    ['sweet', 'Ngọt ngào', 'Trái tim']
  ];
  const maxSide = 2560;
  const message = byId('look-message');
  const file = byId('photo-file');
  let photoUrl = null;
  let messageTimer;

  const remember = (key, value) => {
    try {
      if (value === null) localStorage.removeItem(key);
      else localStorage.setItem(key, value);
    } catch {
      // The choice still applies until the page is reloaded.
    }
  };
  const recall = key => {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  };

  function say(text) {
    clearTimeout(messageTimer);
    message.textContent = text;
    messageTimer = setTimeout(() => { message.textContent = ''; }, 5000);
  }

  // Styles. "classic" is the base stylesheet, so it needs no class.
  const classFor = name => name === 'classic' ? '' : 'look look-' + name;
  function applyLook(name) {
    if (!looks.some(([id]) => id === name)) name = 'classic';
    main.className = classFor(name);
    byId('look-reset').disabled = name === 'classic';
    for (const button of byId('look-list').children) {
      button.setAttribute('aria-pressed', String(button.dataset.look === name));
    }
  }
  for (const [name, title, marker] of looks) {
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.look = name;
    const sample = byId('look-sample').content.firstElementChild.cloneNode(true);
    sample.className += ' ' + classFor(name);
    const text = document.createElement('strong');
    bind(text, null, title);
    const detail = document.createElement('small');
    bind(detail, null, marker);
    button.append(sample, text, detail);
    button.addEventListener('click', () => {
      applyLook(name);
      remember(lookKey, name);
    });
    byId('look-list').append(button);
  }
  applyLook(recall(lookKey));
  byId('look-reset').addEventListener('click', () => {
    applyLook('classic');
    remember(lookKey, null);
  });
  window.addEventListener('storage', event => {
    if (event.key === lookKey) applyLook(event.newValue);
  });
  byId('open-looks').addEventListener('click', () => byId('looks').showModal());

  // The photo is kept in IndexedDB because localStorage is too small. It is stored
  // as raw JPEG bytes: Safari cannot always store a Blob there.
  function photoStore(mode, run) {
    return new Promise((resolve, reject) => {
      const open = indexedDB.open('daymark', 1);
      open.onupgradeneeded = () => open.result.createObjectStore('files');
      open.onerror = () => reject(open.error);
      open.onsuccess = () => {
        const db = open.result;
        const transaction = db.transaction('files', mode);
        const request = run(transaction.objectStore('files'));
        transaction.oncomplete = () => { db.close(); resolve(request.result); };
        transaction.onerror = transaction.onabort = () => { db.close(); reject(transaction.error); };
      };
    });
  }

  function showPhoto(blob) {
    if (photoUrl) URL.revokeObjectURL(photoUrl);
    photoUrl = blob ? URL.createObjectURL(blob) : null;
    document.body.classList.toggle('photo', !!blob);
    if (blob) document.body.style.setProperty('--photo', 'url("' + photoUrl + '")');
    else document.body.style.removeProperty('--photo');
  }

  // Redrawing shrinks large photos and drops metadata such as the location.
  async function preparePhoto(source) {
    const url = URL.createObjectURL(source);
    try {
      const image = new Image();
      image.src = url;
      await image.decode();
      const width = image.naturalWidth || 1600;
      const height = image.naturalHeight || 1000;
      const scale = Math.min(1, maxSide / Math.max(width, height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(width * scale));
      canvas.height = Math.max(1, Math.round(height * scale));
      const context = canvas.getContext('2d');
      context.fillStyle = '#fff';
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      return await new Promise((resolve, reject) => {
        canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('Cannot encode photo')), 'image/jpeg', .87);
      });
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  byId('open-photo').addEventListener('click', () => {
    byId('photo-reset').disabled = !photoUrl;
    byId('photo').showModal();
  });
  byId('photo-change').addEventListener('click', () => file.click());
  file.addEventListener('change', async () => {
    const [source] = file.files;
    file.value = '';
    if (!source) return;
    byId('photo').close();
    let blob;
    try {
      blob = await preparePhoto(source);
    } catch {
      say(t('Không mở được ảnh này. Hãy thử ảnh JPG, PNG hoặc WebP.'));
      return;
    }
    showPhoto(blob);
    try {
      const bytes = await blob.arrayBuffer();
      await photoStore('readwrite', store => store.put(bytes, 'photo'));
      remember(photoFlag, '1');
      say(t('Đã đổi ảnh nền.'));
    } catch {
      say(t('Đã đổi ảnh nền, nhưng trình duyệt không lưu được cho lần sau.'));
    }
  });
  byId('photo-reset').addEventListener('click', async () => {
    byId('photo').close();
    showPhoto(null);
    remember(photoFlag, null);
    say(t('Đã dùng lại nền mặc định.'));
    await photoStore('readwrite', store => store.delete('photo')).catch(() => {});
  });

  if (recall(photoFlag)) {
    // Hide the default scenery at once so it does not flash before the photo.
    document.body.classList.add('photo');
    photoStore('readonly', store => store.get('photo')).then(bytes => {
      if (!photoUrl) showPhoto(bytes ? new Blob([bytes], {type:'image/jpeg'}) : null);
    }, () => showPhoto(null));
  }

  return {get photoUrl() { return photoUrl; }};
})();
