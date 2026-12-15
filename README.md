# Tarela CLI

[Español](#español) · [Português do Brasil](#português-do-brasil) · [English](#english)

[Node.js 20+](https://nodejs.org/) · [npm](https://www.npmjs.com/package/@tarela/cli) · [v0.5.0](https://github.com/novator-ai/tarela-cli/releases/tag/v0.5.0) · [MIT](LICENSE) © Novator AI

[Probar sin instalar](https://tarela.app/novedades?nota=hueco-en-la-agenda&lang=es-419) · [Testar sem instalar](https://tarela.app/novedades?nota=muse-brasil-stock&lang=pt-BR) · [Try in your browser](https://tarela.app/novedades?nota=contar-la-sucursal-correcta&lang=en)

## Español

Practica decisiones de ventas, citas e inventario desde la terminal. Tarela CLI trae ejercicios de comercios en español latinoamericano, portugués de Brasil e inglés. Para leerlos solo necesitas Node.js y conexión a internet. No necesitas una cuenta ni una clave.

**¿A quién le ofreces la hora libre?** En el salón se liberaron 60 minutos. Una persona pidió un corte de 45 minutos y otra un tinte de 90. Antes de escribirles, revisa qué servicio cabe en la agenda.

```sh
npx --yes @tarela/cli@0.5.0 notes hueco-en-la-agenda --lang es-419
```

La terminal muestra el caso, los puntos que debes revisar y una tarea para tu asistente. [Comprueba tu respuesta en el navegador](https://tarela.app/novedades?nota=hueco-en-la-agenda&lang=es-419). El comando no envía mensajes ni confirma citas.

**[Juega en equipo](https://tarela.app/novedades?utm_source=github&utm_medium=readme&utm_campaign=retos_es#retos)** · Elige tres casos de citas, ventas o inventario. Copia una plantilla para tu negocio. Después de resolver un caso, invita a alguien por WhatsApp sin revelar la respuesta.

[Más ejemplos](https://tarela.app/desarrolladores) · [Novedades y suscripción](https://tarela.app/novedades#cambios) · [Proponer un ejercicio](https://github.com/novator-ai/tarela-cli/issues/new?template=feature.yml)

## Português do Brasil

Pratique decisões de vendas, agendamentos e estoque no terminal. A Tarela CLI traz exercícios em português do Brasil, espanhol latino-americano e inglês. Para consultar os exemplos, basta ter Node.js e acesso à internet. Não precisa de conta nem de chave.

**Dá para prometer duas canecas pelo Instagram?** Na prateleira há três canecas azuis de 350 ml. Duas já estão reservadas. Confira o que está disponível antes de responder à cliente.

```sh
npx --yes @tarela/cli@0.5.0 notes muse-brasil-stock --lang pt-BR
```

O terminal mostra o caso, os pontos de conferência e uma tarefa para o seu assistente. [Confira sua resposta no navegador](https://tarela.app/novedades?nota=muse-brasil-stock&lang=pt-BR). O comando não envia mensagens nem altera o estoque.

**[Pratique em equipe](https://tarela.app/novedades?lang=pt-BR&utm_source=github&utm_medium=readme&utm_campaign=retos_pt#retos)** · Escolha três casos de agenda, vendas ou estoque e copie um modelo para a loja. Ao acertar, convide alguém pelo WhatsApp sem revelar a resposta.

[Mais exemplos](https://tarela.app/desarrolladores?lang=pt-BR) · [Novidades e assinatura por e-mail](https://tarela.app/novedades?lang=pt-BR#cambios) · [Sugerir um exercício](https://github.com/novator-ai/tarela-cli/issues/new?template=feature.yml)

## English

Practice everyday decisions about bookings, sales and inventory from your terminal. Tarela CLI brings small-business exercises to you in English, Latin American Spanish and Brazilian Portuguese. The public exercises need Node.js and an internet connection. No account or API key is required.

**Can the next shift trust the stock count?** Two branches carry the same SKU. One row is blank and another shows zero. Decide what to verify before handing over the count.

```sh
npx --yes @tarela/cli@0.5.0 notes contar-la-sucursal-correcta --lang en
```

The terminal shows the scenario, a review checklist and a prompt for your assistant. [Check your answer in the browser](https://tarela.app/novedades?nota=contar-la-sucursal-correcta&lang=en). The command leaves your inventory unchanged.

**[Try a team challenge](https://tarela.app/novedades?lang=en&utm_source=github&utm_medium=readme&utm_campaign=retos_en#retos)** · Choose three booking, sales or stock cases and copy a template for your shop. Solve a case and invite a coworker on WhatsApp without giving away the answer.

[More examples](https://tarela.app/desarrolladores?lang=en) · [Updates and email signup](https://tarela.app/novedades?lang=en#cambios) · [Suggest an exercise](https://github.com/novator-ai/tarela-cli/issues/new?template=feature.yml)

## Instalar · Install

```sh
npm install --global @tarela/cli@0.5.0
tarela --version
tarela --help
```

| Español | Português | English | CLI |
| --- | --- | --- | --- |
| Ver ejercicios | Listar exercícios | List exercises | `tarela notes --lang es-419` |
| Leer un caso | Ler um caso | Read an exercise | `tarela notes muse-brasil-stock --lang pt-BR` |
| Obtener JSON | Obter JSON | Get JSON | `tarela notes contar-la-sucursal-correcta --lang en --json` |

`--lang` → `TARELA_LANG` → `LC_ALL` → `LC_MESSAGES` → `LANG` → `es-419`

## Club · Clube

- **ES** · El catálogo y las Skills requieren una clave del [Club](https://tarela.app/club). Guárdala en tu gestor de secretos como `TARELA_SKILL_TOKEN` para producción. Trabaja en una carpeta privada y revisa los cambios locales antes de actualizar. Revoca cualquier clave expuesta.
- **PT** · O catálogo e as Skills exigem uma chave do [Clube](https://tarela.app/club?lang=pt-BR). Guarde-a no gerenciador de segredos como `TARELA_SKILL_TOKEN` para produção. Use uma pasta privada e confira as alterações locais antes de atualizar. Revogue qualquer chave exposta.
- **EN** · The catalog and Skills require a [Club](https://tarela.app/club?lang=en) key. Keep the production key in your secret manager as `TARELA_SKILL_TOKEN`. Use a private directory and review local changes before updating. Revoke any exposed key.

### Comandos · Commands

| Acceso · Acesso · Access | Comando · Comando · Command |
| --- | --- |
| Público · Público · Public | `tarela notes [id] --json` |
| Consulta de citas · Consulta de agendamentos · Booking lookup | `tarela appointment <id>` |
| Club | `tarela list` · `tarela show pix` · `tarela cases tour-follow-up` |
| Club | `tarela show inventory --format markdown-card` · `tarela rehearsals` |

```sh
tarela skills list
tarela skills check --dir ./skills --json
tarela skills install tarela-daily-operations --dir ./skills
```

Actualización manual · Atualização manual · Manual update

```sh
tarela skills update tarela-daily-operations --dir ./skills
```

## Seguridad · Segurança · Security

| Entorno · Ambiente · Environment | Variable · Variável · Variable |
| --- | --- |
| https://tarela.app | `TARELA_SKILL_TOKEN` |
| `--origin https://staging.tarela.app` | `TARELA_STAGING_SKILL_TOKEN` |
| `--origin http://127.0.0.1:3001` | `TARELA_LOCAL_SKILL_TOKEN` |

- Usa una clave distinta por entorno. Nunca pegues claves en comandos, incidencias o chats. Los ejercicios y las citas públicas no envían claves. El negocio debe confirmar la cita.
- Use uma chave por ambiente. Nunca cole chaves em comandos, relatos de erro ou conversas. Exercícios e consultas públicas não enviam chaves. O estabelecimento deve confirmar o agendamento.
- Use separate keys per environment. Keep keys out of commands, issues and chats. Exercises and public booking lookups omit keys. The business must confirm bookings.

## Contribuir · Como contribuir · Contribute

- **ES** · Abre un PR hacia `dev` para mejorar una traducción o añadir una prueba. Usa ejemplos ficticios. Las issues son públicas. Reporta problemas de seguridad en privado.
- **PT** · Envie um PR para `dev` com uma tradução ou um teste. Use exemplos fictícios. As issues são públicas. Relate falhas de segurança em privado.
- **EN** · Open a PR against `dev` to improve a translation or add a test. Use fictional examples. Issues are public. Report security problems privately.

```sh
node --test cli.test.mjs
node tarela.mjs --help
```

[CONTRIBUTING](CONTRIBUTING.md) · [CHANGELOG](CHANGELOG.md) · [SECURITY](SECURITY.md) · [Private report](https://github.com/novator-ai/tarela-cli/security/advisories/new)
