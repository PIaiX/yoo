import Screen from "@/screens/auth/Registration";
import { pageMetadata } from "@/lib/server/page-meta";

export async function generateMetadata() {
  return pageMetadata("default", {
    path: "/login",
    title: "Вход и регистрация",
    noindex: true,
  });
}

export default function Page() {
  return <Screen />;
}
