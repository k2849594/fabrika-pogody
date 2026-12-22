// Собирает английскую версию игры в папку en/ из русских страниц и словаря en.json.
//   cd tools && npm install && npm run build
// Если в русских файлах появился текст без перевода, сборка остановится и покажет его.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {units,CY} from './units.mjs';

const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),OUT=path.join(ROOT,'en');
const SITE='https://k2849594.github.io/fabrika-pogody/';
const PAGES=['index','local','level2','phenomena','aviation','route','decision','metar','sounding','continents','compare'].map(n=>n+'.html');
const CODE=['app.js','fb.js','kont.js'];
// Словарь: «русский текст» → перевод. Уточнения: «файл|текст» или «файл|текст|номер вхождения».
const DICT=JSON.parse(fs.readFileSync(path.join(ROOT,'tools/en.json'),'utf8'));

// Правки исходника до перевода: [файл или '*', что найти, на что заменить]
const PRE=[
 // В английской версии нет цитат из фильмов
 ['app.js',/const KINO=\{[\s\S]*?\};/,'const KINO={};'],
 ['app.js',/\(q\?`<figure class="kino">[\s\S]*?<\/figure>`:''\)\+/,''],
 ['app.js',/const q=KINO\[here\];/,''],
 ['app.js',/\/\/ Цитаты из советских фильмов[^\n]*\nconst KINO=\{\};\n/,''],
 ['index.html',/ <i class="rq">[\s\S]*?<\/i>/,''],
 // Другой порядок слов и знаков
 ['metar.html','${+DD} число, ${HH}','${+DD}, ${HH}'],
 ['app.js',"Сбросить прогресс ${r[0]}","Сбросить прогресс: ${r[0]}"],
 ['phenomena.html',"G.n+(s.sp?' '+SPN","G.n+(s.sp?', '+SPN"],
];
// Правки после перевода: числа, кавычки, тире
const postJs=s=>s.replaceAll(".replace('.',',')",'').replaceAll("'ru-RU'","'en-US'").replaceAll("',5'","'.5'").replaceAll('«','“').replaceAll('»','”').replaceAll(' — ',' – ');

const missing=[],used=new Set();
function translate(file,src){
 for(const[f,a,b]of PRE){if(f!==file)continue;const r=src.replace(a,()=>b);if(r===src)throw new Error(`Правка не нашла своё место в ${file}: ${a}`);src=r}
 const seen={};let out='',at=0;
 for(const u of units(file,src)){const k=u.key.trim();seen[k]=(seen[k]||0)+1;
  const id=[`${file}|${k}|${seen[k]}`,`${file}|${k}`,k].find(x=>x in DICT);
  if(id===undefined){missing.push(`${file}: ${k}`);continue}
  used.add(id);let t=DICT[id];const raw=src.slice(u.a,u.b);
  if(u.kind==='prop')t=JSON.stringify(t);
  else if(u.kind[0]==='q'){const q=u.kind[1];t=t.replaceAll(q,'\\'+q);t=raw.match(/^\s*/)[0]+t+(raw.trim()?raw.match(/\s*$/)[0]:'')}
  else if(u.kind==='attr')t=t.replaceAll('"','&quot;');
  out+=src.slice(at,u.a)+t;at=u.b}
 return postJs(out+src.slice(at))}

function page(file){const own=SITE+'en/'+(file==='index.html'?'':file),ru=SITE+(file==='index.html'?'':file);
 return translate(file,fs.readFileSync(path.join(ROOT,file),'utf8'))
  .replace('<html lang="ru">','<html lang="en">').replace('content="ru_RU"','content="en_US"')
  .replace(/(<link rel="canonical" href=")[^"]*/,'$1'+own).replace(/(property="og:url" content=")[^"]*/,'$1'+own)
  .replaceAll('og-image.png','og-image-en.png')
  .replace(/((?:href|src)=")(fonts\/|icons\/|app\.css|pilot\.css|kont-map\.js)/g,'$1../$2')
  .replaceAll("register('sw.js')","register('../sw.js')")}
const code=file=>translate(file,fs.readFileSync(path.join(ROOT,file),'utf8')).replaceAll("src='stat.js'","src='../stat.js'");

const res={};
for(const f of PAGES)res[f]=page(f);
for(const f of CODE)res[f]=code(f);
const man=JSON.parse(fs.readFileSync(path.join(ROOT,'manifest.webmanifest'),'utf8'));
res['manifest.webmanifest']=JSON.stringify({...man,name:'Weather Factory',short_name:'Weather',description:'A building game: mix temperature, humidity and pressure and create weather phenomena.',lang:'en',scope:'../',icons:man.icons.map(i=>({...i,src:'../'+i.src}))},null,2)+'\n';

if(missing.length){console.error(`Нет перевода в tools/en.json (${missing.length}):\n`+missing.join('\n'));process.exit(1)}
fs.mkdirSync(OUT,{recursive:true});
for(const f in res)fs.writeFileSync(path.join(OUT,f),res[f]);
const extra=Object.keys(DICT).filter(k=>!used.has(k));
if(extra.length)console.warn('Лишние строки в словаре:\n'+extra.join('\n'));
console.log(`Готово: ${Object.keys(res).length} файлов в en/`);
