"use client";

import { memo, useEffect, useState } from "react";

const CookieAccept = memo(() => {
  const [status, setStatus] = useState(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    try {
      setStatus(window.localStorage.getItem("cookiesAccepted"));
    } catch (error) {
      setStatus(null);
    }
  }, []);

  const onYes = () => {
    try {
      window.localStorage.setItem("cookiesAccepted", "yes");
    } catch (error) {
      // приватный режим — просто скрываем баннер
    }
    setStatus("yes");
  };

  if (!mounted || status) return null;

  return (
    <div className="cookie">
      <p className="fs-09 fw-5">
        Находясь на данном сайте, вы соглашаетесь на использование файлов cookie.
        Более подробную информацию можно найти в{" "}
        <a className="text-main" href="/policy-cookie" target="_blank">
          Политике cookie файлов
        </a>
      </p>
      <div className="d-flex flex-row mt-2">
        <button className="btn btn-primary btn-sm" onClick={() => onYes()}>
          Принять
        </button>
      </div>
    </div>
  );
});

export default CookieAccept;
