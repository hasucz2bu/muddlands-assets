// Run from the repository root with Node.js 22+ (no dependencies).
import {readFileSync, writeFileSync, readdirSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {posix as path} from 'node:path';
import assert from 'node:assert/strict';

import {galleries} from './gallery.mjs';

const base = 'https://raw.githubusercontent.com/hasucz2bu/muddlands-assets/main/';
const packs = ['production', 'staging', 'ferrite', 'aux01', 'dev'];
const names = ['Production', 'Staging', 'Ferrite', 'Aux', 'Dev'];
const collections = ['branding','rust','plugins','discord','announcements','radio','purge','misc'];
const read = file => readFileSync(file,'utf8').replaceAll('\r\n','\n');
const outputs = new Map();
const files = new Set(), folders = new Set(), variants = new Set();
function walk(dir) {
    folders.add(dir);
    for (const entry of readdirSync(dir,{withFileTypes:true})) {
        if (entry.name.startsWith('.')) continue;
        const child = path.join(dir, entry.name);
        if (entry.isDirectory()) walk(child);
        else files.add(child);
    }
}

walk('.');
const sources = read('inventory.csv').trimEnd().split('\n').slice(1,62).map(line=>line.split(',').slice(0,8));
const rows = [], hashes = new Map(), seen = new Set();
function add(fields,kind,sourceId) {
    const [id,file,w,h,url] = fields;
    assert.equal(+id,rows.length+1);
    assert(files.has(file) && !seen.has(file.toLowerCase()),file);
    seen.add(file.toLowerCase());
    assert.equal(url,base+file);
    const bytes = readFileSync(file);
    if (file.endsWith('.png')) {
        assert.equal(bytes.subarray(0,8).toString('hex'),'89504e470d0a1a0a',file);
        assert.equal(bytes.readUInt32BE(16),+w,file);
        assert.equal(bytes.readUInt32BE(20),+h,file);
    }
    const hash = createHash('sha256').update(bytes).digest('hex');
    hashes.set(file,hash);
    rows.push([...fields,kind,sourceId,hash]);
    return hash;
}
for (const row of sources) add(row,row[5]==='archive'?'archive':'source',row[0]);
for (const env of packs) {
    const dir = 'environments/'+env+'/';
    let count = 0;
    for (const [id,src,w,h,,cat,scope,key] of sources) {
        if (cat==='archive' || (scope!=='shared' && scope!==env)) continue;
        assert(collections.includes(cat) && /^[a-z0-9]+(-[a-z0-9]+)*$/.test(key),key);
        const rel = cat+'/'+key+'.png';
        const file = dir+rel;
        const url = base+file;
        const hash = add([rows.length+1,file,w,h,url,cat,env,key],'pack',id);
        assert.equal(hash===hashes.get(src),env==='production'||scope===env,file);
        assert(!variants.has(rel+':'+hash),'Repeated environment artwork: '+rel);
        variants.add(rel+':'+hash);
        count++;
    }
    assert.equal(count,51,env);
}
// Append derived icons after the original 316 entries so existing IDs never shift.
const icons = new Set();
for (const env of packs) {
    const dir = 'environments/'+env+'/';
    const production = env==='production';
    const source = dir+'branding/'+(production?'logo':'icon')+'.png';
    const file = dir+'rust/server-icon.png';
    const master = rows.find(row=>row[1]===source);
    assert(master,source);
    if (process.argv.includes('--write')) {
        // Leave clearance around the shield and the compact labels for the circular UI.
        execFileSync('magick',[source,'-colorspace','sRGB','-resize',production?'202x202':'248x248',
            '-background','none','-gravity','center','-extent','256x256','-strip','PNG32:'+file],
            {stdio:'inherit'});
        files.add(file);
    }
    const digest = add([rows.length+1,file,256,256,base+file,'rust',env,'server-icon'],'pack',master[0]);
    assert(!icons.has(digest),'Duplicate server icon: '+env);
    icons.add(digest);
}
for (const file of files) {
    if (/\.(png|jpe?g)$/i.test(file) && !file.startsWith('tools/labels/')) assert(hashes.has(file),file);
}
galleries(rows,outputs,packs,names,collections,process.argv.includes('--write'));
const header='number,path,width,height,raw_url,collection,environment,asset_key,kind,source_id,sha256';
outputs.set('inventory.csv',[header,...rows.map(row=>row.join(','))].join('\n')+'\n');
for (const [file,content] of outputs) {
    if (process.argv.includes('--write')) {
        if (!files.has(file) || read(file)!==content) writeFileSync(file,content);
        files.add(file);
    }
    else assert(read(file)===content,'Stale output: '+file);
}
if (process.argv.includes('--write')) walk('.');
let links=0;
for (const doc of files) {
    if (!doc.endsWith('.md')) continue;
    for (const [,link] of read(doc).matchAll(/\]\(([^)]+)\)/g)) {
        if (link.startsWith('#')) {
            assert(read(doc).toLowerCase().split('\n').includes('## '+link.slice(1).replaceAll('-',' ')),doc+' -> '+link);
        } else if (link.startsWith(base)) assert(hashes.has(link.slice(base.length)),link);
        else if (!link.startsWith('https://')) {
            const target=path.join(path.dirname(doc),link);
            assert(link.endsWith('/') ? folders.has(target.slice(0,-1)) : files.has(target),doc+' -> '+target);
        }
        links++;
    }
}
console.log('Validated '+rows.length+' image paths, '+links+' links and '+packs.length+' packs.');
