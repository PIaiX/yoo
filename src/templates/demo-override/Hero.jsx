import { Link } from "react-router-dom";
import { getImageURL } from "@/helpers/all";

/**
 * Кастомный виджет hello для demo-override.
 * Получает те же пропсы, что и любой виджет главной: конфиг блока с бэкенда.
 */
export default function DemoOverrideHero({ title, desc, media, btnText, btnLink }) {
  const image = media
    ? getImageURL({ path: media, type: "all/web/hello", size: "full" })
    : null;

  return (
    <section className="demo-hero">
      <div className="demo-hero__text">
        <span className="demo-hero__badge">Сезонное меню</span>
        <h1>{title || "Свежее каждый день"}</h1>
        {desc && <p>{desc}</p>}
        <div className="demo-hero__actions">
          <Link className="btn btn-primary" to={btnLink || "/categories"}>
            {btnText || "Смотреть меню"}
          </Link>
          <Link className="demo-hero__link" to="/promo">
            Акции недели →
          </Link>
        </div>
      </div>
      {image && (
        <div className="demo-hero__media">
          <img src={image} alt={title || "Меню"} />
          <span className="demo-hero__stamp">с 8:00</span>
        </div>
      )}
    </section>
  );
}
