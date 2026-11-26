import Screen from "@/screens/Cart";
import { pageMetadata } from "@/lib/server/page-meta";

export async function generateMetadata() {
  return pageMetadata("default", {
    path: "/cart",
    title: "Корзина",
    noindex: true,
  });
}

export default function Page() {
  return <Screen />;
}
