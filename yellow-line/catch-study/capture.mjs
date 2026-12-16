import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { mkdir, readFile, stat, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { dirname, extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const require = createRequire('C:/Users/chund/OneDrive/Desktop/notch/package.json');
const { chromium } = require('playwright');
const mime = { '.mjs':'text/javascript', '.js':'text/javascript', '.html':'text/html',
               '.json':'application/json', '.glb':'model/gltf-binary', '.jpg':'image/jpeg' };
const hdr = resolve(here,'../../stuck-needle/asset-study/lighting/industrial_pipe_and_valve_01_2k.exr');
const server=createServer(async (request, response) => {
  try {
    const name=decodeURIComponent(new URL(request.url,'http://localhost').pathname);
    const root=resolve(here,'.'+name);
    if (!root.startsWith(here+sep)) throw new Error('Outside workspace');
    const path=name==='/lighting.exr'?hdr:root;
    response.setHeader('content-type',mime[extname(path)]??'application/octet-stream');
    response.setHeader('content-length',(await stat(path)).size);
    createReadStream(path).pipe(response);
  } catch {
    response.writeHead(404).end();
  }
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
let browser;
try {
  const manifest=JSON.parse(await readFile(resolve(here,'scene.json'),'utf8'));
  const mode=process.argv[2]??'probe';
  const raw=process.argv.includes('--raw');
  const target=resolve(here,mode==='full'?'three':'review');
  await mkdir(target,{recursive:true});
  browser=await chromium.launch({headless:true,
    executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',
    args:['--enable-unsafe-webgpu','--enable-gpu','--disable-background-timer-throttling',
          '--disable-renderer-backgrounding','--force-color-profile=srgb']});
  const page=await browser.newPage({viewport:{width:manifest.width,height:manifest.height}});
  const faults=[];
  page.on('pageerror',error=>{faults.push(error.stack); console.error(error.stack);});
  page.on('console',message=>{
    if (message.type()==='warning' || message.type()==='error') console.log(message.type(),message.text());
  });
  await page.goto(`http://127.0.0.1:${server.address().port}/three.html?fx=${raw?'off':'on'}`);
  await page.waitForFunction(()=>window.catchStudy?.ready??false, null,{timeout:60000});
  const engine=await page.evaluate(()=> {
    const {renderer,revision,clips}=window.catchStudy;
    return {renderer,revision,clips};
  });
  console.log(JSON.stringify(engine));
  const indices=mode==='full'?Array.from({length:manifest.frames},(_,i)=>i+1):[8,23,33,39,49,65,81,101,115];
  const frames=[];
  const output=page.locator('canvas');
  for(const f of indices) {
    frames.push(await page.evaluate(frame=>window.catchStudy.renderFrame(frame),f));
    const name=mode==='full'?`frame-${String(f).padStart(4,'0')}.png`:`three-${String(f).padStart(3,'0')}.png`;
    await output.screenshot({path:resolve(target,name),timeout:15000});
    if(f===indices[0] || f%24===0) console.log('Captured',f);
    if(faults.length) throw new Error(faults[0]);
  }
  await writeFile(resolve(here,mode==='full'?'three-geometry.json':'three-probe-geometry.json'),
    JSON.stringify({engine,frames},null,2));
} finally {
  if(browser) await browser.close();
  await new Promise(resolve=>server.close(resolve));
}
