import { notFound } from "next/navigation";
import Link from "next/link";
import TemplateScreen from "@/components/app/TemplateScreen";
import { getSiteContext } from "@/lib/server/site";
import { getActiveTemplate, hasTemplateScreen } from "@/lib/server/template";

export const metadata = {
  title: "Страница не найдена",
  robots: { index: false, follow: false },
};

/**
 * 404 отдаётся App Router-ом. Если у активного тенанта есть своя страница
 * 404 в шаблоне (manifest.screens → "notFound"), рендерим её; иначе —
 * прежнюю нейтральную разметку.
 */
export default async function NotFound() {
  const [context, activeTemplate] = await Promise.all([
    getSiteContext(),
    getActiveTemplate(),
  ]);

  if (context.configured && hasTemplateScreen(activeTemplate, "notFound")) {
    return <TemplateScreen templateId={activeTemplate.id} name="notFound" />;
  }

  return (
    <main>
      <div className="container">
        <h1>404</h1>
        <h3>Страница не найдена</h3>
        <p className="mt-4">
          <Link className="btn-primary" href="/">
            Перейти на главную
          </Link>
        </p>
      </div>
    </main>
  );
}
