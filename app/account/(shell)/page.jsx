import AccountIndex from "@/components/app/AccountIndex";

export const metadata = {
  title: "Личный кабинет",
  robots: { index: false, follow: false },
};

export default function AccountPage() {
  return <AccountIndex />;
}