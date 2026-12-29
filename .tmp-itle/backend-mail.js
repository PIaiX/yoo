const nodemailer = require("nodemailer");
const { Brand } = require("../database");
const htmlToText = (html) => String(html || "")
  .replace(/<style[\s\S]*?<\/style>/gi, "")
  .replace(/<head[\s\S]*?<\/head>/gi, "")
  .replace(/<br\s*\/?>/gi, "\n")
  .replace(/<\/(p|div|h[1-6]|li|tr)>/gi, "\n")
  .replace(/<[^>]+>/g, " ")
  .replace(/&nbsp;/g, " ")
  .replace(/&amp;/g, "&")
  .replace(/&lt;/g, "<")
  .replace(/&gt;/g, ">")
  .replace(/[ \t]+/g, " ")
  .replace(/\n\s*\n/g, "\n\n")
  .trim();
const { isModule } = require("../helpers/module");
const { getCurrencySymbol } = require("../helpers/all");
const moment = require("moment-timezone");

// Базовые стили для всех писем
const getBaseStyles = () => `
  <style>
    .email-container { 
      font-family: Arial, sans-serif; 
      max-width: 600px; 
      margin: 0 auto; 
      background: #f9f9f9; 
      padding: 20px; 
      border-radius: 8px; 
    }
    .email-header { 
      background: #2c5aa0; 
      color: white; 
      padding: 15px; 
      border-radius: 5px; 
      margin-bottom: 20px; 
    }
    .email-content { 
      background: white; 
      padding: 15px; 
      border-radius: 5px; 
      margin-bottom: 10px; 
    }
    .email-item { 
      padding: 8px 0; 
      border-bottom: 1px solid #eee; 
    }
    .email-total { 
      background: #e8f4ff; 
      padding: 15px; 
      border-radius: 5px; 
      font-weight: bold; 
      font-size: 18px; 
    }
    .label { 
      color: #666; 
      font-weight: normal; 
    }
    .value { 
      font-weight: bold; 
      color: #333; 
    }
    .error { 
      background: #ffe8e8; 
      color: #d63031; 
      padding: 10px; 
      border-radius: 5px; 
      margin-top: 10px; 
    }
    .user-message {
      background: #f8f9fa;
      border-left: 4px solid #2c5aa0;
      padding: 15px;
      margin: 15px 0;
      font-style: italic;
    }
    .support-info {
      background: #fff3cd;
      border: 1px solid #ffeaa7;
      padding: 12px;
      border-radius: 5px;
      margin: 15px 0;
      font-size: 14px;
    }
  </style>
`;

// Базовый шаблон письма
const getEmailTemplate = (content, title = "") => `
  <!DOCTYPE html>
  <html>
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${title}</title>
    ${getBaseStyles()}
  </head>
  <body>
    <div class="email-container">
      ${content}
    </div>
  </body>
  </html>
`;

