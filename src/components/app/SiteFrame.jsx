"use client";

import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Holiday from "@/components/Holiday";
import YandexMetrika from "@/components/YandexMetrika";
import CookieAccept from "@/components/CookieAccept";
import AppBootstrap from "./AppBootstrap";
import MobileDock from "./MobileDock";

/**
 * Клиентская обвязка сайта: шапка, подвал, мобильный док, сезонные эффекты,
 * метрика, баннер cookie. Вынесена в один client-компонент, чтобы layout
 * оставался серверным и мог отдавать готовый HTML.
 */
export default function SiteFrame({ children }) {
  return (
    <>
      <AppBootstrap />
      <Holiday />
      <YandexMetrika />
      <Header />
      {children}
      <Footer />
      <MobileDock />
      <CookieAccept />
    </>
  );
}
