"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import AccountMenuMobile from "@/screens/account/AccountMenuMobile";
import useIsMobile from "@/hooks/isMobile";
import useMounted from "@/hooks/useMounted";

/**
 * /account: на мобильных — меню кабинета, на десктопе — редирект на заказы
 * (как в AccountRouter SPA-версии).
 */
export default function AccountIndex() {
  const router = useRouter();
  const isMobile = useIsMobile("991px");
  const mounted = useMounted();

  useEffect(() => {
    if (mounted && !isMobile) router.replace("/account/orders");
  }, [mounted, isMobile, router]);

  if (!mounted) return null;
  return isMobile ? <AccountMenuMobile /> : null;
}