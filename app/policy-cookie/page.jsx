import PolicyCookie from "@/screens/PolicyCookie";
import PageHeading from "@/components/seo/PageHeading";
import { pageMetadata } from "@/lib/server/page-meta";

export async function generateMetadata() {
  return pageMetadata("document", {
    path: "/policy-cookie",
    title: "Политика использования файлов cookies",
    entity: { title: "Политика использования файлов cookies" },
  });
}

export default function PolicyCookiePage() {
  return (
    <>
      <PageHeading text="Политика использования файлов cookies" />
      <PolicyCookie />
    </>
  );
}