"use client";

import { Link } from "react-router-dom";
import { DEPARTMENTS } from "../lib";
import Venues from "../sections/Venues";
import { Breadcrumbs, AccentTitle } from "../ui";

const PhoneIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M6.6 3.5h3l1.5 4-2 1.4a12.8 12.8 0 0 0 6 6l1.4-2 4 1.5v3a1.6 1.6 0 0 1-1.8 1.6C11.6 18.3 5.7 12.4 5 5.3a1.6 1.6 0 0 1 1.6-1.8Z" />
  </svg>
);

const MailIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <rect x="3" y="5.5" width="18" height="13" rx="2" />
    <path d="m4 7 8 6 8-6" />
  </svg>
);

/** Контакты: отделы сети + блок с заведениями. */
export default function ContactScreen() {
  return (
    <div className="it-page">
      <div className="it-container">
        <Breadcrumbs items={[{ title: "контакты" }]} />
        <AccentTitle as="h1" first="Контакты" className="it-h--xl" />

        <div className="it-contacts__grid">
          {DEPARTMENTS.map((department) => (
            <article className="it-contact-card" key={department.title}>
              <h3>{department.title}</h3>
              <div>
                {department.note && <p className="it-contact-card__note">{department.note}</p>}
                {department.person && <p className="it-contact-card__person">{department.person}</p>}
              </div>
              <a href={`tel:${department.phone.replace(/[^\d+]/g, "")}`}>
                <PhoneIcon />
                {department.phone}
              </a>
              <a href={`mailto:${department.email}`}>
                <MailIcon />
                {department.email}
              </a>
            </article>
          ))}
        </div>

        <div className="it-contact-links">
          <Link className="it-btn it-btn--red" to="/venues">
            Адреса стейк-кафе
          </Link>
          <Link className="it-btn it-btn--outline" to="/jobs">
            Вакансии
          </Link>
          <Link className="it-btn it-btn--outline" to="/delivery">
            Доставка и оплата
          </Link>
        </div>
      </div>

      <Venues />
    </div>
  );
}
