/* SPDX-License-Identifier: MIT */
/* Import locally selected files without evaluating their contents as JavaScript. */
(function (root) {
  'use strict';
  const LANGS = ['us','uk','cs'];
  const blank = () => ({us:[],uk:[],cs:[]});
  function decode(bytes) {
    const a = new Uint8Array(bytes);
    if (a[0] === 255 && a[1] === 254) return new TextDecoder('utf-16le').decode(a);
    if (a[0] === 254 && a[1] === 255) return new TextDecoder('utf-16be').decode(a);
    try { return new TextDecoder('utf-8',{fatal:true}).decode(a); }
    catch { return new TextDecoder('windows-1252').decode(a); }
  }
  function parseDat(text) {
    const row = Object.create(null);
    for (const match of text.matchAll(/(?:^|\r?\n)&?(\w+)=(.*?)(?=\r?\n&\w+=|$)/gs)) {
      row[match[1]] = match[2].trim();
    }
    return row;
  }
  function validate(input) {
    const result = blank();
    for (const lang of LANGS) {
      const seen = new Set();
      if (!Array.isArray(input?.[lang])) continue;
      for (const item of input[lang]) {
        if (!item || typeof item !== 'object' || !/^\d{1,7}$/.test(item.num) ||
          !['2003','2004'].includes(String(item.any)) || typeof item.titol !== 'string' || seen.has(String(item.num))) continue;
        let row = Object.create(null);
        for (const [key,value] of Object.entries(item)) {
          if (/^(num|titol|any|familia|cubiertos|maneraDegustar|temporada|temperatura|pers|acabatipresentacio|(?:titol|ingredients|descripcio)elaboracio\d+)$/.test(key) &&
           ['string','number'].includes(typeof value)) row[key]=String(value);
        }
        seen.add(row.num); result[lang].push(row);
      }
      result[lang].sort((a,b)=>Number(a.num)-Number(b.num));
    }
    if (!LANGS.some(lang=>result[lang].length)) throw Error('No valid 2003–2004 recipes found.');
    return result;
  }
  function parseRestored(text) {
    const match = text.trim().match(/^const\s+DATA\s*=\s*([\s\S]+?)\s*;?$/);
    if (!match) throw Error('Unrecognized restored recipes.js format.');
    return validate(JSON.parse(match[1]));
  }
  async function importFiles(files) {
    const data = blank(), photos = new Map();
    const items = Array.from(files);
    const restored = items.find(f=>/(?:^|\/)recipes\.js$/i.test(f.webkitRelativePath||f.name));
    if (restored && restored.size > 20_000_000) throw Error('Recipe index exceeds the import size limit.');
    const records = restored ? parseRestored(await restored.text()) : data;
    for (const file of items) {
      const path = file.webkitRelativePath || file.name;
      const image = path.match(/(?:^|\/)pics\/(minis|detall|completes)\/(\d+)\.jpg$/i);
      if (image && file.size <= 20_000_000) photos.set(image[1].toLowerCase()+'/'+image[2],file);
      const recipe = path.match(/(?:^|\/)data\/(us|uk|cs)\/receptes\/(\d+)\.dat$/i);
      if (!restored && recipe && file.size <= 2_000_000) {
        const row = parseDat(decode(await file.arrayBuffer()));
        if (row.num === recipe[2]) data[recipe[1].toLowerCase()].push(row);
      }
    }
    return {data:restored?records:validate(data),photos};
  }
  const api = {blank,decode,parseDat,validate,parseRestored,importFiles};
  if (typeof module !== 'undefined') module.exports=api; else root.Archive=api;
})(globalThis);
