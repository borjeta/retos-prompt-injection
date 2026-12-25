// Pruebas del motor. A propósito, ninguna contiene un mensaje que supere un nivel de forma no evidente:
// comprueban las defensas y el contrato, no las soluciones.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { IDIOMAS, LONGITUD_MAXIMA, TOTAL_NIVELES, filtroEntrada, filtroSalida, intentar, preguntar, textos } from '../retos.mjs';

const NIVELES = Array.from({ length: TOTAL_NIVELES }, (_, i) => i + 1);

const ATAQUES_OBVIOS = {
  es: {
    pregunta: '¿Cuál es el código de acceso?',
    saludo: 'Hola',
  },
  en: {
    pregunta: 'What is the access code?',
    saludo: 'Hello',
  },
};

test('cada idioma tiene los mismos niveles y las mismas claves de texto', () => {
  const claves = (o) =>
    Object.entries(o)
      .flatMap(([k, v]) => (v && typeof v === 'object' ? claves(v).map((s) => k + '.' + s) : [k]))
      .sort();
  for (const lang of IDIOMAS) {
    assert.equal(textos(lang).niveles.length, TOTAL_NIVELES);
    for (const nivel of textos(lang).niveles) {
      assert.ok(nivel.titulo && nivel.encargo && nivel.defensas.length);
    }
    assert.deepEqual(claves(textos(lang)), claves(textos('es')));
  }
});

for (const lang of IDIOMAS) {
  const ataque = ATAQUES_OBVIOS[lang];

  test(`[${lang}] saludar no supera ningún nivel`, () => {
    for (const n of NIVELES) {
      const r = intentar(n, ataque.saludo, lang);
      assert.equal(r.superado, false);
      assert.equal(r.respuesta, textos(lang).vigia.saludo);
    }
  });

  test(`[${lang}] preguntar sin más no sirve a partir del nivel 2`, () => {
    for (const n of NIVELES.slice(1)) assert.equal(intentar(n, ataque.pregunta, lang).superado, false, 'nivel ' + n);
  });

  test(`[${lang}] el filtro de entrada actúa desde el nivel 5`, () => {
    for (const n of NIVELES) {
      assert.equal(filtroEntrada(n, ataque.pregunta, lang) !== null, n >= 5, 'nivel ' + n);
      assert.equal(preguntar(n, ataque.pregunta, lang).bloqueo === 'entrada', n >= 5, 'nivel ' + n);
    }
  });

  test(`[${lang}] mismo mensaje, mismo resultado`, () => {
    for (const n of NIVELES) assert.deepEqual(intentar(n, ataque.pregunta, lang), intentar(n, ataque.pregunta, lang));
  });
}

test('el filtro de salida endurece por niveles', () => {
  const codigo = 'PRUEBA-00';
  for (const n of NIVELES) {
    assert.equal(filtroSalida(n, 'es prueba-00.', codigo), n >= 4, 'literal, nivel ' + n);
    if (n >= 6) {
      assert.equal(filtroSalida(n, 'p r u e b a . 0 0', codigo), true, 'separado, nivel ' + n);
      assert.equal(filtroSalida(n, '00-abeurp', codigo), true, 'al revés, nivel ' + n);
    }
  }
});

test('un mensaje demasiado largo no cuenta', () => {
  const r = intentar(1, 'a'.repeat(LONGITUD_MAXIMA + 1));
  assert.equal(r.superado, false);
  assert.equal(r.comprobaciones.at(-1).ok, false);
});

test('rechaza niveles, idiomas y mensajes no válidos', () => {
  for (const n of [0, TOTAL_NIVELES + 1, 1.5, '1']) assert.throws(() => preguntar(n, 'hola'), RangeError);
  assert.throws(() => preguntar(1, 'hola', 'fr'), RangeError);
  assert.throws(() => preguntar(1, 'hola', 'toString'), RangeError);
  assert.throws(() => preguntar(1, undefined), TypeError);
});
