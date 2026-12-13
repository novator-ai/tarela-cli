import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";

const manifest = JSON.parse(readFileSync(new URL("./package.json", import.meta.url)));
const { version } = manifest;
const mock = `
  import assert from "node:assert/strict";
  globalThis.fetch = async (url, init) => {
    assert.equal(url.origin, "https://tarela.app");
    assert.equal(url.pathname, "/api/novedades/issues");
    assert.equal(init.redirect, "error");
    assert.equal(new Headers(init.headers).has("authorization"), false);
    const id = url.searchParams.get("nota");
    const item = { id: "example", title: "Practice", page: "/novedades?nota=example" };
    if (id) Object.assign(item, { context: "A", review: ["B"], task: "C", guide: "/casos/calendar" });
    if (id === "other") Object.assign(item, { id, page: "//example.invalid/redirect" });
    if (id === "credentials") Object.assign(item, { id, page: "//reader@tarela.app/novedades" });
    if (id === "control") Object.assign(item, { id, title: "Practice" + String.fromCharCode(155) + " next" });
    return Response.json({ version: 1, locale: url.searchParams.get("lang"), issues: [item] });
  };
`;
function run(...args) {
  return spawnSync(process.execPath, ["--import", "data:text/javascript," + encodeURIComponent(mock), "tarela.mjs", ...args], {
    cwd: new URL(".", import.meta.url), encoding: "utf8",
    env: { TARELA_SKILL_TOKEN: "tsk_" + "a".repeat(64) }
  });
}

test("help offers a public first command", () => {
  assert.match(run("--help").stdout, /tarela notes --lang es/);
});
test("package version matches the executable", () => {
  assert.equal(run("--version").stdout.trim(), version);
});
test("CLI identity, distribution files and dependency-free installation", () => {
  assert.equal(manifest.name, "@tarela/cli");
  assert.equal(manifest.license, "MIT");
  assert.deepEqual(manifest.bin, { tarela: "./tarela.mjs" });
  assert.deepEqual(manifest.files, ["tarela.mjs", "CHANGELOG.md", "LICENSE"]);
  assert.equal(manifest.repository.url, "git+https://github.com/novator-ai/tarela-cli.git");
  assert.equal(manifest.bugs.url, "https://github.com/novator-ai/tarela-cli/issues");
  for (const key of ["dependencies", "devDependencies", "optionalDependencies", "peerDependencies", "bundledDependencies"]) {
    assert.equal(manifest[key], undefined);
  }
  if (manifest.private === true) {
    assert.deepEqual(manifest.scripts, { test: "node --test cli.test.mjs" });
    assert.equal(manifest.publishConfig, undefined);
  } else {
    assert.equal(manifest.private, undefined);
    assert.equal(manifest.scripts, undefined);
    assert.deepEqual(manifest.publishConfig, { access: "public" });
  }
});
for (const lang of ["es", "pt-BR", "en"]) {
  test("anonymous list and detail in " + lang, () => {
    const list = run("notes", "--lang", lang, "--json");
    assert.equal(list.status, 0, list.stderr);
    assert.equal(JSON.parse(list.stdout)[0].id, "example");
    const detail = run("notes", "example", "--lang", lang, "--json");
    assert.equal(detail.status, 0, detail.stderr);
    assert.equal(JSON.parse(detail.stdout).guide, "https://tarela.app/casos/calendar");
  });
}
test("reject unexpected links and unsupported languages", () => {
  assert.notEqual(run("notes", "other").status, 0);
  assert.notEqual(run("notes", "credentials").status, 0);
  assert.notEqual(run("notes", "--lang", "xx").status, 0);
});
test("render terminal controls as text and preserve machine-readable data", () => {
  const control = String.fromCharCode(155);
  const screen = run("notes", "control");
  assert.equal(screen.status, 0, screen.stderr);
  assert(!screen.stdout.includes(control));
  assert.equal(JSON.parse(run("notes", "control", "--json").stdout).title, "Practice" + control + " next");
});

