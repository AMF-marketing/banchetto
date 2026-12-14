import { mkdir, copyFile, cp, readFile, writeFile } from 'node:fs/promises';
import vm from 'node:vm';
const context={window:{}};vm.runInNewContext(await readFile('config.js','utf8'),context);
const raw=process.env.SITE_URL||context.window.BANCHETTO.siteUrl;
if(!raw)throw new Error('Specify SITE_URL or config.js siteUrl before a production build.');
const url=new URL(raw);if(!['http:','https:'].includes(url.protocol))throw new Error('Invalid SITE_URL');
const base=url.href.replace(/\/?$/,'/');
const escape=s=>s.replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;');
await mkdir('_site',{recursive:true});
for(const file of ['styles.css','app.js','.nojekyll'])await copyFile(file,`_site/${file}`);
await cp('assets','_site/assets',{recursive:true});
const config=await readFile('config.js','utf8');
await writeFile('_site/config.js',config.replace(/siteUrl: '\s*'/,`siteUrl: ${JSON.stringify(base)}`));
for(const file of ['index.html','privacy.html','consent.html','thanks.html','404.html']){
 let html=await readFile(file,'utf8');
 const canonical=new URL(file==='index.html'?'':file,base).href;
 html=html.replace('</head>',`<link rel="canonical" href="${escape(canonical)}"><meta property="og:url" content="${escape(canonical)}"></head>`);
 html=html.replace('content="assets/MN6_0497.webp"',`content="${escape(new URL('assets/MN6_0497.webp',base).href)}"`);
 if(file==='404.html')html=html.replace(/(href|src)="(?!https?:|tel:|mailto:|#)([^"]+)"/g,(_,attr,path)=>`${attr}="${escape(new URL(path,base).href)}"`);
 await writeFile(`_site/${file}`,html);
}
await writeFile('_site/robots.txt',`User-agent: *\nAllow: /\nSitemap: ${base}sitemap.xml\n`);
await writeFile('_site/sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${escape(base)}</loc></url></urlset>\n`);
console.log(`Site prepared in _site for ${base}`);
