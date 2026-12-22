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
const files=[...new Set([...list[1].matchAll(/'([^']+)'/g)].map(m=>m[1]).filter(f=>f!=='./'&&f!=='manifest.webmanifest').concat('privacy.html'))];

rmSync(www,{recursive:true,force:true});mkdirSync(www,{recursive:true});
for(const f of files){
 const src=join(site,f),dst=join(www,f);
 if(!existsSync(src))throw new Error('Нет файла '+f);
 mkdirSync(dirname(dst),{recursive:true});
 if(f.endsWith('.html')){
  let s=readFileSync(src,'utf8');
  s=swap(s,'<script src="app.js"></script>','<link rel="stylesheet" href="native.css">\n<script src="native.js"></script>\n<script src="app.js"></script>',f);
  if(f==='index.html')s=swap(s,/<p class="how">[\s\S]*?<\/p>/,'<section id="wfApp" aria-labelledby="wfAppT"></section>',f);
  writeFileSync(dst,s);
 }else if(f==='fb.js'){
  // Ссылка в отзыве должна вести на сайт, а не на внутренний адрес приложения
  writeFileSync(dst,swap(readFileSync(src,'utf8'),'const base=location.origin+location.pathname;',`const base='${SITE}'+here;`,f));
 }else copyFileSync(src,dst);
}
copyFileSync(join(app,'src/native.css'),join(www,'native.css'));

// Заказы уровня 1 становятся ежедневными напоминаниями
const local=readFileSync(join(site,'local.html'),'utf8');
const orders=[...local.matchAll(/\{id:'(\w+)',z:'[^']*',n:'([^']+)'[^{}]*?o:\['([^']+)','([^']+)'\]\}/g)].map(m=>({id:m[1],n:m[2],who:m[3],text:m[4]}));
if(orders.length<10)throw new Error('В local.html найдено слишком мало заказов: '+orders.length);

await build({entryPoints:[join(app,'src/native.js')],outfile:join(www,'native.js'),bundle:true,minify:true,format:'iife',target:'safari16',
 define:{ORDERS:JSON.stringify(orders),SITE:JSON.stringify(SITE)}});
console.log(`Готово: ${files.length} файлов, ${orders.length} заказов для напоминаний`);
