import { FEATURES, IMG, mediaUrl } from "../lib";
/**
 * HALAL 360° — блок о стандарте, цифры и шесть преимуществ.
 * Данные (title/desc/media) приходят из виджета about, дизайн-текст —
 * fallback для клиента.
 */
export default function Halal({ title, desc, media }) {
  const image = mediaUrl(media, "all/web/about") || IMG.halalCollage;
  const heading = title || "Halal 360° на всех этапах";
  const [headingLead, ...headingRest] = String(heading).split(/\s+на\s+/i);

  return (
    <>
      <section className="it-halal" id="about">
        <div className="it-container">
          <div className="it-halal__grid">
            <div className="it-halal__media">
              <img src={image} alt={heading} loading="lazy" />
            </div>

            <div className="it-halal__content">
              <h2 className="it-h2">
                <span className="it-red">{headingLead}</span>
                {headingRest.length > 0 && (
                  <>
                    <br />
                    на {headingRest.join(" на ")}
                  </>
                )}
              </h2>
              <p>
                {desc ||
                  "В своей деятельности мы придерживаемся принципа Halal 360° — принцип, сформированный на честности, справедливости и общечеловеческих ценностях."}
              </p>

              <div className="it-halal__stats">
                <div>
                  <em>Кормим более</em>
                  <b>20 000</b>
                  <span>гостей в месяц</span>
                </div>
                <div>
                  <em>Готовим более</em>
                  <b>5 000</b>
                  <span>стейков и авторских бургеров в месяц</span>
                </div>
              </div>

              <a className="it-btn it-btn--red" href="#menu">
                Смотреть меню
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className="it-features" aria-label="Преимущества">
        <div className="it-container">
          <ul className="it-features__list">
            {FEATURES.map((feature) => (
              <li key={feature.title}>
                <span className="it-features__icon">
                  <img src={feature.icon} alt="" />
                </span>
                <b>{feature.title}</b>
                <p>{feature.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <Atmosphere />
    </>
  );
}

function Atmosphere() {
  return (
    <section className="it-atmosphere" id="interior">
      <div className="it-container">
        <div className="it-atmosphere__head">
          <h2 className="it-h2">
            Атмосфера
            <br />
            уюта
            <br />и комфорта
          </h2>
          <p>
            Уютный интерьер, выполненный в природных текстурах камня и дерева,
            создает ощущение домашнего очага для всей семьи. Открытая кухня
            позволяет наблюдать за приготовлением блюд. Для семей с детьми есть
            игровая зона и детское меню, а для гостей, исповедующих ислам, —
            комната для намаза.
          </p>
          <div className="it-atmosphere__nav" aria-hidden="true">
            <span />
            <span />
          </div>
        </div>

        <div className="it-atmosphere__mosaic">
          <img src={IMG.atmosphere[0]} alt="Интерьер ИТЛЕ" loading="lazy" />
          <img src={IMG.atmosphere[1]} alt="Зал ИТЛЕ" loading="lazy" />
          <div className="it-atmosphere__card">
            <span className="it-diamond" aria-hidden="true" />
            <b>Уютное времяпрепровождение в кругу семьи</b>
          </div>
          <div className="it-atmosphere__card it-atmosphere__card--red">
            <span className="it-diamond" aria-hidden="true" />
            <b>Тёплый интерьер — идеален для ваших деловых и семейных встреч</b>
            <a href="/contact">Подробнее →</a>
          </div>
          <img src={IMG.atmosphere[2]} alt="Блюда на гриле" loading="lazy" />
          <img src={IMG.atmosphere[3]} alt="Атмосфера ИТЛЕ" loading="lazy" />
        </div>
      </div>
    </section>
  );
}
