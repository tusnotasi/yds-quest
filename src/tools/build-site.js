// app/ -> site/ : one small HTML file, encrypted content, offline support, icons. Usage: node build-site.js
const fs=require('fs'),path=require('path'),zlib=require('zlib'),crypto=require('crypto');const root=path.join(__dirname,'..'),out=root+'/site';
// --kod: only the code is built and the encrypted content of the published copy is kept. This needs no key and works from the public repository alone.
const KOD=process.argv.includes('--kod'),KEYF=root+'/saved-data/content-key.txt';
// The key on the phone is this very key. A new one would lock the installed app out of its content, so it is never made by accident.
if(!KOD&&!fs.existsSync(KEYF)){if(process.env.YENI_ANAHTAR!=='evet')throw new Error('saved-data/content-key.txt yok. Yalnız kod için --kod kullan. Yeni anahtar telefondaki uygulamayı kilitler; bilerek istiyorsan YENI_ANAHTAR=evet ver.');fs.mkdirSync(root+'/saved-data',{recursive:true});fs.writeFileSync(KEYF,crypto.randomBytes(32).toString('base64url'))}
const raw=KOD?'':fs.readFileSync(KEYF,'utf8').trim(),key=Buffer.from(raw,'base64url');
const OLD=[root+'/..',root+'/../yds-quest'].find(d=>fs.existsSync(d+'/c/bank.bin'));if(KOD&&!OLD)throw new Error('yayındaki c/ klasörü bulunamadı');
fs.rmSync(out,{recursive:true,force:true});fs.mkdirSync(out+'/c',{recursive:true});fs.mkdirSync(out+'/f');fs.mkdirSync(out+'/i');
const walk=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(d+'/'+e.name):[d+'/'+e.name]);
// Only original material goes out: no past papers, no sentence taken from one.
const {hit}=KOD?{hit:()=>null}:require('./overlap.js');const n6=t=>(hit(t)||[0])[0];let cut=0;
const publicOnly=(n,d)=>{if(n=='exams.json')return d.filter(e=>e.own);
 if(n=='bank.json'){d.items=d.items.filter(b=>{const bad=[b.s,...b.o].reduce((a,t)=>a+n6(t),0)>=8;if(bad)cut++;return!bad});return d}
 if(n=='examples.json'){for(const k in d){const e=d[k].slice(0,2);if(n6(e[0])>=2){cut++;delete d[k]}else d[k]=e}return d}return d};
