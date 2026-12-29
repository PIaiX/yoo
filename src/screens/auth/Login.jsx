"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import QRCode from "react-qr-code";
import { NotificationManager } from "react-notifications";
import socket from "../../config/socket";
import {
  authActivate,
  authFastCall,
  authMax,
  authNewKeyActivate,
  authQrGenerate,
  authRegister,
  authTelegram,
  authWhatsApp,
  checkUser,
  login,
  setPassword,
} from "../../services/auth";
import { setAuth, setToken, setUser } from "../../store/reducers/authSlice";

const CODE_LENGTH = 4;
const RESEND_SECONDS = 60;

const digitsOnly = (value) => String(value || "").replace(/\D/g, "");

const normalizePhone = (value) => {
  let digits = digitsOnly(value).slice(0, 11);
  if (digits.startsWith("8")) digits = "7" + digits.slice(1);
  if (digits.length === 10) digits = "7" + digits;
  return digits;
};

const formatPhone = (value) => {
  const digits = normalizePhone(value);
  if (!digits) return "";
  const rest = digits.slice(1);
  let out = "+7";
  if (rest.length > 0) out += ` (${rest.slice(0, 3)}`;
  if (rest.length >= 3) out += ")";
  if (rest.length > 3) out += ` ${rest.slice(3, 6)}`;
  if (rest.length > 6) out += `-${rest.slice(6, 8)}`;
  if (rest.length > 8) out += `-${rest.slice(8, 10)}`;
  return out;
};

const tempPassword = () =>
  `Itle${Math.random().toString(36).slice(2, 10)}!${Math.floor(Math.random() * 90 + 10)}`;

const errorText = (error, fallback) =>
  (typeof error?.response?.data?.error === "string" && error.response.data.error) ||
  (typeof error?.message === "string" && error.message) ||
  fallback;

/* ---------- логотипы сервисов ---------- */

const LogoMax = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <defs>
      <linearGradient id="authMaxGrad" x1="3" y1="3" x2="21" y2="21">
        <stop stopColor="#7C3AED" />
        <stop offset="1" stopColor="#2563EB" />
      </linearGradient>
    </defs>
    <rect x="2" y="2" width="20" height="20" rx="6" fill="url(#authMaxGrad)" />
    <path
      d="M6.6 16.6V8.2l4.2 4.6 4.2-4.6v8.4"
      fill="none"
      stroke="#fff"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const LogoSms = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <rect x="2.5" y="4" width="19" height="14" rx="4" fill="#3B82F6" />
    <path d="M8 20.5 10.5 18h-2z" fill="#3B82F6" />
    <circle cx="8" cy="11" r="1.3" fill="#fff" />
    <circle cx="12" cy="11" r="1.3" fill="#fff" />
    <circle cx="16" cy="11" r="1.3" fill="#fff" />
  </svg>
);

const LogoTelegram = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <circle cx="12" cy="12" r="10" fill="#229ED9" />
    <path
      d="M6.2 11.8l10.2-3.9c.5-.2.9.1.7.8l-1.7 8.1c-.1.6-.5.8-1 .5l-2.8-2-1.4 1.3c-.2.2-.4.2-.6.1l.2-2.4 4.4-4c.2-.2 0-.3-.2-.2l-5.5 3.5-1.9-.6c-.6-.2-.6-.6-.4-.7z"
      fill="#fff"
    />
  </svg>
);

const LogoWhatsapp = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <circle cx="12" cy="12" r="10" fill="#25D366" />
    <path
      d="M8.3 7.9c-.4 0-.9.2-1.3.6-.4.4-.8 1-.8 1.9 0 .9.6 1.8 1.7 2.9 1.1 1.1 2 1.7 2.9 1.7.9 0 1.5-.4 1.9-.8.4-.4.6-.9.6-1.3l-1.9-.9-.6.7c-.5-.2-1.2-.7-1.6-1.1-.4-.4-.9-1.1-1.1-1.6l.7-.6-.9-1.9c-.3 0-.4-.1-.6-.1z"
      fill="#fff"
    />
  </svg>
);

const LogoCall = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <circle cx="12" cy="12" r="10" fill="var(--main-color, #C91100)" />
    <path
      d="M8.2 7.4h2l1 2.6-1.3.9a8.3 8.3 0 0 0 3.9 3.9l.9-1.3 2.6 1v2c0 .7-.6 1.2-1.3 1.2-4.9-.5-9-4.6-9.5-9.5 0-.5.2-.8.7-.8z"
      fill="#fff"
    />
  </svg>
);

