import { notFound } from "next/navigation";
import OfferPage from "@/screens/OfferPage";
import JsonLd from "@/components/seo/JsonLd";
import { getImageURL } from "@/helpers/all";
import { breadcrumbJsonLd, offerJsonLd } from "@/lib/jsonld";
import { getSaleById, NOT_FOUND } from "@/lib/server/content";
import { pageMetadata } from "@/lib/server/page-meta";

export async function generateMetadata({ params }) {
  const sale = await getSaleById(params.saleId);

  if (sale === NOT_FOUND) {
    return { title: "Акция не найдена", robots: { index: false } };
  }

  return pageMetadata("sale", {
    path: `/promo/${params.saleId}`,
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
  const sale = await getSaleById(params.saleId);
  if (sale === NOT_FOUND) notFound();

  return (
    <>
      <JsonLd
        data={[
          breadcrumbJsonLd([
            { name: "Главная", url: "/" },
            { name: "Акции", url: "/promo" },
            { name: sale?.title ?? "Акция", url: `/promo/${params.saleId}` },
          ]),
          offerJsonLd({ sale }),
        ]}
      />
      <OfferPage initial={sale ? { sale } : null} />
    </>
  );
}
