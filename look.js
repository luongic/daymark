// Calendar styles, the sheet's color and photo, and the page background. All of it
// stays in this browser.
window.DayMarkLook = (() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const {t, bind} = DayMarkText;
  const main = document.querySelector('main');
  const lookKey = 'dau-ngay:look:v1';
  const photoFlag = 'dau-ngay:photo:v1';
  const sheetKey = 'dau-ngay:sheet:v1';
  const defaultStrength = 25;
  const darkLevel = 130; // Darker sheets than this get light text.
  const sheetColors = [
    ['#fff4d9', 'Kem'], ['#ffe6ee', 'Hồng phấn'], ['#e3f1ff', 'Xanh da trời'], ['#e1f5e7', 'Bạc hà'],
    ['#ede6ff', 'Oải hương'], ['#22304f', 'Xanh đêm'], ['#2c2d31', 'Than']
  ];
  const looks = [
    ['classic', 'Lò xo', 'Khoanh bút'],
    ['minimal', 'Tối giản', 'Chấm tròn'],
    ['notebook', 'Vở kẻ', 'Bút dạ quang'],
    ['night', 'Đêm sao', 'Vòng sáng'],
    ['pixel', 'Pixel', 'Khung vuông'],
    ['sweet', 'Ngọt ngào', 'Trái tim']
  ];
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

  const lightness = color => {
    const [r, g, b] = color.slice(1).match(/../g).map(part => parseInt(part, 16));
    return r * .299 + g * .587 + b * .114;
  };
  function readSheet() {
    let saved = null;
    try {
      saved = JSON.parse(recall(sheetKey));
    } catch {
      // The default sheet is used.
    }
    return {
      color:/^#[\da-f]{6}$/i.test(saved?.color) ? saved.color : null,
      strength:saved?.strength >= 5 && saved.strength <= 60 ? saved.strength : defaultStrength,
      photo:saved?.photo === true
    };
  }

  // Styles. "classic" is the base stylesheet, so it needs no class.
  const classFor = name => name === 'classic' ? '' : 'look look-' + name;
  let look = 'classic';
  let sheet = readSheet();
  // A chosen color decides whether the text on the sheet is light or dark.
  function syncClasses() {
    const level = sheet.color && lightness(sheet.color);
    const dark = sheet.color ? level < darkLevel : look === 'night';
    main.className = [
      classFor(look), sheet.color && 'tinted', level > 60 && level < 205 && 'mid', dark && 'dark', !dark && look === 'night' && 'light'
    ].filter(Boolean).join(' ');
    if (sheet.color) main.style.setProperty('--sheet', sheet.color);
    else main.style.removeProperty('--sheet');
  }
  function applyLook(name) {
    if (!looks.some(([id]) => id === name)) name = 'classic';
    look = name;
    syncClasses();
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
  async function preparePhoto(source, maxSide) {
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
      blob = await preparePhoto(source, 2560);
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

  // The sheet: a color, and a photo that shows faintly under the days.
  const sheetPhoto = byId('sheet-photo');
  const sheetFile = byId('sheet-file');
  const sheetColor = byId('sheet-color');
  const strength = byId('sheet-strength');
  const sheetMessage = byId('sheet-message');
  let sheetUrl = null;

  function syncSheet() {
    syncClasses();
    sheetPhoto.style.opacity = sheet.strength / 100;
    sheetColor.value = sheet.color || '#ffffff';
    strength.value = sheet.strength;
    for (const button of byId('sheet-colors').children) {
      button.setAttribute('aria-pressed', String(button.value === sheet.color));
    }
    byId('sheet-drop').hidden = byId('sheet-strength-field').hidden = !sheetUrl;
    byId('sheet-reset').disabled = !sheet.color && !sheetUrl;
  }
  const saveSheet = () => remember(sheetKey, sheet.color || sheet.photo ? JSON.stringify(sheet) : null);
  function setSheetColor(color) {
    sheet.color = color;
    saveSheet();
    syncSheet();
  }
  function showSheetPhoto(blob) {
    if (sheetUrl) URL.revokeObjectURL(sheetUrl);
    sheetUrl = blob ? URL.createObjectURL(blob) : null;
    sheetPhoto.style.backgroundImage = blob ? 'url("' + sheetUrl + '")' : '';
    syncSheet();
  }
  async function dropSheetPhoto() {
    sheet.photo = false;
    sheet.strength = defaultStrength;
    saveSheet();
    showSheetPhoto(null);
    await photoStore('readwrite', store => store.delete('sheet')).catch(() => {});
  }

  for (const [color, name] of sheetColors) {
    const button = document.createElement('button');
    button.type = 'button';
    button.value = color;
    bind(button, 'title', name);
    bind(button, 'aria-label', name);
    const swatch = document.createElement('i');
    swatch.className = 'swatch';
    swatch.style.setProperty('--color', color);
    swatch.style.color = lightness(color) < darkLevel ? 'white' : '#1e304b';
    swatch.append(byId('sheet-check').content.cloneNode(true));
    button.append(swatch);
    button.addEventListener('click', () => setSheetColor(color));
    byId('sheet-colors').append(button);
  }
  byId('open-sheet').addEventListener('click', () => {
    sheetMessage.textContent = '';
    byId('sheet-dialog').showModal();
  });
  sheetColor.addEventListener('input', () => setSheetColor(sheetColor.value));
  strength.addEventListener('input', () => {
    sheet.strength = Number(strength.value);
    saveSheet();
    syncSheet();
  });
  byId('sheet-pick').addEventListener('click', () => sheetFile.click());
  sheetFile.addEventListener('change', async () => {
    const [source] = sheetFile.files;
    sheetFile.value = '';
    if (!source) return;
    sheetMessage.textContent = '';
    let blob;
    try {
      blob = await preparePhoto(source, 1600);
    } catch {
      sheetMessage.textContent = t('Không mở được ảnh này. Hãy thử ảnh JPG, PNG hoặc WebP.');
      return;
    }
    showSheetPhoto(blob);
    try {
      const bytes = await blob.arrayBuffer();
      await photoStore('readwrite', store => store.put(bytes, 'sheet'));
      sheet.photo = true;
      saveSheet();
    } catch {
      sheetMessage.textContent = t('Trình duyệt không lưu được ảnh cho lần sau.');
    }
  });
  byId('sheet-drop').addEventListener('click', () => {
    // The button is about to disappear, so keep the keyboard position nearby.
    byId('sheet-pick').focus();
    dropSheetPhoto();
  });
  byId('sheet-reset').addEventListener('click', () => {
    byId('sheet-pick').focus();
    sheetMessage.textContent = '';
    sheet.color = null;
    dropSheetPhoto();
  });
  syncSheet();
  if (sheet.photo) {
    photoStore('readonly', store => store.get('sheet')).then(bytes => {
      if (bytes && !sheetUrl) showSheetPhoto(new Blob([bytes], {type:'image/jpeg'}));
    }, () => {});
  }

  return {
    get photoUrl() { return photoUrl; },
    get sheetPhoto() { return sheetUrl && {url:sheetUrl, strength:sheet.strength / 100}; }
  };
})();
