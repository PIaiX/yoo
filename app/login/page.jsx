import Screen from "@/screens/auth/Login";
import { pageMetadata } from "@/lib/server/page-meta";
import { getDocuments } from "@/lib/server/content";
import "@/assets/auth.css";

export async function generateMetadata() {
  return pageMetadata("default", {
    path: "/login",
    title: "Вход и регистрация",
    noindex: true,
  });
}

export default async function Page() {
  const documents = await getDocuments().catch(() => null);
  return <Screen documents={documents?.items ?? []} />;
}
