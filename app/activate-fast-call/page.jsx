import Screen from "@/screens/auth/ActivateFastCall";
import { pageMetadata } from "@/lib/server/page-meta";

export async function generateMetadata() {
  return pageMetadata("default", {
    path: "/activate-fast-call",
    title: "Подтверждение номера телефона по звонку",
    noindex: true,
  });
}

export default function Page() {
  return <Screen />;
}
