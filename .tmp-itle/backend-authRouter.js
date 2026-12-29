const Router = require("express");
const router = new Router();
const authController = require("../controllers/authController");
const authMiddleware = require("../../../middleware/authMiddleware");
const apiMiddleware = require("../../../middleware/apiMiddleware");
const rateLimit = require("express-rate-limit");

const createLimiter = (maxRequests, windowMs) => {
  return rateLimit({
    windowMs: windowMs, // время в миллисекундах
    max: maxRequests, // максимальное количество запросов
    message: { error: "Слишком много запросов. Попробуйте позже." },
    keyGenerator: (req) => {
      const ip =
        req?.device?.apiId ||
        req?.device?.ip ||
        req?.headers?.ip ||
        req?.ip ||
        "unknown";

      const userAgent = req.headers["user-agent"] || "unknown";
      return `${ip}-${userAgent}`;
    },
    trustProxy: true,
    headers: true, // Добавляем заголовки rate limit
    skipSuccessfulRequests: false,
  });
};

router.post(
  "/registration",
  [apiMiddleware(), createLimiter(3, 10 * 60 * 1000)],
  authController.registration,
);
router.post(
  "/checkUser",
  [apiMiddleware()],
  authController.checkUser,
);

router.post(
  "/checkRegistration",
  [apiMiddleware()],
  authController.checkRegistration,
);
router.post(
  "/loginTelegram",
  [apiMiddleware(), createLimiter(5, 60 * 1000)],
  authController.loginTelegram,
);
router.post(
  "/loginMax",
  [apiMiddleware(), createLimiter(5, 60 * 1000)],
  authController.loginMax,
);
router.post(
  "/loginFastCall",
  [apiMiddleware(), createLimiter(5, 60 * 1000)],
  authController.loginFastCall,
);
router.post(
  "/loginWhatsApp",
  [apiMiddleware(), createLimiter(5, 60 * 1000)],
  authController.loginWhatsApp,
);
router.post(
  "/recovery",
  [apiMiddleware(), createLimiter(5, 10 * 60 * 1000)],
  authController.recovery,
);
router.post(
  "/login",
  [apiMiddleware(), createLimiter(5, 10 * 60 * 1000)],
  authController.login,
);
router.post(
  "/qrGenerate",
  [createLimiter(5, 60 * 1000), apiMiddleware()],
  authController.qrGenerate,
);

router.post(
  "/newKeyActivate",
  [createLimiter(1, 60 * 1000), apiMiddleware()],
  authController.newKeyActivate,
);
router.post(
  "/newKeyRecovery",
  [createLimiter(1, 60 * 1000), apiMiddleware()],
  authController.newKeyRecovery,
);
router.post(
  "/qrAuth",
  [createLimiter(5, 60 * 1000), authMiddleware(), apiMiddleware()],
  authController.qrAuth,
);
router.post(
  "/activate",
  [createLimiter(5, 60 * 1000), authMiddleware(), apiMiddleware()],
  authController.activate,
);

router.post(
  "/activatePublic",
  [createLimiter(5, 60 * 1000), apiMiddleware()],
  authController.activatePublic,
);
router.post(
  "/activateEmail",
  [createLimiter(5, 60 * 1000), authMiddleware(), apiMiddleware()],
  authController.activateEmail,
);
router.post(
  "/setPassword",
  [createLimiter(10, 60 * 1000), authMiddleware(), apiMiddleware()],
  authController.setPassword,
);

router.post(
  "/check",
  [authMiddleware(), apiMiddleware()],
  authController.check,
);
router.get(
  "/point",
  [authMiddleware(), apiMiddleware()],
  authController.points,
);
router.post(
  "/refresh",
  [authMiddleware(), apiMiddleware()],
  authController.refresh,
);
router.post(
  "/logout",
  [createLimiter(10, 60 * 1000), authMiddleware(), apiMiddleware()],
  authController.logout,
);

module.exports = router;
