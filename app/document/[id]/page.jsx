import { notFound } from "next/navigation";
import Document from "@/screens/Document";
import { getDocumentByLink, NOT_FOUND } from "@/lib/server/content";
import { pageMetadata } from "@/lib/server/page-meta";

export async function generateMetadata({ params }) {
  const { id } = await params;
  const document = await getDocumentByLink(id);

  if (document === NOT_FOUND) {
    return { title: "Документ не найден", robots: { index: false } };
  }

  return pageMetadata("document", {
    path: `/document/${id}`,
    entity: document
      ? { content: document?.data?.content ?? document?.content }
      : null,
  });
}

export default async function DocumentPage({ params }) {
  const { id } = await params;
  const document = await getDocumentByLink(id);
  if (document === NOT_FOUND) notFound();

  return <Document initial={{ document: document ?? null }} />;
}