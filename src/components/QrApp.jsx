"use client";

import { memo } from "react";
import QRCode from "react-qr-code";
import { useSelector } from "react-redux";

const AppStore = "/imgs/appstore.svg";
const GooglePlay = "/imgs/googleplay.svg";
const Phone = "/imgs/phone.png";

const QrApp = memo(() => {
  const options = useSelector((state) => state.settings.options);
  const host =
    typeof window !== "undefined" ? window.location.hostname : "yooapp.ru";

  const app = options?.app ?? {};

  const appStoreHref =
    "https://apps.apple.com/ru/app/" +
    (app?.titleIos?.length > 0
      ? app.titleIos
      : app?.nameIos?.length > 0
      ? app.nameIos
      : app?.name ?? "") +
    (app?.accountApple ? "/id" + app.accountApple : "");

  const googlePlayHref =
    "https://play.google.com/store/apps/details?id=" +
    (app?.nameAndroid?.length > 0 ? app.nameAndroid : app?.name ?? "");

  return (
    <section className="sec-app">
      <div className="d-flex align-items-center mb-4">
        <button type="button" className="btn-2 fs-20 py-2 px-3 px-lg-4 me-2 me-md-3">
          В приложении
        </button>
      </div>
      <h3 className="mb-5">Заказывать еще удобнее</h3>
      <div className="d-flex flex-row align-items-center">
        <div className="pe-5">
          <div className="bg-white p-3 rounded-11 shadow-sm">
            <QRCode
              size={180}
              fgColor="#000000"
              bgColor="#ffffff"
              value={"https://" + host + "/redirect/app"}
              viewBox={"0 0 180 180"}
            />
          </div>
        </div>
        <div className="d-flex flex-column">
          {app?.accountApple && app?.titleIos && (
            <div className="mb-4">
              <a target="_blank" rel="noreferrer noopener" href={appStoreHref}>
                <img width={220} src={AppStore} alt="App Store" />
              </a>
            </div>
          )}
          <div>
            <a target="_blank" rel="noreferrer noopener" href={googlePlayHref}>
              <img width={220} src={GooglePlay} alt="Google Play" />
            </a>
          </div>
        </div>
      </div>
      <img src={Phone} alt="Phone" className="phone" />
    </section>
  );
});

export default QrApp;
