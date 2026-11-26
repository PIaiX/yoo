import Screen from "@/screens/auth/ActivateEditEmail";
import { pageMetadata } from "@/lib/server/page-meta";

export async function generateMetadata() {
  return pageMetadata("default", {
    path: "/activate-email",
    title: "Подтверждение смены почты",
    noindex: true,
  });
}

export default function Page() {
  return <Screen />;
}
