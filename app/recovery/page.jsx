import Screen from "@/screens/auth/Recovery";
import { pageMetadata } from "@/lib/server/page-meta";

export async function generateMetadata() {
  return pageMetadata("default", {
    path: "/recovery",
    title: "Восстановление пароля",
    noindex: true,
  });
}

export default function Page() {
  return <Screen />;
}
