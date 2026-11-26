import Order from "@/screens/account/Order";

export const metadata = {
  title: "Заказ",
  robots: { index: false, follow: false },
};

export default function OrderPage() {
  return <Order />;
}