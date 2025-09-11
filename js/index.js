/*
   router spa basico usando el hash (#/ruta)
    mapea rutas --> archivos parciales html dentro de /pages
    inyecta el html en <main id="content">
    resaltar el link con "active" del <nav>
 */

// elementos base del DOM
const content = document.getElementById('content'); // <-- <main id="content"> donde se inyectan las paginas
const links   = Array.from(document.querySelectorAll('nav a'));//<-- todos los <a> del menu es para reslatar con "active"


// routing (ovimiento de pagina dentro del DOM) 
// path url valor de las /pages (sin <html>/<head>/<body>)

const routes = {
  '#/about'  : 'pages/about.html',
  '#/menu'   : 'pages/menu.html',
  '#/contact': 'pages/contact.html',
  '#/'       : 'pages/about.html',  
  ''         : 'pages/about.html',  // cuando no hay path adiconal fuera del dominio
};

// hash = a #/contact #/about post url, index.html
// http://localhost:5500/index.html#/contact <-- LiveServer hostname

function resolveRoute(hash) {
  const key  = routes[hash] ? hash : '#/about';
  const file = routes[key];
  return { key, file };
}

// funcion para resaltar las opciones del menu con "active"
function setActive(activeKey) {
  links.forEach(a => {
    a.classList.toggle('active', a.getAttribute('href') === activeKey);
  });
}

// navegar a una ruta desde hash o por defecto
function go(hash) {
  const { key, file } = resolveRoute(hash);
  setActive(key);
  loadPage(file);
}

//  intercepta los clicks 
document.querySelector('nav').addEventListener('click', (e) => {
  const a = e.target.closest('a[data-page]');
  if (!a) return;                   // click fuera de links
  e.preventDefault();               // no recargar la pagina
  location.hash = a.getAttribute('href');  // actualiza la url (hash routing)
});

// funcion para cargar una page en el main
async function loadPage(filePath) {
  //  loader//loading, mientras se carga el DOM
  content.innerHTML = '<div class="loading">Cargando…</div>';

  try {
    // traemos el html parcial pero no guardamos en cache
    const res = await fetch(filePath, { cache: 'no-store' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    // inyectamos el contenido dentro del main
    const html = await res.text();
    content.innerHTML = html;

    // para la pagina de contact, cargamos /css/contact.css dinamicamente
    if (filePath.includes('contact.html')) {
      const link = document.createElement('link');
      link.rel  = 'stylesheet';
      link.href = './css/contact.css'; 
      link.setAttribute('data-page-style', 'contact');
      document.head.appendChild(link);

      // CSS en espera evitando efectos visuales al interceptar eventos
      await new Promise((ok) => link.addEventListener('load', ok));

      // inyectamos la validación del formulario de contacto
      validatorForm();
    }

  } catch (err) {
    // se maneja los errores 404/500 devolviendo un mensaje en el main
    content.innerHTML = `<div class="error">No se pudo cargar el contenido (${err.message}).</div>`;
  }
}


//  funcion de validacion basica
function validatorForm() {
  const $   = (s) => document.querySelector(s);
  const form = $("#contactForm");
  if (!form) return;

  const msg  = $("#formMsg");

  // validacion(expresion regular del formato de un correo)
  const isEmail  = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
  const setError = (id, text) => {
    const el = document.querySelector(`[data-error-for="${id}"]`);
    if (el) el.textContent = text || "";
  };

  // evitar recarga 
  form.addEventListener('submit', (e) => {
    e.preventDefault();

    ["nombre","email","telefono","motivo","mensaje","acepto"].forEach(f => setError(f,""));

    const data = Object.fromEntries(new FormData(form).entries());
    let ok = true;

    if (!data.nombre || data.nombre.trim().length < 3) { setError("nombre",  "Ingresa un nombre valido"); ok = false; }
    if (!isEmail(data.email))                           { setError("email",   "Ingresa un email valido");   ok = false; }
    if (!data.motivo)                                   { setError("motivo",  "Selecciona un motivo");      ok = false; }
    if (!data.telefono || data.mensaje.trim().length < 6) { setError("telefono",  "Ingresa un telefono valido");      ok = false; }
    if (!data.mensaje || data.mensaje.trim().length < 10){ setError("mensaje","Ingresa como minimo 10 caracteres");      ok = false; }
    if (!$("#acepto").checked)                          { setError("acepto",  "Acepta las condicones"); ok = false; }

    if (!ok) {
      // mensaje general
      if (msg) { msg.textContent = "Revisa los campos marcados."; msg.style.color = "#c0392b"; }
      return;
    }

    // simular envio de datos
    form.reset();
    if (msg) { msg.textContent = "Gracias! tu consulta fue enviada."; msg.style.color = "#2ecc71"; }
  });
}

// escucha cuando cambia el hash de la url al hacer cambios entres lo <nav> de menu en el header
window.addEventListener('hashchange', () => go(location.hash));

// carga inicial
(function init(){
  // si la url no tiene hash, se selecciona la ruta por defecto
  if (!location.hash) {
    location.replace('#/about');
    return;
  }
  go(location.hash);
})();
