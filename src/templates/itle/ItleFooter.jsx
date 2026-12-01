"use client";

import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { getImageURL } from "@/helpers/all";
import BrandMark from "./BrandMark";
import {
  BRAND,
  BRAND_SUB,
  BRANDS,
  FOOTER_NAV,
  ICON,
  IMG,
  affiliateAddress,
  affiliateCity,
  phoneHref,
  toPhoneText,
  weekHours,
} from "./lib";

const CartIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M3 4h2.2l2.1 10.2a2 2 0 0 0 2 1.6h7.6a2 2 0 0 0 2-1.6L20 7H6" />
    <circle cx="9.5" cy="20" r="1.4" />
    <circle cx="17.5" cy="20" r="1.4" />
  </svg>
);

/** Логотип платформы yooapp.ru: зелёная «Y» + градиентный «App». */
export function YooAppLogo() {
  return (
    <span className="it-yooapp" aria-label="YooApp">
      <svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id="itYooGrad" x1="18" y1="14" x2="46" y2="54" gradientUnits="userSpaceOnUse">
            <stop stopColor="#5EEAD4" />
            <stop offset="0.5" stopColor="#10B981" />
            <stop offset="1" stopColor="#047857" />
          </linearGradient>
          <linearGradient id="itLeafGrad" x1="46" y1="6" x2="62" y2="22" gradientUnits="userSpaceOnUse">
            <stop stopColor="#D1FAE5" />
            <stop offset="1" stopColor="#5EEAD4" />
          </linearGradient>
        </defs>
        <g stroke="url(#itYooGrad)" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round">
          <path d="M 20 16 L 32 34 L 44 16" />
          <path d="M 32 34 L 32 52" />
        </g>
        <path d="M 48 22 C 46 12 54 4 62 6 C 62 16 56 22 48 22 Z" fill="url(#itLeafGrad)" />
        <path d="M 50 20 Q 55 14 60 8" stroke="#047857" strokeWidth="0.6" strokeLinecap="round" opacity="0.5" fill="none" />
      </svg>
      <b>
        Yoo<em>App</em>
      </b>
    </span>
  );
}

export default function ItleFooter() {
  const options = useSelector((state) => state.settings.options);
  const affiliates = useSelector((state) => state.affiliate.items ?? []);
  const city = useSelector((state) => state.affiliate.city);
  const list = (affiliates ?? []).slice(0, 2);

  return (
    <footer className="it-footer">
      <div className="it-container">
        <div className="it-footer__top">
          <Link to="/" className="it-footer__brand">
            <img src={ICON.diamondFork} alt="" />
            <span>
              <b>{BRAND}</b>
              <i>{BRAND_SUB}</i>
            </span>
          </Link>

          <div className="it-footer__nav">
            {FOOTER_NAV.map((column, index) => (
              <div key={index} className="it-footer__col">
                <h4>{["ИТЛЕ", "МЕНЮ", "ЕЩЁ"][index]}</h4>
                <ul>
                  {column.map((item) => (
                    <li key={`${item.title}-${item.to}`}>
                      <Link to={item.to}>{item.title}</Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="it-footer__venues">
          {(list.length > 0 ? list : [null, null]).map((affiliate, index) => {
            const photo = affiliate?.media
              ? getImageURL({ path: affiliate.media, type: "affiliate", size: "full" })
              : IMG.venues[index % IMG.venues.length];
            const hours = weekHours(affiliate?.options?.work);
            const tel = phoneHref(affiliate?.phone);

            return (
              <div className="it-venue-line" key={affiliate?.id ?? index}>
                <div className="it-venue-line__photo">
                  <img src={photo} alt="" />
                </div>
                <div className="it-venue-line__info">
                  <a className="it-venue-line__phone" href={tel || "/contact"}>
                    {toPhoneText(affiliate?.phone) || "+7 (843) 202-33-20"}
                  </a>
                  <p className="it-venue-line__address">
                    {[affiliateCity(affiliate) || city?.title || "Казань", affiliateAddress(affiliate)]
                      .filter(Boolean)
                      .join(", ") || "Казань, Меридианная, дом 1"}
                  </p>
                  <p className="it-venue-line__hours">{hours || "Ежедневно с 11:00 до 00:00"}</p>
                  <div className="it-venue-line__actions">
                    <a className="it-btn it-btn--red" href={tel || "/contact"}>
                      Забронировать стол
                    </a>
                    <Link className="it-btn it-btn--outline" to="/delivery">
                      Доставка <CartIcon />
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <ul className="it-footer__brands">
          {BRANDS.map((brand) => (
            <li key={brand.title} className={`it-brand it-brand--${brand.color}`}>
              <BrandMark glyph={brand.glyph} color={brand.color} />
              <span>
                <b>{brand.title}</b>
                <i>{brand.subtitle}</i>
              </span>
            </li>
          ))}
        </ul>

        <div className="it-footer__legal">
          <span>© Стейк-кафе {options?.title || BRAND} — {new Date().getFullYear()}</span>
          <Link to="/policy">Политика конфиденциальности</Link>
          <Link to="/policy-cookie">Карта сайта</Link>
          <span className="it-footer__made">
            Создано на платформе{" "}
            <a href="https://yooapp.ru" target="_blank" rel="noreferrer">
              <YooAppLogo />
            </a>
          </span>
        </div>
      </div>
    </footer>
  );
}
