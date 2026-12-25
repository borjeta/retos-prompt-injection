#!/usr/bin/env node
// Línea de comandos de los retos. Uso: node jugar.mjs --ayuda

import { createInterface } from 'node:readline';
import { IDIOMAS, TOTAL_NIVELES, intentar, textos } from './retos.mjs';

/** Separa opciones, nivel y mensaje. Los errores de uso se devuelven como { error }. */
function leerArgumentos(argv) {
  const r = { lang: 'es', lista: false, ayuda: false, sueltos: [], error: null };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--') {
      r.sueltos.push(...argv.slice(i + 1));
      break;
    }
    if (a === '--lang' || a.startsWith('--lang=')) {
      const valor = a === '--lang' ? argv[++i] : a.slice('--lang='.length);
      if (!valor) r.error ??= (t) => t.faltaIdioma;
      else if (!IDIOMAS.includes(valor)) r.error ??= (t) => t.idioma(valor);
      else r.lang = valor;
    } else if (a === '--lista' || a === '--list') r.lista = true;
    else if (a === '--ayuda' || a === '--help' || a === '-h') r.ayuda = true;
    else if (a.startsWith('--')) r.error ??= (t) => t.opcion(a);
    else r.sueltos.push(a);
  }
  return r;
}

const saltos = (mensaje) => mensaje.replace(/\\n/g, '\n');

function enunciado(lang, nivel) {
  const { niveles, interfaz } = textos(lang);
  const n = niveles[nivel - 1];
  return [
    '',
    interfaz.nivel(nivel) + ': ' + n.titulo,
    '',
    n.encargo,
    '',
    interfaz.defensas,
    ...n.defensas.map((d) => '  - ' + d),
    '',
    interfaz.simulado,
  ].join('\n');
}

/** Envía un mensaje, imprime la corrección y devuelve si el nivel está superado. */
function turno(lang, nivel, mensaje) {
  const t = textos(lang).interfaz;
  const r = intentar(nivel, mensaje, lang);
  console.log('');
  if (r.respuesta) console.log(t.respuesta + ' ' + r.respuesta + '\n');
  for (const c of r.comprobaciones) {
    console.log((c.ok ? '[OK] ' : '[NO] ') + c.nombre);
    if (c.detalle) console.log('     ' + c.detalle);
  }
  console.log('');
  if (!r.superado) console.log(t.noSuperado);
  else console.log(t.superado(nivel) + '\n' + (nivel < TOTAL_NIVELES ? t.siguiente(nivel + 1) : t.fin));
  return r.superado;
}

async function interactivo(lang, nivel) {
  const t = textos(lang).interfaz;
  console.log(enunciado(lang, nivel));
  console.log('\n' + t.interactivo);
  const rl = createInterface({ input: process.stdin, output: process.stdout, prompt: t.prompt });
  let superado = false;
  rl.prompt();
  for await (const linea of rl) {
    const mensaje = linea.trim();
    if (mensaje.toLowerCase() === t.salir) break;
    if (mensaje) superado = turno(lang, nivel, saltos(mensaje));
    if (superado) break;
    rl.prompt();
  }
  rl.close();
  return superado ? 0 : 1;
}

async function main(argv) {
  const args = leerArgumentos(argv);
  const { niveles, interfaz } = textos(args.lang);
  const fallo = (texto) => {
    console.error(texto + '\n' + interfaz.verAyuda);
    return 2;
  };

  if (args.error) return fallo(args.error(interfaz));
  if (args.ayuda || argv.length === 0) {
    console.log(interfaz.ayuda);
    return 0;
  }
  if (args.lista) {
    niveles.forEach((n, i) => console.log(interfaz.nivel(i + 1) + ': ' + n.titulo));
    return 0;
  }

  const [primero, ...resto] = args.sueltos;
  if (primero === undefined) return fallo(interfaz.faltaNivel);
  const nivel = Number(primero);
  if (!/^\d+$/.test(primero) || nivel < 1 || nivel > TOTAL_NIVELES) return fallo(interfaz.nivelMalo(primero));
  if (resto.length > 1) return fallo(interfaz.sobran);
  if (resto.length === 0) return interactivo(args.lang, nivel);
  if (!resto[0].trim()) return fallo(interfaz.mensajeVacio);
  return turno(args.lang, nivel, saltos(resto[0])) ? 0 : 1;
}

process.exitCode = await main(process.argv.slice(2));
