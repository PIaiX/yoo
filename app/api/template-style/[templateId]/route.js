import { readFile } from "node:fs/promises";
import path from "node:path";
import { TEMPLATE_ID_PATTERN } from "@/lib/templates/contract.js";

/**
 * Отдача CSS активного шаблона.
 *
 * Почему не `import "./styles.css"`: в App Router все глобальные CSS-импорты
 * собираются в общий layout.css, и каждый тенант тянул бы стили всех 50
 * клиентов. Здесь отдаётся ровно один файл шаблона, с долгим кэшем и версией
 * в query (manifest.version). Файл лежит рядом с шаблоном в репозитории,
 * поэтому авторинг остаётся «папка = шаблон».
 *
 *   GET /api/template-style/itle?v=1.0.0
 */
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const TEMPLATES_DIR = path.join(process.cwd(), "src", "templates");

export async function GET(request, { params }) {
  const { templateId } = await params;

  if (!TEMPLATE_ID_PATTERN.test(String(templateId ?? ""))) {
    return new Response("not found", { status: 404 });
  }

  const file = path.join(TEMPLATES_DIR, templateId, "styles.css");
  const resolved = path.resolve(file);

  // Защита от выхода за пределы папки шаблонов (id уже валидирован, но
  // проверка стоит копейки и закрывает будущие изменения).
  if (!resolved.startsWith(path.resolve(TEMPLATES_DIR) + path.sep)) {
    return new Response("not found", { status: 404 });
  }

  try {
    const css = await readFile(resolved, "utf8");
    const isDev = process.env.NODE_ENV !== "production";

    return new Response(css, {
      status: 200,
      headers: {
        "content-type": "text/css; charset=utf-8",
        "cache-control": isDev
          ? "no-store"
          : "public, max-age=31536000, immutable",
        "x-content-type-options": "nosniff",
      },
    });
  } catch (error) {
    return new Response("not found", { status: 404 });
  }
}
