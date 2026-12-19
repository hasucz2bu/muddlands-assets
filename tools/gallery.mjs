import {posix as path} from 'node:path';
import {previews} from './previews.mjs';

const labels = {
    1:'Alternate shield', 2:'Survivor mascot', 3:'Wide banner', 4:'Round ML icon',
    5:'Shield logo', 6:'Radio mark', 8:'Legacy browser header', 10:'HUD logo',
    46:'Original contact sheet', 50:'Rust admin mascot', 51:'Mudds Radio banner',
    52:'Purge header', 54:'24 hours before Purge', 55:'1 hour before Purge',
    57:'Production header', 58:'Staging header', 59:'Ferrite header', 60:'Aux header', 61:'Dev header'
};
const title = key => key[0].toUpperCase()+key.slice(1).replaceAll('-',' ');
const intro = {
    rust:'Use the 2:1 headers in the browser. The [wide banner](../branding/muddlands-banner.png) is for promotion. The [legacy header](../header.png) remains available for older links.',
    branding:'Use the wide banner for promotion. See the [environment headers](../rust/) for the Rust browser.',
    archive:'The original contact sheet predates the newest headers. Open the [current gallery](../gallery/) for finished packs.',
    radio:'See also the [alternate Mudds Radio banner](../misc/MuddsRadio-artwork.png).',
    purge:'Purge Night is planned for the Wednesday before the monthly wipe at 7 PM Central. PvP and raiding include offline bases. Follow the [event sequence](../events/) and restore the [normal Production header](../rust/header.png) after the wipe.'
};

// Balance the final row so a single thumbnail never fills the page.
function grid(items,cell) {
    const lines=[];
    for (let i=0;i<items.length;) {
        const batch=items.slice(i,i+(items.length-i===4 ? 2 : 3));
        lines.push(batch.map(x=>x.name).join(' | '), batch.map(()=>':---:').join(' | '),
            batch.map(cell).join(' | '),'');
        i+=batch.length;
    }
    return lines;
}

export function galleries(rows,outputs,packs,names,collections,write) {
    const thumbs=previews(rows,write);
    const assets=rows.map(([id,file,w,h,url,cat,env,key,kind,source])=>({
        id,file,w,h,url,cat,env,key,kind,thumb:thumbs.get(file),name:labels[source]||title(key)
    }));
    function card(dir) {
        return x=>'[!['+x.name+']('+path.relative(dir,x.thumb)+')]('+path.relative(dir,x.file)+')'+
            '<br>№ '+x.id+' · '+x.w+' × '+x.h+' · [Raw]('+x.url+')';
    }
    const groupName=cat=>cat==='purge'?'Purge Night':title(cat);
    const sources=assets.filter(x=>x.kind!=='pack');
    for(const cat of [...collections,'archive']) {
        const lines=['[MUDDLANDS](../README.md) / [Gallery](../gallery/) / Sources','',
            '# '+groupName(cat)+' artwork',''];
        if(intro[cat]) lines.push(intro[cat],'');
        lines.push(...grid(sources.filter(x=>x.cat===cat),card(cat)));
        outputs.set(cat+'/README.md',lines.join('\n'));
    }
    const headers=[];
    for(const [i,env] of packs.entries()) {
        const dir='environments/'+env;
        const items=assets.filter(x=>x.kind==='pack' && x.env===env);
        const header=items.find(x=>x.cat==='rust'&&x.key==='header');
        headers.push({...header,dir,name:names[i]});
        const lines=['[Gallery](../../gallery/) / [All packs](../README.md) / [Inventory](../../inventory.csv)','',
            '# '+names[i]+' Server','',
            items.length+' images · Select a preview to inspect the original or **Raw** for a direct PNG link.','',
            collections.map(cat=>'['+groupName(cat)+'](#'+groupName(cat).toLowerCase().replaceAll(' ','-')+')').join(' · '),''];
        for(const cat of collections) {
            const section=items.filter(x=>x.cat===cat);
            lines.push('## '+groupName(cat),'',...grid(section,card(dir)));
        }
        outputs.set(dir+'/README.md',lines.join('\n'));
    }
    const hub=['[MUDDLANDS](../README.md) / [Inventory](../inventory.csv)','',
        '# Artwork gallery','',
        '## Environment packs','',
        'Choose a header to browse all 52 images for that server. Each pack includes eight collections.','',
        ...grid(headers,x=>'[!['+x.name+' pack]('+path.relative('gallery',x.thumb)+')](../'+x.dir+'/)<br>[Open '+x.name+'](../'+x.dir+'/) · [Raw header]('+x.url+')'),
        '## Source collections','',
        'Select a collection to see the master artwork, dimensions and direct file links.',''];
    const featured=[5,11,38,22,28,26,52,50,46].map(id=>sources.find(x=>+x.id===id))
        .map(x=>({...x,name:groupName(x.cat)}));
    hub.push(...grid(featured,x=>'[!['+x.name+' artwork]('+path.relative('gallery',x.thumb)+')](../'+x.cat+'/)<br>['+
        sources.filter(s=>s.cat===x.cat).length+' images](../'+x.cat+'/)' ));
    outputs.set('gallery/README.md',hub.join('\n'));
}
