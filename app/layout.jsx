import "swiper/css";
import "swiper/css/navigation";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import "react-lazy-load-image-component/src/effects/blur.css";
import "bootstrap/dist/css/bootstrap.min.css";
import "@/assets/style.min.css";
import "@/assets/ui.css";
import "@/assets/newyear.css";

import { cookies } from "next/headers";
import "@/helpers/moment-setup";
import Providers from "./providers";
import AppBootstrap from "@/components/app/AppBootstrap";
import ConfigPending from "@/components/app/ConfigPending";
import GlobalEffects from "@/components/app/GlobalEffects";
import TemplateShell from "@/components/app/TemplateShell";
import JsonLd from "@/components/seo/JsonLd";
import { organizationJsonLd, websiteJsonLd } from "@/lib/jsonld";
import { getSiteContext, buildInitialState } from "@/lib/server/site";
import { getActiveTemplate, getTemplateStyleHref } from "@/lib/server/template";
import { resolveTheme } from "@/lib/theme";
import { getBaseUrl } from "@/lib/seo";
import { getImageURL } from "@/helpers/all";

export async function generateMetadata() {
  const context = await getSiteContext();
  const { options } = context;
  const baseUrl = await getBaseUrl();
  const favicon = options?.favicon
    ? getImageURL({ path: options.favicon, type: "all/web/favicon", size: "full" })
    : null;
  const logo = options?.logo
    ? getImageURL({ path: options.logo, type: "all/web/logo", size: "full" })
    : "/logo.png";
  const siteName = options?.title || "YooApp";

  // Фавикон из админки может быть webp/png/svg — браузеру нужен корректный
  // type, иначе часть браузеров игнорирует иконку и показывает дефолтную.
  const faviconExt = favicon ? favicon.split(".").pop().toLowerCase() : "";
  const faviconType =
    {
      webp: "image/webp",
      png: "image/png",
      svg: "image/svg+xml",
      jpg: "image/jpeg",
      jpeg: "image/jpeg",
      ico: "image/x-icon",
    }[faviconExt] || undefined;
  const faviconIcon = favicon
    ? [
        {
          url: favicon,
          ...(faviconType ? { type: faviconType } : {}),
          sizes: "any",
        },
      ]
    : "/favicon.ico";

  return {
    metadataBase: new URL(baseUrl),
    title: {
      default: siteName,
      template: "%s",
    },
    applicationName: siteName,
    icons: {
      icon: faviconIcon,
      apple: logo,
    },
    manifest: "/manifest.webmanifest",
    ...(options?.yandexVerifyId
      ? { verification: { yandex: options.yandexVerifyId } }
      : {}),
    other: {
      "format-detection": "telephone=no",
    },
  };
}

export const viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  shrinkToFit: false,
  viewportFit: "cover",
  themeColor: "#ffffff",
};

export default async function RootLayout({ children }) {
  const context = await getSiteContext();
  const initialState = buildInitialState(context);

  // Шаблон резолвится на сервере по домену (options.template), один раз
  // на запрос: layout и страница получают один и тот же модуль.
  const activeTemplate = await getActiveTemplate();
  const templateStyle = getTemplateStyleHref(activeTemplate);
  const { theme, style, className } = resolveTheme(
    context.options,
    activeTemplate.manifest
  );

  const structuredData = context.configured
    ? [
        await organizationJsonLd(context.options, context.affiliate),
        await websiteJsonLd(context.options),
      ]
    : null;
  const cookieStore = await cookies();
  const lang = cookieStore.get("lang")?.value || "ru";

  return (
    <html
      lang={lang}
      data-theme={theme}
      data-bs-theme={theme}
      data-template={activeTemplate.id}
      className={className || undefined}
      style={style}
      suppressHydrationWarning
    >
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link rel="preconnect" href="https://api.yooapp.ru" />
        <link rel="dns-prefetch" href="https://api.yooapp.ru" />
        {/* Стили только активного шаблона: отдельный файл, не общий layout.css */}
        {templateStyle && <link rel="stylesheet" href={templateStyle} />}
      </head>
      <body>
        <Providers initialState={initialState}>
          {context.configured ? (
            <>
              {/* headless-логика: тема, socket, auth, город — не часть дизайна */}
              <AppBootstrap />
              <GlobalEffects />
              <TemplateShell templateId={activeTemplate.id}>
                {children}
              </TemplateShell>
            </>
          ) : (
            <ConfigPending />
          )}
        </Providers>
        {structuredData && <JsonLd data={structuredData} />}
      </body>
    </html>
  );
}