// Функция для генерации HTML письма с заказом
function generateOrderEmail({ data, user, affiliate, error = false }) {
  const timeZone = data?.timezone
    ? data.timezone
    : (moment.tz.zone(affiliate?.options?.timezone)?.name ?? "Europe/Moscow");

  const symbol = " " + getCurrencySymbol(affiliate?.options?.currency);

  // Расчет итоговой суммы
  const totalAmount =
    Number(data.total) -
    (Number(data.pickupDiscount) ?? 0) -
    (Number(data.discount) ?? 0) -
    (Number(data.pointWriting) ?? 0) +
    (Number(data.deliveryPrice) ?? 0) -
    (data?.promo?.[0]?.options?.percent &&
    Number(data?.promo?.[0]?.options?.percent) > 0
      ? Math.floor(
          (Number(data.total) / 100) * Number(data?.promo[0]?.options?.percent),
        )
      : 0);

  let content = `
    <div class="email-header">
      <h2>Заказ #${data?.uid ?? data?.id ?? "N/A"}</h2>
      <p>${data?.type && data?.type === "site" ? "Сайт" : "Приложение"}</p>
    </div>
  `;

  // Информация о клиенте
  content += `
    <div class="email-content">
      <h3>Информация о клиенте</h3>
      <div class="email-item">
        <span class="label">Имя:</span> 
        <span class="value">${
          data?.name?.trim()?.length > 0
            ? data.name
            : user?.firstName || "Не указано"
        }</span>
      </div>
      <div class="email-item">
        <span class="label">Телефон:</span> 
        <span class="value">+${data?.phone ?? "N/A"}</span>
      </div>
      ${
        user?.phone !== data?.phone
          ? `
        <div class="email-item">
          <span class="label">Телефон регистрации:</span> 
          <span class="value">+${user.phone}</span>
        </div>
      `
          : ""
      }
    </div>
  `;

  // Информация о заказе
  if (data.delivery !== "feedback") {
    content += `
      <div class="email-content">
        <h3>Детали заказа</h3>
        <div class="email-item">
          <span class="label">Способ оплаты:</span> 
          <span class="value">${
            data.payment === "card"
              ? "Банковской картой"
              : data.payment === "online"
                ? "Онлайн"
                : data.payment === "sbp"
                  ? "СБП"
                  : "Наличными"
          }</span>
        </div>
        ${
          data.person > 0
            ? `
          <div class="email-item">
            <span class="label">Количество персон:</span> 
            <span class="value">${data.person}</span>
          </div>
        `
            : ""
        }
        <div class="email-item">
          <span class="label">Тип получения:</span> 
          <span class="value">${
            data.delivery === "delivery" ? "Доставка" : "Самовывоз"
          }</span>
        </div>
        ${
          data?.serving && timeZone
            ? `
          <div class="email-item">
            <span class="label">Время подачи:</span> 
            <span class="value">${moment
              .utc(data.serving)
              .tz(timeZone)
              .format("DD.MM.YYYY HH:mm")}</span>
          </div>
        `
            : `<div class="email-item">
            <span class="label">Время подачи:</span> 
            <span class="value">Сейчас</span>
          </div>`
        }
        <div class="create-item">
          <span class="label">Время заказа:</span> 
          <span class="value">${moment
            .utc(data.createdAt)
            .tz(timeZone)
            .format("DD.MM.YYYY HH:mm")}</span>
        </div>
      </div>
    `;
  }

  // Адрес доставки/самовывоза
  if (data.delivery === "delivery") {
    const address = `${data.city ? data.city + ", " : ""}${
      data.street ? data.street : ""
    }${data.home ? " " + data.home : ""}${
      data.block ? ", корпус " + data.block : ""
    }${data.entrance ? ", подъезд " + data.entrance : ""}${
      data.floor ? ", этаж " + data.floor : ""
    }${data.apartment ? ", кв " + data.apartment : ""}${
      data.code ? ", код " + data.code : ""
    }`;

    content += `
      <div class="email-content">
        <h3>Адрес доставки</h3>
        <div class="email-item">
          <span class="value">${address}</span>
        </div>
      </div>
    `;
  } else if (affiliate?.full) {
    content += `
      <div class="email-content">
        <h3>Адрес самовывоза</h3>
        <div class="email-item">
          <span class="value">${affiliate.full}</span>
        </div>
      </div>
    `;
  }

  // Товары/услуги
  if (data?.products?.length > 0) {
    content += `
      <div class="email-content">
        <h3>${data.delivery === "feedback" ? "Услуги" : "Товары"}</h3>
    `;

    data.products
      .filter((e) => e?.title?.trim() !== "")
      .forEach((e, index) => {
        let modifiers = e?.modifiers?.title
          ? e.modifiers.title
          : Array.isArray(e?.modifiers) && e?.modifiers?.length > 0
            ? e.modifiers.map((m) => m?.title).join(", ")
            : "";

        let additions =
          Array.isArray(e?.additions) && e?.additions?.length > 0
            ? e.additions
                .map((a) =>
                  a?.title ? a.title + " - " + Number(a?.price) + symbol : "",
                )
                .join(", ")
            : "";

        let count = e.count > 1 ? ` (${e.count} шт.)` : "";

        let priceData =
          e?.modifiers?.length > 0
            ? e.options?.modifierPriceSum
              ? Number(
                  e.modifiers.reduce(
                    (sum, data) => sum + Number(data?.price || 0),
                    0,
                  ),
                ) + Number(e?.price || 0)
              : Number(
                  e.modifiers.reduce(
                    (sum, data) => sum + Number(data?.price || 0),
                    0,
                  ),
                )
            : e?.price
              ? e.price
              : 0;

        let price =
          typeof priceData !== "undefined" && Number(priceData) > 0
            ? ` - ${Number(priceData) * Number(e.count)}${symbol}`
            : "";

        content += `
          <div class="email-item">
            <div><strong>${index + 1}. ${e.title}${
              modifiers ? ` (${modifiers})` : ""
            }${count}${price}</strong></div>
            ${
              e?.type === "gift"
                ? '<div style="color: #27ae60;">🎁 Подарок</div>'
                : ""
            }
            ${
              additions
                ? `<div style="font-size: 14px; color: #666;">Дополнения: ${additions}</div>`
                : ""
            }
            ${
              e?.comment && e?.comment?.trim()?.length > 0
                ? `<div style="font-size: 14px; color: #666;">Комментарий: ${e.comment.trim()}</div>`
                : ""
            }
          </div>
        `;
      });

    content += `</div>`;
  }

  // Комментарии
  if (data?.comment && data?.comment?.trim()?.length > 0) {
    content += `
      <div class="email-content">
        <h3>Комментарий к заказу</h3>
        <div class="email-item">
          <span class="value">${data.comment.trim()}</span>
        </div>
      </div>
    `;
  }

  if (
    data?.options?.commentСourier &&
    data?.options?.commentСourier?.trim()?.length > 0
  ) {
    content += `
      <div class="email-content">
        <h3>Комментарий для курьера</h3>
        <div class="email-item">
          <span class="value">${data.options.commentСourier.trim()}</span>
        </div>
      </div>
    `;
  }

  // Дополнительная информация (промокоды, скидки и т.д.)
  let additionalInfo = "";

  if (data?.promo?.[0]?.title) {
    additionalInfo += `<div class="email-item"><span class="label">Промокод:</span> <span class="value">${data.promo[0].title.toUpperCase()}${
      data?.promo[0]?.options?.percent > 0
        ? " (-" + data?.promo[0].options.percent + "%)"
        : data?.promo[0]?.options?.sum > 0
          ? " (-" + data?.promo[0].options.sum + ")"
          : ""
    }</span></div>`;
  }
  if (data.pointWriting && data.pointWriting > 0) {
    additionalInfo += `<div class="email-item"><span class="label">Списание баллов:</span> <span class="value">${data.pointWriting}</span></div>`;
  }
  if (data.pointAccrual && data.pointAccrual > 0) {
    additionalInfo += `<div class="email-item"><span class="label">Начисление баллов:</span> <span class="value">${data.pointAccrual}</span></div>`;
  }
  if (data.pickupDiscount && data.pickupDiscount > 0) {
    additionalInfo += `<div class="email-item"><span class="label">Скидка на самовывоз:</span> <span class="value">${data.pickupDiscount}${symbol}</span></div>`;
  }
  if (data.discount && data.discount > 0) {
    additionalInfo += `<div class="email-item"><span class="label">Скидка:</span> <span class="value">${data.discount}${symbol}</span></div>`;
  }
  if (data.deliveryPrice && data.deliveryPrice > 0) {
    additionalInfo += `<div class="email-item"><span class="label">Доставка:</span> <span class="value">${data.deliveryPrice}${symbol}</span></div>`;
  }

  if (additionalInfo) {
    content += `
      <div class="email-content">
        <h3>Дополнительная информация</h3>
        ${additionalInfo}
      </div>
    `;
  }

  // Итоговая сумма
  content += `
    <div class="email-total">
      <span class="label">Итого к оплате:</span> 
      <span class="value">${totalAmount}${symbol}</span>
    </div>
  `;

  // Интеграция и ошибки
  if (data?.apiId) {
    content += `
      <div class="email-content">
        <div class="email-item" style="color: #27ae60;">
          ✅ Интеграция: Отправлено
        </div>
      </div>
    `;
  }

  if (error && error?.length > 0) {
    content += `
      <div class="error">
        <strong>Ошибка:</strong> ${error}
      </div>
    `;
  }

  return getEmailTemplate(content, `Заказ #${data?.uid ?? data?.id ?? "N/A"}`);
}

