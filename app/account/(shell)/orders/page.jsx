import Orders from "@/screens/account/Orders";

export const metadata = {
  title: "Заказы",
  robots: { index: false, follow: false },
};

export default function Page() {
  return <Orders />;
}