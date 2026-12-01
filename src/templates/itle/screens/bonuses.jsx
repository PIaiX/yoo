"use client";

import { Link } from "react-router-dom";
import { BONUS_FAQ, BONUS_STEPS, IMG } from "../lib";
import { Breadcrumbs, AccentTitle } from "../ui";

/** Бонусная программа ИТЛЕ CLUB: оффер, шаги, FAQ. */
export default function BonusesScreen() {
  return (
    <div className="it-page it-bonus">
      <div className="it-bonus-hero">
        <img src={IMG.bonuses} alt="" />
        <span className="it-bonus-hero__shade" />
        <div className="it-bonus-hero__body">
          <Breadcrumbs items={[{ title: "бонусы" }]} />
          <AccentTitle as="h1" first="Бонусная" second="программа ITLE CLUB" className="it-h--xl" />
          <p>
            Теперь в сети заведений ИТЛЕ Bistro и ИТЛЕ Culinary действует бонусная
            система. Новая электронная wallet-карта ИТЛЕ с функцией начисления{" "}
            <strong>5% кэшбэка на все ваши заказы в зале и в доставке.</strong>
          </p>
          <Link className="it-btn it-btn--red" to="/account/bonus">
            Открыть мою карту
          </Link>
        </div>
      </div>

      <div className="it-container">
        <div className="it-bonus-steps__title">
          <AccentTitle
            first="Получить карту"
            second="+ 500 приветственных баллов на свой счёт очень просто"
            className="it-h--lg"
          />
        </div>

        <div className="it-bonus-steps">
          {BONUS_STEPS.map((step, index) => (
            <div className="it-bonus-step" key={step.title}>
              <b>{index + 1}</b>
              <div>
                <p>{step.title}</p>
                <i>{step.text}</i>
              </div>
            </div>
          ))}
        </div>

        <div className="it-faq">
          {BONUS_FAQ.map((item) => (
            <div className="it-faq__item" key={item.q}>
              <h3>{item.q}</h3>
              <p>{item.a}</p>
            </div>
          ))}
        </div>

        <div className="it-contact-links">
          <Link className="it-btn it-btn--red" to="/account/bonus">
            В личный кабинет
          </Link>
          <Link className="it-btn it-btn--outline" to="/categories">
            Заказать с кэшбэком
          </Link>
        </div>
      </div>
    </div>
  );
}
