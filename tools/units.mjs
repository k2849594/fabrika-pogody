// Разбор исходников: находит все русские строки (в HTML и в JS), не трогая комментарии.
import * as acorn from 'acorn';
import * as walk from 'acorn-walk';
export const CY=/[А-Яа-яЁё]/;
// Куски текста внутри HTML-разметки: всё между < > " и переводами строк
const runs=(s,off,kind,out)=>{for(const m of s.matchAll(/[^<>"\n]+/g)){if(!CY.test(m[0]))continue;
 const lead=m[0].length-m[0].trimStart().length,t=m[0].trim();out.push({a:off+m.index+lead,b:off+m.index+lead+t.length,key:t,kind})}};
export function jsUnits(src,off=0){const out=[],ast=acorn.parse(src,{ecmaVersion:'latest',sourceType:'script'});
 walk.full(ast,n=>{
  if(n.type==='Literal'&&n.regex&&CY.test(n.raw))out.push({a:off+n.start,b:off+n.end,key:n.raw,kind:'regex'});
  else if(n.type==='Literal'&&typeof n.value==='string'&&CY.test(n.value)){
   if(/="/.test(n.value))runs(src.slice(n.start+1,n.end-1),off+n.start+1,'q'+src[n.start],out);
   else out.push({a:off+n.start+1,b:off+n.end-1,key:n.value,kind:'q'+src[n.start]})}
  else if(n.type==='TemplateElement'&&CY.test(n.value.raw))runs(n.value.raw,off+n.start,'q`',out);
  else if(n.type==='Property'&&n.key.type==='Identifier'&&CY.test(n.key.name))out.push({a:off+n.key.start,b:off+n.key.end,key:n.key.name,kind:'prop'})});
 const seen=new Set();return out.filter(u=>!seen.has(u.a)&&seen.add(u.a)).sort((x,y)=>x.a-y.a)}
export function htmlUnits(src){const out=[];let last=0;
 const part=(a,b)=>{for(const m of src.slice(a,b).matchAll(/<[^>]+>|[^<]+/g)){if(!CY.test(m[0]))continue;const o=a+m.index;
  if(m[0][0]==='<'){for(const t of m[0].matchAll(/="([^"]*)"/g))if(CY.test(t[1]))out.push({a:o+t.index+2,b:o+t.index+2+t[1].length,key:t[1],kind:'attr'})}
  else{const t=m[0].trim(),l=m[0].length-m[0].trimStart().length;out.push({a:o+l,b:o+l+t.length,key:t,kind:'text'})}}};
 for(const m of src.matchAll(/<(script|style)\b[^>]*>([\s\S]*?)<\/\1>|<!--[\s\S]*?-->/g)){part(last,m.index);last=m.index+m[0].length;
  if(m[1]==='script'&&m[2].trim())out.push(...jsUnits(m[2],m.index+m[0].indexOf('>')+1))}
 part(last,src.length);return out}
export const units=(name,src)=>name.endsWith('.js')?jsUnits(src):htmlUnits(src);
