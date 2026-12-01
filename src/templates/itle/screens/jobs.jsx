"use client";

import { useState } from "react";
import { VACANCIES } from "../lib";
import { Breadcrumbs, AccentTitle } from "../ui";

const HR_EMAIL = "hr@itle.pro";

function VacancyForm({ vacancy }) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [agree, setAgree] = useState(false);

  const submit = (event) => {
    event.preventDefault();
    if (!agree) return;
    const subject = encodeURIComponent(`Отклик на вакансию: ${vacancy.title}`);
    const body = encodeURIComponent(
      `Здравствуйте!\n\nХочу откликнуться на вакансию "${vacancy.title}".\n\nИмя: ${name}\nТелефон: ${phone}\nГород: ${vacancy.cityShort}\n\nС уважением.`
    );
    window.location.href = `mailto:${HR_EMAIL}?subject=${subject}&body=${body}`;
  };

  return (
    <form className="it-job__form" onSubmit={submit}>
      <h4>Откликнуться</h4>
      <div className="it-field">
        <label htmlFor={`name-${vacancy.title}`}>Ваше имя</label>
        <input
          id={`name-${vacancy.title}`}
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Марат"
          required
        />
      </div>
      <div className="it-field">
        <label htmlFor={`phone-${vacancy.title}`}>Номер телефона</label>
        <input
          id={`phone-${vacancy.title}`}
          value={phone}
          onChange={(event) => setPhone(event.target.value)}
          placeholder="+7 999 156-19-92"
          required
        />
      </div>
      <label className="it-check">
        <input
          type="checkbox"
          checked={agree}
          onChange={(event) => setAgree(event.target.checked)}
        />
        <span>
          Я соглашаюсь с условиями обработки персональных данных и Пользовательского
          соглашения
        </span>
      </label>
      <button type="submit" className="it-btn it-btn--red" disabled={!agree}>
        Отправить
      </button>
    </form>
  );
}

/** Вакансии сети: карточки + форма отклика (письмо в отдел кадров). */
export default function JobsScreen() {
  return (
    <div className="it-page">
      <div className="it-container">
        <Breadcrumbs items={[{ title: "вакансии" }]} />
        <AccentTitle as="h1" first="Вакансии" className="it-h--xl" />

        <div className="it-jobs">
          {VACANCIES.map((vacancy) => (
            <article className="it-job" key={vacancy.title}>
              <div>
                <span className="it-job__location">{vacancy.city}</span>
                <h3>{vacancy.title}</h3>
                <p className="it-job__desc">{vacancy.description}</p>
                <div className="it-job__props">
                  <div>
                    <span>Зарплата</span>
                    <b>{vacancy.salary}</b>
                  </div>
                  <div>
                    <span>Опыт работы</span>
                    <b>{vacancy.experience}</b>
                  </div>
                  <div>
                    <span>Тип занятости</span>
                    <b>{vacancy.employment}</b>
                  </div>
                  <div>
                    <span>График работы</span>
                    <b>{vacancy.schedule}</b>
                  </div>
                  <div>
                    <span>Город</span>
                    <b>{vacancy.cityShort}</b>
                  </div>
                </div>
              </div>
              <VacancyForm vacancy={vacancy} />
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