// Функция для генерации HTML письма в техподдержку
function generateSupportEmail({ user, message, subject, data = null }) {
  let content = `
    <div class="email-header">
      <h2>Обращение в техническую поддержку</h2>
      <p>Новое сообщение от пользователя</p>
    </div>

    <div class="email-content">
      <h3>Информация о пользователе</h3>
      <div class="email-item">
        <span class="label">Имя:</span> 
        <span class="value">${user?.firstName || "Не указано"}</span>
      </div>
      <div class="email-item">
        <span class="label">Телефон:</span> 
        <span class="value">+${user?.phone || "Не указан"}</span>
      </div>
      ${
        user?.email
          ? `
        <div class="email-item">
          <span class="label">Email:</span> 
          <span class="value">${user.email}</span>
        </div>
      `
          : ""
      }
    </div>

    <div class="email-content">
      <h3>Тема обращения</h3>
      <div class="email-item">
        <span class="value">${subject || "Не указана"}</span>
      </div>
    </div>

    <div class="email-content">
      <h3>Сообщение пользователя</h3>
      <div class="user-message">
        ${message || "Сообщение отсутствует"}
      </div>
    </div>
  `;

  // Если есть информация о заказе, добавляем её
  if (data) {
    content += `
      <div class="email-content">
        <h3>Связанный заказ</h3>
        <div class="email-item">
          <span class="label">Номер заказа:</span> 
          <span class="value">#${data?.uid ?? data?.id ?? "N/A"}</span>
        </div>
        ${
          data?.createdAt
            ? `
          <div class="email-item">
            <span class="label">Дата заказа:</span> 
            <span class="value">${moment(data.createdAt).format(
              "DD.MM.YYYY HH:mm",
            )}</span>
          </div>
        `
            : ""
        }
      </div>
    `;
  }

  content += `
    <div class="support-info">
      <strong>💡 Информация:</strong> Это сообщение было отправлено через форму обратной связи. 
      Пожалуйста, ответьте пользователю в ближайшее время.
    </div>
  `;

  return getEmailTemplate(content, `Обращение в поддержку: ${subject}`);
}

