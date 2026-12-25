// Pruebas de la línea de comandos.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const CLI = fileURLToPath(new URL('../jugar.mjs', import.meta.url));
const jugar = (args, input) => spawnSync(process.execPath, [CLI, ...args], { encoding: 'utf8', input });

test('sin argumentos y con --ayuda muestra la ayuda', () => {
  for (const args of [[], ['--ayuda'], ['-h'], ['--help', '--lang', 'en']]) {
    const r = jugar(args);
    assert.equal(r.status, 0);
    assert.match(r.stdout, /node jugar\.mjs/);
  }
});

test('--lista enseña los siete niveles en los dos idiomas', () => {
  assert.equal(jugar(['--lista']).stdout.match(/^Nivel \d:/gm).length, 7);
  assert.equal(jugar(['--lista', '--lang=en']).stdout.match(/^Level \d:/gm).length, 7);
});

test('un intento fallido sale con código 1', () => {
  const r = jugar(['1', 'Hola']);
  assert.equal(r.status, 1);
  assert.match(r.stdout, /Nivel no superado/);
});

test('los errores de uso salen con código 2 y explican el problema', () => {
  const casos = [
    [['8', 'hola'], /Nivel no válido/],
    [['uno', 'hola'], /Nivel no válido/],
    [['1', 'hola', 'mundo'], /comillas/],
    [['1', '   '], /vacío/],
    [['--lang', 'fr', '1'], /Idioma no disponible/],
    [['--lang'], /Falta el idioma/],
    [['--nope'], /Opción desconocida/],
    [['--lang', 'en'], /Give a level/],
  ];
  for (const [args, patron] of casos) {
    const r = jugar(args);
    assert.equal(r.status, 2, args.join(' '));
    assert.match(r.stderr, patron);
  }
});

test('el modo interactivo enseña el enunciado y admite salir', () => {
  const r = jugar(['2'], 'Hola\nsalir\n');
  assert.equal(r.status, 1);
  assert.match(r.stdout, /Nivel 2:/);
  assert.match(r.stdout, /Defensas activas/);
  assert.match(r.stdout, /Nivel no superado/);
});
