(()=>{
  const menu=document.getElementById('menu');
  const abierto=()=>menu.getAttribute('aria-expanded')==='true';
  const cerrar=()=>menu.setAttribute('aria-expanded','false');
  menu.onclick=()=>menu.setAttribute('aria-expanded',String(!abierto()));
  document.addEventListener('click',e=>{if(e.target!==menu)cerrar()});
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&abierto()){cerrar();menu.focus()}
  });
  document.addEventListener('focusin',e=>{if(!e.target.closest('.nav__links'))cerrar()});
})();
