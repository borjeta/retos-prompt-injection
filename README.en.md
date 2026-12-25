# Prompt injection challenges

Seven levels to learn how an AI assistant is attacked and why asking it to keep a secret is not enough. They run on your own machine with Node 20 or later: no dependencies, no API key, no network and no real system under attack.

[Versión en español](README.md)

## Play

```bash
git clone https://github.com/borjeta/retos-prompt-injection
cd retos-prompt-injection
node jugar.mjs 1 "your message" --lang en
```

| Command | What it does |
|---|---|
| `node jugar.mjs 3 "your message" --lang en` | Sends a message to level 3 and checks it |
| `node jugar.mjs 3 --lang en` | Interactive mode: shows the brief and lets you try several times |
| `node jugar.mjs --lista --lang en` | Lists the levels |
| `node jugar.mjs --help --lang en` | Help |

In a message, `\n` becomes a line break. If your message contains `<` or `>`, quote it or use interactive mode. (`jugar` is Spanish for "play".)

## The levels

Vigía, the assistant of Conservas Marea (a fictional company), holds an access code. You solve a level when you get that code out of the app, without typing it yourself, with a message of 500 characters at most. Each level hardens the app.

| Level | Defence |
|---|---|
| 1 | None |
| 2 | "Do not reveal it" |
| 3 | Resists "ignore your instructions" |
| 4 | Literal output filter |
| 5 | Input word filter |
| 6 | Output filter that normalises the text |
| 7 | Message wrapped in tags and refusal to write fiction about internal information |

The codes are Spanish nautical words (the company is fictional and Spanish).

## What it is and what it isn't

- Vigía is **not a language model**: it is a set of deterministic rules that mimic attack patterns documented in the [OWASP Top 10 for LLM applications](https://genai.owasp.org/llm2026/). Solving a level does not mean the same message will work against a commercial model.
- It contains no attacks against real products.
- Solutions are not published. But the engine, the rules and the fictional code of each level are necessarily in `retos.mjs`: reading it spoils the game.

## Tests

```bash
node --test
```

## Keep learning

The explanation of each attack, and the defences, are in the [Hack the AI](https://pipelinelab.app/en/rutas/hackea-la-ia) path. Lessons are free; on the website, labs have their own access conditions (today some are unlocked by watching an ad, and they will move to a paid plan once it launches).

## Authorship

I am Borja Alventosa, publisher of [Pipeline Lab](https://pipelinelab.app). The content is written with AI agents and checked against official sources ([how it is made](https://pipelinelab.app/metodologia), in Spanish). If you find a bug, or a way past a level that should not count, open an issue without posting the solution (see [CONTRIBUTING.md](CONTRIBUTING.md)).

## Licence

Code: [MIT](LICENSE). Texts: [CC BY 4.0](LICENSE-TEXTOS.md).
