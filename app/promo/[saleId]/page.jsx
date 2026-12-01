import { notFound } from "next/navigation";
import OfferPage from "@/screens/OfferPage";
import TemplateScreen from "@/components/app/TemplateScreen";
import JsonLd from "@/components/seo/JsonLd";
import { getImageURL } from "@/helpers/all";
import { breadcrumbJsonLd, offerJsonLd } from "@/lib/jsonld";
import { getSaleById, NOT_FOUND } from "@/lib/server/content";
import { pageMetadata } from "@/lib/server/page-meta";
import { getActiveTemplate, hasTemplateScreen } from "@/lib/server/template";

export async function generateMetadata({ params }) {
  const { saleId } = await params;
  const sale = await getSaleById(saleId);

  if (sale === NOT_FOUND) {
    return { title: "Акция не найдена", robots: { index: false } };
  }

  return pageMetadata("sale", {
    path: `/promo/${saleId}`,
    entity: sale
      ? {
          title: sale.title,
          desc: sale.desc,
          image: sale.medias
            ? getImageURL({ path: sale.medias, size: "full", type: "sale" })
            : null,
        }
      : null,
  });
}

export default async function SalePage({ params }) {
  const { saleId } = await params;
  const [sale, activeTemplate] = await Promise.all([
    getSaleById(saleId),
    getActiveTemplate(),
  ]);
  if (sale === NOT_FOUND) notFound();

  const jsonLd = await Promise.all([
    breadcrumbJsonLd([
      { name: "Главная", url: "/" },
      { name: "Акции", url: "/promo" },
      { name: sale?.title ?? "Акция", url: `/promo/${saleId}` },
    ]),
    offerJsonLd({ sale }),
  ]);

  const initial = sale ? { sale } : null;

  return (
    <>
      <JsonLd data={jsonLd} />
      {hasTemplateScreen(activeTemplate, "sale") ? (
        <TemplateScreen
          templateId={activeTemplate.id}
          name="sale"
          initial={initial}
        />
      ) : (
        <OfferPage initial={initial} />
      )}
    </>
  );
}
