import Screen from "@/screens/auth/Activate";
import { pageMetadata } from "@/lib/server/page-meta";

export async function generateMetadata() {
  return pageMetadata("default", {
    path: "/activate",
    title: "Подтверждение номера телефона",
    noindex: true,
  });
}

export default function Page() {
  return <Screen />;
}
