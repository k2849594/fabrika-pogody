// Собирает из страниц сайта содержимое приложения: ../*.html → www/
// Страницы сайта не меняются. Если правка не находит своё место, сборка падает, а не молчит.
import {readFileSync,writeFileSync,mkdirSync,rmSync,copyFileSync,existsSync} from 'node:fs';
import {dirname,join,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {build} from 'esbuild';

const app=resolve(dirname(fileURLToPath(import.meta.url)),'..'),site=resolve(app,'..'),www=join(app,'www');
const SITE='https://k2849594.github.io/fabrika-pogody/';
const swap=(s,from,to,where)=>{if(!(from instanceof RegExp?from.test(s):s.includes(from)))throw new Error(`Не найдено место для правки в ${where}: ${from}`);return s.replace(from,()=>to)};

// Список файлов берём из офлайн-кэша сайта, чтобы новые страницы попадали в приложение сами
const list=readFileSync(join(site,'sw.js'),'utf8').match(/const FILES=\[([^\]]+)\]/);
if(!list)throw new Error('В sw.js не найден список FILES');
const files=[...new Set([...list[1].matchAll(/'([^']+)'/g)].map(m=>m[1]).filter(f=>!f.endsWith('/')&&f!=='manifest.webmanifest').concat('privacy.html','privacy-en.html'))];

rmSync(www,{recursive:true,force:true});mkdirSync(www,{recursive:true});
for(const f of files){
 const src=join(site,f),dst=join(www,f);
 if(!existsSync(src))throw new Error('Нет файла '+f);
 mkdirSync(dirname(dst),{recursive:true});
 const up='../'.repeat(f.split('/').length-1); // английские страницы лежат в en/
 if(f.endsWith('.html')){
  let s=readFileSync(src,'utf8');
  if(f==='privacy-en.html')s=swap(s,'<style>','<link rel="stylesheet" href="native.css">\n<script src="native.js"></script>\n<style>',f).replace('<h1>','<a class="brand" href="en/index.html">‹ Weather Factory</a><h1>');
  else s=swap(s,'<script src="app.js"></script>',`<link rel="stylesheet" href="${up}native.css">\n<script src="${up}native.js"></script>\n<script src="app.js"></script>`,f);
  if(/(^|\/)index\.html$/.test(f))s=swap(s,/<p class="how">[\s\S]*?<\/p>/,'<section id="wfApp" aria-labelledby="wfAppT"></section>',f);
  writeFileSync(dst,s);
 }else if(/(^|\/)fb\.js$/.test(f)){
  // Ссылка в отзыве должна вести на сайт, а не на внутренний адрес приложения
  writeFileSync(dst,swap(readFileSync(src,'utf8'),'const base=location.origin+location.pathname;',`const base='${SITE}${f.slice(0,-5)}'+here;`,f));
 }else copyFileSync(src,dst);
}
copyFileSync(join(app,'src/native.css'),join(www,'native.css'));

// Заказы уровня 1 становятся ежедневными напоминаниями
const takeOrders=f=>{const r=[...readFileSync(join(site,f),'utf8').matchAll(/\{id:'(\w+)',z:'(?:[^'\\]|\\.)*',n:'((?:[^'\\]|\\.)+)'[^{}]*?o:\['((?:[^'\\]|\\.)+)','((?:[^'\\]|\\.)+)'\]\}/g)]
 .map(m=>({id:m[1],who:unq(m[3]),text:unq(m[4])}));
 if(r.length<10)throw new Error(`В ${f} найдено слишком мало заказов: ${r.length}`);return r};
const unq=x=>x.replace(/\\(.)/g,'$1');
const orders={ru:takeOrders('local.html')};
if(files.includes('en/local.html'))orders.en=takeOrders('en/local.html');

await build({entryPoints:[join(app,'src/native.js')],outfile:join(www,'native.js'),bundle:true,minify:true,format:'iife',target:'safari16',
 define:{ORDERS:JSON.stringify(orders),SITE:JSON.stringify(SITE)}});
console.log(`Готово: ${files.length} файлов, ${orders.ru.length} заказов для напоминаний`);
