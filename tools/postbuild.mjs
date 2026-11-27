/**
 * Кросс-платформенная замена postbuild-скрипта с `cp -r`
 * (на Windows `cp` отсутствует, из-за чего падала сборка).
 *
 * Копирует public и .next/static в standalone-сборку, как требует
 * `output: "standalone"` в next.config.mjs.
 */
import { cp, access } from "node:fs/promises";
import path from "node:path";

const root = process.cwd();
const standalone = path.join(root, ".next", "standalone");

const exists = async (target) => {
  try {
    await access(target);
    return true;
  } catch (error) {
    return false;
  }
};

const main = async () => {
  if (!(await exists(standalone))) {
    console.log("[postbuild] .next/standalone не найден — пропускаем");
    return;
  }

  const publicDir = path.join(root, "public");
  if (await exists(publicDir)) {
    await cp(publicDir, path.join(standalone, "public"), {
      recursive: true,
      force: true,
    });
    console.log("[postbuild] public → .next/standalone/public");
  }

  const staticDir = path.join(root, ".next", "static");
  if (await exists(staticDir)) {
    await cp(staticDir, path.join(standalone, ".next", "static"), {
      recursive: true,
      force: true,
    });
    console.log("[postbuild] .next/static → .next/standalone/.next/static");
  }
};

main().catch((error) => {
  console.error("[postbuild] ошибка:", error);
  process.exitCode = 1;
});
