// Run after catalog validation. The standalone export is intentionally local.
import {readFileSync, writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
import './catalog.mjs';

const read = file => readFileSync(file,'utf8');
const rows = file => read(file).trim().split(/\r?\n/).slice(1).map(line=>line.split(','));
const images = Object.fromEntries(rows('gallery/preview-index.csv').map(([file,source]) =>
    [source,'data:image/webp;base64,'+readFileSync(file).toString('base64')]));
const records = rows('inventory.csv').map(([id,file,w,h,url,category,env,key,kind,source,hash])=>{
    assert(images[hash] && url.startsWith('https://raw.githubusercontent.com/hasucz2bu/muddlands-assets/main/'));
    return {id,file,w,h,url,category,env,key,kind,source,hash};
});
const html = read('tools/offline.html').replace('/*DATA*/',()=>
    JSON.stringify({records,images}).replaceAll('<','\\u003c'));
const out = resolve('../MUDDLANDS-Gallery.html');
writeFileSync(out,html);
console.log('Saved '+out);
