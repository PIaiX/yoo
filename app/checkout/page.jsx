import Screen from "@/screens/Checkout";
import { pageMetadata } from "@/lib/server/page-meta";

export async function generateMetadata() {
  return pageMetadata("default", {
    path: "/checkout",
    title: "Оформление заказа",
    noindex: true,
  });
}

import { Suspense } from "react";

export default function Page() {
  return (
    <Suspense fallback={null}>
      <Screen />
    </Suspense>
  );
}
