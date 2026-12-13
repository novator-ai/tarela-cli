# Tarela CLI

[Español](#español) · [Português do Brasil](#português-do-brasil) · [English](#english)

Node.js 20+ · MIT © 2026 Novator AI · [Tarela](https://tarela.app/desarrolladores)

| Español | Português do Brasil | English |
| --- | --- | --- |
| La rama `dev` puede incluir cambios aún no publicados en npm. | A branch `dev` pode ter mudanças ainda não publicadas no npm. | The `dev` branch may include changes not yet on npm. |
| Compara las versiones antes de usar `notes`. | Compare as versões antes de usar `notes`. | Check versions before using `notes`. |

```sh
npm view @tarela/cli dist-tags
tarela --version
```

[Contribuir · Como contribuir · Contributing](https://github.com/novator-ai/tarela-cli/blob/dev/CONTRIBUTING.md)

## Español

¿Ya puedes entregar un pedido pagado si falta una caja? Practica con ejemplos de ventas, citas e inventario. Desde la carpeta del proyecto, consulta la ayuda sin instalar nada. Para leer ejercicios necesitas conexión a [Tarela](https://tarela.app/novedades). No necesitas una cuenta.

```sh
node tarela.mjs --help --lang es
node tarela.mjs notes --lang es
node tarela.mjs notes pedido-incompleto --lang es
```

Abre el enlace de la práctica, compara tu respuesta con los datos y revisa el borrador antes de compartirlo. Si usas el paquete instalado, sustituye `node tarela.mjs` por `tarela`. Comprueba la versión con `tarela --version`. El comando `notes` requiere la versión 0.5.0 o posterior y una API compatible.

Para el catálogo y las Skills, crea una clave en [Club Tarela](https://tarela.app/club) y guárdala en tu gestor de secretos. Usa una carpeta privada de confianza. `check` solo revisa. Si hay una actualización, pide permiso antes de ejecutar `update`. Conserva tus cambios en otra carpeta. Si compartes una clave por error, revócala en el Club.

## Português do Brasil

Há duas canecas na prateleira. Dá para prometer as duas ao cliente? Pratique com exemplos de estoque, vendas e agendamentos. Na pasta do projeto, consulte a ajuda sem instalar nada. Para ler os exercícios, conecte-se à [Tarela](https://tarela.app/novedades?lang=pt-BR). Não precisa de conta.

```sh
node tarela.mjs --help --lang pt-BR
node tarela.mjs notes --lang pt-BR
node tarela.mjs notes muse-brasil-stock --lang pt-BR
```

Abra o link, confira os dados e revise o rascunho antes de compartilhar. Com o pacote instalado, troque `node tarela.mjs` por `tarela`. Confira a versão com `tarela --version`. O comando `notes` requer a versão 0.5.0 ou superior e uma API compatível.

Para o catálogo e as Skills, crie uma chave no [Clube Tarela](https://tarela.app/club?lang=pt-BR) e guarde-a em um gerenciador de segredos. Use uma pasta pessoal de confiança. O comando `check` só verifica. Peça autorização antes de executar `update`. Salve suas alterações em outra pasta. Se expuser a chave, revogue-a no Clube.

## English

Can the next shift rely on your stock count? Practice everyday decisions about orders, bookings and inventory. Run help offline from the source directory without installing dependencies. Exercises require a connection to [Tarela](https://tarela.app/novedades?lang=en) and work without an account.

```sh
node tarela.mjs --help --lang en
node tarela.mjs notes --lang en
node tarela.mjs notes contar-la-sucursal-correcta --lang en --json
```

Open the practice link, compare the draft with the evidence and review it before sharing. With the package installed, replace `node tarela.mjs` with `tarela`. Check `tarela --version`. The `notes` command requires 0.5.0 or later and a compatible API.

For the catalog and Skills, create a key in [Club Tarela](https://tarela.app/club?lang=en) and use a secret manager. Use a trusted private directory. The `check` command is read-only. Ask for approval before running `update`. Keep local edits in a separate folder. Revoke exposed keys in Club.

## Idioma · Idioma · Language

`--lang` → `TARELA_LANG` → `LC_ALL` → `LC_MESSAGES` → `LANG` → `es-419`

| Español | Português | English |
| --- | --- | --- |
| es, es-419, es-MX | pt, pt-BR, pt_BR | en, en-US, en_GB |
| La ayuda y el catálogo cambian de idioma. | A ajuda e o catálogo mudam de idioma. | Help and the catalog follow the selected language. |
| Los IDs, las claves JSON, los archivos y los datos del negocio se conservan. | IDs, chaves JSON, arquivos e dados da loja são preservados. | IDs, JSON keys, files and merchant data stay unchanged. |

## Comandos · Comandos · Commands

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

[Guía](https://tarela.app/desarrolladores) · [Guia](https://tarela.app/desarrolladores?lang=pt-BR) · [Guide](https://tarela.app/desarrolladores?lang=en) · [npm](https://www.npmjs.com/package/@tarela/cli)
