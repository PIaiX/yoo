#!/usr/bin/env node
/**
 * Генератор клиентских карт шаблонов.
 *
 * Зачем: добавление шаблона не должно требовать правок движка и ручного
 * дублирования id в нескольких файлах. Источник истины — registry.js +
 * наличие Layout.jsx / Home.jsx в папке. Скрипт один раз генерирует
 * клиентские lazy-карты, которые и обеспечивают код-сплиттинг.
 *
 *   node tools/generate-template-maps.mjs          # обновить
 *   node tools/generate-template-maps.mjs --check  # только проверить (CI)
 *
 * Запускается в predev/prebuild и в check:templates.
 */
import { readFile, writeFile, access, readdir } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";

const root = process.cwd();
const templatesDir = path.join(root, "src", "templates");
const registryPath = path.join(root, "src", "lib", "templates", "registry.js");
const outputPath = path.join(
  root,
  "src",
  "components",
  "app",
  "template-maps.generated.js"
);
const checkOnly = process.argv.includes("--check");

const exists = async (file) => {
  try {
    await access(file);
    return true;
  } catch (error) {
    return false;
  }
};

const { TEMPLATE_IDS } = await import(pathToFileURL(registryPath).href);

const ids = [...TEMPLATE_IDS].sort((a, b) =>
  a === "default" ? -1 : b === "default" ? 1 : a.localeCompare(b)
);

const layouts = [];
const homes = [];
const screens = {};

for (const id of ids) {
  if (await exists(path.join(templatesDir, id, "Layout.jsx"))) {
    layouts.push(id);
  }
  if (await exists(path.join(templatesDir, id, "Home.jsx"))) {
    homes.push(id);
  }

  const screensDir = path.join(templatesDir, id, "screens");
  const files = (await readdir(screensDir).catch(() => [])).filter((file) =>
    file.endsWith(".jsx")
  );
  const names = files.map((file) => path.basename(file, ".jsx")).sort();
  if (names.length > 0) {
    screens[id] = names;
  }
}

if (!layouts.includes("default")) {
  console.error("[templates:maps] нет templates/default/Layout.jsx — fallback невозможен");
  process.exitCode = 1;
}
if (!homes.includes("default")) {
  console.error("[templates:maps] нет templates/default/Home.jsx — fallback невозможен");
  process.exitCode = 1;
}

const mapEntries = (list, suffix) =>
  list
    .map(
      (id) =>
        `  "${id}": lazy(() => import(/* webpackChunkName: "tpl-${id}" */ "@/templates/${id}/${suffix}")),`
    )
    .join("\n");

const screenEntries = Object.entries(screens)
  .sort(([a], [b]) => (a === "default" ? -1 : b === "default" ? 1 : a.localeCompare(b)))
  .map(
    ([id, names]) =>
      `  "${id}": {\n${names
        .map(
          (name) =>
            `    "${name}": lazy(() => import(/* webpackChunkName: "tpl-${id}-screen-${name}" */ "@/templates/${id}/screens/${name}")),`
        )
        .join("\n")}\n  },`
  )
  .join("\n");

const output = `"use client";

/**
 * AUTO-GENERATED FILE — не редактировать вручную.
 * Источник истины: src/lib/templates/registry.js + наличие Layout.jsx/Home.jsx/screens/*.jsx.
 * Пересобрать: npm run templates:maps (или predev/prebuild).
 *
 * Каждый шаблон — отдельный lazy-чанк: тенант грузит только свой.
 * Карта живёт в клиентском модуле специально: если импортировать шаблоны
 * в серверный layout, Next склеит код всех клиентов в общий чанк.
 */
import { lazy } from "react";

export const TEMPLATE_LAYOUTS = {
${mapEntries(layouts, "Layout")}
};

export const TEMPLATE_HOMES = {
${mapEntries(homes, "Home")}
};

export const TEMPLATE_SCREENS = {
${screenEntries}
};
`;

const previous = await readFile(outputPath, "utf8").catch(() => "");

if (previous === output) {
  if (!checkOnly) console.log("[templates:maps] без изменений");
  process.exit(0);
}

if (checkOnly) {
  console.error(
    "[templates:maps] карты устарели. Запустите: npm run templates:maps"
  );
  process.exit(1);
}

await writeFile(outputPath, output, "utf8");
console.log(
  `[templates:maps] обновлено: layouts=[${layouts.join(", ")}], homes=[${homes.join(", ")}]`
);
