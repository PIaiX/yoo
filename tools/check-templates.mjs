#!/usr/bin/env node
/**
 * CI-проверка шаблонов: изоляция, скоуп CSS, манифесты, реестр, контракт.
 *
 *   node tools/check-templates.mjs
 *   npm run check:templates
 *
 * Запускается в prebuild, поэтому «шаблон, который протёк в чужого клиента»
 * не попадёт в прод. Без внешних зависимостей (использует zod из проекта).
 */
import { readdir, readFile, stat } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";

const root = process.cwd();
const templatesDir = path.join(root, "src", "templates");
const libDir = path.join(root, "src", "lib", "templates");

const errors = [];
const warnings = [];
const info = [];

const fail = (message) => errors.push(message);
const warn = (message) => warnings.push(message);
const rel = (file) => path.relative(root, file).replace(/\\/g, "/");

const { TEMPLATES, TEMPLATE_IDS } = await import(
  pathToFileURL(path.join(libDir, "registry.js")).href
);
const { validateManifest } = await import(
  pathToFileURL(path.join(libDir, "schema.js")).href
);

if (!TEMPLATE_IDS.includes("default")) {
  fail("registry.js: отсутствует обязательный шаблон default");
}

/** id → папка из manifest loader: () => import("@/templates/<dir>/manifest.mjs") */
const registered = new Map();
for (const [id, entry] of Object.entries(TEMPLATES)) {
  const source = String(entry?.manifest ?? "");
  const match = source.match(/@\/templates\/([^/"']+)/);
  if (!match) {
    fail(`registry.js: у "${id}" manifest-loader не указывает на @/templates/<папка>`);
    continue;
  }
  const dirName = match[1];
  registered.set(id, dirName);
  if (id !== dirName) {
    fail(`registry.js: id "${id}" не совпадает с папкой "${dirName}"`);
  }
}

const listDirs = async (dir) => {
  const entries = await readdir(dir, { withFileTypes: true });
  return entries.filter((entry) => entry.isDirectory()).map((entry) => entry.name);
};

const walkFiles = async (dir, extension) => {
  const result = [];
  const entries = await readdir(dir, { withFileTypes: true });
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      result.push(...(await walkFiles(full, extension)));
    } else if (!extension || entry.name.endsWith(extension)) {
      result.push(full);
    }
  }
  return result;
};

const templateDirs = await listDirs(templatesDir);
const realTemplates = templateDirs.filter((name) => name !== "shared");

for (const dirName of templateDirs) {
  if (dirName === "shared") continue;
  const dir = path.join(templatesDir, dirName);
  const isEmpty = (await readdir(dir)).length === 0;
  if (isEmpty) {
    warn(`templates/${dirName}: пустая папка — удалить или наполнить`);
    continue;
  }

  if (!registered.has(dirName)) {
    fail(
      `templates/${dirName}: папка не зарегистрирована в src/lib/templates/registry.js ` +
        `(добавление шаблона = папка + строка в реестре)`
    );
  }

  const indexPath = path.join(dir, "index.js");
  const manifestPath = path.join(dir, "manifest.mjs");

  if (!(await exists(indexPath))) fail(`templates/${dirName}: нет index.js`);
  if (!(await exists(manifestPath))) {
    fail(`templates/${dirName}: нет manifest.mjs`);
    continue;
  }

  let manifest = null;
  try {
    manifest = (await import(pathToFileURL(manifestPath).href)).default;
  } catch (error) {
    fail(`templates/${dirName}/manifest.mjs: не импортируется (${error.message})`);
    continue;
  }

  const validation = validateManifest(manifest);
  if (!validation.ok) {
    fail(
      `templates/${dirName}/manifest.mjs: ${validation.issues.join("; ")}`
    );
    continue;
  }

  if (manifest.id !== dirName) {
    fail(
      `templates/${dirName}: manifest.id = "${manifest.id}", ожидается "${dirName}"`
    );
  }

  if (manifest.contractVersion !== 1) {
    warn(
      `templates/${dimNameSafe(dirName)}: contractVersion=${manifest.contractVersion}`
    );
  }

  if (manifest.status === "deprecated") {
    info.push(`templates/${dirName}: помечен deprecated — кандидат на удаление`);
  }

  // ---- изоляция импортов ----
  const files = await walkFiles(dir);
  const codeFiles = files.filter((file) => /\.(js|jsx|mjs)$/.test(file));
  const importRe =
    /(?:from\s+["']([^"']+)["']|import\s*\(\s*["']([^"']+)["']\s*\)|require\s*\(\s*["']([^"']+)["']\s*\))/g;

  for (const file of codeFiles) {
    // manifest.mjs и index.js тоже проверяем: правило одно для всех.
    const source = await readFile(file, "utf8");
    for (const match of source.matchAll(importRe)) {
      const spec = match[1] || match[2] || match[3];
      if (!spec || spec.startsWith(".") === false && !spec.startsWith("@/")) continue;

      const target = resolveTemplateTarget(spec, file);
      if (!target) continue;

      if (target.name === dirName) continue;
      if (target.name === "shared") continue;
      if (target.name === "default" && manifest.extends === "default") continue;

      if (target.name === "default") {
        fail(
          `${rel(file)}: импорт default разрешён только при manifest.extends = "default" ` +
            `(сейчас ${JSON.stringify(manifest.extends ?? null)})`
        );
      } else {
        fail(
          `${rel(file)}: кросс-шаблонный импорт "${spec}" — шаблон "${dirName}" ` +
            `не может использовать код "${target.name}"`
        );
      }
    }

    if (/from\s+["']@\/components\/Widgets["']/.test(source)) {
      fail(`${rel(file)}: устаревший импорт @/components/Widgets (реестр удалён)`);
    }
  }

  // ---- CSS isolation ----
  const cssFiles = files.filter((file) => file.endsWith(".css"));
  for (const file of cssFiles) {
    const css = await readFile(file, "utf8");
    checkCssScope(css, manifest.id, file);
  }

  // Стили шаблона должны подключаться ссылкой, а не импортом в JS:
  // иначе Next склеит CSS всех тенантов в общий layout.css.
  if (manifest.styles) {
    const stylesPath = path.join(dir, manifest.styles);
    if (!(await exists(stylesPath))) {
      fail(
        `templates/${dirName}: manifest.styles = "${manifest.styles}", файла нет`
      );
    }
    if (!cssFiles.some((file) => path.resolve(file) === path.resolve(stylesPath))) {
      fail(
        `templates/${dirName}: manifest.styles должен указывать на .css внутри папки шаблона`
      );
    }
  } else if (cssFiles.length > 0) {
    warn(
      `templates/${dirName}: есть CSS, но manifest.styles не задан — файл не подключится`
    );
  }

  for (const file of codeFiles) {
    const source = await readFile(file, "utf8");
    if (/import\s+["'][^"']+\.css["']/.test(source)) {
      fail(
        `${rel(file)}: импорт CSS в JS запрещён — стили шаблона подключаются ` +
          `через manifest.styles + /api/template-style (изоляция бандла)`
      );
    }
    if (!source.includes("export { default as manifest }") && file.endsWith("index.js")) {
      warn(`${rel(file)}: index.js не реэкспортирует manifest`);
    }
  }
}

// удалённые из реестра папки, которых нет
for (const [id, dirName] of registered) {
  if (!templateDirs.includes(dirName)) {
    fail(`registry.js: "${id}" → templates/${dirName} не существует`);
  }
}

// ---- клиентские карты шаблонов (код-сплиттинг) ----
// Карты генерируются tools/generate-template-maps.mjs; здесь проверяем,
// что они актуальны и что каждому Layout.jsx/Home.jsx есть запись.
const generatedPath = path.join(
  root,
  "src",
  "components",
  "app",
  "template-maps.generated.js"
);
const generatedSource = await readFile(generatedPath, "utf8").catch(() => "");

const mapBlock = (name) => {
  const start = generatedSource.indexOf(`export const ${name}`);
  if (start === -1) return "";
  const end = generatedSource.indexOf("};", start);
  return generatedSource.slice(start, end === -1 ? undefined : end);
};

const keysOf = (name) => [
  ...mapBlock(name).matchAll(/["']([a-z][a-z0-9-]*)["']\s*:\s*lazy\(/g),
].map((match) => match[1]);

const shellKeys = new Set(keysOf("TEMPLATE_LAYOUTS"));
const pageKeys = new Set(keysOf("TEMPLATE_HOMES"));

if (shellKeys.size === 0 || pageKeys.size === 0) {
  fail(
    "template-maps.generated.js: клиентские карты пусты — запустите npm run templates:maps"
  );
}

for (const key of [...shellKeys, ...pageKeys]) {
  if (!registered.has(key)) {
    fail(
      `template-maps.generated.js: ключ "${key}" отсутствует в registry.js`
    );
  }
}

if (!shellKeys.has("default") || !pageKeys.has("default")) {
  fail("template-maps.generated.js: default обязателен в обеих картах");
}

for (const dirName of templateDirs) {
  if (dirName === "shared") continue;
  const dir = path.join(templatesDir, dirName);
  const hasLayout = await exists(path.join(dir, "Layout.jsx"));
  const hasHome = await exists(path.join(dir, "Home.jsx"));

  if (hasLayout && !shellKeys.has(dirName)) {
    fail(
      `templates/${dirName}/Layout.jsx есть, но id не попал в TEMPLATE_LAYOUTS — ` +
        `запустите npm run templates:maps`
    );
  }
  if (!hasLayout && shellKeys.has(dirName)) {
    fail(
      `TEMPLATE_LAYOUTS содержит "${dirName}", но templates/${dirName}/Layout.jsx нет`
    );
  }
  if (hasHome && !pageKeys.has(dirName)) {
    fail(
      `templates/${dirName}/Home.jsx есть, но id не попал в TEMPLATE_HOMES — ` +
        `запустите npm run templates:maps`
    );
  }
  if (!hasHome && pageKeys.has(dirName)) {
    fail(
      `TEMPLATE_HOMES содержит "${dirName}", но templates/${dirName}/Home.jsx нет`
    );
  }
}

// Движок не должен импортировать шаблоны, кроме реестра.
const libFiles = await walkFiles(libDir);
for (const file of libFiles) {
  if (file.endsWith("registry.js")) continue;
  const source = await readFile(file, "utf8");
  if (/@\/templates\//.test(source) || /\.\.\/\.\.\/templates\//.test(source)) {
    fail(
      `${rel(file)}: движок импортирует конкретный шаблон. Только registry.js знает про templates/*`
    );
  }
}

// ---- простые проверки чистой функции выбора ----
const { resolveTemplateSelection } = await import(
  pathToFileURL(path.join(libDir, "selection.js")).href
);
const knownIds = ["default", "itle", "demo-theme"];

const caseBackend = resolveTemplateSelection({
  backendValue: "itle",
  overrideValue: null,
  knownIds,
});
if (caseBackend.id !== "itle" || caseBackend.fallback) {
  fail("selection: известный backend-шаблон должен выбираться без fallback");
}

const caseUnknown = resolveTemplateSelection({
  backendValue: "nope",
  overrideValue: null,
  knownIds,
});
if (caseUnknown.id !== "default" || !caseUnknown.fallback) {
  fail("selection: неизвестный id должен уходить в default с fallback=true");
}

const caseEmpty = resolveTemplateSelection({
  backendValue: undefined,
  overrideValue: null,
  knownIds,
});
if (caseEmpty.id !== "default" || caseEmpty.reason !== "not-configured") {
  fail("selection: пустой template — штатный default без ошибки");
}

const caseOverride = resolveTemplateSelection({
  backendValue: "default",
  overrideValue: "itle",
  knownIds,
});
if (caseOverride.id !== "itle" || caseOverride.source !== "override") {
  fail("selection: override должен иметь приоритет над бэкендом");
}

const caseBadOverride = resolveTemplateSelection({
  backendValue: "itle",
  overrideValue: "unknown-template",
  knownIds,
});
if (caseBadOverride.id !== "itle" || !caseBadOverride.invalidOverride) {
  fail("selection: неизвестный override не должен ломать конфиг тенанта");
}

/* ------------------------------------------------------------------ */
/* helpers                                                             */
/* ------------------------------------------------------------------ */

function dimNameSafe(name) {
  return name;
}

async function exists(file) {
  try {
    await stat(file);
    return true;
  } catch (error) {
    return false;
  }
}

/**
 * @param {string} spec
 * @param {string} fromFile
 * @returns {{name: string, file: string}|null}
 */
function resolveTemplateTarget(spec, fromFile) {
  if (spec.startsWith("@/templates/")) {
    const name = spec.slice("@/templates/".length).split("/")[0];
    return { name, file: spec };
  }

  if (!spec.startsWith(".")) return null;

  const resolved = path.resolve(path.dirname(fromFile), spec);
  const relative = path.relative(templatesDir, resolved);
  if (relative.startsWith("..") || path.isAbsolute(relative)) return null;

  const name = relative.split(path.sep)[0];
  return { name, file: resolved };
}

/**
 * Каждый селектор обязан содержать [data-template="<id>"].
 * @param {string} css
 * @param {string} id
 * @param {string} file
 */
function checkCssScope(css, id, file) {
  const withoutComments = css.replace(/\/\*[\s\S]*?\*\//g, "");
  const needle = new RegExp(
    `\\[\\s*data-template\\s*=\\s*["']?${escapeRegExp(id)}["']?\\s*\\]`
  );

  let index = 0;
  const length = withoutComments.length;
  let depth = 0;

  while (index < length) {
    const char = withoutComments[index];

    if (char === "{") {
      depth += 1;
      index += 1;
      continue;
    }
    if (char === "}") {
      depth = Math.max(0, depth - 1);
      index += 1;
      continue;
    }
    if (char === "@" && depth >= 0) {
      const start = index;
      let cursor = index + 1;
      while (cursor < length && /[a-zA-Z-]/.test(withoutComments[cursor])) cursor += 1;
      const atName = withoutComments.slice(start + 1, cursor);

      if (atName === "import" || atName === "charset") {
        index = findStatementEnd(withoutComments, cursor) + 1;
        continue;
      }

      // @media/@supports/@layer: заходим внутрь и проверяем вложенные селекторы
      const open = withoutComments.indexOf("{", cursor);
      if (open === -1) break;

      if (["media", "supports", "layer"].includes(atName)) {
        const close = findMatchingBrace(withoutComments, open);
        const inner = withoutComments.slice(open + 1, close);
        checkCssScope(inner, id, file);
        index = close + 1;
        continue;
      }

      // @keyframes/@font-face/@page: имена кадров не являются селекторами
      const close = findMatchingBrace(withoutComments, open);
      index = close + 1;
      continue;
    }

    // обычный селектор до {
    const open = withoutComments.indexOf("{", index);
    if (open === -1) break;

    const prelude = withoutComments.slice(index, open).trim();
    if (prelude) {
      const selectors = prelude.split(",").map((part) => part.trim());
      for (const selector of selectors) {
        if (!selector) continue;
        if (selector.startsWith("@")) continue;
        if (!needle.test(selector)) {
          fail(
            `${rel(file)}: селектор без скоупа шаблона: "${selector}" — ` +
              `должен содержать [data-template="${id}"]`
          );
        }
      }
    }

    const close = findMatchingBrace(withoutComments, open);
    index = close + 1;
  }
}

/** Конец @import/@charset с учётом строк и скобок (в URL бывают `;`). */
function findStatementEnd(source, startIndex) {
  let quote = null;
  let parens = 0;

  for (let i = startIndex; i < source.length; i += 1) {
    const char = source[i];

    if (quote) {
      if (char === "\\") {
        i += 1;
        continue;
      }
      if (char === quote) quote = null;
      continue;
    }

    if (char === '"' || char === "'") {
      quote = char;
      continue;
    }
    if (char === "(") parens += 1;
    else if (char === ")") parens = Math.max(0, parens - 1);
    else if (char === ";" && parens === 0) return i;
  }

  return source.length - 1;
}

function findMatchingBrace(source, openIndex) {  let depth = 0;
  for (let i = openIndex; i < source.length; i += 1) {
    if (source[i] === "{") depth += 1;
    else if (source[i] === "}") {
      depth -= 1;
      if (depth === 0) return i;
    }
  }
  return source.length - 1;
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/* ------------------------------------------------------------------ */
/* report                                                              */
/* ------------------------------------------------------------------ */

for (const line of info) console.log(`ℹ ${line}`);

if (warnings.length > 0) {
  console.log(`\n⚠ предупреждения (${warnings.length}):`);
  for (const line of warnings) console.log(`  - ${line}`);
}

if (errors.length > 0) {
  console.error(`\n✖ ошибки (${errors.length}):`);
  for (const line of errors) console.error(`  - ${line}`);
  console.error(
    `\nПроверено шаблонов: ${realTemplates.length}, зарегистрировано: ${TEMPLATE_IDS.length}`
  );
  process.exitCode = 1;
} else {
  console.log(
    `\n✔ шаблоны в порядке: ${TEMPLATE_IDS.length} зарегистрировано, ${realTemplates.length} папок, ` +
      `изоляция и CSS-скоуп соблюдены`
  );
}
