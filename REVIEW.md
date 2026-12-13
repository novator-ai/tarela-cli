# Mantenimiento · Manutenção · Maintenance

### Español

Antes de etiquetar una versión, comprueba la instalación en una carpeta vacía. Valida las consultas anónimas y las traducciones. Compara el ejecutable con el del paquete npm. La licencia MIT cubre el código de este repositorio y su documentación. El servicio y las Skills del Club se distribuyen por separado. Este repositorio no publica en npm.

### Português do Brasil

Antes de criar a tag, teste a instalação em uma pasta vazia. Confira as consultas anônimas e as traduções. Compare o executável com o do pacote npm. A licença MIT cobre o código deste repositório e a documentação. O serviço e as Skills do Clube são distribuídos separadamente. Este repositório não publica no npm.

### English

Before tagging, install into an empty directory, verify anonymous queries and translations, and compare the executable with the npm package byte for byte. The MIT license covers the code and documentation in this repository. The hosted service and Club Skills are distributed separately. This repository does not publish to npm.

## Flujo de revisión · Fluxo de revisão · Review process

| Paso · Etapa · Step | Español | Português do Brasil | English |
| --- | --- | --- | --- |
| 1 | Cualquiera puede proponer un cambio por fork y PR. | Qualquer pessoa pode propor uma mudança por fork e PR. | Anyone can propose a change through a fork and PR. |
| 2 | El responsable revisa cada cambio y los permisos antes de ejecutar CI externo. | O responsável revisa cada mudança e as permissões antes de executar CI externo. | The maintainer reviews each change and its permissions before approving an external CI run. |
| 3 | Exige las seis pruebas, resuelve los comentarios y revisa el último commit. | Exija os seis testes, resolva os comentários e revise o último commit. | Check all six jobs, resolve comments and review the final commit. |
| 4 | Solo el responsable integra el PR. La publicación en npm se verifica por separado. | Só o responsável integra o PR. A publicação no npm é verificada separadamente. | Only the maintainer merges. Publishing to npm is verified separately. |

- **ES** Revisa los cambios de CI, permisos, claves y publicación por separado. Nunca ejecutes código de un PR con claves de producción. Verifica la versión publicada y el comando anónimo antes de cambiar `latest`.
- **PT** Revise mudanças de CI, permissões, chaves e publicação separadamente. Nunca execute código de um PR com chaves de produção. Confira a versão publicada e o comando anônimo antes de mudar `latest`.
- **EN** Review workflow, permission, credential and release changes separately. Never run PR code with production credentials. Verify the published candidate and anonymous command before promoting `latest`.
