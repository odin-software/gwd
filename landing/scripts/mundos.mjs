// Prueba sin órdenes a la simulación. Usa la misma instalación de Chrome que las capturas.
import assert from 'node:assert/strict';
import puppeteer from 'puppeteer-core';

const url = process.argv[2] || 'http://127.0.0.1:8120/';
const browser = await puppeteer.launch({
  executablePath: process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  headless: true, pipe: true, args: ['--enable-unsafe-swiftshader']
});
try {
  const page = await browser.newPage();
  const errores = [];
  page.on('pageerror', e => { console.error(e.message); errores.push(e.message); });
  page.on('requestfailed', r => console.warn(r.url(),r.failure()?.errorText));
  page.on('request', r => {
    if (r.frame() === page.mainFrame() && /^\/mundos\/[^/]+\/$/.test(new URL(page.url()).pathname) && r.url().endsWith('/estado')) errores.push(r.url());
  });
  const abrir = ruta => page.goto(new URL(ruta,url).href,{waitUntil:'domcontentloaded'});
  await page.setViewport({width:1440,height:900});
  await abrir('/mundos/');
  await page.waitForSelector('#mundos article:nth-child(3)');
  await page.waitForFunction(()=>[...document.images].every(i=>i.naturalWidth));
  await page.click('[value="agua"]');
  assert.equal(await page.$$eval('article:not([hidden])',a=>a.length),2);
  await page.click('[value="todos"]');
  const rutas = await page.$$eval('.ruta',a=>a.map(l=>l.href));
  assert.equal(rutas.length,3);
  for (const [i,ruta] of rutas.entries()) {
    console.log(ruta);
    await abrir(ruta.replace('santo-domingo','%73anto-domingo'));
    await page.waitForSelector('#carga[hidden]',{timeout:45000});
    const datos = await page.evaluate(()=>{
      const ventana=document.querySelector('iframe').contentWindow;
      const api=ventana.vista.lectura;
      const d=api.datos();
      d.momento=null;
      const controles=[...ventana.document.querySelectorAll('button,select,input')].filter(b=>b.checkVisibility({opacityProperty:true})).map(b=>b.id);
      return {controles,puntos:api.posiciones(),momento:api.datos().momento,luna:d.luna_altura};
    });
    console.log(datos.momento, Object.keys(datos.puntos).length, "puntos");
    assert.deepEqual(datos.controles,[]);
    assert(datos.momento && Number.isFinite(datos.luna));
    assert.equal(Object.keys(datos.puntos).length===0,i===0);
    if(i===1&&datos.puntos.chuckwalla&&datos.puntos.espinoso){
      assert.notDeepEqual(datos.puntos.chuckwalla,datos.puntos.espinoso);
    }
    const comprobar=async()=>{
      const texto=await page.$eval('#lectura',e=>e.innerText);
      assert(texto.trim()&&!/undefined|NaN|\{\w+\}/.test(texto),texto);
      assert(await page.evaluate(()=>document.body.scrollWidth<=innerWidth));
    };
    const pasos=await page.$$('#capitulos button');
    assert.equal(pasos.length,[3,4,5][i]);
    for(const paso of pasos){
      await comprobar();
      await page.click('#sigue');
    }
    assert(await page.$('aside[hidden]'));
    await page.click('#explora');
    for(const boton of await page.$$('[data-sistema]')){
      await boton.click();
      await comprobar();
    }
    await page.click('#previo');
    assert.equal(await page.$eval('#estado',e=>e.textContent),'Datos fijos');
    await page.click('#previo');
    if(process.env.CAPTURAS)await page.screenshot({path:process.env.CAPTURAS+'/sitio'+i+'.jpg',quality:90});
    await page.setViewport({width:390,height:844});
    await comprobar();
    await page.click('#cerrar');
    await page.click('#limpio');
    await page.click('#volver');
    await page.setViewport({width:1440,height:900});
  }
  assert.deepEqual(errores,[]);
} finally {
  await browser.close();
}