if(KOD)for(const f of fs.readdirSync(OLD+'/c'))fs.copyFileSync(OLD+'/c/'+f,out+'/c/'+f);
else for(const f of walk(root+'/app/data')){if(/exams\/y/.test(f))continue;const n=path.relative(root+'/app/data',f).replace(/\//g,'-').replace(/\.json$/,'.bin'),gz=zlib.gzipSync(JSON.stringify(publicOnly(path.basename(f),JSON.parse(fs.readFileSync(f)))),{level:9});const iv=crypto.createHash('sha256').update(key).update(n).update(gz).digest().subarray(0,12),c=crypto.createCipheriv('aes-256-gcm',key,iv);fs.writeFileSync(out+'/c/'+n,Buffer.concat([iv,c.update(gz),c.final(),c.getAuthTag()]))}
const nm=[root+'/work/node_modules/',root+'/node_modules/'].find(fs.existsSync);if(!nm)throw new Error('önce: npm i --prefix '+(fs.existsSync(root+'/work')?'work':root)+' esbuild@0.28.2 @fontsource-variable/hanken-grotesk@6.0.0 @fontsource-variable/source-serif-4@6.0.0');const es=require(nm+'esbuild');
const js=es.buildSync({entryPoints:[root+'/site-src/boot.js'],bundle:true,minify:true,format:'iife',target:'safari17',write:false}).outputFiles[0].text;
const F=[['hanken-grotesk','hanken-grotesk-latin-wght-normal'],['hanken-grotesk','hanken-grotesk-latin-ext-wght-normal'],['source-serif-4','source-serif-4-latin-wght-normal']];
for(const[a,b]of F)fs.copyFileSync(nm+`@fontsource-variable/${a}/files/${b}.woff2`,out+'/f/'+b.replace('-wght-normal','')+'.woff2');
const LE='U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF';
const ff=(n,f,x='')=>`@font-face{font-family:"${n}";src:url(f/${f}.woff2) format("woff2");font-weight:200 900;font-display:swap;${x}}`;
const css=es.transformSync(ff('Hanken Grotesk','hanken-grotesk-latin')+ff('Hanken Grotesk','hanken-grotesk-latin-ext','unicode-range:'+LE)+ff('Source Serif 4','source-serif-4-latin')+fs.readFileSync(root+'/app/css/app.css','utf8'),{loader:'css',minify:true,target:'safari17.5'}).code;
for(const f of fs.readdirSync(root+'/site-src/icons'))fs.copyFileSync(root+'/site-src/icons/'+f,out+'/i/'+f);
// Names the icon had before. A page the phone still remembers asks for them; without an answer iOS draws a letter instead of a picture.
for(const s of [180,192,512])for(const n of ['logo','icon'])fs.copyFileSync(out+`/i/zirve-${s}.png`,out+`/i/${n}-${s}.png`);
for(const n of ['apple-touch-icon.png','apple-touch-icon-precomposed.png'])fs.copyFileSync(out+'/i/zirve-180.png',out+'/'+n);
const S=[[440,956],[430,932],[402,874],[393,852],[390,844]];
const splash=S.flatMap(([w,h])=>['light','dark'].map(t=>[w,h,t])).filter(([w,h,t])=>fs.existsSync(`${out}/i/s-${w}x${h}-${t}.png`)).map(([w,h,t])=>`<link rel="apple-touch-startup-image" media="(device-width:${w}px) and (device-height:${h}px) and (-webkit-device-pixel-ratio:3) and (prefers-color-scheme:${t})" href="i/s-${w}x${h}-${t}.png?v=zirve">`).join('\n');
// What the page may do, held by the browser itself: only its own script runs (named by its hash), and it talks to its own
// address alone. So nothing that might get into the page (a crafted backup, a word typed in) can run or carry the key away.
// Styles stay open: the drawings and bars set them on the elements.
const script=`window.YDS_SITE=1;${js.replace(/<\/script/g,'<\\/script')}`;
const csp=["default-src 'none'",`script-src 'sha256-${crypto.createHash('sha256').update(script).digest('base64')}'`,"style-src 'unsafe-inline'","img-src 'self' data: blob:","font-src 'self'","connect-src 'self'","manifest-src 'self'","worker-src 'self'","media-src 'self' blob:","base-uri 'none'","form-action 'none'","object-src 'none'","frame-src 'none'"].join('; ');
const html=`<!DOCTYPE html>
<html lang="tr"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="${csp}"><title>YDS Quest</title>
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="robots" content="noindex">
<meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="YDS Quest"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="theme-color" content="#a81e53" media="(prefers-color-scheme:light)"><meta name="theme-color" content="#4d1029" media="(prefers-color-scheme:dark)">
<link rel="manifest" href="manifest.webmanifest"><link rel="apple-touch-icon" sizes="180x180" href="i/zirve-180.png"><link rel="icon" href="i/zirve-192.png">
${splash}
<link rel="preload" href="f/hanken-grotesk-latin.woff2" as="font" type="font/woff2" crossorigin>
<style>${css}</style></head>
<body class="boot"><div id="app"></div><div id="sheet" hidden></div><div id="toast" role="status"></div>
<script>${script}</script></body></html>`;
fs.writeFileSync(out+'/index.html',html);
fs.writeFileSync(out+'/manifest.webmanifest',JSON.stringify({name:'YDS Quest',short_name:'YDS Quest',lang:'tr',id:'./',start_url:'./',scope:'./',display:'standalone',orientation:'portrait',background_color:'#a81e53',theme_color:'#a81e53',icons:[{src:'i/zirve-192.png',sizes:'192x192',type:'image/png'},{src:'i/zirve-512.png',sizes:'512x512',type:'image/png'},{src:'i/zirve-512.png',sizes:'512x512',type:'image/png',purpose:'maskable'}]}));
fs.writeFileSync(out+'/.nojekyll','');
// the exam dates as a calendar one can subscribe to: the same list the app shows
{const m={};new Function('module','exports',es.buildSync({entryPoints:[root+'/app/js/sinavlar.js'],bundle:true,format:'cjs',write:false}).outputFiles[0].text)(m,m.exports={});fs.writeFileSync(out+'/yds-takvimi.ics',m.exports.ics())}
const list=walk(out).map(f=>path.relative(out,f)).filter(f=>!/^(index\.html|sw\.js|\.nojekyll|i\/s-|i\/(logo|icon)-|apple-touch-icon)/.test(f));const h=crypto.createHash('sha256');for(const f of ['index.html',...list])h.update(fs.readFileSync(out+'/'+f));
fs.writeFileSync(out+'/sw.js',fs.readFileSync(root+'/site-src/sw.js','utf8').replace('%V%','yds-'+h.digest('hex').slice(0,10)).replace('%FILES%',JSON.stringify(['./',...list].map(f=>[f,crypto.createHash('sha256').update(fs.readFileSync(out+'/'+(f==='./'?'index.html':f))).digest('hex').slice(0,16)]))));
const kb=f=>Math.round(fs.statSync(f).size/1024);console.log('left out',cut,'items; index',kb(out+'/index.html'),'KB, js',Math.round(js.length/1024),'KB, content',Math.round(walk(out+'/c').reduce((a,f)=>a+fs.statSync(f).size,0)/1024),'KB, fonts',walk(out+'/f').map(kb).join('+'),'KB');
if(!KOD)fs.writeFileSync(root+'/app/js/phone.js',`// Private: this key opens the phone app's content. The page it belongs to is visible to its owner only.\nwindow.YDS_PHONE = { url: 'https://tusnotasi.github.io/yds-quest/', key: '${raw}' };\n`);
