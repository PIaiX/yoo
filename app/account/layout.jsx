import AuthGuard from "@/components/app/AuthGuard";

export const metadata = {
  title: "Личный кабинет",
  robots: { index: false, follow: false },
};

export default function AccountLayout({ children }) {
  return <AuthGuard activate>{children}</AuthGuard>;
}