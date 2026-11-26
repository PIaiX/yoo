"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSelector } from "react-redux";

/**
 * Порт AuthRoute из SPA: неавторизованного возвращаем на главную,
 * а неподтверждённого — на /activate (логика 1:1).
 */
export default function AuthGuard({ children, activate = false }) {
  const router = useRouter();
  const auth = useSelector((state) => state.auth);

  useEffect(() => {
    if (!auth?.isAuth) {
      router.replace("/");
      return;
    }
    if (activate && auth?.user?.status === 0) {
      router.replace("/activate");
    }
  }, [auth?.isAuth, auth?.user?.status, activate, router]);

  if (!auth?.isAuth) return null;
  if (activate && auth?.user?.status === 0) return null;

  return children;
}
