"use client";

import Header from "@/components/Header";
import Footer from "@/components/Footer";
import MobileDock from "./MobileDock";

/**
 * Каркас default-шаблона: шапка, контент, подвал, мобильный док.
 *
 * Сезонные эффекты, метрика, cookie-баннер и AppBootstrap переехали
 * в корневой layout: они не относятся к дизайну тенанта и должны работать
 * в любом шаблоне, включая полностью кастомный.
 */
export default function SiteFrame({ children }) {
  return (
    <>
      <Header />
      {children}
      <Footer />
      <MobileDock />
    </>
  );
}
