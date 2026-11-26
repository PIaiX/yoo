import Screen from "@/screens/RedirectApp";
import { pageMetadata } from "@/lib/server/page-meta";

export async function generateMetadata() {
  return pageMetadata("default", {
    path: "/redirect/app",
    title: "Перенаправляем...",
    noindex: true,
  });
}

export default function Page() {
  return <Screen />;
}
