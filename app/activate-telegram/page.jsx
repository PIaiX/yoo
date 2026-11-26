import Screen from "@/screens/auth/ActivateTelegram";
import { pageMetadata } from "@/lib/server/page-meta";

export async function generateMetadata() {
  return pageMetadata("default", {
    path: "/activate-telegram",
    title: "Подтверждение номера телефона в Telegram",
    noindex: true,
  });
}

export default function Page() {
  return <Screen />;
}