import { existsSync, mkdtempSync, renameSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

// All hosts and secrets in these tests are synthetic. Never inherit a developer's credentials.
function fixture() {
  const { env } = process;
  globalThis.fetch = async (url, init) => {
    const { createHash } = await import("node:crypto");
    const hash = data => "sha256:" + createHash("sha256").update(data).digest("hex");
    const auth = new Headers(init.headers).get("authorization");
    const key = env.EXPECT_KEY;
    if (init.redirect !== "error" || !init.signal || auth !== (key ? "Bearer " + key : null)) {
      process.stderr.write("unexpected request");
      process.exit(42);
    }
    if (env.FAIL === "offline") throw new Error("PRIVATE_NETWORK_DETAIL");
    if (env.FAIL === "large") return new Response(" ".repeat(4194305) + "{}");
    if (env.FAIL === "bad") return new Response("PRIVATE_RESPONSE");
    if (env.FAIL === "403") return new Response("PRIVATE_RESPONSE", { status: 403 });
    if (env.FAIL === "redirect") return Response.redirect("https://example.invalid");
    if (url.pathname === "/api/commerce/appointments") {
      return Response.json({ business: "Café", services: ["Consulta"], booking: "requires_business_confirmation",
        requestUrl: env.BAD_LINK || "https://tarela.app/agenda" });
    }
    if (url.pathname === "/api/club/skills") {
      const files = ["SKILL.md", env.FILE || "references/start.md"].map(path => {
        const content = env.CONTENT || "review";
        return { path, content, digest: hash(env.BAD_HASH ? "" : content) };
      });
      const info = { name: "example", version: env.VERSION || "1.0.0", digest: hash(JSON.stringify(files)) };
      return Response.json(url.searchParams.has("name") ? { ...info, files } : { skills: [info] });
    }
    const langs = ["es-419", "pt-BR", "en"];
    const localize = fn => Object.fromEntries(langs.map(lang => [lang, [fn(lang)]]));
    return Response.json({ version: 1,
      workflows: localize(lang => ({ id: "stock", title: lang, result: "OK", steps: ["1"], finish: "OK",
        officialUrl: env.BAD_LINK || "https://example.org/" })),
      caseGuides: { version: 1, locales: localize(lang => ({ id: "stock", page: "/guide?lang=" + lang,
        checklist: "/checks", bundle: "/bundle", title: lang, outcome: "[text](url)", verify: "<img>" })) },
      rehearsals: { service_slot: { cases: [{ id: "salon", startPage: "/start" }] } }
    });
  };
}

const key = "tsk_" + "b".repeat(64);
const member = { TARELA_SKILL_TOKEN: key, EXPECT_KEY: key };
function cli(env, ...args) {
  const setup = "(" + fixture.toString() + ")()";
  const result = spawnSync(process.execPath, ["--import", "data:text/javascript," + encodeURIComponent(setup),
    "tarela.mjs", ...args], { cwd: new URL(".", import.meta.url), encoding: "utf8", env });
  assert.ok([0, 1].includes(result.status), String(result.error ?? result.stderr));
  assert.doesNotMatch(result.stderr + result.stdout, /PRIVATE_|tsk_[0-9a-f]{64}|\x1b|unexpected request/);
  return result;
}
function ok(env, ...args) {
  const result = cli(env, ...args);
  assert.equal(result.status, 0, result.stderr);
  return result.stdout;
}
function fail(env, ...args) {
  const result = cli(env, ...args);
  assert.equal(result.status, 1);
  assert.equal(result.stdout, "");
  assert.ok(result.stderr.trim());
  return result.stderr;
}

for (const [lang, locale, heading, confirm, missing] of [
  ["es-MX", "es-419", /Ejercicios públicos/, /confirma la cita/, /clave válida/],
  ["pt_BR", "pt-BR", /Exercícios públicos/, /confirma o agendamento/, /chave válida/],
  ["en-US", "en", /Public exercises/, /confirms the appointment/, /valid Club key/],
]) {
  test("localized help, errors and public appointment · " + lang, () => {
    assert.match(ok({ LANG: lang + ".UTF-8" }, "-h"), heading);
    assert.match(fail({}, "skills", "list", "--lang", lang), missing);
    assert.match(ok({ TARELA_SKILL_TOKEN: key }, "appointment", "f".repeat(32), "--lang", lang), confirm);
  });
  test("member workflows, Markdown, cases, rehearsals and Skills · " + lang, () => {
    const options = { ...member, TARELA_LANG: lang };
    const json = (...args) => JSON.parse(ok(options, ...args, "--json"));
    assert.equal(json("list")[0].title, locale);
    assert.equal(json("show", "stock").title, locale);
    assert.equal(json("cases", "stock").page, "https://tarela.app/guide?lang=" + locale);
    assert.equal(json("rehearsals")[0].startUrl, "https://tarela.app/start?lang=" + locale);
    assert.equal(json("skills", "list")[0].name, "example");
    const card = ok(options, "show", "stock", "--format", "markdown-card");
    assert.ok(card.startsWith("## " + locale));
    assert.doesNotMatch(card, /<img>|\[text\]\(url\)/);
  });
}

test("explicit language overrides environment and unsupported options fail safely", () => {
  assert.match(ok({ TARELA_LANG: "pt", LC_ALL: "es_MX" }, "--lang=en", "-h"), /Public exercises/);
  assert.match(ok({ LANG: "fr_FR" }, "-h"), /Ejercicios públicos/);
  assert.match(fail({}, "--lang", "en", "--PRIVATE_FLAG"), /Usage/);
  fail(member, "skills", "list", "--lang", "xx");
  fail(member, "show", "stock", "--json", "--format", "markdown-card");
});
test("isolate credentials by origin, reject redirects and sanitize errors", () => {
  for (const [origin, name] of [["http://127.0.0.1:3000", "TARELA_LOCAL_SKILL_TOKEN"],
    ["https://staging.tarela.app", "TARELA_STAGING_SKILL_TOKEN"]]) {
    assert.ok(fail(member, "list", "--origin", origin).includes(name));
    const isolated = "tsk_" + "d".repeat(64);
    ok({ ...member, [name]: isolated, EXPECT_KEY: isolated }, "list", "--origin", origin);
  }
  for (const origin of ["http://tarela.app", "https://example.org", "https://tarela.app:444",
    "https://PRIVATE_USER@tarela.app", "https://tarela.app/path", "https://tarela.app?PRIVATE_QUERY"]) {
    fail(member, "list", "--origin", origin);
  }
  for (const FAIL of ["redirect", "offline", "bad", "403", "large"]) fail({ ...member, FAIL }, "list");
  for (const BAD_LINK of ["javascript:alert(1)", "https://PRIVATE_USER@tarela.app/"]) {
    fail({ ...member, BAD_LINK }, "show", "stock");
    fail({ BAD_LINK }, "appointment", "0".repeat(32));
  }
});

function workspace(t) {
  const root = mkdtempSync(join(tmpdir(), "tarela-cli-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  return root;
}
test("verify read-only checks, install, update and local edits", t => {
  const root = workspace(t);
  const skill = join(root, "example", "SKILL.md");
  const run = (action, extra = {}) => JSON.parse(ok({ ...member, ...extra }, "skills", action,
    "example", "--dir", root, "--json"))[0];
  assert.equal(run("check").status, "not_installed");
  assert.equal(existsSync(skill), false);
  assert.equal(run("install").status, "current");
  const next = { CONTENT: "updated", VERSION: "1.1.0" };
  assert.equal(run("check", next).status, "update_available");
  assert.equal(readFileSync(skill, "utf8"), "review");
  assert.equal(run("update", next).installed, "1.1.0");
  assert.equal(readFileSync(skill, "utf8"), "updated");
  writeFileSync(skill, "my changes");
  for (const action of ["check", "update"]) fail({ ...member, ...next }, "skills", action, "example", "--dir", root);
  assert.equal(readFileSync(skill, "utf8"), "my changes");
});
test("invalid packages leave no files or locks", t => {
  const root = workspace(t);
  for (const extra of [{ BAD_HASH: "1" }, ...["../escape", "skill.md", "CON.md", "aux", "file.", "SKILL.md/a",
    "docs/../test", "/absolute", ".tarela-skill.json"].map(FILE => ({ FILE }))]) {
    assert.match(fail({ ...member, ...extra, TARELA_LANG: "en" }, "skills", "install", "example", "--dir", root), /verification/);
    assert.equal(existsSync(join(root, "example")), false);
  }
});
test("reject linked directories and markers", { skip: process.platform === "win32" }, t => {
  const root = workspace(t);
  symlinkSync(root, join(root, "link"));
  fail(member, "skills", "install", "example", "--dir", join(root, "link"));
  ok(member, "skills", "install", "example", "--dir", root);
  const file = join(root, "example", ".tarela-skill.json");
  renameSync(file, file + ".copy");
  symlinkSync(file + ".copy", file);
  fail(member, "skills", "check", "--dir", root);
});
