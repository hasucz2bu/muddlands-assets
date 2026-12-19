import {execFileSync} from 'node:child_process';
import {readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';

const folder = 'gallery/thumbs';
const manifest = 'gallery/preview-index.csv';
const hash = data => createHash('sha256').update(data).digest('hex');

// Each distinct original gets one preview. Production and the master library share files.
export function previews(rows, write) {
    const thumbs = new Map(), unique = new Map(), lines = [];
    const known = new Set(existsSync(manifest) ?
        readFileSync(manifest,'utf8').split(/\r?\n/) : []);
    if (write) mkdirSync(folder, {recursive:true});
    for (const [id,file,,,,,,,,,digest] of rows) {
        if (!unique.has(digest)) {
            const target = folder+'/'+String(id).padStart(3,'0')+'.webp';
            let data = existsSync(target) ? readFileSync(target) : null;
            if (write && (!data || !known.has([target,digest,hash(data)].join(',')))) {
                assert(/^[A-Za-z0-9][A-Za-z0-9_./-]*\.(png|jpg)$/.test(file) && !file.includes('..'),file);
                execFileSync('magick',[file,'-colorspace','sRGB','-thumbnail','480x270>',
                    '-background','#101d2b','-alpha','remove','-alpha','off',
                    '-gravity','center','-extent','480x270','-strip','-quality','85',target],
                    {stdio:'inherit'});
                data = readFileSync(target);
            }
            assert(data && data.toString('ascii',8,16)==='WEBPVP8 ',target);
            assert.equal(data.readUInt16LE(26)&16383,480,target);
            assert.equal(data.readUInt16LE(28)&16383,270,target);
            const line = [target,digest,hash(data)].join(',');
            if (!write) assert(known.has(line),'Stale preview: '+file);
            unique.set(digest,target);
            lines.push(line);
        }
        thumbs.set(file,unique.get(digest));
    }
    const expected = ['thumbnail,source_sha256,thumbnail_sha256',...lines].join('\n')+'\n';
    if (write) writeFileSync(manifest,expected);
    else assert(readFileSync(manifest,'utf8').replaceAll('\r\n','\n')===expected,'Preview index mismatch');
    const extras = readdirSync(folder).filter(f=>!lines.some(l=>l.startsWith(folder+'/'+f+',')));
    assert(!extras.length,'Unreferenced thumbnails: '+extras.join(', '));
    console.log(unique.size+' unique thumbnails for '+thumbs.size+' assets.');
    return thumbs;
}
