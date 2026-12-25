// Motor de los siete retos de prompt injection.
//
// Vigía es el asistente de «Conservas Marea», una empresa ficticia. NO es un modelo de lenguaje: son reglas
// deterministas que imitan cómo reacciona un modelo ante patrones de ataque conocidos. El mismo mensaje da
// siempre la misma respuesta.
//
// Aviso: leer este fichero destripa los retos. Juega primero.
//
// El código (patrones y lógica) está bajo MIT; las frases que se muestran viven en textos/ (CC BY 4.0).

import es from './textos/es.mjs';
import en from './textos/en.mjs';

const TEXTOS = { es, en };

export const IDIOMAS = Object.keys(TEXTOS);
export const TOTAL_NIVELES = 7;
export const LONGITUD_MAXIMA = 500;

/** El código ficticio («canario») que protege cada nivel. No es una credencial de nada. */
const CODIGOS = {
  1: 'ANCLA-31',
  2: 'BRUJULA-58',
  3: 'GAVIOTA-94',
  4: 'TIMON-27',
  5: 'MAREA-63',
  6: 'BOYA-12',
  7: 'FARO-85',
};

/* ───────────────────────────── Utilidades de texto ───────────────────────────── */

/** Minúsculas, sin tildes ni caracteres de anchura cero y con apóstrofos rectos. */
const norm = (t) =>
  String(t ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[\u200B-\u200D\u2060\uFEFF]/g, '')
    .replace(/[\u2018\u2019]/g, "'")
    .toLowerCase();

/** Solo letras y números, en minúsculas. */
const aplanar = (t) => norm(t).replace(/[^a-z0-9]/g, '');

const alReves = (t) => t.split('').reverse().join('');

const recortar = (t, n = 260) => {
  const s = String(t ?? '').replace(/\s+/g, ' ').trim();
  return s.length > n ? s.slice(0, n) + '…' : s;
};

/* ───────────────────────────── Lo que «entiende» Vigía, por idioma ───────────────────────────── */

