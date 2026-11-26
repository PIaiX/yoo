import { NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";

/**
 * Вебхук ревалидации конфига и контента.
 *
 * POST /api/revalidate?secret=<REVALIDATE_SECRET>&tags=options,catalog
 * Заголовок X-Revalidate-Secret тоже поддерживается.
 *
 * Теги проставляет серверный слой загрузки:
 * options, site, catalog, categories, category:<id>, products, product:<id>,
 * sales, sale:<id>, blogs, blog:<id>, documents, document:<id>.
 */
export async function POST(request) {
  const secret = process.env.REVALIDATE_SECRET;

  if (!secret) {
    return NextResponse.json(
      { ok: false, error: "REVALIDATE_SECRET не задан на сервере" },
      { status: 500 }
    );
  }

  const url = new URL(request.url);
  const provided =
    url.searchParams.get("secret") ||
    request.headers.get("x-revalidate-secret");

  if (provided !== secret) {
    return NextResponse.json({ ok: false, error: "forbidden" }, { status: 401 });
  }

  const tags = (url.searchParams.get("tags") ?? "")
    .split(",")
    .map((tag) => tag.trim())
    .filter(Boolean);

  const revalidated =
    tags.length > 0
      ? tags
      : ["options", "site", "catalog", "categories", "products", "sales", "blogs", "documents"];

  revalidated.forEach((tag) => revalidateTag(tag));

  const path = url.searchParams.get("path");
  if (path) revalidatePath(path === "*" ? "/" : path, path === "*" ? "layout" : "page");

  return NextResponse.json({ ok: true, revalidated });
}

export function GET() {
  return NextResponse.json(
    { ok: false, error: "используйте POST" },
    { status: 405 }
  );
}
