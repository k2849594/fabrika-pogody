// Иконка 1024×1024 и заставка из src/icon.svg. Нужен Playwright: node scripts/icons.cjs
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
const app=path.resolve(__dirname,'..'),svg=fs.readFileSync(app+'/src/icon.svg','utf8'),as=app+'/ios/App/App/Assets.xcassets/';
(async()=>{const b=await chromium.launch(),p=await b.newPage();
 const shot=async(n,html,file)=>{await p.setViewportSize({width:n,height:n});await p.setContent(`<style>body{margin:0}svg{display:block}</style>${html}`);await p.screenshot({path:file})};
 await shot(1024,svg.replace('<svg ','<svg width="1024" height="1024" '),as+'AppIcon.appiconset/AppIcon-512@2x.png');
 const s=svg.replace(/<rect class="bg"[^>]*>/,'').replace('<svg ','<svg width="640" height="640" ');
 await shot(2732,`<div style="width:2732px;height:2732px;background:#2f7fd0;display:grid;place-items:center">${s}</div>`,as+'Splash.imageset/splash-2732x2732.png');
 for(const i of [1,2])fs.copyFileSync(as+'Splash.imageset/splash-2732x2732.png',as+`Splash.imageset/splash-2732x2732-${i}.png`);
 await b.close()})();
