import Screen from "@/screens/Search";
import { pageMetadata } from "@/lib/server/page-meta";

export async function generateMetadata() {
  return pageMetadata("default", {
    path: "/search",
    title: "Поиск",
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
