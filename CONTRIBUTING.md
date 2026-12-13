# Contribuir · Como contribuir · Contributing

1. Haz un fork y crea una rama desde `dev`. · Faça um fork e crie uma branch a partir de `dev`. · Fork the repository and branch from `dev`.
2. Prueba tu cambio. · Teste sua alteração. · Test your change.

```sh
node --test cli.test.mjs
node tarela.mjs --help --lang es
node tarela.mjs --help --lang pt-BR
node tarela.mjs --help --lang en
npm pack --dry-run --ignore-scripts --offline
```

3. Abre un PR hacia `dev`. · Abra um PR para `dev`. · Open a PR against `dev`.

### Español

Usa una versión de Node.js con soporte activo. Las pruebas funcionan sin red, credenciales ni dependencias externas. Puedes empezar mejorando un ejemplo local o agregando una prueba. Incluye un caso ficticio, el resultado esperado y la versión de Node.js. Conserva los campos JSON y las tres traducciones. Para temas de seguridad escribe en privado a contact@novatorai.io.

Para proponer una función, describe en una issue la tarea de la tienda y un ejemplo del comando. Puedes contribuir sin permiso de escritura. Cada PR pasa por revisión manual. Informa si cambias el acceso a la red, los archivos locales o el formato de salida. Usa el correo privado de GitHub para los commits que quieras mantener separados de tu correo personal.

### Português do Brasil

Use uma versão do Node.js com suporte ativo. Os testes funcionam sem rede, credenciais ou dependências externas. Comece com um exemplo local ou um teste. Inclua um caso fictício, o resultado esperado e a versão do Node.js. Preserve os campos JSON e as três traduções. Para questões de segurança escreva em particular para contact@novatorai.io.

Para sugerir uma função, descreva em uma issue a tarefa da loja e um exemplo de comando. Você pode contribuir sem permissão de escrita. Cada PR passa por revisão manual. Avise se mudar o acesso à rede, os arquivos locais ou o formato de saída. Use o e-mail privado do GitHub para evitar expor seu endereço pessoal nos commits.

### English

Use a supported Node.js release. Tests run offline without credentials or external dependencies. Start with a local example or a test. Include fictional input, expected output and your Node.js version. Preserve JSON fields and all three translations. Report security issues privately to contact@novatorai.io.

For a feature proposal, open an issue with the merchant task and an example command. You can contribute without write access. Each PR gets a manual review. Flag changes to network access, local files or output formats. Use a GitHub noreply address to keep your personal email out of commits.

[GitHub email privacy](https://docs.github.com/en/account-and-profile/how-tos/email-preferences/setting-your-commit-email-address) · [Security](https://github.com/novator-ai/tarela-cli/security/policy)
