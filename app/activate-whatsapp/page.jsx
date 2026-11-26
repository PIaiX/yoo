import Screen from "@/screens/auth/ActivateWhatsApp";
import { pageMetadata } from "@/lib/server/page-meta";

export async function generateMetadata() {
  return pageMetadata("default", {
    path: "/activate-whatsapp",
    title: "Подтверждение номера телефона в WhatsApp",
    noindex: true,
  });
}

export default function Page() {
  return <Screen />;
}
