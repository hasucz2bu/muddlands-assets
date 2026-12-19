// Run from the repository root with Node.js 22+ (no dependencies).
import {readFileSync, writeFileSync, readdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {posix as path} from 'node:path';
import assert from 'node:assert/strict';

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
for (const [index,env] of packs.entries()) {
    const dir = 'environments/'+env+'/';
    const list = [];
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
        list.push({rel,cat,key,w,h,url});
    }
    assert.equal(list.length,51,env);
    const title = names[index];
    const lines = ['[All packs](../README.md) / [Inventory](../../inventory.csv)','',
        '# '+title+' Server','',
        '[!['+title+' header](rust/header.png)]('+base+dir+'rust/header.png)','',
        '51 PNGs. Use the **Raw** links when an application requires a direct image URL.','',
        collections.map(cat=>'['+cat+']('+cat+'/)').join(' · '),''];
    for (const cat of collections) {
        lines.push('## '+cat[0].toUpperCase()+cat.slice(1),'','Artwork | Pixels | Download','---|---:|---');
        for (const item of list.filter(x=>x.cat===cat)) {
            lines.push('['+item.key.replaceAll('-',' ')+']('+item.rel+') | '+item.w+' × '+item.h+' | [Raw]('+item.url+')');
        }
        lines.push('');
    }
    outputs.set(dir+'README.md',lines.join('\n'));
}
for (const file of files) {
    if (/\.(png|jpe?g)$/i.test(file) && !file.startsWith('tools/labels/')) assert(hashes.has(file),file);
}
const header='number,path,width,height,raw_url,collection,environment,asset_key,kind,source_id,sha256';
outputs.set('inventory.csv',[header,...rows.map(row=>row.join(','))].join('\n')+'\n');
for (const [file,content] of outputs) {
    if (process.argv.includes('--write')) writeFileSync(file,content);
    else assert(read(file)===content,'Stale output: '+file);
}
let links=0;
for (const doc of files) {
    if (!doc.endsWith('.md')) continue;
    for (const [,link] of read(doc).matchAll(/\]\(([^)]+)\)/g)) {
        if (link.startsWith(base)) assert(hashes.has(link.slice(base.length)),link);
        else if (!link.startsWith('https://')) {
            const target=path.join(path.dirname(doc),link);
            assert(link.endsWith('/') ? folders.has(target.slice(0,-1)) : files.has(target),doc+' -> '+target);
        }
        links++;
    }
}
console.log('Validated '+rows.length+' image paths, '+links+' links and '+packs.length+' packs.');
