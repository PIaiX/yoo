import { getTemplateHealth } from "@/lib/server/template";

/**
 * Операционный эндпоинт: какой шаблон реально обслуживает текущий домен,
 * откуда он взялся и не ушли ли мы в fallback.
 *
 *   curl -H "X-Forwarded-Host: itle.ru" http://127.0.0.1:3000/api/template-health
 *
 * Используется мониторингом (внешний чек раз в минуту) и при разборе инцидентов
 * «у клиента не тот дизайн». Ничего секретного не отдаёт.
 */
export const dynamic = "force-dynamic";

export async function GET() {
  const health = await getTemplateHealth();

  return Response.json(
    { ok: !health.fallback, ...health },
    {
      headers: {
        "cache-control": "no-store, max-age=0",
        "x-template": health.active,
      },
    }
  );
}