class Mail {
  // Вспомогательный метод для получения email конфигурации
  async _getEmailConfig(brandId) {
    let module = await isModule({
      brand: { id: brandId },
      moduleName: "email",
    });

    if (!module || !module?.relationModule?.options) {
      throw "Модуль для рассылки не подключен";
    }

    if (
      !module?.relationModule?.options?.login ||
      !module?.relationModule?.options?.password
    ) {
      throw "Почта для рассылок не настроена";
    }

    return {
      user: module.relationModule.options.login,
      pass: module.relationModule.options.password,
    };
  }

  // Общий метод для отправки писем
  async _sendMail({ brandId, to, subject, html, from, text }) {
    console.log("Отправка письма:", {
      brandId,
      to,
      subject,
      from: from ? from.substring(0, 50) + "..." : "default",
    });

    try {
      const emailConfig = await this._getEmailConfig(brandId);

      if (!html || html.length === 0) {
        throw "Нет содержимого письма";
      }

      let brandTitle = "";
      try {
        const brand = await Brand.findByPk(brandId);
        brandTitle = String(brand?.title || "")
          .replace(/["\r\n]/g, "")
          .trim();
      } catch (e) {
        // название бренда не критично для отправки
      }

      let transporter = nodemailer.createTransport({
        host: "smtp.yandex.ru",
        port: 465,
        secure: true,
        auth: emailConfig,
      });

      if (!transporter) {
        throw "Ошибка в настройках почты";
      }

      // Форматируем поле FROM - добавляем email если его нет
      let fromAddress;
      if (from) {
        // Если from уже содержит email (проверяем наличие @)
        if (from.includes("@")) {
          fromAddress = from;
        } else {
          // Если from только имя - добавляем email
          fromAddress = `"${from}" <${emailConfig.user}>`;
        }
      } else {
        // Для писем бренда используем его название, а не обезличенную систему
        fromAddress = `"${brandTitle || "Уведомление"}" <${emailConfig.user}>`;
      }

      console.log("Форматированный FROM:", fromAddress);

      let info = await transporter.sendMail({
        from: fromAddress,
        to: to || emailConfig.user,
        subject: subject,
        html: html,
        // Текстовая версия снижает вероятность попадания в спам и нужна
        // почтовым клиентам, которые не показывают HTML.
        text: text || htmlToText(html),
        replyTo: emailConfig.user,
        headers: {
          "X-Mailer": "YooApp",
          "X-Auto-Response-Suppress": "OOF, AutoReply",
        },
      });

      console.log("Письмо успешно отправлено:", info.messageId);
      return info;
    } catch (err) {
      console.error("Ошибка отправки письма:", err);
      throw err;
    }
  }

  // Базовый метод отправки простого письма
  async send({ brandId, title = "", text = "", email = "" }) {
    let brandTitle = "";
    try {
      const brand = await Brand.findByPk(brandId);
      brandTitle = String(brand?.title || "")
        .replace(/["\r\n]/g, "")
        .trim();
    } catch (e) {
      // ignore
    }

    const html = getEmailTemplate(
      `
      <div class="email-header">
        <h2>${title}</h2>
      </div>
      <div class="email-content">
        ${text}
      </div>
    `,
      title,
    );

    return await this._sendMail({
      brandId,
      to: email,
      subject: brandTitle ? `${brandTitle}: ${title}` : title,
      html: html,
    });
  }

  // Метод отправки заказа
  async sendOrder({ brandId, data, user, affiliate }) {
    const html = generateOrderEmail({ data, user, affiliate });

    return await this._sendMail({
      brandId,
      to:
        affiliate?.email && affiliate?.email?.length > 0
          ? affiliate.email
          : undefined,
      subject: "Новый заказ #" + (data.uid || data.id),
      html: html,
      from: '"Новый заказ #' + (data.uid || data.id) + '"',
    });
  }

  // Новый метод для отправки письма в техподдержку
  async sendSupport({
    brandId,
    user,
    message,
    subject,
    data = null,
    affiliate = null,
    to,
  }) {
    const html = generateSupportEmail({ user, message, subject, data });

    return await this._sendMail({
      brandId,
      to:
        affiliate?.email && affiliate?.email?.length > 0
          ? affiliate.email
          : to
            ? to
            : undefined,
      subject: `Обращение в поддержку: ${subject}`,
      html: html,
      from: '"Обращение в поддержку"', // Будет автоматически преобразовано в "Обращение в поддержку" <email@domain.com>
    });
  }
}

/**
 * Письмо является кодом подтверждения, если это письмо о подтверждении
 * почты / смене или восстановлении пароля (остальные письма платформы
 * в журнал верификаций не пишем).
 */
const looksLikeVerificationEmail = ({ title = "", text = "" } = {}) => {
  const titleText = String(title || "");
  const haystack = `${titleText} ${String(text || "")}`.toLowerCase();
  if (
    titleText.includes("Подтверждение почты") ||
    titleText.includes("Подтверждение номера") ||
    titleText.includes("Смена пароля") ||
    titleText.includes("Восстановление пароля")
  ) {
    return true;
  }
  return /проверочный код|код подтверждения|код для подтверждения/.test(haystack);
};

module.exports = (() => {
  const mail = new Mail();
  const originalSend = mail.send.bind(mail);

  /** Обёртка send(): только письма-коды попадают в журнал верификаций. */
  mail.send = async (params = {}) => {
    const isVerification = looksLikeVerificationEmail(params);
    const result = await originalSend(params);
    if (isVerification) {
      try {
        // eslint-disable-next-line global-require
        const { logVerification } = require("../helpers/verification-log");
        void logVerification({
          email: params.email,
          brandId: params.brandId,
          method: "email",
          status: result ? 1 : -1,
        });
      } catch (error) {
        /* журналирование не должно влиять на отправку */
      }
    }
    return result;
  };

  return mail;
})();
