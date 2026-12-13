#!/usr/bin/env node
import { lstat, mkdir, mkdtemp, readdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { dirname, join, resolve } from "node:path";
import { parseArgs } from "node:util";

const version = "0.5.0";
const languages = { es: "es-419", pt: "pt-BR", en: "en" };
function language(input) {
  const code = input?.trim().replace(/_/g, "-").toLowerCase();
  const match = /^(es|pt|en)(?:-[a-z]{2}|-419)?$/.exec(code ?? "");
  return match && languages[match[1]];
}
const env = process.env;
const systemLocale = (env.LC_ALL || env.LC_MESSAGES || env.LANG || "").split(/[.@]/)[0];
let locale = language(env.TARELA_LANG) || language(systemLocale) || "es-419";
const t = (es, pt, en) => locale === "pt-BR" ? pt : locale === "en" ? en : es;
class CliError extends Error {}
function usage() {
  return t("Uso", "Uso", "Usage") + " · tarela <" + t("comando", "comando", "command") +
    "> [--lang es-419|pt-BR|en] [--json] [--origin <url>]  ·  tarela --help";
}
function help() {
  printLine(usage());
  printLine(t("Ejercicios públicos sin cuenta", "Exercícios públicos sem cadastro", "Public exercises without sign-in"));
  printLine("  tarela notes --lang " + (locale === "es-419" ? "es" : locale));
  printLine("  tarela notes pedido-incompleto --lang " + locale + " --json");
  printLine(t("Abre el enlace para practicar. Para consultar una cita pública, usa",
    "Abra o link para praticar. Para consultar um agendamento público, use",
    "Open the link to practice. To look up a public booking link, use") + " tarela appointment <id>.");
  printLine(t("Club · Guarda tu clave en", "Clube · Guarde sua chave em", "Club · Store your key in") + " TARELA_SKILL_TOKEN");
  printLine("  tarela list\n  tarela show <id> [--format markdown-card]\n  tarela cases [id]\n  tarela rehearsals");
  printLine("  tarela skills list\n  tarela skills check [name] --dir ./skills\n  tarela skills install|update <name> --dir ./skills");
  printLine(t("Revisa los cambios antes de actualizar.", "Confira as alterações antes de atualizar.", "Review changes before updating."));
  printLine("  --help  --version  ·  TARELA_LANG  ·  https://tarela.app/desarrolladores?lang=" + locale);
}

const guidePages = { "es-419": "/herramientas", "pt-BR": "/pt-br/ferramentas", en: "/en/tools" };
const defaultOrigin = "https://tarela.app";
const skillName = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const skillPath = /^(?:[a-z0-9][a-z0-9._-]*\/)*[a-z0-9][a-z0-9._-]*$/i;
const digest = value => "sha256:" + createHash("sha256").update(value).digest("hex");
const digestPattern = /^sha256:[a-f0-9]{64}$/;
const marker = ".tarela-skill.json";

// Never let remote catalog text or error messages control a terminal.
// JSON output keeps its semantics because the escaped code units are valid JSON.
function terminalText(value) {
  return String(value).replace(/[\x00-\x08\x0b-\x1f\x7f-\x9f\u202a-\u202e\u2066-\u2069]/gu,
    char => "\\u" + char.charCodeAt(0).toString(16).padStart(4, "0"));
}
function printLine(value) {
  console.log(terminalText(value));
}

const loopback = url => ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
function endpointFor(origin) {
  const endpoint = URL.canParse(origin) && new URL(origin);
  if (!endpoint || !/^https?:\/\/[^/?#\\@\s]+\/?$/i.test(origin) ||
      !(endpoint.protocol === "https:" || loopback(endpoint)) || endpoint.username || endpoint.password) {
    throw new CliError(t("Usa un origen HTTPS o local sin ruta ni credenciales.",
      "Use uma origem HTTPS ou local sem caminho nem credenciais.", "Use an HTTPS or local origin without a path or credentials."));
  }
  return endpoint;
}

function membershipHeaders(endpoint) {
  const key = endpoint.origin === defaultOrigin ? "TARELA_SKILL_TOKEN"
    : endpoint.origin === "https://staging.tarela.app" ? "TARELA_STAGING_SKILL_TOKEN"
    : loopback(endpoint) ? "TARELA_LOCAL_SKILL_TOKEN" : null;
  if (!key) throw new CliError(t("Usa Tarela o un servidor local de prueba para el Club.",
    "Use a Tarela ou um servidor local de teste para o Clube.", "Club keys can only be sent to Tarela or a local test server."));
  const token = env[key];
  if (!/^tsk_[a-f0-9]{64}$/.test(token ?? "")) throw new CliError(t("Configura una clave válida del Club en ",
    "Configure uma chave válida do Clube em ", "Set a valid Club key in ") + key + ".");
  return { Authorization: "Bearer " + token };
}

const limit = 4 * 1024 * 1024;
function invalidData() {
  return new CliError(t("Respuesta no válida de Tarela.", "Resposta inválida da Tarela.", "Invalid Tarela response."));
}
async function request(url, headers) {
  let response;
  try {
    response = await fetch(url, { headers, redirect: "error", signal: AbortSignal.timeout(10000) });
  } catch {
    throw new CliError(t("No se pudo conectar. Vuelve a intentarlo.", "Falha na conexão. Tente de novo.", "Connection failed. Try again."));
  }
  if (!response.ok) {
    await response.body?.cancel();
    if (headers && [401, 403].includes(response.status)) throw new CliError(t(
      "Revisa tu membresía y la clave del Club.", "Confira sua assinatura e a chave do Clube.", "Check your Club membership and key."));
    if (!headers && response.status === 404) throw new CliError(t(
      "No se encontró el enlace o ejercicio.", "Link ou exercício não encontrado.", "Link or exercise not found."));
    throw new CliError(t("Servicio no disponible", "Serviço indisponível", "Service unavailable") + " (HTTP " + response.status + ").");
  }
  if (!response.body || Number(response.headers.get("content-length")) > limit) {
    await response.body?.cancel();
    throw invalidData();
  }
  const chunks = [];
  let size = 0;
  for await (const chunk of response.body) {
    size += chunk.length;
    if (size > limit) throw invalidData();
    chunks.push(chunk);
  }
  try { return JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(Buffer.concat(chunks))); }
  catch { throw invalidData(); }
}

function portable(path) {
  return typeof path === "string" && path.length <= 240 && skillPath.test(path) &&
    path.split("/").every(part => !part.endsWith(".") && !/^(con|prn|aux|nul|com\d|lpt\d)(\.|$)/i.test(part));
}
function validPaths(paths) {
  if (paths.length > 100 || !paths.includes("SKILL.md") || !paths.every(portable)) return false;
  const names = new Set(paths.map(path => path.toLowerCase()));
  return names.size === paths.length && [...names].every(path =>
    !path.split("/").some((_, i, parts) => i && names.has(parts.slice(0, i).join("/"))));
}

function validSkill(skill) {
  return skill && typeof skill.name === "string" && typeof skill.version === "string" && typeof skill.digest === "string" &&
    skillName.test(skill.name) && portable(skill.name) && /^\d+\.\d+\.\d+$/.test(skill.version ?? "") && digestPattern.test(skill.digest ?? "");
}

async function skillRequest(endpoint, name) {
  const url = new URL("/api/club/skills", endpoint);
  if (name) url.searchParams.set("name", name);
  return request(url, membershipHeaders(endpoint));
}

async function directoryExists(folder) {
  const entry = await lstat(folder).catch(error => {
    if (error.code !== "ENOENT") throw error;
  });
  if (entry && !entry.isDirectory()) throw new CliError(t("Usa una carpeta real, sin enlaces simbólicos.",
      "Use uma pasta real, sem links simbólicos.", "Not a regular folder."));
  return Boolean(entry);
}

async function installedSkill(folder) {
  if (!await directoryExists(folder)) return null;
  try {
    const path = join(folder, marker);
    const entry = await lstat(path);
    if (!entry.isFile() || entry.size > 65536) throw invalidData();
    const state = JSON.parse(await readFile(path, "utf8"));
    if (!validSkill(state) || !state.files || !validPaths(Object.keys(state.files)) ||
        !Object.values(state.files).every(hash => typeof hash === "string" && digestPattern.test(hash))) throw invalidData();
    return state;
  } catch {
    throw new CliError(t("La carpeta no tiene un registro válido de Tarela. Usa otra carpeta.",
      "A pasta não tem um registro válido da Tarela. Use outra pasta.", "Unmanaged Skill folder."));
  }
}

async function verifyLocalFiles(folder, state) {
  const changed = new CliError(t("La Skill tiene cambios locales. Guarda una copia y usa otra carpeta.",
    "A Skill tem alterações locais. Guarde uma cópia e use outra pasta.",
    "Installed Skill contains local changes. Keep a copy and choose another directory."));
  const paths = Object.keys(state.files);
  const found = new Map();
  let total = 0;
  async function visit(dir, prefix) {
    for (const entry of await readdir(dir, { withFileTypes: true })) {
      if (!prefix && entry.name === marker && entry.isFile()) continue;
      const name = prefix + entry.name;
      const path = join(dir, entry.name);
      if (entry.isDirectory()) {
        if (!paths.some(item => item.startsWith(name + "/"))) throw changed;
        await visit(path, name + "/");
      } else {
        if (!entry.isFile() || !Object.hasOwn(state.files, name)) throw changed;
        total += (await lstat(path)).size;
        if (total > limit) throw changed;
        const bytes = await readFile(path);
        if (digest(bytes) !== state.files[name]) throw changed;
        found.set(name, bytes.toString("utf8"));
      }
    }
  }
  if (!await directoryExists(folder)) throw changed;
  await visit(folder, "");
  const files = paths.map(path => ({ path, content: found.get(path), digest: state.files[path] }));
  if (found.size !== paths.length || digest(JSON.stringify(files)) !== state.digest) throw changed;
}

async function replaceSkill(root, remote, current) {
  if (!Array.isArray(remote.files) || !validPaths(remote.files.map(file => file?.path)) ||
      remote.files.some(file => Object.keys(file).join() !== "path,content,digest" || typeof file.content !== "string" || typeof file.digest !== "string" ||
        !digestPattern.test(file.digest) || digest(file.content) !== file.digest) ||
      digest(JSON.stringify(remote.files)) !== remote.digest) throw new CliError(t("Los archivos de la Skill no pasaron la verificación.",
      "Os arquivos da Skill não passaram na verificação.", "Skill files failed package verification."));
  const target = join(root, remote.name);
  const temp = await mkdtemp(join(root, ".tarela-skill-"));
  const ready = join(temp, "next");
  const backup = join(temp, "previous");
  let keepBackup = false;
  try {
    await mkdir(ready, { mode: 0o700 });
    for (const file of remote.files) {
      const destination = join(ready, file.path);
      await mkdir(dirname(destination), { recursive: true });
      await writeFile(destination, file.content, { flag: "wx", mode: 0o600 });
    }
    const files = Object.fromEntries(remote.files.map(file => [file.path, file.digest]));
    await writeFile(join(ready, marker), JSON.stringify({ name: remote.name, version: remote.version, digest: remote.digest, files }) + "\n");
    if (current) await rename(target, backup);
    else if (await directoryExists(target)) throw invalidData();
    try {
      if (current) await verifyLocalFiles(backup, current);
      await rename(ready, target);
    }
    catch (error) {
      if (current) {
        try { await rename(backup, target); }
        catch { keepBackup = true; throw new CliError(t("Recupera la copia en ", "Recupere a cópia em ", "Recover the backup at ") + backup); }
      }
      throw error;
    }
  } finally {
    if (!keepBackup) await rm(temp, { recursive: true, force: true });
  }
}

async function skills(action, name, values) {
  if (!["list", "check", "install", "update"].includes(action) || (name && !skillName.test(name)) ||
    (action === "list" && name) || (action !== "list" && !values.dir) ||
    (["install", "update"].includes(action) && !name)) throw new CliError(usage());
  const endpoint = endpointFor(values.origin);
  const { skills } = await skillRequest(endpoint);
  if (!Array.isArray(skills) || !skills.every(validSkill) || new Set(skills.map(item => item.name)).size !== skills.length) throw invalidData();
  const selected = name ? skills.filter(skill => skill.name === name) : skills;
  if (!selected.length) throw new CliError(t("Skill desconocida. Usa tarela skills list.",
      "Skill desconhecida. Use tarela skills list.", "Unknown Skill."));
  if (action === "list") {
    for (const item of selected) {
      if (item.url !== undefined && item.url !== "/agent-skills/" + item.name + "/SKILL.md") throw invalidData();
    }
    if (values.json) printLine(JSON.stringify(selected));
    else for (const skill of selected) printLine(`${skill.name}\t${skill.version}`);
    return;
  }
  const root = resolve(values.dir);
  if (!await directoryExists(root) && ["install", "update"].includes(action)) await mkdir(root, { recursive: true, mode: 0o700 });
  const output = [];
  for (const skill of selected) {
    const target = join(root, skill.name);
    const read = async () => {
      const local = await installedSkill(target);
      if (local && local.name !== skill.name) throw new CliError(t("La Skill instalada no coincide.",
      "A Skill instalada não corresponde à solicitada.", "Installed Skill identity mismatch."));
      if (local) await verifyLocalFiles(target, local);
      return local;
    };
    if (action === "check") {
      const local = await read();
      output.push({ name: skill.name, installed: local?.version ?? null, available: skill.version,
        status: !local ? "not_installed" : local.digest === skill.digest && local.version === skill.version ? "current" : "update_available" });
      continue;
    }
    const lock = join(root, ".tarela-" + skill.name + ".lock");
    await mkdir(lock).catch(error => { if (error.code === "EEXIST") throw new CliError(t("Otra operación está actualizando esta Skill.",
      "Outra operação está atualizando esta Skill.", "Another operation is updating this Skill.")); throw error; });
    try {
      const local = await read();
      if (action === "update" && !local) throw new CliError(t("Primero instala la Skill con tarela skills install.",
      "Primeiro instale a Skill com tarela skills install.", "The Skill is not installed. Run skills install first."));
      if (action === "install" && local) throw new CliError(t("La Skill ya está instalada. Usa tarela skills update para actualizarla.",
      "A Skill já está instalada. Use tarela skills update para atualizar.", "The Skill is already installed. Run skills update to replace it."));
      if (!local || local.digest !== skill.digest || local.version !== skill.version) {
        const bundle = await skillRequest(endpoint, skill.name);
        if (bundle?.name !== skill.name || bundle.version !== skill.version || bundle.digest !== skill.digest) {
          throw new CliError(t("La Skill cambió durante la revisión. Vuelve a intentarlo.",
      "A Skill mudou durante a verificação. Tente de novo.", "The Skill changed while checking. Retry the command."));
        }
        await replaceSkill(root, bundle, local);
      }
      output.push({ name: skill.name, installed: skill.version, available: skill.version, status: "current" });
    } finally { await rm(lock, { recursive: true }); }
  }
  if (values.json) printLine(JSON.stringify(output));
  else for (const item of output) {
    const status = {
      current: t("al día", "em dia", "up to date"),
      not_installed: t("sin instalar", "não instalada", "not installed"),
      update_available: t("actualización disponible", "atualização disponível", "update available")
    }[item.status];
    printLine([item.name, status, item.status === "update_available" ? item.installed + " → " + item.available : item.available].join("\t"));
  }
}

const plain = value => typeof value === "string" && value.length > 0 && !/[\x00-\x1f\x7f\u2028\u2029]/.test(value);
const validId = id => typeof id === "string" && skillName.test(id);
function httpsLink(value) {
  if (!plain(value) || !URL.canParse(value)) return false;
  const url = new URL(value);
  return url.protocol === "https:" && !url.username && !url.password;
}

function catalogUrl(path, endpoint) {
  if (typeof path !== "string" || /[\x00-\x1f\x7f\\]/.test(path)) throw invalidData();
  const link = new URL(path, endpoint);
  if (link.protocol !== endpoint.protocol || link.origin !== endpoint.origin || link.username || link.password) {
    throw invalidData();
  }
  return link;
}

function publicLink(path, origin) {
  if (typeof path !== "string" || !path.startsWith("/") || path.startsWith("//")) throw invalidData();
  const link = catalogUrl(path, origin);
  return link.href;
}

async function notes(endpoint, locale, id, json) {
  const target = new URL("/api/novedades/issues", endpoint);
  target.searchParams.set("lang", locale);
  if (id) target.searchParams.set("nota", id);
  const data = await request(target);
  const invalid = invalidData();
  if (data?.version !== 1 || data.locale !== locale || !Array.isArray(data.issues)
    || (id && data.issues.length !== 1)) throw invalid;
  const entries = data.issues.map(item => {
    if (!plain(item?.id) || !skillName.test(item.id) || !plain(item.title)
      || (item.updated !== undefined && !/^\d{4}-\d{2}-\d{2}$/.test(item.updated))) throw invalid;
    const entry = { id: item.id, title: item.title, updated: item.updated, page: publicLink(item.page, endpoint) };
    if (!id) return entry;
    if (item.id !== id || !plain(item.context) || !plain(item.task)
      || !Array.isArray(item.review) || !item.review.length || !item.review.every(plain)) throw invalid;
    return { ...entry, context: item.context, review: item.review, task: item.task, guide: publicLink(item.guide, endpoint) };
  });
  if (json) printLine(JSON.stringify(id ? entries[0] : entries, null, 2));
  else if (id) {
    const note = entries[0];
    printLine([note.title, note.context, note.review.map((step, i) => `${i + 1}. ${step}`).join("\n"),
      note.task, note.page, note.guide].join("\n\n"));
  } else for (const note of entries) printLine(`${note.id}\t${note.title}\t${note.page}`);
}

try {
  let args;
  try {
    const flag = process.argv.slice(2).findIndex(arg => arg === "--lang" || arg.startsWith("--lang="));
    if (flag >= 0) locale = language(process.argv[flag + 2].split("=")[1] ?? process.argv[flag + 3]) || locale;
    args = parseArgs({
      allowPositionals: true,
      options: {
        help: { type: "boolean", short: "h" }, version: { type: "boolean", short: "v" },
        lang: { type: "string" }, json: { type: "boolean" }, format: { type: "string" },
        dir: { type: "string" }, origin: { type: "string", default: defaultOrigin }
      }
    });
  } catch { throw new CliError(usage()); }
  const { values, positionals: [command, id, ...extra] } = args;
  const requested = values.lang ?? env.TARELA_LANG;
  if (requested !== undefined) {
    if (!language(requested)) throw new CliError(t("Idioma no disponible.", "Idioma indisponível.", "Unsupported language.") + " --lang es-419|pt-BR|en");
    locale = language(requested);
  }
  if (values.dir !== undefined && (command !== "skills" || id === "list")) throw new CliError(usage());
  if (values.format !== undefined && (values.format !== "markdown-card" || command !== "show" || values.json)) throw new CliError(usage());
  if (values.version) {
    printLine(version);
  } else if (values.help || !command) {
    help();
  } else if (command === "skills") {
    if (extra.length > 1 || extra[0] === "") throw new CliError(usage());
    await skills(id, extra[0], values);
  } else {
    const requiresId = command === "show" || command === "appointment";
    if (extra.length || !["list", "cases", "notes", "show", "rehearsals", "appointment"].includes(command)
      || (!["cases", "notes"].includes(command) && requiresId !== Boolean(id)) || (id !== undefined && !skillName.test(id))) throw new CliError(usage());
    const endpoint = endpointFor(values.origin);

    if (command === "notes") {
      await notes(endpoint, locale, id, values.json);
    } else if (command === "appointment") {
      if (!/^[a-f0-9]{32}$/.test(id)) throw new CliError(t("Usa el ID de un enlace público de citas de Tarela.",
      "Use o ID de um link público de agendamento da Tarela.", "Use the id from a published Tarela appointment link."));
      const target = new URL("/api/commerce/appointments", endpoint);
      target.searchParams.set("id", id);
      const menu = await request(target);
      if (menu.booking !== "requires_business_confirmation" || !Array.isArray(menu.services)
        || !plain(menu.business) || !menu.services.every(plain) || typeof menu.requestUrl !== "string"
        || catalogUrl(menu.requestUrl, endpoint).href !== menu.requestUrl) throw invalidData();
      if (values.json) printLine(JSON.stringify(menu, null, 2));
      else {
        printLine(menu.business);
        for (const service of menu.services) printLine(service);
        printLine(menu.requestUrl);
        printLine(t("Solicita un horario en Tarela. El negocio confirma la cita.",
      "Solicite um horário na Tarela. O estabelecimento confirma o agendamento.", "Request a time in Tarela. The business confirms the appointment."));
      }
    } else {
      const catalog = await request(new URL("/api/commerce/v1", endpoint), membershipHeaders(endpoint));
      const rows = catalog.workflows?.[locale];
      if (catalog.version !== 1 || !Array.isArray(rows) || !rows.every(row =>
        validId(row?.id) && plain(row.title) && plain(row.result) && plain(row.finish) &&
        Array.isArray(row.steps) && row.steps.every(plain) && httpsLink(row.officialUrl))) throw invalidData();
      if (command === "cases") {
        const guides = catalog.caseGuides?.locales?.[locale];
        if (catalog.caseGuides?.version !== 1 || !Array.isArray(guides) || !guides.every(guide => validId(guide?.id))) throw invalidData();
        const selected = id ? guides.filter(guide => guide.id === id) : guides;
        if (id && !selected.length) throw new CliError(t("Caso no encontrado", "Caso não encontrado", "Unknown case") + " · tarela cases");
        const entries = selected.map(guide => ({
          id: guide.id,
          page: publicLink(guide.page, endpoint),
          checklist: publicLink(guide.checklist, endpoint),
          bundle: publicLink(guide.bundle, endpoint),
          ...(validId(guide.agentSkill?.name) && { skill: guide.agentSkill.name })
        }));
        if (values.json) printLine(JSON.stringify(id ? entries[0] : entries, null, 2));
        else for (const entry of entries) {
          printLine(`${entry.id}\t${entry.page}`);
          if (id) {
            printLine(t("Lista de control", "Lista de verificação", "Checklist") + " · " + entry.checklist);
            printLine(t("Paquete", "Pacote", "Bundle") + " · " + entry.bundle);
            if (entry.skill) printLine(t("Skill opcional", "Skill opcional", "Optional Skill") + " · " + entry.skill);
          }
        }
      } else if (command === "rehearsals") {
        const entries = Object.entries(catalog.rehearsals ?? {}).flatMap(([name, item]) =>
          Array.isArray(item.cases) && item.cases.length
            ? item.cases.map(sample => ({ id: `${name}/${sample.id}`, startPage: sample.startPage }))
            : [{ id: name, startPage: item.startPage }]
        ).map(({ id: rehearsalId, startPage }) => {
          if (!/^[a-z0-9_-]+(?:\/[a-z0-9_-]+)?$/i.test(rehearsalId)) throw invalidData();
          const start = catalogUrl(startPage, endpoint);
          start.searchParams.set("lang", locale);
          return { id: rehearsalId, startUrl: start.href };
        });
        if (values.json) printLine(JSON.stringify(entries, null, 2));
        else if (!entries.length) printLine(t("No hay simulaciones en este servidor.",
      "Não há simulações neste servidor.", "No rehearsals are available on this host."));
        else for (const item of entries) printLine(`${item.id}	${item.startUrl}`);
      } else if (command === "list") {
        if (values.json) printLine(JSON.stringify(rows, null, 2));
        else for (const workflow of rows) printLine(`${workflow.id}	${workflow.title}`);
      } else {
        const workflow = rows.find(item => item.id === id);
        if (values.format === "markdown-card") {
          const guide = catalog.caseGuides?.locales?.[locale]?.find(entry => entry.id === id && entry.title && entry.outcome && entry.verify);
          if (!guide && !workflow) throw new CliError(t("Ficha no encontrada", "Ficha não encontrada", "Unknown card") + " · tarela list / tarela cases");
          const page = guide ? new URL(publicLink(guide.page, endpoint)) : new URL(guidePages[locale], endpoint);
          if (!guide) page.hash = workflow.id;
          const lines = guide ? [guide.title, guide.outcome, guide.verify] : [workflow.title, workflow.result, workflow.finish];
          if (!lines.every(plain)) throw invalidData();
          const [title, result, finish] = lines.map(line => line.replace(/[\\*_[\]\x60<>!&#~|]/g, "\\$&"));
          printLine(["## " + title, result, finish, "[Tarela](<" + page.href + ">)"].join("\n\n"));
        } else if (!workflow) throw new CliError(t("Flujo no encontrado", "Fluxo não encontrado", "Unknown workflow") + " · tarela list");
        else if (values.json) printLine(JSON.stringify(workflow, null, 2));
        else {
          printLine(workflow.title);
          printLine(workflow.result);
          workflow.steps.forEach((step, index) => printLine(`${index + 1}. ${step}`));
          printLine(workflow.finish);
          printLine(workflow.officialUrl);
        }
      }
    }
  }
} catch (error) {
  console.error(terminalText(error instanceof CliError ? error.message : t(
    "No se pudo completar la operación. Revisa la conexión y la carpeta.",
    "Não foi possível concluir. Confira a conexão e a pasta.", "Operation failed. Check the connection and directory.")));
  process.exitCode = 1;
}
