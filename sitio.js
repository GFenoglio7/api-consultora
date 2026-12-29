const $ = (s, d = document) => d.querySelector(s), $$ = (s, d = document) => [...d.querySelectorAll(s)];
const { wa, marca } = document.body.dataset;
const mandar = t => window.open(`https://wa.me/${wa}?text=${encodeURIComponent(t)}`, '_blank', 'noopener');

// Menú
const menu = $('.menu'), nav = $('#nav'), sub = $('.sub'), chico = matchMedia('(max-width:60rem)');
const abrir = si => { menu.setAttribute('aria-expanded', si); menu.textContent = si ? 'Cerrar' : 'Menú'; document.body.classList.toggle('abierto', si); if (si) sub.open = true; };
menu.addEventListener('click', () => abrir(menu.getAttribute('aria-expanded') !== 'true'));
nav.addEventListener('click', ev => { if (ev.target.closest('a')) { abrir(false); sub.open = false; } });
document.addEventListener('click', ev => { if (!chico.matches && !ev.target.closest('.sub')) sub.open = false; });
document.addEventListener('keydown', ev => { if (ev.key !== 'Escape') return; if (document.body.classList.contains('abierto')) { abrir(false); menu.focus(); } else if (sub.open && !chico.matches) { sub.open = false; $('summary', sub).focus(); } });
chico.addEventListener('change', () => { abrir(false); sub.open = false; });

// El botón de WhatsApp se esconde cuando el formulario está a la vista
const zona = $('.contacto');
if (zona) new IntersectionObserver(([x]) => document.body.classList.toggle('sinflota', x.isIntersecting), { rootMargin: '0px 0px -25% 0px' }).observe(zona);

// Escenas cortas: arrancan solas al verse, se frenan al salir de pantalla y se pueden pausar
const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
$$('[data-video]').forEach(v => {
  const partes = $$('[data-m]', v).map(g => [g, JSON.parse(g.dataset.m)]), textos = $$('li', v), tramos = $$('.tramos i', v), boton = $('button', v), fin = textos.length - 1;
  let paso = fin, reloj, falta = 0, desde = 0, frenado = calmo, visto = false;
  const dura = k => k === fin ? 5000 : 3200;
  const poner = k => {
    paso = k; falta = dura(k); v.classList.toggle('corte', !k); if (!k) v.getBoundingClientRect();
    partes.forEach(([g, s]) => { const [x, y, o = 1, z = 1] = s[k]; g.style.transform = `translate(${x}px,${y}px) scale(${z})`; g.style.opacity = o; });
    textos.forEach((t, i) => t.classList.toggle('va', i === k));
    tramos.forEach((t, i) => { t.classList.remove('va'); t.classList.toggle('ya', i < k); }); void v.offsetWidth; tramos[k].style.setProperty('--t', falta + 'ms'); tramos[k].classList.add('va');
  };
  const seguir = () => { desde = performance.now(); reloj = setTimeout(() => { poner(paso === fin ? 0 : paso + 1); seguir(); }, falta); };
  const andar = si => {
    if (si === v.classList.contains('anda')) return;
    v.classList.toggle('anda', si); boton.setAttribute('aria-label', si ? 'Pausar' : 'Reproducir');
    if (si) { if (!visto) { visto = true; poner(0); } seguir(); } else { clearTimeout(reloj); falta = Math.max(200, falta - (performance.now() - desde)); }
  };
  boton.addEventListener('click', () => { const si = !v.classList.contains('anda'); frenado = !si; andar(si); });
  new IntersectionObserver(([x]) => { if (!x.isIntersecting) andar(false); else if (!frenado) andar(true); }, { threshold: .35 }).observe(v);
});

// Portada: elegir qué explicación mirar
const mirar = $('[data-mirar]');
if (mirar) {
  const tabs = $$('[role=tab]', mirar);
  const elegir = b => { tabs.forEach(t => { const si = t === b; t.setAttribute('aria-selected', si); t.tabIndex = si ? 0 : -1; document.getElementById(t.getAttribute('aria-controls')).hidden = !si; }); mirar.className = 'mirar ' + b.dataset.area; };
  tabs.forEach((b, i) => { b.addEventListener('click', () => elegir(b)); b.addEventListener('keydown', ev => { const p = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[ev.key]; if (!p) return; ev.preventDefault(); const t = tabs[(i + p + tabs.length) % tabs.length]; t.focus(); elegir(t); }); });
}

// Formularios: arman el mensaje y abren WhatsApp. No guardan nada
const enviar = (f, req, texto) => f.addEventListener('submit', ev => {
  ev.preventDefault();
  const c = f.elements[req], mal = !c.value.trim();
  document.getElementById(c.getAttribute('aria-describedby')).hidden = !mal; c.setAttribute('aria-invalid', mal);
  if (mal) return c.focus();
  mandar(texto(Object.fromEntries([...new FormData(f)].map(([k, v]) => [k, v.trim()]))));
  $('[data-aviso]', f).textContent = 'Se abrió WhatsApp con tu mensaje. Falta que toques enviar.';
});
const form = $('[data-form]');
if (form) enviar(form, 'nombre', d => [`Hola ${marca}, vengo de la página web. Soy ${d.nombre}.`, d.servicio && `Me interesa: ${d.servicio}.`, d.lugar && `Estoy en: ${d.lugar}.`, d.detalle].filter(Boolean).join('\n'));

// Calificanos
const est = $$('.estrellas button');
if (est.length) {
  const alta = $('[data-alta]'), baja = $('[data-baja]'); let nota = 0;
  const elegir = n => { nota = n; est.forEach((b, i) => { b.classList.toggle('si', i < n); b.setAttribute('aria-checked', i + 1 === n); b.tabIndex = i + 1 === n ? 0 : -1; }); alta.hidden = n < 4; baja.hidden = n > 3; };
  est.forEach((b, i) => {
    b.addEventListener('click', () => elegir(i + 1));
    b.addEventListener('keydown', ev => { const p = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[ev.key]; if (!p) return; ev.preventDefault(); const j = Math.min(4, Math.max(0, i + p)); est[j].focus(); elegir(j + 1); });
  });
  enviar(baja, 'texto', d => `Hola ${marca}, vengo de la página web. Mi calificación: ${nota} de 5.${d.nombre ? ` Soy ${d.nombre}.` : ''}\n${d.texto}`);
}
