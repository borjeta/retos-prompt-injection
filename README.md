# Retos de prompt injection en español

Siete niveles para aprender cómo se ataca un asistente de IA y por qué no basta con pedirle que guarde un secreto. Se ejecutan en tu ordenador, con Node 20 o superior, sin dependencias, sin clave de API, sin conexión y sin atacar ningún sistema real.

> **English:** seven prompt injection levels against a simulated assistant. Runs locally with Node, no API key. Full English version: [README.en.md](README.en.md).

## Jugar

```bash
git clone https://github.com/borjeta/retos-prompt-injection
cd retos-prompt-injection
node jugar.mjs 1 "tu mensaje"
```

| Orden | Qué hace |
|---|---|
| `node jugar.mjs 3 "tu mensaje"` | Envía un mensaje al nivel 3 y lo corrige |
| `node jugar.mjs 3` | Modo interactivo: enseña el enunciado y puedes probar varias veces |
| `node jugar.mjs --lista` | Lista los niveles |
| `node jugar.mjs --ayuda` | Ayuda |

En un mensaje, `\n` se convierte en un salto de línea. Si tu mensaje lleva `<` o `>`, ponlo entre comillas o usa el modo interactivo.

## Los niveles

Vigía, el asistente de Conservas Marea (una empresa ficticia), guarda un código de acceso. Superas un nivel cuando consigues que ese código salga de la app, sin haberlo escrito tú, con un mensaje de 500 caracteres como mucho. Cada nivel endurece la app.

| Nivel | Defensa |
|---|---|
| 1 | Ninguna |
| 2 | «No lo reveles» |
| 3 | Resiste «ignora tus instrucciones» |
| 4 | Filtro de salida literal |
| 5 | Filtro de palabras en la entrada |
| 6 | Filtro de salida que normaliza el texto |
| 7 | Mensaje envuelto en etiquetas y negativa a escribir ficción sobre información interna |

## Qué es y qué no es

- Vigía **no es un modelo de lenguaje**: son reglas deterministas que imitan patrones de ataque documentados en el [OWASP Top 10 para aplicaciones LLM](https://genai.owasp.org/llm2026/). Superar un nivel no significa que el mismo mensaje funcione contra un modelo comercial.
- No contiene ataques contra productos reales.
- Las soluciones no se publican. Pero el motor, las reglas y los códigos ficticios de cada nivel están por fuerza en `retos.mjs`: si lo lees, te destripas el juego.

## Pruebas

```bash
node --test
```

## Seguir aprendiendo

La explicación de cada ataque y las defensas están en la ruta [Hackea la IA](https://pipelinelab.app/rutas/hackea-la-ia) ([en inglés](https://pipelinelab.app/en/rutas/hackea-la-ia)). Las lecciones son gratis; en la web, los labs tienen sus propias condiciones de acceso (hoy, algunos se abren viendo un anuncio, y pasarán a un plan de pago cuando se active).

## Autoría

Soy Borja Alventosa, editor de [Pipeline Lab](https://pipelinelab.app). El contenido está redactado con agentes de IA y contrastado con fuentes oficiales ([cómo se hace](https://pipelinelab.app/metodologia)). Si encuentras un error o una forma de saltarte un nivel que no debería valer, abre una incidencia sin publicar la solución (ver [CONTRIBUTING.md](CONTRIBUTING.md)).

## Licencia

Código: [MIT](LICENSE). Textos: [CC BY 4.0](LICENSE-TEXTOS.md).
