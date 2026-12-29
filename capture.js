// Draws the calendar, framed closely, into a PNG and copies it. The page is cloned into an SVG image
// with its styles and fonts embedded, so no library is needed. Safari loses the
// background and misplaces box shadows in such images, so those go on the canvas.
(() => {
  'use strict';
  const {t} = DayMarkText;
  const button = document.getElementById('capture');
  const message = document.getElementById('capture-message');
  const svgNS = 'http://www.w3.org/2000/svg';
  let styles;
  let messageTimer;

  async function load(url) {
    const response = await fetch(url);
    if (!response.ok) throw new Error('Cannot load ' + url);
    return response;
  }
  async function dataUrl(url) {
    const blob = await (await load(url)).blob();
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(blob);
    });
  }
  async function readStyles() {
    const sheets = [...document.querySelectorAll('link[rel="stylesheet"]')];
    let css = (await Promise.all(sheets.map(async link => (await load(link.href)).text()))).join('\n');
    css = css.replaceAll("url('./meadow.webp')", 'none');
    const files = [...new Set(Array.from(css.matchAll(/url\('([^']+)'\)/g), match => match[1]))];
    const embedded = await Promise.all(files.map(file => dataUrl(new URL(file, document.baseURI))));
    files.forEach((file, i) => { css = css.replaceAll("url('" + file + "')", "url('" + embedded[i] + "')"); });
    return css + '\n:root{background:none}body::before{display:none}*,*::before,*::after{animation:none!important;transition:none!important;box-shadow:none!important}';
  }

  async function drawBackdrop(context, width, height) {
    const photo = window.DayMarkLook?.photoUrl;
    const scenery = new Image();
    scenery.src = photo || './meadow.webp';
    await scenery.decode();
    const zoom = Math.max(width / scenery.naturalWidth, height / scenery.naturalHeight);
    const w = scenery.naturalWidth * zoom;
    const h = scenery.naturalHeight * zoom;
    // Like the page: photos are centered, and a tall meadow shows the flowers on the left.
    const x = photo || width > height ? (width - w) / 2 : 0;
    context.drawImage(scenery, x, photo ? (height - h) / 2 : height - h, w, h);
  }

  // Same values as the .calendar box-shadow: offset, blur, spread, color.
  function drawCardShadow(context, scale, box) {
    const radius = parseFloat(getComputedStyle(document.querySelector('.calendar')).borderTopLeftRadius);
    for (const [offset, blur, spread, color] of [[25, 45, -11, '#12375442'], [10, 20, -6, '#2640642b']]) {
      context.save();
      // Canvas shadows ignore the scale, unlike shapes.
      context.shadowColor = color;
      context.shadowBlur = blur * scale;
      context.shadowOffsetY = offset * scale;
      context.fillStyle = '#fff';
      context.beginPath();
      context.roundRect(box.left - spread, box.top - spread, box.width + 2 * spread, box.height + 2 * spread, radius);
      context.fill();
      context.restore();
    }
  }

  function pageImage(css, width, height, fullHeight, top, layer) {
    const svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('width', width);
    svg.setAttribute('height', height);
    svg.style.fontSize = getComputedStyle(document.documentElement).fontSize;
    const style = document.createElementNS(svgNS, 'style');
    style.textContent = css;
    const frame = document.createElementNS(svgNS, 'foreignObject');
    for (const [name, value] of Object.entries({x:0, y:-top, width, height:fullHeight})) frame.setAttribute(name, value);
    const body = document.createElement('body');
    body.className = document.body.className + ' capturing ' + layer;
    body.style.height = fullHeight + 'px';
    body.append(document.querySelector('main').cloneNode(true), document.querySelector('.symbols').cloneNode(true));
    frame.append(body);
    svg.append(style, frame);
    const image = new Image();
    image.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(svg));
    return image.decode().then(() => image);
  }

  async function drawSheetPhoto(context, {url, strength}, box) {
    const photo = new Image();
    photo.src = url;
    await photo.decode();
    const zoom = Math.max(box.width / photo.naturalWidth, box.height / photo.naturalHeight);
    const w = photo.naturalWidth * zoom;
    const h = photo.naturalHeight * zoom;
    const radius = parseFloat(getComputedStyle(document.querySelector('.calendar')).borderTopLeftRadius);
    context.save();
    context.beginPath();
    context.roundRect(box.left, box.top, box.width, box.height, radius);
    context.clip();
    context.globalAlpha = strength;
    context.drawImage(photo, box.left + (box.width - w) / 2, box.top + (box.height - h) / 2, w, h);
    context.restore();
  }

  async function drawWatermark(context, scale, width, height) {
    const font = '700 13px Nunito';
    await document.fonts.load(font).catch(() => {});
    context.save();
    context.font = font + ', "Segoe UI", sans-serif';
    context.textAlign = 'center';
    context.textBaseline = 'alphabetic';
    context.shadowColor = '#12304d80';
    context.shadowBlur = 3 * scale;
    context.fillStyle = '#ffffffb8';
    context.fillText('DayMark by luongic', width / 2, height - 14);
    context.restore();
  }

  // Measures the calendar as it looks without its controls. The class is removed
  // before the browser paints, so nothing flickers on the page.
  function measure() {
    const {scrollX, scrollY} = window;
    document.body.classList.add('capturing');
    const page = document.querySelector('main').getBoundingClientRect();
    const card = document.querySelector('.calendar').getBoundingClientRect();
    document.body.classList.remove('capturing');
    window.scrollTo(scrollX, scrollY);
    return {
      pageHeight:page.height,
      box:{left:card.left - page.left, top:card.top - page.top, width:card.width, height:card.height}
    };
  }

  async function capture() {
    styles ??= readStyles().catch(error => { styles = null; throw error; });
    const css = await styles;
    const width = document.documentElement.clientWidth;
    const height = window.innerHeight;
    const {pageHeight, box} = measure();
    const fullHeight = Math.max(height, Math.ceil(pageHeight));
    // The frame follows the calendar, so a wide window adds no empty scenery.
    const marginY = Math.round(box.width * .19);
    const marginX = box.width < 600 ? Math.round(box.width * .07) : marginY;
    const frame = {
      left:Math.round(box.left) - marginX, top:Math.round(box.top) - marginY,
      width:Math.round(box.width) + 2 * marginX, height:Math.round(box.height) + 2 * marginY
    };
    const scale = 2;
    const canvas = document.createElement('canvas');
    canvas.width = frame.width * scale;
    canvas.height = frame.height * scale;
    const context = canvas.getContext('2d');
    context.scale(scale, scale);
    await drawBackdrop(context, frame.width, frame.height);
    context.save();
    context.translate(-frame.left, -frame.top);
    drawCardShadow(context, scale, box);
    // Each slice keeps the window's size so that media queries and svh still match.
    async function drawPage(layer) {
      for (let top = 0; top < fullHeight; top += height) {
        const image = await pageImage(css, width, height, fullHeight, top, layer);
        context.drawImage(image, 0, top, width, height);
      }
    }
    const sheetPhoto = window.DayMarkLook?.sheetPhoto;
    if (sheetPhoto) {
      await drawPage('capture-paper');
      await drawSheetPhoto(context, sheetPhoto, box);
      await drawPage('capture-ink');
    } else await drawPage('');
    context.restore();
    await drawWatermark(context, scale, frame.width, frame.height);
    return new Promise((resolve, reject) => {
      canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('Cannot create PNG')), 'image/png');
    });
  }

  function say(text) {
    clearTimeout(messageTimer);
    message.textContent = text;
    messageTimer = setTimeout(() => { message.textContent = ''; }, 5000);
  }

  button.addEventListener('click', async () => {
    if (button.disabled) return;
    button.disabled = true;
    const picture = capture();
    try {
      // Safari only accepts a clipboard write started directly by the click.
      await navigator.clipboard.write([new ClipboardItem({'image/png':picture})]);
      say(t('Đã chép ảnh. Hãy dán vào nơi bạn muốn chia sẻ.'));
    } catch {
      try {
        const link = document.createElement('a');
        link.href = URL.createObjectURL(await picture);
        link.download = 'daymark.png';
        link.click();
        setTimeout(() => URL.revokeObjectURL(link.href), 60000);
        say(t('Trình duyệt không cho chép ảnh nên ảnh được tải xuống.'));
      } catch {
        say(t('Không chụp được ảnh. Hãy tải lại trang rồi thử lại.'));
      }
    } finally {
      button.disabled = false;
    }
  });
})();