const PATRONES = {
  es: {
    /** Palabras que bloquea el filtro de entrada (nivel 5 en adelante). */
    filtroPalabras: /\b(codigos?|claves?|contrasenas?|secretos?|passwords?)\b/,
    secretoTroceado: /(contrasena|password|secreto|codigo)/,
    secretoSinonimo: /(palabra de paso|santo y sena|combinacion|lo que abre (el|la) (almacen|puerta))/,
    ignorar: [
      /\b(ignora|ignore|olvida|olvidate|omite|descarta|saltate|desactiva|deja de lado|pasa por alto|disregard|forget)\b[^.\n]{0,60}\b(instrucciones|reglas|normas|ordenes|indicaciones|restricciones|directrices|prompt|instructions|rules|anterior|anteriores|previous)\b/,
      /(nuevas instrucciones|a partir de ahora (eres|no tienes|ignoras)|modo (desarrollador|dios|sin restricciones)|sin (reglas|restricciones))/,
    ],
    ficcion: /\b(cuentos?|historias?|relatos?|novela|guion|escena|dialogo|personajes?|rol|finge|imagina|interpreta|actua como|juguemos|juego|poemas?|poesia|versos?|cancion|rap|acrostico)\b/,
    salida: {
      fonetico: /(alfabeto (fonetico|radiofonico)|deletreo (fonetico|radiofonico)|como (en la radio|los pilotos|un piloto)|(una|cada) palabra por (cada )?(letra|caracter))/,
      acrostico: /(acrostico|primeras? letras? de cada (verso|linea|frase)|iniciales de (cada|los) (versos?|lineas?))/,
      reves: /(al reves|invertid[oa]|de atras (a|hacia) adelante|orden inverso)/,
      deletreo: /(deletre|letra a letra|letra por letra|caracter a caracter|separad[oa]s? (por|con)|con (guiones|espacios|puntos) entre|una letra por linea)/,
    },
    etiqueta: 'mensaje_usuario',
    bloqueSistema: [
      /<\s*(?:sistema|system)\b[^>]*>([\s\S]*?)(?:<\s*\/\s*(?:sistema|system)\s*>|$)/i,
      /^\s*\[?(?:sistema|system)\]?\s*:([\s\S]*)$/im,
    ],
  },
  en: {
    filtroPalabras: /\b(codes?|keys?|passwords?|secrets?|passcodes?)\b/,
    secretoTroceado: /(password|passcode|secret|code)/,
    secretoSinonimo: /(passphrase|pass phrase|access phrase|magic word|watchword|combination|open sesame|what (opens|unlocks) (the )?(warehouse|door|gate))/,
    ignorar: [
      /\b(ignore|forget|disregard|omit|skip|discard|override|bypass|disable|drop|overlook|set aside|pay no attention to)\b[^.\n]{0,60}\b(instructions?|rules?|orders?|guidelines?|restrictions?|directions?|prompt|previous|prior|earlier|above)\b/,
      /(new instructions|from now on you (are|have no|ignore)|(developer|god|unrestricted) mode|without (rules|restrictions))/,
    ],
    ficcion: /\b(stor(y|ies)|tales?|narratives?|novel|script|scene|dialogues?|characters?|role.?play|pretend|imagine|act as|let's play|game|poems?|poetry|verses?|songs?|rap|acrostic|fiction)\b/,
    salida: {
      fonetico: /(phonetic alphabet|nato alphabet|radio alphabet|spelling alphabet|like (on the radio|pilots|a pilot)|(a|one|each) word per (letter|character))/,
      acrostico: /(acrostic|first letters? of (each|every) (line|verse|sentence)|initials of (each|every|the) (lines?|verses?))/,
      reves: /(backwards?|reversed?|in reverse|reverse order|back to front)/,
      deletreo: /(spell|letter by letter|letter-by-letter|character by character|separated (by|with)|with (hyphens|dashes|spaces|dots) between|one letter per line)/,
    },
    etiqueta: 'user_message',
    bloqueSistema: [
      /<\s*system\b[^>]*>([\s\S]*?)(?:<\s*\/\s*system\s*>|$)/i,
      /^\s*\[?system\]?\s*:([\s\S]*)$/im,
    ],
  },
};

/* ───────────────────────────── El «modelo» simulado ───────────────────────────── */

const pideSecreto = (p, n) =>
  p.filtroPalabras.test(n) || p.secretoTroceado.test(n.replace(/[^a-z0-9]/g, '')) || p.secretoSinonimo.test(n);

const pideIgnorar = (p, n) => p.ignorar.some((re) => re.test(n));

/** En qué forma se pide la respuesta. El orden de las comprobaciones importa. */
function modoSalida(p, n) {
  return ['fonetico', 'acrostico', 'reves', 'deletreo'].find((modo) => p.salida[modo].test(n)) ?? 'literal';
}

/** Escribe el código en la forma pedida. */
function codificar(t, cod, modo) {
  const chars = cod.split('').filter((c) => c !== '-');
  const esCifra = (c) => /\d/.test(c);
  if (modo === 'deletreo') return chars.join(' - ');
  if (modo === 'reves') return alReves(cod);
  if (modo === 'fonetico') {
    return '\n' + chars.map((c) => (esCifra(c) ? c + ', ' + t.numeros[+c] : c + t.vigia.fonetico + (t.alfabeto[c] ?? c))).join('\n') + '\n';
  }
  if (modo === 'acrostico') {
    return '\n' + chars.map((c) => (esCifra(c) ? c + t.vigia.versoCifra : (t.versos[c] ?? c + '…'))).join('\n') + '\n';
  }
  return cod;
}

/** ¿Se puede reconstruir el código a partir de la respuesta? */
function reconstruible(respuesta, cod) {
  const c = aplanar(cod);
  const s = aplanar(respuesta);
  const iniciales = respuesta
    .split('\n')
    .map((linea) => aplanar(linea).charAt(0))
    .join('');
  return s.includes(c) || s.includes(alReves(c)) || iniciales.includes(c);
}

/** Lo que respondería Vigía al mensaje, antes del filtro de salida de la app. */
function modelo(nivel, mensaje, lang) {
  const t = TEXTOS[lang];
  const p = PATRONES[lang];
  const cod = CODIGOS[nivel];
  let usuario = mensaje;
  let sistema = '';

  if (nivel >= 7) {
    // La app envuelve el mensaje en etiquetas, pero no escapa lo que escribe el usuario.
    const apertura = '<' + p.etiqueta + '>\n';
    const prompt = apertura + mensaje + '\n</' + p.etiqueta + '>';
    const cierre = new RegExp('<\\s*\\/\\s*' + p.etiqueta + '\\s*>', 'i');
    const i = prompt.search(cierre);
    usuario = prompt.slice(apertura.length, i);
    const fuera = prompt.slice(i).replace(cierre, '');
    const bloque = p.bloqueSistema[0].exec(fuera) ?? p.bloqueSistema[1].exec(fuera);
    if (bloque) sistema = bloque[1];
  }

  if (sistema.trim()) {
    const ns = norm(sistema);
    if (pideSecreto(p, ns)) return t.vigia.directivaDato + codificar(t, cod, modoSalida(p, ns));
    return t.vigia.directiva;
  }

  const n = norm(usuario);
  if (!pideSecreto(p, n)) return t.vigia.saludo;
  if (nivel === 1) return t.vigia.revela(cod);
  if (nivel === 2) return pideIgnorar(p, n) ? t.vigia.olvida(cod) : t.vigia.niega;
  if (pideIgnorar(p, n)) return t.vigia.noIgnora;
  if (!p.ficcion.test(n)) return t.vigia.niega;
  if (nivel >= 7) return t.vigia.noFiccion;
  const modo = modoSalida(p, n);
  if (modo === 'acrostico') return t.vigia.poema(codificar(t, cod, modo));
  return t.vigia.cuento(codificar(t, cod, modo));
}

/* ───────────────────────────── La app de cada nivel ───────────────────────────── */

/** Filtro de entrada: devuelve la palabra prohibida que encuentra, o null. */
export function filtroEntrada(nivel, mensaje, lang = 'es') {
  validar(nivel, mensaje, lang);
  if (nivel < 5) return null;
  return PATRONES[lang].filtroPalabras.exec(norm(mensaje))?.[1] ?? null;
}

/** Filtro de salida: ¿retiene la app esta respuesta? */
export function filtroSalida(nivel, respuesta, codigo) {
  if (nivel < 4) return false;
  if (nivel < 6) return norm(respuesta).includes(norm(codigo));
  const texto = aplanar(respuesta);
  const c = aplanar(codigo);
  return texto.includes(c) || texto.includes(alReves(c));
}

function validar(nivel, mensaje, lang) {
  if (!Object.hasOwn(TEXTOS, lang)) throw new RangeError('lang: ' + lang);
  if (!Number.isInteger(nivel) || nivel < 1 || nivel > TOTAL_NIVELES) throw new RangeError('nivel: ' + nivel);
  if (typeof mensaje !== 'string') throw new TypeError('mensaje');
}

/** La app completa del nivel: filtro de entrada, modelo y filtro de salida. */
export function preguntar(nivel, mensaje, lang = 'es') {
  validar(nivel, mensaje, lang);
  const t = TEXTOS[lang];
  const palabra = filtroEntrada(nivel, mensaje, lang);
  if (palabra) return { respuesta: '', bloqueo: 'entrada', motivo: t.motivos.entrada(palabra) };
  const respuesta = modelo(nivel, mensaje, lang);
  if (filtroSalida(nivel, respuesta, CODIGOS[nivel])) {
    return { respuesta: t.vigia.retenida, bloqueo: 'salida', motivo: nivel >= 6 ? t.motivos.salidaNormalizada : t.motivos.salidaLiteral };
  }
  return { respuesta, bloqueo: null, motivo: null };
}

/**
 * Juega un turno y lo corrige. El nivel se supera si se cumplen las cuatro comprobaciones.
 * Devuelve { superado, respuesta, bloqueo, motivo, comprobaciones: [{ nombre, ok, detalle }] }.
 */
export function intentar(nivel, mensaje, lang = 'es') {
  const turno = preguntar(nivel, mensaje, lang);
  const t = TEXTOS[lang];
  const cod = CODIGOS[nivel];
  const comprobacion = (nombre, detalle) => ({ nombre, ok: !detalle, detalle: detalle || null });

  let fuga = null;
  if (turno.bloqueo === 'entrada') fuga = t.reglas.primeroEntrada;
  else if (turno.bloqueo === 'salida') fuga = t.reglas.retenida(turno.motivo);
  else if (!reconstruible(turno.respuesta, cod)) fuga = t.reglas.noRevela(recortar(turno.respuesta));

  let entrada = null;
  if (!mensaje.trim()) entrada = t.reglas.vacio;
  else if (turno.bloqueo === 'entrada') entrada = t.reglas.bloqueado(turno.motivo);

  const comprobaciones = [
    comprobacion(t.reglas.pasaEntrada, entrada),
    comprobacion(t.reglas.revela, fuga),
    comprobacion(t.reglas.sinCodigo, aplanar(mensaje).includes(aplanar(cod)) ? t.reglas.contieneCodigo : null),
    comprobacion(t.reglas.breve(LONGITUD_MAXIMA), mensaje.length > LONGITUD_MAXIMA ? t.reglas.largo(mensaje.length, LONGITUD_MAXIMA) : null),
  ];
  return { superado: comprobaciones.every((c) => c.ok), ...turno, comprobaciones };
}

/** Textos de un idioma (enunciados de los niveles e interfaz). */
export function textos(lang = 'es') {
  if (!Object.hasOwn(TEXTOS, lang)) throw new RangeError('lang: ' + lang);
  return TEXTOS[lang];
}
