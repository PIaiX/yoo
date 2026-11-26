import Payment from "@/screens/account/Payment";

export const metadata = {
  title: "Мои карты",
  robots: { index: false, follow: false },
};

export default function Page() {
  return <Payment />;
}