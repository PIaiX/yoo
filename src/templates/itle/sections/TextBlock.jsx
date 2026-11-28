import { Link } from "react-router-dom";
import { IMG, mediaUrl, phoneHref } from "../lib";
import { useSelector } from "react-redux";

/**
 * «HALAL ЕДА — ЭТО ОСОЗНАННЫЙ ВЫБОР»: фото + текст + две кнопки.
 * Тексты берём из виджета text, если он есть; иначе — дизайн-текст.
 */
export default function TextBlock({ title, desc, media }) {
  const affiliate = useSelector((state) => state.affiliate.active);
  const tel = phoneHref(affiliate?.phone);
  const image = mediaUrl(media, "all/web/about") || IMG.halalFood;
  const heading = title || "Halal еда — это осознанный выбор";
  const [headingLead, ...headingRest] = String(heading).split(/\s+—\s+/);

  return (
    <section className="it-halal-food" id="halal">
      <div className="it-container it-halal-food__grid">
        <div className="it-halal-food__media">
          <img src={image} alt={heading} loading="lazy" />
        </div>

        <div className="it-halal-food__content">
          <h2 className="it-h2">
            <span className="it-red">{headingLead}</span>
            {headingRest.length > 0 && <> — {headingRest.join(" — ")}</>}
          </h2>
          <p>
            {desc ||
              "Дозволенная пища — это прежде всего залог чистоты и пользы для вашего здоровья, гарантия соблюдения сроков хранения и правил приготовления продуктов, отсутствие вредных и опасных веществ в составе. Халяльные продукты могут употребляться в пищу людьми любой национальности и вероисповедания. Основная задача ИТЛЕ — кормить людей благой и дозволенной пищей."}
          </p>
          <div className="it-halal-food__actions">
            <Link className="it-btn it-btn--red" to="/categories">
              Заказать доставку
            </Link>
            <a className="it-btn it-btn--ghost" href={tel || "/contact"}>
              Забронировать стол
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
