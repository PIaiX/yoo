"use client";

import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import {
  BRAND,
  BRAND_SUB,
  BRANDS,
  ICON,
  IMG,
  phoneHref,
  toPhoneText,
  weekHours,
} from "./lib";

const SOCIALS = [
  { key: "instagram", icon: ICON.instagram, label: "Instagram" },
  { key: "telegram", icon: ICON.telegram, label: "Telegram" },
  { key: "youtube", icon: ICON.youtube, label: "YouTube" },
];

export default function ItleFooter() {
  const options = useSelector((state) => state.settings.options);
  const city = useSelector((state) => state.affiliate.city);
  const selected = useSelector((state) => state.affiliate.active);
  const items = useSelector((state) => state.affiliate.items);

  const affiliates =
    Array.isArray(items) && items.length > 0 ? items : selected ? [selected] : [];
  const locations = affiliates.slice(0, 2);

  const socials = SOCIALS.map((social) => ({
    ...social,
    url: options?.info?.[social.key]?.status
      ? options.info[social.key].value
      : options?.info?.[social.key]?.value,
  })).filter((social) => social.url && /^https?:\/\//.test(social.url));

  return (
    <footer className="itle-footer" id="contacts">
      <div className="it-container">
        <section className="it-locations">
          <div className="it-locations__head">
            <h2>
              Приходите
              <br />в наши
              <br />
              стейк-кафе
            </h2>
            <p>
              {city?.title || "Казань"} · ежедневно с 11:00 до 23:00
            </p>
          </div>

          <div className="it-locations__list">
            {locations.map((affiliate, index) => {
              const phone = toPhoneText(affiliate?.phone);
              const tel = phoneHref(affiliate?.phone);
              const hours = weekHours(affiliate?.options?.work);
              const address =
                affiliate?.full ||
                [
                  affiliate?.options?.city || city?.title,
                  affiliate?.options?.street,
                  affiliate?.options?.house,
                ]
                  .filter(Boolean)
                  .join(", ");

              return (
                <article className="it-location" key={affiliate?.id ?? index}>
                  <img
                    className="it-location__photo"
                    src={IMG.locations[index % IMG.locations.length]}
                    alt={affiliate?.title || address}
                    loading="lazy"
                  />
                  <div className="it-location__body">
                    <a href={tel || "/contact"}>{phone || ""}</a>
                    <h3>{address || affiliate?.title}</h3>
                    {hours && <span>{hours}</span>}
                    <div className="it-location__actions">
                      <a className="it-btn it-btn--red it-btn--sm" href={tel || "/contact"}>
                        Забронировать стол
                      </a>
                      <Link className="it-btn it-btn--ghost it-btn--sm" to="/categories">
                        Доставка
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        <div className="it-footer__grid">
          <div className="it-footer__brand">
            <div className="it-logo it-logo--footer">
              <img className="it-logo__mark" src={ICON.diamondFork} alt="" />
              <span className="it-logo__text">
                <b>{BRAND}</b>
                <i>{BRAND_SUB}</i>
              </span>
              <img className="it-logo__halal" src={ICON.diamondHalal} alt="Halal 360°" />
            </div>
            <p>
              Стейк-кафе, бургеры и блюда на угольном гриле. Халяль 360° на всех
              этапах — от фермы до вашего стола.
            </p>
            {socials.length > 0 && (
              <ul className="it-footer__socials">
                {socials.map((social) => (
                  <li key={social.key}>
                    <a href={social.url} target="_blank" rel="noreferrer" aria-label={social.label}>
                      <img src={social.icon} alt="" />
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <nav className="it-footer__col" aria-label="Меню">
            <h3>Меню</h3>
            <Link to="/categories">Меню</Link>
            <Link to="/categories">Доставка</Link>
            <Link to="/info#bonus">Бонусы</Link>
            <Link to="/promo">Акции</Link>
          </nav>

          <nav className="it-footer__col" aria-label="Ещё">
            <h3>Ещё</h3>
            <Link to="/blogs">События</Link>
            <Link to="/info#vacancies">Вакансии</Link>
            <Link to="/info">О проекте</Link>
          </nav>

          <nav className="it-footer__col" aria-label="Контакты">
            <h3>Контакты</h3>
            <a href="tel:+78432023320">+7 (843) 202-33-20</a>
            <a href="mailto:buh1@itle.pro">buh1@itle.pro</a>
            <Link to="/interior">Локации</Link>
            <Link to="/contacts">Контакты</Link>
          </nav>
        </div>

        <div className="it-footer__brands">
          {BRANDS.map((brand) => (
            <div className={`it-brand it-brand--row it-brand--${brand.color}`} key={brand.title}>
              <span className="it-brand__mark">
                <img src={brand.icon} alt="" />
              </span>
              <span>
                <b>{brand.title}</b>
                <i>{brand.subtitle}</i>
              </span>
            </div>
          ))}
        </div>

        <div className="it-footer__bottom">
          <span>© {new Date().getFullYear()} Стейк-кафе ИТLЕ</span>
          <span className="it-footer__legals">
            <Link to="/info/legal">Политика конфиденциальности</Link>
            <Link to="/policy-cookie">Cookie</Link>
            <span>ИП Салаев Заур Шайахметович</span>
            <span>ИНН 161603370886</span>
            <span>ОГРН 322169000178331</span>
            <span>
              Адрес: 422701, Республика Татарстан, Высокогорский р-н, с. Высокая
              Гора, ул. Молодежная 2-я, д. 3К
            </span>
          </span>
          <a href="https://yooapp.ru" target="_blank" rel="noreferrer">
            Разработано на <b>yooapp</b>
          </a>
        </div>
      </div>
    </footer>
  );
}
