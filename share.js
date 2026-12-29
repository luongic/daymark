// Packs a calendar snapshot into the part of a link after "#", and reads it back.
// Browsers never send that part to the server. Links are untrusted input, so
// decode() rebuilds the snapshot from checked values only.
window.DayMarkShare = (() => {
  'use strict';
  const prefix = '#share=';
  const maxBytes = 2_000_000;

  const isDate = value => {
    if (!/^[1-9]\d{3}-\d\d-\d\d$/.test(value)) return false;
    const date = new Date(value + 'T00:00:00Z');
    return !isNaN(date) && date.toISOString().startsWith(value);
  };

  async function read(stream) {
    const reader = stream.getReader();
    const chunks = [];
    let size = 0;
    for (;;) {
      const {done, value} = await reader.read();
      if (done) break;
      size += value.length;
      if (size > maxBytes) {
        reader.cancel().catch(() => {});
        throw new RangeError('Shared calendar is too large');
      }
      chunks.push(value);
    }
    const bytes = new Uint8Array(size);
    let offset = 0;
    for (const chunk of chunks) {
      bytes.set(chunk, offset);
      offset += chunk.length;
    }
    return bytes;
  }
  const pipe = (bytes, transform) => read(new Blob([bytes]).stream().pipeThrough(transform));

  function toBase64(bytes) {
    let text = '';
    for (const byte of bytes) text += String.fromCharCode(byte);
    return btoa(text).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '');
  }
  function fromBase64(text) {
    return Uint8Array.from(atob(text.replaceAll('-', '+').replaceAll('_', '/')), c => c.charCodeAt(0));
  }

  // snapshot: {month:'2026-12', tags:[{id,color,label}], marks:{date:[id]}, notes:{date:[text]}}
  async function encode({month, tags, marks, notes}) {
    const position = new Map(tags.map((tag, index) => [tag.id, index]));
    const d = {};
    for (const [date, ids] of Object.entries(marks)) d[date] = ids.map(id => position.get(id));
    const json = JSON.stringify({v:1, m:month, t:tags.map(tag => [tag.color, tag.label]), d, n:notes});
    const bytes = new TextEncoder().encode(json);
    // "z" is compressed; "j" is plain JSON for browsers without CompressionStream.
    if (typeof CompressionStream === 'undefined') return prefix + 'j.' + toBase64(bytes);
    return prefix + 'z.' + toBase64(await pipe(bytes, new CompressionStream('deflate-raw')));
  }

  async function decode(hash) {
    const [, kind, body] = /^#share=([zj])\.([\w-]+)$/.exec(hash) || [];
    if (!body || body.length > maxBytes) throw new TypeError('Not a shared calendar');
    let bytes = fromBase64(body);
    if (kind === 'z') bytes = await pipe(bytes, new DecompressionStream('deflate-raw'));
    const data = JSON.parse(new TextDecoder('utf-8', {fatal:true}).decode(bytes));
    if (data?.v !== 1 || !Array.isArray(data.t) || !isDate(data.m + '-01')) throw new TypeError('Unknown format');

    const tags = data.t.map((tag, index) => {
      const [color, label] = Array.isArray(tag) ? tag : [];
      if (typeof color !== 'string' || !/^#[\da-f]{6}$/i.test(color)) throw new TypeError('Invalid color');
      return {id:'shared-' + index, color, label:typeof label === 'string' ? label : ''};
    });
    const marks = {};
    for (const [date, list] of Object.entries(data.d || {})) {
      if (!isDate(date) || !Array.isArray(list)) continue;
      const ids = [...new Set(list)].filter(i => Number.isInteger(i) && tags[i]).map(i => tags[i].id);
      if (ids.length) marks[date] = ids;
    }
    const notes = {};
    for (const [date, list] of Object.entries(data.n || {})) {
      if (!isDate(date) || !Array.isArray(list)) continue;
      const texts = list.filter(text => typeof text === 'string' && text.trim());
      if (texts.length) notes[date] = texts;
    }
    return {month:data.m, tags, marks, notes};
  }

  return {prefix, encode, decode};
})();
