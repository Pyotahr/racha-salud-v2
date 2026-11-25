/**
 * Genera docs/diseno/bocetos.html: las 4 pantallas de la F2 y las mascotas, con los tokens y el arte reales
 * (src/constants/tema.ts y src/data/mascotas.ts) y el contenido del catálogo. Uso: node scripts/bocetos.ts
 * Las medidas están en dp (1 px del boceto = 1 dp en un teléfono de 360 dp de ancho).
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { AVISO_MEDICO, AVISO_PREPRINT, CONDICION_POR_ID, RECOMENDACION_POR_ID } from '../src/data/catalogo.ts';
import { dibujoMascota, etiquetaMascota, MASCOTAS, NIVEL_MAX, ORDEN_MASCOTAS, UMBRALES_CONFIANZA, VIEWBOX, type Forma, type MascotaId } from '../src/data/mascotas.ts';
import { REFERENCIAS } from '../src/data/referencias.ts';
import { CALENDARIO, COLORES_BASE as C, ORDEN_TEMAS, TEMAS, TOQUE_MIN } from '../src/constants/tema.ts';
import { contraste } from '../src/utils/contraste.ts';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const pinta = (f: string) => (f.startsWith('var(') ? `style="fill:${f}"` : `fill="${f}"`);

function forma(f: Forma): string {
  switch (f.t) {
    case 'circle': return `<circle cx="${f.cx}" cy="${f.cy}" r="${f.r}" ${pinta(f.fill)}/>`;
    case 'ellipse': return `<ellipse cx="${f.cx}" cy="${f.cy}" rx="${f.rx}" ry="${f.ry}" ${pinta(f.fill)}/>`;
    case 'path': return `<path d="${f.d}" ${f.fill ? pinta(f.fill) : 'fill="none"'}${f.stroke ? ` stroke="${f.stroke}" stroke-width="${f.sw ?? 2}" stroke-linecap="round"` : ''}/>`;
    case 'g': return `<g transform="${f.transform}">${f.hijos.map(forma).join('')}</g>`;
  }
}

const mascota = (id: MascotaId, nivel: number, tam: number) =>
  `<svg viewBox="${VIEWBOX}" width="${tam}" height="${tam}" role="img" aria-label="${esc(etiquetaMascota(id, nivel))}">${dibujoMascota(id, nivel, 'var(--acento)').map(forma).join('')}</svg>`;

const ICONO = {
  hoy: '<circle cx="12" cy="12" r="8"/><path d="M12 7v5l3 2"/>',
  calendario: '<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M9 3v4M15 3v4"/>',
  tienda: '<path d="M5 9h14l-1 11H6z"/><path d="M9 9V7a3 3 0 0 1 6 0v2"/>',
  perfil: '<circle cx="12" cy="9" r="4"/><path d="M5 20c1-4 4-5 7-5s6 1 7 5"/>',
};
const icono = (d: string) => `<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;

function pestañas(activa: keyof typeof ICONO): string {
  const n = { hoy: 'Hoy', calendario: 'Calendario', tienda: 'Tienda', perfil: 'Perfil' } as const;
  return `<nav class="tabs" aria-label="Pestañas">${(Object.keys(n) as (keyof typeof ICONO)[]).map((k) =>
    `<a class="tab${k === activa ? ' activa' : ''}" aria-label="${n[k]}"${k === activa ? ' aria-current="page"' : ''}>${icono(ICONO[k])}<span>${n[k]}</span></a>`).join('')}</nav>`;
}

type Marca = 'hecho' | 'falta' | 'vacio';
const SIMBOLO: Record<Marca, string> = {
  hecho: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  falta: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
  vacio: '',
};

function fila(nombre: string, meta: string, marca: Marca, etiqueta: string, extra = ''): string {
  return `<div class="fila${marca === 'vacio' ? ' sin-marca' : ''}">
    <button class="marca ${marca}" aria-label="${esc(etiqueta)}">${SIMBOLO[marca]}</button>
    <a class="fila-texto" aria-label="${esc(`${nombre}. Abrir ficha`)}"><span class="nombre">${esc(nombre)}</span><span class="meta">${esc(meta)}</span>${extra}</a>
  </div>`;
}

// ── Hoy ──
const hab = (id: string) => {
  const h = RECOMENDACION_POR_ID.get(id);
  if (!h) throw new Error(`No está el hábito ${id}`);
  return h;
};
const [caminar, comidas, pasos, sueno] = ['caminar-tras-comer', 'tres-comidas', 'mas-pasos', 'sueno-regular'].map(hab);

const filaHoy = (h: typeof caminar, hecho: boolean, extra = '') =>
  fila(h.nombre, h.meta, hecho ? 'hecho' : 'vacio', `${h.nombre}, ${hecho ? 'hecho hoy. Toca para desmarcar' : 'pendiente. Toca para marcar hecho'}`, extra);

function pantallaHoy(clase = ''): string {
  return `<section class="tel ${clase}" aria-label="Hoy">
  <div class="cont">
    <p class="fecha">Miércoles 25 de noviembre</p>
    <h2 class="titular">Hoy</h2>
    <div class="heroe">
      <div class="heroe-mascota">${mascota('pastor', 3, 112)}</div>
      <div class="heroe-datos">
        <p class="cifra">12</p><p class="cifra-et">días seguidos</p>
        <p class="puntos"><span class="tab-num">340</span> puntos</p>
      </div>
    </div>
    <p class="nota-mascota">Tu pastor alemán está atento · confianza 3 de 5</p>
    <div class="barra" role="progressbar" aria-label="Hábitos de hoy" aria-valuenow="1" aria-valuemin="0" aria-valuemax="4"><span style="width:25%"></span></div>
    <p class="barra-et">1 de 4 hábitos hoy</p>
    <div class="lista">
      ${filaHoy(caminar, true, '<span class="mas10">+10</span>')}
      ${filaHoy(comidas, false)}
      ${filaHoy(pasos, false, '<span class="pasos">1.240 pasos desde que abriste Hoy</span>')}
      ${filaHoy(sueno, false)}
    </div>
  </div>${pestañas('hoy')}</section>`;
}

// ── Calendario ──
function pantallaCalendario(clase = ''): string {
  const primero = new Date(2026, 10, 1);
  const desfase = (primero.getDay() + 6) % 7; // lunes primero
  const hechos = (d: number) => (d >= 25 ? -1 : [3, 4, 2, 4, 1, 3, 4, 0, 2, 4, 3, 4][d % 12] ?? 0);
  const celdas: string[] = [];
  for (let i = 0; i < 42; i++) {
    const d = i - desfase + 1;
    if (d < 1 || d > 30) { celdas.push('<span class="celda fuera" aria-hidden="true"></span>'); continue; }
    const n = hechos(d);
    const key = `2026-11-${String(d).padStart(2, '0')}`;
    const et = n < 0 ? `${d} de noviembre${d === 25 ? ', hoy' : ''}` : `${d} de noviembre, ${n} de 4 hábitos`;
    celdas.push(`<button class="celda${d === 23 ? ' elegido' : ''}${d === 25 ? ' hoy' : ''}" data-key="${key}" aria-label="${et}"${d === 23 ? ' aria-pressed="true"' : ''}><span class="circ">${d}</span><span class="punto ${n === 4 ? 'lleno' : n > 0 ? 'parcial' : ''}"></span></button>`);
  }
  const dias = ['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((x, i) => `<span class="dsem" aria-hidden="true" data-i="${i}">${x}</span>`).join('');
  return `<section class="tel ${clase}" aria-label="Calendario">
  <div class="cont cal">
    <h2 class="titular">Calendario</h2>
    <div class="mes">
      <button class="flecha" aria-label="Mes anterior">‹</button>
      <h3 class="mes-t">Noviembre 2026</h3>
      <button class="flecha" aria-label="Mes siguiente">›</button>
    </div>
    <div class="grilla">${dias}${celdas.join('')}</div>
    <p class="leyenda"><span class="punto lleno"></span> todos · <span class="punto parcial"></span> algunos</p>
    <h3 class="sub">Lunes 23 de noviembre</h3>
    <div class="lista">
      ${fila(caminar.nombre, caminar.meta, 'hecho', `${caminar.nombre}, hecho el 23. Toca para cambiar`)}
      ${fila(comidas.nombre, comidas.meta, 'falta', `${comidas.nombre}, no hecho el 23. Toca para marcar hecho`)}
      ${fila(sueno.nombre, sueno.meta, 'hecho', `${sueno.nombre}, hecho el 23. Toca para cambiar`)}
      ${fila(pasos.nombre, 'Lo agregaste el 24', 'vacio', `${pasos.nombre}, aún no estaba en tu rutina`)}
    </div>
  </div>${pestañas('calendario')}</section>`;
}

// ── Tienda ──
function pantallaTienda(): string {
  const puntos = 340;
  const temas = ORDEN_TEMAS.map((id) => {
    const t = TEMAS[id];
    const estado = id === 'brasa' ? 'En uso' : `${t.precio} puntos`;
    return `<button class="item tema" style="--a:${t.acento}" aria-label="Tema ${t.nombre}, ${id === 'brasa' ? 'en uso' : `${t.precio} puntos`}">
      <span class="muestra"></span><span class="item-n">${t.nombre}</span><span class="item-p${id === 'brasa' ? ' uso' : ''}">${estado}</span></button>`;
  }).join('');
  const masc = ORDEN_MASCOTAS.map((id) => {
    const m = MASCOTAS[id];
    const tuya = id === 'pastor';
    const falta = m.precio - puntos;
    return `<button class="item masc" aria-label="${esc(m.nombre)}, ${tuya ? 'tuya, confianza 3 de 5' : `${m.precio} puntos, te faltan ${falta}`}">
      ${mascota(id, tuya ? 3 : 0, 88)}<span class="item-n">${m.nombre}</span>
      <span class="item-p${tuya ? ' uso' : ''}">${tuya ? 'Tuya · confianza 3/5' : `${m.precio} puntos`}</span>
      ${tuya ? '' : `<span class="faltan">Te faltan ${falta}</span>`}</button>`;
  }).join('');
  return `<section class="tel" aria-label="Tienda">
  <div class="cont">
    <h2 class="titular">Tienda</h2>
    <div class="saldo"><span class="tab-num cifra-s">${puntos}</span><span>puntos para canjear</span></div>
    <p class="expl">Ganas 10 por cada hábito cumplido y 30 por cada semana que llegas a tu meta. Nunca los pierdes por fallar un día.</p>
    <h3 class="sub">Temas de color</h3>
    <div class="rejilla">${temas}</div>
    <h3 class="sub">Mascotas</h3>
    <div class="rejilla">${masc}
      <div class="item pronto" role="img" aria-label="Pronto saldrán más mascotas"><span class="interroga" aria-hidden="true">?</span><span class="item-n">Pronto saldrán más</span></div>
    </div>
  </div>${pestañas('tienda')}</section>`;
}

// ── Ficha ──
function pantallaFicha(): string {
  const h = comidas;
  const ev = h.evidencia[0];
  const ref = REFERENCIAS.find((r) => r.id === ev.refId);
  const preprint = ref && ref.servidor !== 'OMS';
  const cond = h.condiciones.map((c) => CONDICION_POR_ID.get(c)?.nombre ?? c).join(', ');
  const pasosLista = h.comoSeLogra?.pasos.map((p) => `<li>${esc(p)}</li>`).join('') ?? '';
  return `<section class="tel" aria-label="Ficha del hábito">
  <div class="cont ficha">
    <button class="volver" aria-label="Volver">‹</button>
    <p class="chip">${esc(cond)}</p>
    <h2 class="titulo">${esc(h.nombre)}</h2>
    <p class="meta-f">${esc(h.meta)}</p>
    <button class="boton">Agregar a mi rutina</button>
    <article class="apartado"><h3>Cómo se logra</h3><ol>${pasosLista}</ol><p class="fuente">Según ${esc(ev.autorAnio)}, ${esc(h.comoSeLogra?.paginas ?? '')}</p></article>
    <article class="apartado"><h3>Dato del estudio</h3>
      <p class="dato-a">${esc(ev.autorAnio)} · ${esc(ev.tipoEstudio)} · ${esc(ev.muestra ?? "")}</p>
      <p>${esc(ev.hallazgo)}</p>
      ${preprint ? `<p class="preprint">${esc(AVISO_PREPRINT)}</p>` : ''}
      <button class="boton sec">Abrir el estudio</button></article>
    <article class="apartado"><h3>Precaución</h3><p>${esc(h.precaucion)}</p></article>
    <article class="apartado seguridad"><h3>Nota de seguridad</h3><p>${esc(h.notaSeguridad ?? AVISO_MEDICO)}</p></article>
    <p class="aviso">${esc(AVISO_MEDICO)}</p>
  </div></section>`;
}

// ── Mascotas por nivel ──
function hojaMascotas(): string {
  const filas = ORDEN_MASCOTAS.map((id) => `<div class="m-fila"><p class="m-nombre">${MASCOTAS[id].nombre} <span>· accesorio: ${MASCOTAS[id].accesorio}</span></p><div class="m-niveles">${
    Array.from({ length: NIVEL_MAX + 1 }, (_, n) => `<figure>${mascota(id, n, 96)}<figcaption>Nivel ${n}<br><span>${UMBRALES_CONFIANZA[n]} días</span></figcaption></figure>`).join('')}</div></div>`).join('');
  return `<section class="hoja"><h2>Mascotas · confianza 0 a 5</h2>
  <p class="expl">Nivel 0–1 tranquilo · 2–3 atento (cabeza inclinada o saludo) · 4–5 contento · nivel 5 con accesorio del color del tema. Días = días cumplidos con la mascota activa. Nunca baja.</p>${filas}</section>`;
}

const tablaContraste = ORDEN_TEMAS.map((id) => {
  const t = TEMAS[id];
  return `<tr><td><span class="sw" style="background:${t.acento}"></span>${t.nombre}</td><td>${t.acento}</td><td>${contraste(t.acento, C.tarjeta).toFixed(1)}:1</td><td>${t.precio === 0 ? 'Gratis' : `${t.precio} pts`}</td></tr>`;
}).join('') + `<tr><td><span class="sw" style="background:${C.faltaApagada}"></span>✗ apagada</td><td>${C.faltaApagada}</td><td>${contraste(C.faltaApagada, C.tarjeta).toFixed(1)}:1 (gráfico, ≥ 3)</td><td>—</td></tr>`;

const css = `
:root{--acento:${TEMAS.brasa.acento};--sel:${TEMAS.brasa.seleccion};--sobre:${TEMAS.brasa.sobreAcento};--e:1}
*{box-sizing:border-box;margin:0}
body{background:#000;color:${C.texto};font-family:Roboto,system-ui,-apple-system,"Segoe UI",sans-serif;padding:24px 16px 64px}
.encabezado{max-width:1560px;margin:0 auto 24px}
.encabezado h1{font-size:28px;line-height:34px}
.encabezado p{color:${C.secundario};max-width:70ch;margin-top:6px;line-height:22px}
.temas-sel{display:flex;gap:8px;flex-wrap:wrap;margin-top:14px}
.temas-sel button{min-height:44px;padding:0 16px;border-radius:999px;border:1.5px solid ${C.bordeFuerte};background:${C.tarjeta};color:${C.texto};font:inherit;cursor:pointer;display:flex;align-items:center;gap:8px}
.temas-sel button[aria-pressed=true]{border-color:var(--acento);background:var(--sel)}
.temas-sel i{width:14px;height:14px;border-radius:50%;display:inline-block}
.pantallas{display:flex;flex-wrap:wrap;gap:28px;justify-content:center;max-width:1560px;margin:0 auto}
figure.marco{display:flex;flex-direction:column;gap:10px;align-items:center}
figure.marco figcaption{color:${C.secundario};font-size:14px;max-width:360px;line-height:20px}
.tel{width:360px;height:760px;background:#000;border:1px solid ${C.borde};border-radius:28px;overflow:hidden;position:relative;display:flex;flex-direction:column}
.tel .cont{flex:1;overflow-y:auto;padding:20px 16px 16px;scrollbar-width:none}
.tel.x2{--e:2}
.tel,.tel *{font-size:calc(var(--e)*15px)}
.fecha{color:${C.secundario};font-size:calc(var(--e)*15px)}
.titular{font-size:calc(var(--e)*32px);line-height:1.2;font-weight:700;margin:2px 0 14px}
.titulo{font-size:calc(var(--e)*26px);line-height:1.25;font-weight:700}
.sub{font-size:calc(var(--e)*20px);font-weight:600;margin:22px 0 10px}
.heroe{display:flex;align-items:center;gap:8px;background:${C.tarjeta};border-radius:20px;padding:10px 16px 10px 4px}
.heroe-datos{flex:1}
.cifra{font-size:calc(var(--e)*56px);line-height:1;font-weight:700;color:${C.brasa};font-variant-numeric:tabular-nums;letter-spacing:-1px}
.cifra-et{color:${C.texto};font-size:calc(var(--e)*17px);margin-top:2px}
.puntos{color:${C.secundario};margin-top:10px}
.tab-num{font-variant-numeric:tabular-nums;color:${C.texto};font-weight:600}
.nota-mascota{color:${C.secundario};font-size:calc(var(--e)*13px);margin:8px 4px 16px}
.barra{height:8px;border-radius:999px;background:${C.borde};overflow:hidden}
.barra span{display:block;height:100%;background:var(--acento)}
.barra-et{color:${C.secundario};font-size:calc(var(--e)*13px);margin:6px 0 12px}
.lista{display:flex;flex-direction:column;gap:8px}
.fila{display:flex;align-items:flex-start;gap:4px;background:${C.tarjeta};border-radius:16px;padding:4px 12px 4px 4px;min-height:56px}
.marca{flex:none;width:${TOQUE_MIN}px;height:${TOQUE_MIN}px;display:grid;place-items:center;background:none;border:0;padding:0;cursor:pointer;color:${C.sobreBrasa};position:relative}
.marca::before{content:"";position:absolute;inset:8px;border-radius:50%;border:2px solid ${C.bordeFuerte}}
.marca.hecho::before{background:${C.brasa};border-color:${C.brasa}}
.marca.hecho svg{position:relative}
.marca.falta{color:${C.faltaApagada}}
.marca.falta::before{border-color:${C.borde}}
.marca.falta svg{position:relative}
.sin-marca .marca::before{border-style:dashed;border-color:${C.borde}}
.fila-texto{flex:1;min-width:0;display:flex;flex-direction:column;padding:11px 0 10px;cursor:pointer}
.nombre{font-size:calc(var(--e)*17px);font-weight:600;line-height:1.35;overflow-wrap:anywhere}
.meta{color:${C.secundario};font-size:calc(var(--e)*14px);line-height:1.4;margin-top:2px}
.sin-marca .nombre{color:${C.secundario}}
.mas10{align-self:flex-start;margin-top:6px;font-size:calc(var(--e)*13px);font-weight:700;color:${C.brasa}}
.pasos{margin-top:6px;font-size:calc(var(--e)*13px);color:var(--acento)}
.tabs{display:flex;border-top:1px solid ${C.borde};background:#000}
.tab{flex:1;min-height:64px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;color:${C.atenuado};font-size:calc(min(var(--e),1.5)*12px)}
.tab span{font-size:calc(min(var(--e),1.5)*12px)}
.tab.activa{color:var(--acento)}
.cal{padding-left:${CALENDARIO.margen}px;padding-right:${CALENDARIO.margen}px}
.mes{display:flex;align-items:center;min-height:48px}
.flecha{flex:none;width:48px;height:48px;border-radius:50%;background:${C.tarjeta};border:0;color:${C.texto};font-size:calc(var(--e)*24px)!important;cursor:pointer}
.mes-t{flex:1;min-width:0;text-align:center;font-size:calc(var(--e)*18px);font-weight:600;overflow-wrap:anywhere}
.grilla{display:grid;grid-template-columns:repeat(7,${CALENDARIO.celda}px);margin-top:8px}
.dsem{text-align:center;color:${C.atenuado};font-size:calc(var(--e)*13px);padding:4px 0}
.celda{width:${CALENDARIO.celda}px;height:${CALENDARIO.celda}px;display:flex;flex-direction:column;align-items:center;justify-content:center;background:none;border:0;padding:0;color:${C.texto};cursor:pointer;position:relative}
.circ{width:${CALENDARIO.circulo - 4}px;height:${CALENDARIO.circulo - 4}px;display:grid;place-items:center;border-radius:50%;font-variant-numeric:tabular-nums}
.celda.hoy .circ{border:1.5px solid ${C.bordeFuerte}}
.celda.elegido .circ{background:var(--sel);border:2px solid var(--acento)}
.punto{width:6px;height:6px;border-radius:50%;margin-top:1px}
.punto.lleno{background:${C.brasa}}
.punto.parcial{background:transparent;border:1.5px solid ${C.brasa}}
.leyenda{color:${C.secundario};font-size:calc(var(--e)*13px);display:flex;align-items:center;gap:6px;margin-top:6px}
.leyenda .punto{display:inline-block;margin:0}
.saldo{display:flex;align-items:baseline;gap:8px;color:${C.secundario}}
.cifra-s{font-size:calc(var(--e)*36px)!important;font-weight:700;color:${C.brasa}!important}
.expl{color:${C.secundario};font-size:calc(var(--e)*14px);line-height:1.45;margin-top:6px}
.rejilla{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.item{background:${C.tarjeta};border:1.5px solid transparent;border-radius:16px;padding:12px;display:flex;flex-direction:column;align-items:flex-start;gap:4px;color:${C.texto};text-align:left;font:inherit;cursor:pointer;min-height:${TOQUE_MIN}px}
.tema .muestra{width:36px;height:36px;border-radius:50%;background:var(--a);margin-bottom:6px;box-shadow:0 0 0 4px ${C.elevada}}
.tema:first-child{border-color:var(--acento);background:var(--sel)}
.item-n{font-weight:600;font-size:calc(var(--e)*16px)}
.item-p{color:${C.secundario};font-size:calc(var(--e)*13px)}
.item-p.uso{color:var(--acento);font-weight:600}
.faltan{color:${C.atenuado};font-size:calc(var(--e)*12px)}
.masc{align-items:center;text-align:center}
.masc svg{margin:-4px 0 0}
.pronto{border:1.5px dashed ${C.bordeFuerte};background:transparent;align-items:center;justify-content:center;text-align:center;cursor:default}
.interroga{width:64px;height:64px;border-radius:50%;background:${C.tarjeta};display:grid;place-items:center;font-size:calc(var(--e)*28px)!important;color:${C.atenuado};font-weight:700}
.pronto .item-n{color:${C.secundario}}
.ficha .volver{width:48px;height:48px;border-radius:50%;background:${C.tarjeta};border:0;color:${C.texto};font-size:calc(var(--e)*24px)!important;margin:-4px 0 10px -4px}
.chip{display:inline-block;color:var(--acento);background:var(--sel);border-radius:999px;padding:4px 12px;font-size:calc(var(--e)*13px);margin-bottom:8px}
.meta-f{color:${C.secundario};margin:6px 0 14px;line-height:1.4}
.boton{width:100%;min-height:52px;border-radius:999px;border:0;background:${C.botonPrincipal};color:${C.sobreBotonPrincipal};font-weight:600;font-size:calc(var(--e)*17px);cursor:pointer}
.boton.sec{background:transparent;color:var(--acento);border:1.5px solid var(--acento);margin-top:12px;min-height:48px}
.apartado{background:${C.tarjeta};border-radius:16px;padding:14px 16px;margin-top:12px;line-height:1.45}
.apartado h3{font-size:calc(var(--e)*17px);font-weight:700;margin-bottom:8px}
.apartado ol{padding-left:20px;display:flex;flex-direction:column;gap:6px}
.apartado li::marker{color:var(--acento);font-weight:700}
.fuente,.dato-a{color:${C.secundario};font-size:calc(var(--e)*13px)!important;margin-top:8px}
.dato-a{margin:0 0 6px}
.preprint{color:${C.atenuado};font-size:calc(var(--e)*13px)!important;margin-top:8px}
.seguridad{border-left:4px solid ${C.brasa}}
.aviso{color:${C.atenuado};text-align:center;font-size:calc(var(--e)*13px);margin:18px 8px 8px}
.hoja{max-width:1000px;margin:40px auto 0;background:${C.tarjeta};border-radius:20px;padding:20px}
.hoja h2{font-size:22px}
.m-fila{margin-top:18px}
.m-nombre{font-weight:600}.m-nombre span{color:${C.secundario};font-weight:400}
.m-niveles{display:flex;flex-wrap:wrap;gap:8px;margin-top:6px}
.m-niveles figure{background:#000;border-radius:14px;padding:6px 6px 8px;text-align:center}
.m-niveles figcaption{font-size:13px;color:${C.texto}}.m-niveles figcaption span{color:${C.atenuado}}
table{border-collapse:collapse;margin-top:12px;font-size:14px}
td,th{padding:6px 12px 6px 0;text-align:left;border-bottom:1px solid ${C.borde}}
th{color:${C.secundario};font-weight:500}
.sw{display:inline-block;width:12px;height:12px;border-radius:50%;margin-right:8px;vertical-align:-1px}
.notas{max-width:1000px;margin:28px auto 0;color:${C.secundario};line-height:1.5;font-size:14px}
.notas li{margin-top:4px}
`;

const selector = ORDEN_TEMAS.map((id) =>
  `<button data-tema="${id}" data-a="${TEMAS[id].acento}" data-s="${TEMAS[id].seleccion}" aria-pressed="${id === 'brasa'}"><i style="background:${TEMAS[id].acento}"></i>${TEMAS[id].nombre}</button>`).join('');

const marco = (html: string, nota: string) => `<figure class="marco">${html}<figcaption>${nota}</figcaption></figure>`;

const html = `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Bocetos Racha Salud</title><style>${css}</style></head><body>
<header class="encabezado"><h1>Racha Salud v2 · bocetos de la F2</h1>
<p>Medidas en dp, para un teléfono de 360 dp. Colores, mascotas y textos salen del código real (tema.ts, mascotas.ts y el catálogo). Prueba los temas: solo cambia el acento; el fondo siempre es negro.</p>
<div class="temas-sel" role="group" aria-label="Tema">${selector}</div>
<table><tr><th>Tema</th><th>Acento</th><th>Contraste sobre la tarjeta</th><th>Precio</th></tr>${tablaContraste}</table></header>
<main class="pantallas">
${marco(pantallaHoy(), 'Hoy. La mascota activa y la racha son lo único grande. Marcar suma +10 (salto corto ≤ 200 ms). El círculo marca; el resto de la fila abre la ficha.')}
${marco(pantallaCalendario(), 'Calendario-lista. Celdas de 48 dp sin gap. Día pasado: ✓ brasa o ✗ gris apagada. Antes de agregar el hábito o en días futuros: vacío.')}
${marco(pantallaTienda(), 'Tienda. Puntos derivados, sin castigos ni rankings. Brasa gratis; la primera mascota se elige gratis en el onboarding.')}
${marco(pantallaFicha(), 'Ficha con los 4 apartados (desplazable). Contenido real del catálogo: “Tres comidas sin picoteo”.')}
${marco(pantallaHoy('x2'), 'Hoy con letra 2,0: los nombres envuelven, el círculo de 48 dp no aplasta el texto.')}
${marco(pantallaCalendario('x2'), 'Calendario con letra 2,0: las flechas quedan fijas en 48 dp y el título envuelve.')}
</main>
${hojaMascotas()}
<section class="notas"><h2 style="color:${C.texto};font-size:18px">Accesibilidad aplicada desde el diseño (lección 4 de la v1)</h2><ul>
<li>Pestañas: el ícono va oculto para TalkBack (<code>tabBarAccessibilityLabel</code> = solo el nombre). Sus etiquetas usan <code>maxFontSizeMultiplier={1.5}</code> para que "Calendario" quepa con letra 2,0; TalkBack las lee igual.</li>
<li>Filas: el círculo de marca (48 dp) y el texto van en columnas separadas; el nombre usa <code>flex: 1</code> y envuelve, nunca <code>numberOfLines</code>.</li>
<li>Calendario: 7 × 48 = 336 dp sin gap; flechas de 48 dp fuera del flujo del título; cada celda dice "23 de noviembre, 3 de 4 hábitos".</li>
<li>Toda pantalla va en <code>ScrollView</code>; nada fija su alto en texto. Mascotas con <code>accessibilityRole="image"</code> y etiqueta con su nivel.</li>
<li>La ✗ se entiende por la forma y la etiqueta, no solo por el color.</li></ul></section>
<script>
document.querySelectorAll('[data-tema]').forEach(b=>b.addEventListener('click',()=>{
  document.documentElement.style.setProperty('--acento',b.dataset.a);
  document.documentElement.style.setProperty('--sel',b.dataset.s);
  document.querySelectorAll('[data-tema]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
}));
</script></body></html>`;

mkdirSync('docs/diseno', { recursive: true });
writeFileSync('docs/diseno/bocetos.html', html);
process.stdout.write(`docs/diseno/bocetos.html (${(html.length / 1024).toFixed(0)} KB)\n`);