/** 4-значный код с автопереходом фокуса и вставкой из буфера. */
function CodeInput({ value, onChange, disabled }) {
  const refs = useRef([]);
  const digits = Array.from({ length: CODE_LENGTH }, (_, index) => value[index] || "");

  const setDigit = (index, digit) => {
    const next = value.padEnd(CODE_LENGTH, " ").split("");
    next[index] = digit;
    onChange(next.join("").replace(/ /g, "").slice(0, CODE_LENGTH));
  };

  const handleChange = (index, event) => {
    const raw = digitsOnly(event.target.value);
    if (!raw) {
      setDigit(index, "");
      return;
    }
    if (raw.length > 1) {
      onChange(raw.slice(0, CODE_LENGTH));
      refs.current[Math.min(raw.length, CODE_LENGTH - 1)]?.focus();
      return;
    }
    setDigit(index, raw);
    if (index < CODE_LENGTH - 1) refs.current[index + 1]?.focus();
  };

  const handleKeyDown = (index, event) => {
    if (event.key === "Backspace" && !digits[index] && index > 0) {
      refs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (event) => {
    const text = event.clipboardData?.getData("text") || "";
    const pasted = digitsOnly(text).slice(0, CODE_LENGTH);
    if (!pasted) return;
    event.preventDefault();
    onChange(pasted);
    refs.current[Math.min(pasted.length, CODE_LENGTH - 1)]?.focus();
  };

  return (
    <div className="auth-code">
      {digits.map((digit, index) => (
        <input
          key={index}
          ref={(node) => {
            refs.current[index] = node;
          }}
          value={digit}
          onChange={(event) => handleChange(index, event)}
          onKeyDown={(event) => handleKeyDown(index, event)}
          onPaste={handlePaste}
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={1}
          disabled={disabled}
          aria-label={`Цифра ${index + 1}`}
        />
      ))}
    </div>
  );
}

/** Маска +7(999)999-99-99 с сохранением позиции каретки (SSR-safe). */
const formatPhoneMask = (digits) => {
  if (!digits) return "";
  const p = digits.slice(0, 10);
  let out = "+7";
  out += "(" + p.slice(0, 3);
  if (p.length >= 3) out += ")";
  if (p.length > 3) out += p.slice(3, 6);
  if (p.length > 6) out += "-" + p.slice(6, 8);
  if (p.length > 8) out += "-" + p.slice(8, 10);
  return out;
};

function PhoneMaskInput({ value, onChange, disabled, id = "auth-identity", autoComplete = "tel" }) {
  const ref = useRef(null);
  const caret = useRef(null);
  const display = formatPhoneMask(value);

  const handleChange = (event) => {
    const input = event.target;
    const raw = input.value;
    const caretPos = input.selectionStart ?? raw.length;
    const before = raw.slice(0, caretPos);
    let beforeDigits = before.replace(/\D/g, "");
    if (beforeDigits.startsWith("7")) beforeDigits = beforeDigits.slice(1);
    else if (beforeDigits.startsWith("8")) beforeDigits = beforeDigits.slice(1);
    const nationalBefore = beforeDigits.length;

    let digits = raw.replace(/\D/g, "");
    if (digits.startsWith("7")) digits = digits.slice(1);
    else if (digits.startsWith("8")) digits = digits.slice(1);
    digits = digits.slice(0, 10);

    caret.current = Math.min(nationalBefore, digits.length);
    onChange(digits);
  };

  const handleKeyDown = (event) => {
    if (event.key !== "Backspace" || !ref.current) return;
    const input = ref.current;
    const pos = input.selectionStart ?? 0;
    const atEnd = pos === input.value.length;
    // Если в конце маски стоит разделитель, обычный Backspace его съест,
    // но цифра останется — удаляем цифру вручную.
    if (atEnd && /[^\d]$/.test(input.value) && value.length > 0) {
      event.preventDefault();
      onChange(value.slice(0, -1));
      caret.current = value.length - 1;
    }
  };

  useLayoutEffect(() => {
    if (caret.current === null || !ref.current) return;
    const formatted = formatPhoneMask(value);
    let pos = 0;
    let seen = 0;
    let countrySkipped = false;
    while (pos < formatted.length) {
      if (/\d/.test(formatted[pos])) {
        if (!countrySkipped) {
          countrySkipped = true;
        } else {
          if (seen >= caret.current) break;
          seen++;
        }
      }
      pos++;
    }
    while (pos < formatted.length && !/\d/.test(formatted[pos])) pos++;
    ref.current.setSelectionRange(pos, pos);
    caret.current = null;
  }, [value]);

  return (
    <input
      ref={ref}
      id={id}
      type="tel"
      inputMode="tel"
      autoComplete={autoComplete}
      placeholder="+7(999)999-99-99"
      value={display}
      onChange={handleChange}
      onKeyDown={handleKeyDown}
      disabled={disabled}
    />
  );
}

const BENEFITS = [
  { title: "Быстрый заказ", icon: "bolt", text: "Любимые блюда в один клик, без повторного ввода данных" },
  { title: "Бонусы и акции", icon: "gift", text: "Копите баллы и получайте персональные предложения" },
  { title: "Адреса и заказы", icon: "pin", text: "Сохранённые адреса и история заказов всегда под рукой" },
  { title: "Статус доставки", icon: "truck", text: "Следите за заказом от кухни до вашей двери" },
];

const BENEFIT_ICONS = {
  bolt: <path d="M13 2 4 14h6l-1 8 9-12h-6l1-8Z" />,
  gift: (
    <>
      <rect x="3" y="8" width="18" height="4" />
      <path d="M5 12v9h14v-9M12 8v13" />
      <path d="M12 8C10 8 8 6.5 8 5a2 2 0 0 1 4 0c0 1.5-2 3-2 3Zm0 0c2 0 4-1.5 4-3a2 2 0 0 0-4 0c0 1.5 2 3 2 3Z" />
    </>
  ),
  pin: (
    <>
      <path d="M12 21s7-6.1 7-11a7 7 0 1 0-14 0c0 4.9 7 11 7 11Z" />
      <circle cx="12" cy="10" r="2.6" />
    </>
  ),
  truck: (
    <>
      <path d="M3 6h11v11H3zM14 10h4l3 3v4h-7" />
      <circle cx="7" cy="19" r="1.6" />
      <circle cx="17" cy="19" r="1.6" />
    </>
  ),
};

export default function Login({ documents = [] } = {}) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const options = useSelector((state) => state.settings.options);
  const city = useSelector((state) => state.affiliate.city);
  const apiId = useSelector((state) => state.settings.apiId);
  const isAuth = useSelector((state) => state.auth.isAuth);
  const user = useSelector((state) => state.auth.user);

  const isEmail = options?.authType === "email";
  const regMethod = options?.regMethod || {};
  const canQr = Boolean(options?.qr);
  const canMax = !isEmail && Boolean(regMethod.max);
  const canCall = !isEmail && Boolean(regMethod.fastCall);
  const canSms = !isEmail && Boolean(regMethod.sms);
  const canTelegram = !isEmail && Boolean(regMethod.telegram);
  const canWhatsapp = !isEmail && Boolean(regMethod.whatsapp);

  const [step, setStep] = useState("phone");
  const [tab, setTab] = useState("phone");
  const [identity, setIdentity] = useState("");
  const [phoneNational, setPhoneNational] = useState("");
  const [regPhoneNational, setRegPhoneNational] = useState("");
  const [agreePolicy, setAgreePolicy] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [isNew, setIsNew] = useState(false);
  const [needsPassword, setNeedsPassword] = useState(false);
  const [loginPassword, setLoginPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [newPassword2, setNewPassword2] = useState("");
  const [mode, setMode] = useState("sms");
  const [code, setCode] = useState("");
  const [resendLeft, setResendLeft] = useState(0);
  const [callNumber, setCallNumber] = useState("");
  const [qrToken, setQrToken] = useState("");
  const [qrLoading, setQrLoading] = useState(false);
  const callSent = useRef(false);
  const activatingRef = useRef(false);
  const suppressRedirect = useRef(false);

  const brandPhone = options?.phone || "+7 (917) 926-89-90";
  const normalizeBotUrl = (value, fallback) => {
    if (typeof value === "string" && /^https?:\/\//i.test(value.trim())) return value.trim();
    if (value && typeof value === "object" && typeof value.link === "string" && /^https?:\/\//i.test(value.link.trim())) {
      return value.link.trim();
    }
    return fallback;
  };
  const maxBotHref = normalizeBotUrl(
    options?.maxBot ?? options?.regMethod?.maxBot ?? options?.max?.link,
    "https://max.ru/id1686009528_1_bot"
  );
  const telegramBotHref = normalizeBotUrl(
    options?.telegramBot ?? options?.regMethod?.telegramBot,
    "https://t.me/on_id_bot"
  );
  const callPhoneDigits =
    (typeof options?.callPhone === "string" && options.callPhone) ||
    (typeof options?.regMethod?.callPhone === "string" && options.regMethod.callPhone) ||
    "79179268990";

  // Документы приходят из бэкенда; если списка нет — используем штатные
  // слаги роутов /document/terms и /document/policy.
  const documentHref = (pattern, fallback) => {
    const list = Array.isArray(documents) ? documents : [];
    const found = list.find((item) =>
      pattern.test(`${item?.title || ""} ${item?.link || ""} ${item?.code || ""}`)
    );
    return `/document/${found?.link || fallback}`;
  };
  const policyHref = documentHref(/политик|policy/i, "policy");
  const termsHref = documentHref(/соглашен|terms/i, "terms");

  // Маска +7(999)999-99-99 с сохранением каретки (см. PhoneMaskInput).
  const phoneNumber = () => (phoneNational ? `7${phoneNational}` : "");
  const onPhoneInput = (digits) => {
    setPhoneNational(String(digits || "").replace(/\D/g, "").slice(0, 10));
  };
  const identityLabel = isEmail ? "E-mail" : "Номер телефона";
  const displayIdentity = isEmail ? identity : formatPhone(phoneNumber());

  // Согласия запоминаем: не нужно ставить галочки при каждом входе/регистрации.
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem("auth_consent_v1");
      if (!raw) return;
      const saved = JSON.parse(raw);
      if (saved?.policy) setAgreePolicy(true);
      if (saved?.terms) setAgreeTerms(true);
    } catch {
      /* localStorage может быть недоступен */
    }
  }, []);

  const saveConsent = (policy, terms) => {
    try {
      window.localStorage.setItem(
        "auth_consent_v1",
        JSON.stringify({ policy: Boolean(policy), terms: Boolean(terms) })
      );
    } catch {
      /* ignore */
    }
  };

  useEffect(() => {
    // Во время сценария подтверждения/создания пароля не уводим со страницы:
    // редирект нужен только если пользователь уже был авторизован при заходе.
    if (isAuth && !suppressRedirect.current) {
      if (user?.status === 0 && user?.id) navigate("/activate");
      else navigate("/");
    }
  }, [isAuth, user, navigate]);

  const finishAuth = useCallback(
    (payload) => {
      suppressRedirect.current = true;
      if (payload?.user) dispatch(setUser(payload.user));
      if (payload?.token) dispatch(setToken(payload.token));
      if (payload?.user || payload?.token) dispatch(setAuth(true));
      if (payload?.user?.id) {
        socket.io.opts.query = {
          brandId: payload.user.brandId ?? false,
          userId: payload.user.id ?? false,
        };
        socket.connect();
      }
    },
    [dispatch]
  );

  const clearMessages = () => {
    setError("");
    setInfo("");
  };

  const identityPayload = () => {
    if (isEmail) return { email: identity.trim().toLowerCase() };
    return { phone: phoneNumber() };
  };

  // ---------- шаг 1: номер / почта ----------
  const submitIdentity = (event) => {
    event?.preventDefault?.();
    clearMessages();
    if (isEmail) {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(identity.trim())) {
        setError("Введите корректный e-mail");
        return;
      }
    } else if (phoneNational.length !== 10) {
      setError("Введите номер телефона полностью: +7 (___) ___-__-__");
      return;
    }
    if (!agreePolicy || !agreeTerms) {
      setError("Отметьте согласие с политикой конфиденциальности и пользовательским соглашением");
      return;
    }
    setLoading(true);
    checkUser(identityPayload())
      .then((res) => {
        const created = !res?.exists;
        setIsNew(created);
        setNeedsPassword(created || !res?.hasPassword);
        if (res?.exists && res?.active) {
          setStep("methods");
        } else {
          setStep("verify");
        }
      })
      .catch((err) => setError(errorText(err, "Не удалось проверить данные")))
      .finally(() => setLoading(false));
  };

  // ---------- вход по паролю ----------
  const submitPassword = (event) => {
    event?.preventDefault?.();
    clearMessages();
    if (!loginPassword) {
      setError("Введите пароль");
      return;
    }
    setLoading(true);
    dispatch(login({ ...identityPayload(), password: loginPassword }))
      .unwrap()
      .then(() => navigate("/"))
      .catch((err) => setError(errorText(err, "Не удалось войти")))
      .finally(() => setLoading(false));
  };

  // ---------- отправка кода ----------
  const startVerification = (channel) => {
    clearMessages();
    setMode(channel === "call" ? "call" : channel);

    if (isEmail && isNew && channel === "email") {
      const regPhone = String(regPhoneNational || "").replace(/\D/g, "");
      if (regPhone.length !== 10) {
        setError("Введите номер телефона полностью: +7 (___) ___-__-__");
        return;
      }
    }

    activatingRef.current = false;
    setLoading(true);
    const temp = tempPassword();
    const base = { password: temp, passwordConfirm: temp, city };
    let request;

    if (isEmail) {
      if (isNew) {
        const regPhone = String(regPhoneNational || "").replace(/\D/g, "");
        request = authRegister({
          email: identity.trim().toLowerCase(),
          ...base,
          dopPhone: `7${regPhone}`,
        });
      } else {
        request = authNewKeyActivate({
          email: identity.trim().toLowerCase(),
          city,
        });
      }
    } else if (channel === "sms") {
      request = isNew
        ? authRegister({ ...base, phone: phoneNumber() })
        : authNewKeyActivate({ phone: phoneNumber(), city });
    } else if (channel === "call") {
      request = authFastCall({ ...base, phone: phoneNumber() });
    } else if (channel === "max") {
      request = authMax({ ...base, phone: phoneNumber(), step: 1 });
    } else if (channel === "whatsapp") {
      request = authWhatsApp({ ...base, phone: phoneNumber(), step: 1 });
    } else {
      request = authTelegram({ ...base, phone: phoneNumber(), step: 1 });
    }

    request
      .then((res) => {
        if (res?.user) dispatch(setUser(res.user));
        if (res?.token) dispatch(setToken(res.token));
        setCode("");
        setStep(channel === "call" ? "call" : "code");
        setResendLeft(RESEND_SECONDS);
      })
      .catch((err) => setError(errorText(err, "Не удалось отправить код подтверждения")))
      .finally(() => setLoading(false));
  };

  // ---------- проверка кода ----------
  const verifyCode = useCallback(
    (value) => {
      if (mode === "sms" || mode === "email") {
        return authActivate({ key: value, ...identityPayload() });
      }
      if (mode === "max") return authMax({ phone: phoneNumber(), key: value, step: 2 });
      if (mode === "whatsapp") {
        return authWhatsApp({ phone: phoneNumber(), key: value, step: 2 });
      }
      return authTelegram({ phone: phoneNumber(), key: value, step: 2 });
    },
    [mode, identity]
  );

  useEffect(() => {
    if (step !== "code" || code.length !== CODE_LENGTH) return;
    if (activatingRef.current) return;
    activatingRef.current = true;
    setLoading(true);
    clearMessages();
    verifyCode(code)
      .then((res) => {
        suppressRedirect.current = true;
        if (res?.user || res?.token) finishAuth(res);
        dispatch(setAuth(true));
        if (needsPassword) setStep("newPassword");
        else navigate("/");
      })
      .catch((err) => {
        activatingRef.current = false;
        setError(errorText(err, "Неверный код подтверждения"));
        setCode("");
      })
      .finally(() => setLoading(false));
  }, [code, step, verifyCode, finishAuth, needsPassword, navigate]);

  const resendCode = () => {
    if (resendLeft > 0) return;
    clearMessages();
    setLoading(true);
    const payload = isEmail
      ? { email: identity.trim().toLowerCase(), city }
      : mode === "sms"
        ? { phone: phoneNumber(), city }
        : { phone: phoneNumber(), type: mode, city };
    authNewKeyActivate(payload)
      .then(() => {
        setResendLeft(RESEND_SECONDS);
        setInfo("Код отправлен повторно");
      })
      .catch((err) => setError(errorText(err, "Не удалось отправить код повторно")))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (step !== "code" && step !== "call") return undefined;
    if (resendLeft <= 0) return undefined;
    const timer = setInterval(() => setResendLeft((value) => (value > 0 ? value - 1 : 0)), 1000);
    return () => clearInterval(timer);
  }, [step, resendLeft]);

  // ---------- звонок ----------
  useEffect(() => {
    if (step !== "call") return undefined;
    if (!callSent.current) {
      callSent.current = true;
      setCallNumber(callPhoneDigits);
    }
    const onLogin = (payload) => {
      if (payload?.user && payload?.token) {
        finishAuth(payload);
        if (needsPassword) setStep("newPassword");
        else navigate("/");
      }
    };
    if (apiId) socket.emit("create", "id" + apiId);
    socket.on("login", onLogin);
    return () => {
      socket.off("login", onLogin);
      callSent.current = false;
    };
  }, [step, apiId, finishAuth, needsPassword, brandPhone, navigate]);

  const startCall = () => {
    clearMessages();
    setLoading(true);
    if (!isEmail) {
      const temp = tempPassword();
      authFastCall({
        phone: phoneNumber(),
        password: temp,
        passwordConfirm: temp,
        city,
      })
        .then(() => setStep("call"))
        .catch((err) => setError(errorText(err, "Не удалось начать звонок")))
        .finally(() => setLoading(false));
      return;
    }
    setError("Подтверждение звонком доступно только для телефона");
    setLoading(false);
  };

  // ---------- новый пароль ----------
  const saveNewPassword = (event) => {
    event?.preventDefault?.();
    clearMessages();
    if (!newPassword || newPassword.length < 4) {
      setError("Пароль должен быть не короче 4 символов");
      return;
    }
    if (newPassword !== newPassword2) {
      setError("Пароли не совпадают");
      return;
    }
    setLoading(true);
    setPassword({ password: newPassword, passwordConfirm: newPassword2 })
      .then(() => {
        NotificationManager.success("Пароль сохранён");
        navigate("/");
      })
      .catch((err) => setError(errorText(err, "Не удалось сохранить пароль")))
      .finally(() => setLoading(false));
  };

  // ---------- QR ----------
  useEffect(() => {
    if (tab !== "qr" || !canQr) return undefined;
    let cancelled = false;
    setQrLoading(true);
    authQrGenerate()
      .then((token) => {
        if (!cancelled) setQrToken(typeof token === "string" ? token : "");
      })
      .catch(() => {
        if (!cancelled) setError("Не удалось получить QR-код. Попробуйте позже.");
      })
      .finally(() => {
        if (!cancelled) setQrLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [tab, canQr]);

  useEffect(() => {
    if (tab !== "qr") return undefined;
    const onLogin = (payload) => {
      if (payload?.user && payload?.token) {
        finishAuth(payload);
        navigate("/");
      }
    };
    socket.on("login", onLogin);
    return () => socket.off("login", onLogin);
  }, [tab, finishAuth, navigate]);

  const changeIdentity = () => {
    clearMessages();
    setStep("phone");
    setCode("");
    setLoginPassword("");
    setNewPassword("");
    setNewPassword2("");
    setPhoneNational("");
    setRegPhoneNational("");
    activatingRef.current = false;
    setIsNew(false);
    setNeedsPassword(false);
  };

  const title = useMemo(() => {
    if (step === "phone") return "Добро пожаловать";
    if (step === "methods") return "Вход в аккаунт";
    if (step === "verify") return "Подтверждение";
    if (step === "code") return "Введите код";
    if (step === "call") return "Подтверждение звонком";
    if (step === "newPassword") return "Создайте пароль";
    return "Вход";
  }, [step]);

  const codeTarget =
    mode === "email" ? identity : formatPhone(phoneNumber());

  return (
    <main className="auth-page">
      <div className="auth-wrap">
        <section className="auth-left">
          <h1>
            Войдите, чтобы <span>быть ближе</span> к любимой кухне
          </h1>
          <p className="auth-lead">
            Один аккаунт для заказов, бонусов и истории доставок. Быстрее оформляйте
            заказы и получайте персональные предложения.
          </p>
          <ul className="auth-benefits">
            {BENEFITS.map((item) => (
              <li key={item.title}>
                <span className="auth-benefits__icon">
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    {BENEFIT_ICONS[item.icon]}
                  </svg>
                </span>
                <span>
                  <b>{item.title}</b>
                  <i>{item.text}</i>
                </span>
              </li>
            ))}
          </ul>
        </section>

        <section className="auth-card">
          <h2>{title}</h2>
          <p className="auth-sub">
            {step === "phone"
              ? isEmail
                ? "Войдите или создайте аккаунт по e-mail"
                : "Войдите или создайте аккаунт"
              : step === "methods"
                ? `${displayIdentity} уже зарегистрирован`
                : step === "verify"
                  ? `Подтвердим ${isEmail ? "e-mail" : "номер"} ${displayIdentity}`
                  : step === "code"
                    ? `Код отправлен ${mode === "email" ? "на почту" : "на номер"} ${codeTarget}`
                    : step === "call"
                      ? "Ожидаем подтверждение звонка"
                      : "Остался последний шаг"}
          </p>

          {step === "phone" && (
            <>
              {canQr && (
                <div className="auth-tabs" role="tablist">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={tab === "phone"}
                    className={`auth-tab${tab === "phone" ? " is-active" : ""}`}
                    onClick={() => setTab("phone")}
                  >
                    {isEmail ? "По e-mail" : "По номеру"}
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={tab === "qr"}
                    className={`auth-tab${tab === "qr" ? " is-active" : ""}`}
                    onClick={() => setTab("qr")}
                  >
                    По QR-коду
                  </button>
                </div>
              )}

              {tab === "phone" ? (
                <form onSubmit={submitIdentity} className="auth-form">
                  <label className="auth-label auth-label--left" htmlFor="auth-identity">
                    {identityLabel}
                  </label>
                  {isEmail ? (
                    <div className="auth-input-wrap">
                      <svg viewBox="0 0 24 24" aria-hidden="true">
                        <rect x="3" y="5" width="18" height="14" rx="3" />
                        <path d="m4 7 8 6 8-6" />
                      </svg>
                      <input
                        id="auth-identity"
                        type="email"
                        inputMode="email"
                        autoComplete="email"
                        placeholder="you@example.com"
                        value={identity}
                        onChange={(event) => setIdentity(event.target.value)}
                        disabled={loading}
                      />
                    </div>
                  ) : (
                    <div className="auth-input-wrap auth-input-wrap--phone">
                      <svg viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M6.5 3.5h3l1.5 4-2 1.4a12.8 12.8 0 0 0 6 6l1.4-2 4 1.5v3a1.6 1.6 0 0 1-1.8 1.6C11.5 18.3 5.7 12.4 5 5.3a1.6 1.6 0 0 1 1.5-1.8Z" />
                      </svg>
                      <PhoneMaskInput
                        value={phoneNational}
                        onChange={onPhoneInput}
                        disabled={loading}
                      />
                    </div>
                  )}

                  <label className="auth-check">
                    <input
                      type="checkbox"
                      checked={agreePolicy}
                      onChange={(event) => {
                        setAgreePolicy(event.target.checked);
                        saveConsent(event.target.checked, agreeTerms);
                      }}
                    />

                    <span>
                      Я соглашаюсь с{" "}
                      <a href={policyHref} target="_blank" rel="noreferrer">
                        политикой конфиденциальности
                      </a>
                    </span>
                  </label>
                  <label className="auth-check">
                    <input
                      type="checkbox"
                      checked={agreeTerms}
                      onChange={(event) => {
                        setAgreeTerms(event.target.checked);
                        saveConsent(agreePolicy, event.target.checked);
                      }}
                    />

                    <span>
                      Я принимаю{" "}
                      <a href={termsHref} target="_blank" rel="noreferrer">
                        пользовательское соглашение
                      </a>
                    </span>
                  </label>

                  {error && <div className="auth-alert auth-alert--error">{error}</div>}

                  <button type="submit" className="auth-submit" disabled={loading}>
                    {loading ? "Проверяем…" : "Продолжить"}
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M5 12h14M13 6l6 6-6 6" />
                    </svg>
                  </button>
                </form>
              ) : (
                <div className="auth-qr">
                  {qrToken ? (
                    <QRCode size={220} value={qrToken} viewBox="0 0 220 220" />
                  ) : (
                    <div className="auth-qr__placeholder">
                      {qrLoading ? "Готовим QR-код…" : "QR-код недоступен"}
                    </div>
                  )}
                  <p>
                    Откройте приложение, перейдите в профиль → QR-код и наведите камеру.
                  </p>
                </div>
              )}
            </>
          )}

          {step === "methods" && (
            <form onSubmit={submitPassword} className="auth-form">
              <label className="auth-label" htmlFor="auth-password">
                Пароль
              </label>
              <input
                id="auth-password"
                className="auth-input"
                type="password"
                autoComplete="current-password"
                placeholder="Введите пароль"
                value={loginPassword}
                onChange={(event) => setLoginPassword(event.target.value)}
                disabled={loading}
              />

              {error && <div className="auth-alert auth-alert--error">{error}</div>}

              <button type="submit" className="auth-submit" disabled={loading}>
                {loading ? "Входим…" : "Войти"}
              </button>

              {(canMax || canTelegram || canWhatsapp || canCall) && (
                <div className="auth-alt">
                  <span>Или войдите другим способом</span>
                  <div className="auth-methods">
                    {canMax && (
                      <button type="button" className="auth-method auth-method--max" onClick={() => startVerification("max")} disabled={loading}>
                        <span className="auth-method__label">Войти через MAX</span>
                      </button>
                    )}
                    {canTelegram && (
                      <button type="button" className="auth-method auth-method--telegram" onClick={() => startVerification("telegram")} disabled={loading}>
                        <span className="auth-method__label">Войти через Telegram</span>
                      </button>
                    )}
                    {canWhatsapp && (
                      <button type="button" className="auth-method auth-method--whatsapp" onClick={() => startVerification("whatsapp")} disabled={loading}>
                        <span className="auth-method__label">Войти через WhatsApp</span>
                      </button>
                    )}
                    {canCall && (
                      <button type="button" className="auth-method auth-method--call" onClick={startCall} disabled={loading}>
                        <span className="auth-method__label">Подтвердить звонком</span>
                      </button>
                    )}
                  </div>
                </div>
              )}

              <div className="auth-links">
                <a href="/recovery">Забыли пароль?</a>
                <button type="button" onClick={changeIdentity}>
                  Изменить {isEmail ? "e-mail" : "номер"}
                </button>
              </div>
            </form>
          )}

          {step === "verify" && (
            <div className="auth-form">
              <p className="auth-label">
                {isEmail ? "Выберите способ подтверждения" : "Выберите способ подтверждения"}
              </p>
              <div className="auth-methods">
                {isEmail ? (
                  <>
                    {isNew && (
                      <div className="auth-form" style={{ gap: 8, marginBottom: 4 }}>
                        <label className="auth-label" htmlFor="auth-reg-phone">
                          Номер телефона
                        </label>
                        <div className="auth-input-wrap auth-input-wrap--phone">
                          <svg viewBox="0 0 24 24" aria-hidden="true">
                            <path d="M6.5 3.5h3l1.5 4-2 1.4a12.8 12.8 0 0 0 6 6l1.4-2 4 1.5v3a1.6 1.6 0 0 1-1.8 1.6C11.5 18.3 5.7 12.4 5 5.3a1.6 1.6 0 0 1 1.5-1.8Z" />
                          </svg>
                          <PhoneMaskInput
                            id="auth-reg-phone"
                            autoComplete="tel"
                            value={regPhoneNational}
                            onChange={(digits) =>
                              setRegPhoneNational(String(digits || "").replace(/\D/g, "").slice(0, 10))
                            }
                            disabled={loading}
                          />
                        </div>
                        <p className="auth-label" style={{ fontSize: 12 }}>
                          Номер нужен для связи по заказу. Подтверждать его по СМС не нужно.
                        </p>
                      </div>
                    )}
                    <button type="button" className="auth-method" onClick={() => startVerification("email")} disabled={loading}>
                      <span className="auth-method__label">Получить код на e-mail</span>
                    </button>
                  </>
                ) : (
                  <>
                    {!canSms && !canMax && !canTelegram && !canWhatsapp && !canCall && (
                      <p className="auth-note">
                        Подтверждение номера временно недоступно. Свяжитесь с нами по телефону
                        поддержки.
                      </p>
                    )}
                    {canSms && (
                      <button type="button" className="auth-method auth-method--sms" onClick={() => startVerification("sms")} disabled={loading}>
                        <span className="auth-method__label">Получить код по СМС</span>
                      </button>
                    )}
                    {canMax && (
                      <button type="button" className="auth-method auth-method--max" onClick={() => startVerification("max")} disabled={loading}>
                        <span className="auth-method__label">Код в MAX</span>
                      </button>
                    )}
                    {canTelegram && (
                      <button type="button" className="auth-method auth-method--telegram" onClick={() => startVerification("telegram")} disabled={loading}>
                        <span className="auth-method__label">Код в Telegram</span>
                      </button>
                    )}
                    {canWhatsapp && (
                      <button type="button" className="auth-method auth-method--whatsapp" onClick={() => startVerification("whatsapp")} disabled={loading}>
                        <span className="auth-method__label">Код в WhatsApp</span>
                      </button>
                    )}
                    {canCall && (
                      <button type="button" className="auth-method auth-method--call" onClick={startCall} disabled={loading}>
                        <span className="auth-method__label">Подтвердить звонком</span>
                      </button>
                    )}
                  </>
                )}
              </div>
              {error && <div className="auth-alert auth-alert--error">{error}</div>}
              <div className="auth-links">
                <button type="button" onClick={changeIdentity}>
                  Изменить {isEmail ? "e-mail" : "номер"}
                </button>
              </div>
            </div>
          )}

          {step === "code" && (
            <div className="auth-form">
              {(mode === "max" || mode === "telegram") && (
                <div className="auth-bot">
                  <p>
                    {mode === "max"
                      ? "Откройте чат с ботом MAX, отправьте /start и введите код из ответа."
                      : "Откройте бота в Telegram, отправьте /start и введите код из ответа."}
                  </p>
                  <a
                    className="auth-bot__link"
                    href={mode === "max" ? maxBotHref : telegramBotHref}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {mode === "max" ? "Открыть чат с ботом в MAX" : "Открыть бота в Telegram"}
                  </a>
                </div>
              )}
              <p className="auth-label">
                {mode === "email"
                  ? "Введите 4-значный код из письма"
                  : mode === "sms"
                    ? "Введите 4-значный код из СМС"
                    : mode === "max"
                      ? "Введите 4-значный код из MAX"
                      : mode === "whatsapp"
                        ? "Введите 4-значный код из WhatsApp"
                        : "Введите 4-значный код из Telegram"}
              </p>
              <CodeInput value={code} onChange={setCode} disabled={loading} />
              <div className="auth-code__meta">
                {resendLeft > 0 ? (
                  <span>Отправить повторно через {resendLeft} с</span>
                ) : (
                  <button type="button" onClick={resendCode} disabled={loading}>
                    Отправить код повторно
                  </button>
                )}
              </div>
              {error && <div className="auth-alert auth-alert--error">{error}</div>}
              <div className="auth-links">
                <button type="button" onClick={changeIdentity}>
                  Изменить {isEmail ? "e-mail" : "номер"}
                </button>
              </div>
            </div>
          )}

          {step === "call" && (
            <div className="auth-form auth-call">
              <div className="auth-call__icon">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M6.5 3.5h3l1.5 4-2 1.4a12.8 12.8 0 0 0 6 6l1.4-2 4 1.5v3a1.6 1.6 0 0 1-1.8 1.6C11.5 18.3 5.7 12.4 5 5.3a1.6 1.6 0 0 1 1.5-1.8Z" />
                </svg>
              </div>
              <p className="auth-label">Позвоните на номер</p>
              <a className="auth-call__phone" href={`tel:${digitsOnly(callNumber)}`}>
                {formatPhone(callNumber) || callNumber}
              </a>
              <p className="auth-call__hint">
                <span className="auth-spinner" /> Ожидаем подтверждение звонка…
              </p>
              <p className="auth-call__desc">
                Позвоните с номера {formatPhone(phoneNumber())} — мы автоматически узнаем вас и
                откроем личный кабинет.
              </p>
              {error && <div className="auth-alert auth-alert--error">{error}</div>}
              <div className="auth-links">
                <button type="button" onClick={changeIdentity}>
                  Изменить номер
                </button>
              </div>
            </div>
          )}

          {step === "newPassword" && (
            <form onSubmit={saveNewPassword} className="auth-form">
              <label className="auth-label" htmlFor="auth-new-password">
                Придумайте пароль
              </label>
              <input
                id="auth-new-password"
                className="auth-input"
                type="password"
                autoComplete="new-password"
                placeholder="Минимум 4 символа"
                value={newPassword}
                onChange={(event) => setNewPassword(event.target.value)}
                disabled={loading}
              />
              <label className="auth-label" htmlFor="auth-new-password2">
                Повторите пароль
              </label>
              <input
                id="auth-new-password2"
                className="auth-input"
                type="password"
                autoComplete="new-password"
                placeholder="Ещё раз"
                value={newPassword2}
                onChange={(event) => setNewPassword2(event.target.value)}
                disabled={loading}
              />
              {error && <div className="auth-alert auth-alert--error">{error}</div>}
              <button type="submit" className="auth-submit" disabled={loading}>
                {loading ? "Сохраняем…" : "Создать пароль и войти"}
              </button>
            </form>
          )}
        </section>
      </div>
    </main>
  );
}
