// Prueba sin órdenes a la simulación. Usa la misma instalación de Chrome que las capturas.
import assert from 'node:assert/strict';
import puppeteer from 'puppeteer-core';
import {contar} from '../src/visita/sistemas.js';

// Misma reserva, distinto acceso. El límite lo pone el lugar, incluso si cambia.
for(const limite of [.3,.65]){
  const barro={nombre:'barro',verde:1,seco:0,se_come_con_mojado_bajo_de:limite};
  const leer=mojado=>contar({},'pasto',{...barro,mojado})[0];
  assert.match(leer(limite),/no los alcanza/);
  assert.match(leer(limite-.001),/puede alcanzarlos/);
  barro.verde=0;
  assert.match(leer(0),/no quedan bulbos/);
}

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
    if (/^https?:/.test(r.url()) && new URL(r.url()).origin !== new URL(url).origin) errores.push(r.url());
    if (r.frame() === page.mainFrame() && /^\/mundos\/[^/]+\/$/.test(new URL(page.url()).pathname) && r.url().endsWith('/estado')) errores.push(r.url());
  });
  const abrir = ruta => page.goto(new URL(ruta,url).href,{waitUntil:'domcontentloaded'});
  await page.setViewport({width:1440,height:900});
  const lista = await (await fetch(new URL('/mundos/lugares.json',url))).json();
  await abrir('/');
  await page.waitForFunction(()=>[...document.querySelectorAll('[data-demo]')].every(a=>a.pathname !== '/mundos/'));
  for (const {lugar,demo} of lista) {
    const enlace=await page.$('[data-demo="'+demo+'"]');
    if(enlace)assert.equal(await enlace.evaluate(a=>a.pathname),'/mundos/'+lugar+'/');
  }
  await abrir('/mundos/');
  await page.waitForSelector('#mundos article:nth-child(3)');
  await page.waitForFunction(()=>[...document.images].every(i=>i.naturalWidth));
  await page.click('[value="agua"]');
  assert.equal(await page.$$eval('article:not([hidden])',a=>a.length),2);
  await page.click('[value="todos"]');
  const rutas = await page.$$eval('.ruta',a=>a.map(l=>l.href));
  assert.deepEqual(rutas.map(r=>new URL(r).pathname),lista.map(l=>'/mundos/'+l.lugar+'/'));
  for (const [i,ruta] of rutas.entries()) {
    console.log(ruta);
    const {demo}=lista[i];
    await abrir(ruta.replace('santo-domingo','%73anto-domingo'));
    await page.waitForSelector('#carga[hidden]',{timeout:45000});
    assert.equal(await page.$eval('iframe',e=>e.getAttribute('src')),'/demos/demo-'+demo+'/?panel=0');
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
    assert.equal(Object.keys(datos.puntos).length===0,demo===1);
    if(demo===2&&datos.puntos.chuckwalla&&datos.puntos.espinoso){
      assert.notDeepEqual(datos.puntos.chuckwalla,datos.puntos.espinoso);
    }
    const comprobar=async()=>{
      const texto=await page.$eval('#lectura',e=>e.innerText);
      assert(texto.trim()&&!/undefined|NaN|\{\w+\}/.test(texto),texto);
      assert(await page.evaluate(()=>document.body.scrollWidth<=innerWidth));
    };
    const pasos=await page.$$('#capitulos button');
    assert.equal(pasos.length,[3,4,5][demo-1]);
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
    if(demo===3){
      await page.click('[data-sistema="pasto"]');
      await page.select('#objeto','barro');
      assert.match(await page.$eval('#diagrama',e=>e.textContent),/Bulbos · .*%/);
      assert.ok(await page.$('#p-barro'));
      const limite=await page.evaluate(()=>document.querySelector('iframe').contentWindow.vista.lectura.datos()
        .cosas.find(c=>c.nombre==='barro').se_come_con_mojado_bajo_de);
      assert(limite>0&&limite<=1);
      await page.click('#sigue');
      await page.click('#capitulos button:nth-child(2)');
      assert.match(await page.$eval('#texto',e=>e.textContent),/barro/);
      await page.click('#sigue');
      assert.equal(await page.$eval('#objeto',e=>e.value),'barro');
      await page.click('#sigue');
      assert.match(await page.$eval('#objeto',e=>e.value),/^ganso-/);
      await comprobar();
      await page.click('#capitulos button:first-child');
      await page.click('#previo');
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
