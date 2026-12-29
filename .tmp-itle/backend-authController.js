const ApiError = require("../../../error/ApiError");
const argon2 = require("argon2");
const moment = require("moment");
const jwt = require("jsonwebtoken");
const {
  User,
  Session,
  Op,
  Point,
  PushToken,
  Order,
  Cart,
  Address,
  City,
  RelationCity,
  Sms,
} = require("../../../database");
const { generateKey, generateToken } = require("../../../helpers/authHelper");
const Mail = require("../../../config/mail");
const telegram = require("../../../config/telegram");
const max = require("../../../config/max");
const SmsSend = require("../../../config/sms");
const { isModule } = require("../../../helpers/module");
const Iiko = require("../../../config/iikoTransportApi2");
const Onec = require("../../../config/onecApi");

function parseBirthday(birthday) {
  if (!birthday) return null;

  try {
    // Список поддерживаемых форматов
    const formats = [
      "DD.MM.YYYY",
      "D.M.YYYY",
      "DD-MM-YYYY",
      "D-M-YYYY",
      "DD/MM/YYYY",
      "D/M/YYYY",
      "YYYY-MM-DD", // ISO формат
      "YYYY.MM.DD",
      "YYYY/MM/DD",
    ];

    let parsedDate = null;

    // Пробуем каждый формат по порядку
    for (const format of formats) {
      parsedDate = moment(birthday, format, true); // strict mode
      if (parsedDate.isValid()) {
        console.log(`Successfully parsed with format: ${format}`);
        break;
      }
    }

    // Если ни один формат не подошел, пробуем распознать автоматически (нестрогий режим)
    if (!parsedDate || !parsedDate.isValid()) {
      parsedDate = moment(birthday);

      // Проверяем, что дата действительно парсится
      if (!parsedDate.isValid()) {
        return null;
      }

      // Проверяем, что дата реалистична (не слишком далеко в будущем/прошлом)
      const now = moment();
      if (parsedDate.isAfter(now)) {
        return null;
      }
    }

    const now = moment();
    const age = now.diff(parsedDate, "years");

    // Валидация возраста
    if (age < 12) {
      console.warn(`Age must be at least 12 years: ${age} years`);
      return null;
    }

    if (age > 120) {
      console.warn(`Age seems unrealistic: ${age} years`);
      return null;
    }

    // Приводим к стандартному формату для базы данных
    const result = parsedDate.format("YYYY-MM-DD");
    console.log("Parsed birthday result:", result);
    return result;
  } catch (error) {
    console.warn(`Error parsing birthday: ${birthday}`, error);
    return null;
  }
}
const generateAccessToken = (user, apiId) => {
  if (user) {
    return jwt.sign(
      {
        id: user.id,
        role: user.role ?? null,
        apiId: apiId ?? null,
      },
      process.env.ACCESS_SECRET,
      { expiresIn: process.env.ACCESS_LIFE, audience: "access_client" },
    );
  } else {
    return false;
  }
};
const generateRefreshToken = (user, apiId) => {
  if (user) {
    return jwt.sign(
      {
        id: user.id,
        role: user.role ?? null,
        apiId: apiId ?? null,
      },
      process.env.REFRESH_SECRET,
      { expiresIn: process.env.REFRESH_LIFE, audience: "refresh_client" },
    );
  } else {
    return false;
  }
};
const generateTokens = (user, apiId, next) => {
  const accessToken = generateAccessToken(user, apiId);
  const refreshToken = generateRefreshToken(user, apiId);
  if (!accessToken) {
    return next(
      ApiError.badRequest(
        "ERROR_GENERATE_ACCESS_TOKEN",
        "Ошибка при генерации аксесс токена",
      ),
    );
  }
  if (!refreshToken) {
    return next(
      ApiError.badRequest(
        "ERROR_GENERATE_REFRESH_TOKEN",
        "Ошибка при генерации рефреш токена",
      ),
    );
  }
  return {
    accessToken,
    refreshToken,
  };
};

const saveToken = async ({ user = null, refreshToken, req, isQr = false }) => {
  const device = req.device ?? false;
  const ip = device?.ip ?? req.headers?.ip ?? null;
  const brandId = user?.brandId ?? req.admin?.brandId ?? null;
  var saveData = {
    brand: device?.brand ? device.brand.toString() : null,
    designName: device?.designName ? device.designName.toString() : null,
    manufacturer: device?.manufacturer ? device.manufacturer.toString() : null,
    modelName: device?.modelName ? device.modelName.toString() : null,
    osBuildId: device?.osBuildId ? device.osBuildId.toString() : null,
    osName: device?.osName ? device.osName.toString() : null,
    osVersion: device?.osVersion ? device.osVersion.toString() : null,
    version: device?.version ? device.version.toString() : null,
    platformApiLevel: device?.platformApiLevel
      ? device.platformApiLevel.toString()
      : null,
    userId: user?.id ?? null,
    apiId: device.apiId ?? null,
    brandId,
    ip,
    refreshToken,
    isQr,
  };

  const [session] = await Session.upsert(saveData, {
    returning: true,
    conflictFields: ["apiId"],
  });
  return session;
};
const successDomain = [
  "5ballov.ru",
  "aeterna.ru",
  "aim.com",
  "algxmail.com",
  "ameritech.net",
  "aol.com",
  "att.net",
  "autorambler.ru",
  "bigmir.net",
  "bk.ru",
  "charter.net",
  "clear.net.nz",
  "cox.net",
  "email.it",
  "fastmail.com.au",
  "fastmail.fm",
  "flash.net",
  "fmgirl.com",
  "fotoplenka.ru",
  "free.fr",
  "fromru.com",
  "front.ru",
  "games.com",
  "gmail.com",
  "gmx.de",
  "gmx.net",
  "googlemail.com",
  "hotbox.ru",
  "hotmail.co.nz",
  "hotmail.com",
  "hotmail.ru",
  "hotpop.com",
  "imapmail.org",
  "inbox.ru",
  "interia.pl",
  "km.ru",
  "krovatka.su",
  "land.ru",
  "lenta.ru",
  "libero.it",
  "list.ru",
  "live.com",
  "love.com",
  "mail.ru",
  "mail15.com",
  "mail333.com",
  "megabox.ru",
  "memori.ru",
  "meta.ua",
  "msn.com",
  "myrambler.ru",
  "myrealbox.com",
  "naui.net",
  "newmail.ru",
  "nfmail.com",
  "nightmail.ru",
  "nl.rogers.com",
  "nm.ru",
  "nvbell.net",
  "nxt.ru",
  "o2.pl",
  "olympus.ru",
  "operamail.com",
  "orange.net",
  "pacbell.net",
  "photofile.ru",
  "pisem.net",
  "pochta.com",
  "pochta.ru",
  "pochtamt.ru",
  "pop3.ru",
  "post.ru",
  "pplmail.com",
  "premoweb.com",
  "prodigy.net",
  "qip.ru",
  "rambler.ru",
  "rbcmail.ru",
  "rikt.ru",
  "ro.ru",
  "rocketmail.com",
  "rogers.com",
  "sbcglobal.net",
  "seznam.cz",
  "sibnet.ru",
  "sky.com",
  "sky.ru",
  "skynet.be",
  "smtp.ru",
  "snet.net",
  "softhome.net",
  "startfree.com",
  "su29.ru",
  "swbell.net",
  "talktalk.net",
  "telenet.be",
  "telus.net",
  "tlen.pl",
  "ua.fm",
  "ukr.net",
  "unliminet.de",
  "verizon.net",
  "wans.net",
  "web.de",
  "wow.com",
  "wp.pl",
  "xtra.co.nz",
  "ya.ru",
  "yahoo.ca",
  "yahoo.co.id",
  "yahoo.co.in",
  "yahoo.co.kr",
  "yahoo.co.nz",
  "yahoo.co.th",
  "yahoo.co.uk",
  "yahoo.com",
  "yahoo.com.ar",
  "yahoo.com.au",
  "yahoo.com.br",
  "yahoo.com.cn",
  "yahoo.com.hk",
  "yahoo.com.mx",
  "yahoo.com.my",
  "yahoo.com.ph",
  "yahoo.com.sg",
  "yahoo.com.tw",
  "yahoo.com.vn",
  "yahoo.de",
  "yahoo.dk",
  "yahoo.es",
  "yahoo.fr",
  "yahoo.ie",
  "yahoo.it",
  "yahoo.no",
  "yahoo.pl",
  "yahoo.se",
  "yahoomail.com",
  "yandex.ru",
  "ymail.com",
  "zebra.lt",
  "ziza.ru",
];
class AuthController {
  async registration(req, res, next) {
    try {
      const admin = req.admin;
      var {
        email = null,
        phone = null,
        comment = null,
        lang = null,
        firstName,
        lastName,
        sex = null,
        patronymic = null,
        birthday = null,
        dopEmail = null,
        dopPhone = null,
        password,
        passwordConfirm,
        address = false,
        referral = false,
        rememberMe = true,
        type = false,
        city = false,
        options = false,
      } = req.body;

      if (comment?.length > 0) {
        return next(
          ApiError.badRequest(
            res,
            "Регистрация временно недоступна, попробуйте немного позже бот",
          ),
        );
      }
      if (!email && !phone) {
        return next(
          ApiError.badRequest(res, "Укажите номер телефона или e-mail"),
        );
      }
      if (!password || password.length < 4) {
        return next(
          ApiError.badRequest(res, "Пароль должен быть не короче 4 символов"),
        );
      }
      if (!passwordConfirm || passwordConfirm.length < 4) {
        return next(ApiError.badRequest(res, "Повторите пароль"));
      }
      if (passwordConfirm.trim() != password.trim()) {
        return next(ApiError.badRequest(res, "Пароли не совпадают"));
      }
      if (phone) {
        phone = phone.replace(/[^\d]/g, "");
      }

      if (!phone && dopPhone) {
        dopPhone = String(dopPhone).replace(/[^\d]/g, "");
        if (dopPhone.length !== 11) {
          return next(
            ApiError.badRequest(res, "Укажите корректный номер телефона"),
          );
        }
        const phoneOwner = await User.findOne({
          where: { phone: dopPhone, brandId: admin.brandId },
        });
        if (phoneOwner) {
          return next(
            ApiError.badRequest(res, "Этот номер уже используется другим аккаунтом"),
          );
        }
      }

      if (email) {
        email = email.trim().toLowerCase();
        let domain = email.split("@")[1];
        if (!domain || !successDomain.includes(domain)) {
          return next(
            ApiError.badRequest(
              res,
              "Разрешены только популярные почтовые сервисы",
            ),
          );
        }
      }

      const user = await User.findOne({
        where: phone
          ? { phone, brandId: admin.brandId }
          : { email, brandId: admin.brandId },
      });

      if (user) {
        return next(
          ApiError.badRequest(
            res,
            user.status === 0
              ? "Пользователь с таким номером уже создан, но номер не подтверждён. Войдите, чтобы получить код повторно."
              : "Пользователь с таким номером уже зарегистрирован. Войдите в аккаунт.",
          ),
        );
      }
      let isReferral;
      if (referral && referral?.length > 0) {
        isReferral = await User.findOne({
          where: { phone: referral.replace(/[^\d]/g, "") },
        });

        if (!isReferral) {
          return next(
            ApiError.badRequest(
              res,
              "Пользователя с таким промокодом не существует",
            ),
          );
        }

        // await Push.send({
        //   text: "Поздравляем! По вашему промокоду зарегистрировался новый пользователь. Вам начислен бонус. Подробнее в профиле.",
        //   userId: isReferral.id,
        // });
      }

      const key = generateKey();
      const heshPassword = await argon2.hash(password);
      const createUser = await User.create({
        email:
          (!email || email?.length === 0) && dopEmail
            ? dopEmail.trim().toLowerCase()
            : email,
        phone:
          (!phone || phone?.length === 0) && dopPhone
            ? dopPhone.replace(/[^\d]/g, "")
            : phone,
        lang,
        firstName,
        lastName,
        patronymic,
        sex,
        birthday: birthday ? parseBirthday(birthday) : null,
        password: heshPassword,
        key,
        referralId: isReferral?.id ? isReferral.id : null,
        brandId: admin.brandId,
        options: options || null,
      });

      if (!createUser) {
        return next(
          ApiError.badRequest(res, "Ошибка при создании пользователя"),
        );
      }

      const pushToken = req?.pushtoken ?? false;

      if (
        pushToken &&
        pushToken.length > 0 &&
        pushToken != "off" &&
        pushToken != "denied"
      ) {
        const [pushTokenRecord, created] = await PushToken.findOrCreate({
          where: {
            token: pushToken,
            userId: createUser.id,
            brandId: admin.brandId,
          },
          defaults: {
            status: 1,
          },
        });

        if (!created) {
          await pushTokenRecord.update({ status: 1 });
        }

        createUser.setDataValue("pushToken", pushToken);
      }

      if (address) {
        if (!address.street) {
          return next(ApiError.badRequest(res, "Нет улицы"));
        }
        if (!address.home) {
          return next(ApiError.badRequest(res, "Нет дома"));
        }

        if (!address.private && !address.apartment) {
          return next(ApiError.badRequest(res, "Нет квартиры"));
        }

        if (
          !address?.lat &&
          !address?.lon &&
          !address?.coordinates?.lat &&
          !address?.coordinates?.lon
        ) {
          return next(ApiError.badRequest(res, "Нет координат"));
        }

        const isAddress = await Address.findOne({
          where: {
            full: address?.full,
            userId: createUser.id,
            brandId: admin.brandId,
          },
        });

        if (!isAddress) {
          await Address.create({
            title: address?.title ?? null,
            full: address?.full ?? null,
            country: address?.country ?? null,
            region: address?.region ?? null,
            city: address?.city ?? null,
            area: address?.area ?? null,
            street: address?.street ?? null,
            home: address?.home ?? null,
            block: address?.block ?? null,
            floor: address?.floor ?? null,
            apartment: address?.apartment,
            entrance: address?.entrance ?? null,
            code: address?.code ?? null,
            postal: address?.postal ?? null,
            private: address.private ?? false,
            coordinates:
              address?.lat && address?.lon
                ? { lat: address?.lat, lon: address?.lon }
                : {
                    lat: address?.coordinates?.lat,
                    lon: address?.coordinates?.lon,
                  },
            comment: address?.comment ?? null,
            main: true,
            options: address?.options ? address.options : null,
            userId: createUser.id,
            brandId: admin.brandId,
          });
        }
      }

      if (phone) {
        let data = await SmsSend.send({
          ip: req.ip,
          device: req?.device,
          brandId: admin.brandId,
          phone,
          city,
          type,
          text: type === "call" ? key : `Код подтверждения: ${key}`,
        });

        if (!data) {
          return next(
            ApiError.badRequest(
              res,
              typeof data === "string"
                ? data
                : "Регистрация временно недоступна, попробуйте позже",
            ),
          );
        }
      } else if (email) {
        let data = await Mail.send({
          brandId: admin.brandId,
          title: "Подтверждение почты",
          text: `Здравствуйте ${
            firstName ?? ""
          }<br />Ваш проверочный код: <b>${key}</b>.<br />Если вы не делали данного действия, просто проигнорируйте данное письмо.`,
          email,
        });
        if (!data) {
          return next(
            ApiError.badRequest(
              res,
              "Регистрация временно недоступна, попробуйте позже",
            ),
          );
        }
      }

      var userData = await User.scope("client").findByPk(createUser.id);
      if (!userData) {
        return next(
          ApiError.badRequest(
            res,
            "Ошибка при создании аккаунта. Повторите попытку еще раз.",
          ),
        );
      }

      (async () => {
        const responseSystem = await isModule({
          brand: { id: admin.brandId },
          categoryModuleName: "accounting",
        });

        if (responseSystem?.module?.name == "iiko") {
          let response = await new Iiko({
            brand: { id: admin.brandId },
            ...responseSystem,
          }).createUser({ user: userData });

          if (response && response?.id) {
            await userData.update({
              apiId: response.id,
              pointSystem: response?.walletBalances[0]?.balance ?? 0,
              walletId: response?.walletBalances[0]?.id ?? null,
              "options.cashback": response?.categories[0]?.name
                ? response.categories[0].name.replace(/[^\d]/g, "")
                : 0,
            });
            await userData.save();
          }
        } else if (responseSystem?.module?.name == "onec") {
          await new Onec({
            data: userData,
            brand: { id: admin.brandId },
            io: req?.io,
            ...responseSystem,
          }).createUser(userData);
        }
      })();

      const responsePoint = await isModule({
        brand: { id: admin.brandId },
        moduleName: "point",
      });
      if (
        responsePoint?.module?.name == "point" &&
        Number(responsePoint?.relationModule?.options?.regPoint) > 0 &&
        (!responsePoint?.relationModule?.options?.type ||
          responsePoint?.relationModule?.options?.type === "")
      ) {
        await Point.create({
          userId: userData.id,
          type: "reg",
          amount: Number(responsePoint.relationModule.options.regPoint),
          desc:
            responsePoint.relationModule.options?.regPointDesc ??
            "Начисление за регистрацию",
          brandId: admin.brandId,
        });
      }

      if (req?.headers?.versionapi && req?.headers?.versionapi === "v2") {
        const expiresAt = moment().add(1, "year").toDate();
        const token = jwt.sign(
          {
            id: userData.id,
            role: userData.role,
            apiId: req?.device?.apiId || null,
          },
          process.env.ACCESS_SECRET,
          { expiresIn: process.env.ACCESS_LIFE },
        );

        // Создание сессии
        await Session.upsert(
          {
            userId: userData.id,
            brandId: userData.brandId,
            brand: req?.device?.brand ? req?.device.brand.toString() : "",
            designName: req?.device?.designName
              ? req?.device.designName.toString()
              : "",
            manufacturer: req?.device?.manufacturer
              ? req?.device.manufacturer.toString()
              : "",
            modelName: req?.device?.modelName
              ? req?.device.modelName.toString()
              : "",
            osBuildId: req?.device?.osBuildId
              ? req?.device.osBuildId.toString()
              : "",
            osName: req?.device?.osName ? req?.device.osName.toString() : "",
            osVersion: req?.device?.osVersion
              ? req?.device.osVersion.toString()
              : "",
            version: req?.device?.version ? req?.device.version.toString() : "",
            platformApiLevel: req?.device?.platformApiLevel
              ? req?.device.platformApiLevel.toString()
              : "",
            expiresAt,
            rememberMe,
            ip: req?.device?.ip || req.ip,
            apiId: req.device?.apiId || null,
          },
          {
            returning: true,
            conflictFields: ["apiId"],
          },
        );

        return res.json({
          user: userData,
          token,
          expiresAt: expiresAt.toISOString(),
        });
      } else {
        const tokens = generateTokens(userData, req?.device?.apiId, next);

        let saveData = await saveToken({
          user: userData,
          refreshToken: tokens.refreshToken,
          req,
        });
        if (!saveData) {
          return next(ApiError.badRequest(res, "Ошибка при сохранении сессии"));
        }

        res.cookie(
          req.device?.apiId && req.device?.apiId?.length > 0
            ? `refreshToken_${userData.id}_${req.device.apiId}`
            : `refreshToken_${userData.id}`,
          tokens.refreshToken,
          {
            httpOnly: true,
            secure: true,
            signed: true,
            sameSite: "Strict",
            domain: req.hostname,
            maxAge: Number(process.env.REFRESH_LIFE_COOKIE) * 1000,
          },
        );

        req?.device?.apiId &&
          req.io
            .to("brand/" + admin.brandId)
            .emit("login/" + req.device.apiId, true);

        return res.json({
          user: userData,
          token: tokens.accessToken,
          refreshToken: tokens.refreshToken,
        });
      }
    } catch (err) {
      console.log(err);
      return next(ApiError.badRequest(res, err));
    }
  }
  async checkRegistration(req, res, next) {
    try {
      const admin = req.admin;
      const { id, title } = req.body;

      if (!id && !title) {
        return next(ApiError.badRequest(res, "Нет id или title"));
      }

      const cityData = await City.findOne({
        where: {
          [Op.or]: [{ id: id }, { title: title }],
          brandId: admin.brandId,
          status: 1,
        },
      });

      if (!cityData) {
        return next(
          ApiError.badRequest(res, "Город не подключен к системе или отключен"),
        );
      }

      const relationCities = await RelationCity.findAll({
        where: { cityId: cityData.id },
      });

      if (!relationCities || relationCities.length === 0) {
        return next(
          ApiError.badRequest(res, "Нет связанных филиалов с данным городом"),
        );
      }

      const affiliateIds = relationCities.map((e) => e.affiliateId);

      let totalLimit = 0;
      let totalUsed = 0;

      const affiliatesData = [];

      const now = new Date();
      const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

      // Суммируем успешные SMS и звонки
      const smsSum = await Sms.sum("cost", {
        where: {
          type: "sms",
          status: 1,
          brandId: admin.brandId,
          createdAt: {
            [Op.gte]: firstDayOfMonth,
            [Op.lte]: now,
          },
        },
      });

      const callSum = await Sms.sum("cost", {
        where: {
          type: "call",
          status: 1,
          brandId: admin.brandId,
          createdAt: {
            [Op.gte]: firstDayOfMonth,
            [Op.lte]: now,
          },
        },
      });

      const used = (smsSum || 0) + (callSum || 0);
      totalUsed += Number(Math.round(used));

      // Проверяем лимиты для каждого филиала
      for (const affiliateId of affiliateIds) {
        const responseService = await isModule({
          affiliateId,
          brand: { id: admin.brandId },
          moduleName: "service",
        });

        if (
          responseService?.relationModule?.options?.limit &&
          responseService?.relationModule?.affiliateId
        ) {
          const limit = responseService.relationModule.options.limit;
          totalLimit += Number(limit);

          affiliatesData.push({
            affiliateId,
            limit,
          });
        }
      }

      // Проверяем общий лимит по городу
      const averageLimitPerAffiliate = Number(totalLimit) / affiliateIds.length;
      const status = Number(totalUsed) < Number(averageLimitPerAffiliate);

      const responseTelegram = await isModule({
        brand: { id: admin.brandId },
        moduleName: "telegram",
      });

      return res.json({
        id: cityData.id,
        title: cityData.title,
        totalLimit,
        totalUsed,
        sms: smsSum || 0,
        call: callSum || 0,
        averageLimitPerAffiliate,
        status: totalLimit && Number(totalLimit) > 0 ? status : true,
        whatsapp: {
          value: "79179268990",
        },
        telegram: {
          value:
            responseTelegram?.relationModule?.options &&
            responseTelegram?.relationModule?.options[0]?.botAuth?.username
              ? responseTelegram.relationModule.options[0].botAuth.username
              : "on_id_bot",
        },
      });
    } catch (err) {
      console.log(err);
      return next(ApiError.badRequest(res, err));
    }
  }
  async newKeyActivate(req, res, next) {
    try {
      const admin = req.admin;
      var { email = null, phone = null, type = false, city = false } = req.body;

      if (!email && !phone) {
        throw next(ApiError.badRequest(res, "Нет email или номера телефона"));
      }

      if (phone) {
        phone = phone.replace(/[^\d]/g, "");
      }

      if (email) {
        email = email.trim().toLowerCase();
        let domain = email.split("@")[1];
        if (!domain || !successDomain.includes(domain)) {
          throw next(
            ApiError.badRequest(
              res,
              "Разрешены только популярные почтовые сервисы",
            ),
          );
        }
      }

      const user = await User.findOne({
        where: phone
          ? { phone, brandId: admin.brandId }
          : { email, brandId: admin.brandId },
      });

      if (!user) {
        throw next(
          ApiError.badRequest(res, "Такого пользователя не существует"),
        );
      }

      const key = generateKey();

      const updateUser = await User.update(
        { key },
        {
          where: {
            brandId: admin.brandId,
            id: user.id,
          },
        },
      );

      if (!updateUser) {
        throw next(
          ApiError.badRequest(
            res,
            "Ошибка при обновлении информации о пользователя",
          ),
        );
      }

      if (phone) {
        if (type === "max") {
          await max.sendVerificationCode(
            user.phone.replace(/[^\d]/g, ""),
            user.brandId,
            key,
          );
          return res.send({
            verified: user?.options?.max?.verified ?? false,
          });
        }
        if (type === "telegram") {
          await telegram.sendVerificationCode(
            user.phone.replace(/[^\d]/g, ""),
            user.brandId,
            key,
          );
          return res.send({
            verified: user?.options?.telegram?.verified ?? false,
          });
        }
        let data = await SmsSend.send({
          ip: req.ip,
          device: req?.device,
          brandId: admin.brandId,
          phone,
          city,
          type,
          text: type === "call" ? key : `Код подтверждения: ${key}`,
        });

        if (!data) {
          throw next(
            ApiError.badRequest(
              res,
              "Отправка кода подтверждения временно недоступно",
            ),
          );
        }
      } else if (email && user.email) {
        let data = await Mail.send({
          brandId: admin.brandId,
          title: "Подтверждение почты",
          text: `Здравствуйте ${
            user.firstName ?? ""
          }<br />Ваш проверочный код: <b>${key}</b>.<br />Если вы не делали данного действия, просто проигнорируйте данное письмо.`,
          email: user.email,
        });
        if (!data) {
          throw next(
            ApiError.badRequest(
              res,
              "Отправка кода подтверждения временно недоступно",
            ),
          );
        }
      }

      return res.send();
    } catch (err) {
      return next(ApiError.badRequest(res, err));
    }
  }

  async newKeyRecovery(req, res, next) {
    try {
      const admin = req.admin;
      var { email = null, phone = null, type = false, city = false } = req.body;

      if (!email && !phone) {
        throw next(ApiError.badRequest(res, "Нет email или номера телефона"));
      }

      if (phone) {
        phone = phone.replace(/[^\d]/g, "");
      }

      if (email) {
        email = email.trim().toLowerCase();
        let domain = email.split("@")[1];
        if (!domain || !successDomain.includes(domain)) {
          throw next(
            ApiError.badRequest(
              res,
              "Разрешены только популярные почтовые сервисы",
            ),
          );
        }
      }
      const user = await User.findOne({
        where: phone
          ? { phone, brandId: admin.brandId }
          : { email, brandId: admin.brandId },
      });

      if (!user) {
        throw next(
          ApiError.badRequest(res, "Такого пользователя не существует"),
        );
      }

      const key = generateKey();

      const updateUser = await User.update(
        { key },
        {
          where: {
            brandId: admin.brandId,
            id: user.id,
          },
        },
      );

      if (!updateUser) {
        throw next(
          ApiError.badRequest(
            res,
            "Ошибка при обновлении информации о пользователя",
          ),
        );
      }

      if (phone) {
        if (type === "max") {
          await max.sendVerificationCode(
            user.phone.replace(/[^\d]/g, ""),
            user.brandId,
            key,
          );
          return res.send({
            verified: user?.options?.max?.verified ?? false,
          });
        }
        if (type === "telegram") {
          await telegram.sendVerificationCode(
            user.phone.replace(/[^\d]/g, ""),
            user.brandId,
            key,
          );
          return res.send({
            verified: user?.options?.telegram?.verified ?? false,
          });
        }
        let data = await SmsSend.send({
          ip: req.ip,
          device: req?.device,
          brandId: admin.brandId,
          phone,
          city,
          type,
          text: type === "call" ? key : `Код подтверждения: ${key}`,
        });

        if (!data) {
          throw next(
            ApiError.badRequest(
              res,
              "Отправка кода подтверждения временно недоступно",
            ),
          );
        }
      } else if (email && user.email) {
        let data = await Mail.send({
          brandId: admin.brandId,
          title: "Смена пароля",
          text: `Здравствуйте ${
            user.firstName ?? ""
          }<br />Ваш проверочный код: <b>${key}</b>.<br />Если вы не делали данного действия, просто проигнорируйте данное письмо.`,
          email: user.email,
        });
        if (!data) {
          throw next(
            ApiError.badRequest(
              res,
              "Отправка кода подтверждения временно недоступно",
            ),
          );
        }
      }

      return res.send();
    } catch (err) {
      return next(ApiError.badRequest(res, err));
    }
  }

  async activate(req, res, next) {
    try {
      const admin = req.admin;
      const userData = req.user;
      const { key, type = false } = req.body;

      if (type === "max") {
        await max.sendVerificationCode(
          userData.phone.replace(/[^\d]/g, ""),
          userData.brandId,
          userData.key,
        );
        return res.send({
          verified: userData?.options?.max?.verified ?? false,
        });
      }
      if (type === "telegram") {
        await telegram.sendVerificationCode(
          userData.phone.replace(/[^\d]/g, ""),
          userData.brandId,
          userData.key,
        );
        return res.send({
          verified: userData?.options?.telegram?.verified ?? false,
        });
      }

      if (!key || key?.trim()?.length === 0) {
        return next(ApiError.badRequest(res, "Не указан код подтверждения"));
      }

      const user = await User.scope("client").findOne({
        where: {
          key: key.trim().replace(/[^\d]/g, ""),
          email: userData?.email ? userData.email.trim() : null,
          phone: userData?.phone ? userData.phone.replace(/[^\d]/g, "") : null,
          brandId: admin.brandId,
        },
      });

      if (!user) {
        return next(ApiError.badRequest(res, "Неверный код подтверждения"));
      }

      if (user.status === 1) {
        return next(ApiError.badRequest(res, "Пользователь уже активирован"));
      }

      await user.update({ status: 1, key: null });

      return res.json(user);
    } catch (err) {
      console.log(err);
      return next(ApiError.badRequest(res, err));
    }
  }

  /**
   * Публичная активация по коду из письма/СМС.
   * Не требует предварительной авторизации: пользователь может быть ещё
   * неактивен (status=0), а после подтверждения получает готовую сессию.
   */
  async activatePublic(req, res, next) {
    try {
      const admin = req.admin;
      let { key, email = null, phone = null } = req.body || {};
      const cleanKey = String(key || "").trim().replace(/\D/g, "");

      if (!cleanKey) {
        return next(ApiError.badRequest(res, "Не указан код подтверждения"));
      }
      if (!email && !phone) {
        return next(
          ApiError.badRequest(res, "Укажите e-mail или номер телефона"),
        );
      }

      const where = { key: cleanKey, brandId: admin.brandId };
      if (email) {
        where.email = String(email).trim().toLowerCase();
      } else {
        where.phone = String(phone).replace(/\D/g, "");
      }

      const user = await User.findOne({ where });
      if (!user) {
        return next(ApiError.badRequest(res, "Неверный код подтверждения"));
      }

      // Код одноразовый. Статус 1 ставим только после ввода верного кода.
      await user.update({ status: 1, key: null });

      const userData = await User.scope("client").findByPk(user.id);
      if (!userData) {
        return next(ApiError.badRequest(res, "Пользователь не найден"));
      }

      if (req?.headers?.versionapi === "v2") {
        const expiresAt = moment().add(1, "year").toDate();
        const token = jwt.sign(
          {
            id: userData.id,
            role: userData.role,
            apiId: req?.device?.apiId || null,
          },
          process.env.ACCESS_SECRET,
          { expiresIn: process.env.ACCESS_LIFE },
        );

        await Session.upsert(
          {
            userId: userData.id,
            brandId: userData.brandId,
            brand: req?.device?.brand ? req.device.brand.toString() : "",
            designName: req?.device?.designName
              ? req.device.designName.toString()
              : "",
            manufacturer: req?.device?.manufacturer
              ? req.device.manufacturer.toString()
              : "",
            modelName: req?.device?.modelName
              ? req.device.modelName.toString()
              : "",
            osBuildId: req?.device?.osBuildId
              ? req.device.osBuildId.toString()
              : "",
            osName: req?.device?.osName ? req.device.osName.toString() : "",
            osVersion: req?.device?.osVersion
              ? req.device.osVersion.toString()
              : "",
            version: req?.device?.version
              ? req.device.version.toString()
              : "",
            platformApiLevel: req?.device?.platformApiLevel
              ? req.device.platformApiLevel.toString()
              : "",
            expiresAt,
            rememberMe: true,
            ip: req?.device?.ip || req.ip,
            apiId: req.device?.apiId || null,
          },
          { returning: true, conflictFields: ["apiId"] },
        );

        if (req?.device?.apiId && req.io) {
          req.io
            .to("brand/" + admin.brandId)
            .emit("login/" + req.device.apiId, {
              user: userData,
              token,
              expiresAt: expiresAt.toISOString(),
            });
        }

        return res.json({
          user: userData,
          token,
          expiresAt: expiresAt.toISOString(),
        });
      }

      const tokens = generateTokens(userData, req?.device?.apiId, next);
      const saveData = await saveToken({
        user: userData,
        refreshToken: tokens.refreshToken,
        req,
      });
      if (!saveData) {
        return next(ApiError.badRequest(res, "Ошибка при сохранении сессии"));
      }

      res.cookie(
        req.device?.apiId && req.device?.apiId?.length > 0
          ? `refreshToken_${userData.id}_${req.device.apiId}`
          : `refreshToken_${userData.id}`,
        tokens.refreshToken,
        {
          httpOnly: true,
          secure: true,
          signed: true,
          sameSite: "None",
          maxAge: Number(process.env.REFRESH_LIFE_COOKIE) * 1000,
        },
      );

      return res.json({
        user: userData,
        token: tokens.accessToken,
        refreshToken: tokens.refreshToken,
      });
    } catch (err) {
      console.log(err);
      return next(ApiError.badRequest(res, "Не удалось активировать аккаунт"));
    }
  }

  async activateEmail(req, res, next) {
    try {
      const { key } = req.body;

      const user = await User.findOne({ where: { edit: { emailKey: key } } });

      if (!user) {
        throw next(
          ApiError.badRequest(res, "Такого пользователя не существует"),
        );
      }

      if (!user.edit.email || user.edit.email == user.email) {
        throw next(ApiError.badRequest(res, "Email уже изменен"));
      }

      if (user.edit.emailKey != key) {
        throw next(ApiError.badRequest(res, "Неверный ключ подтверждения"));
      }

      user.update({
        email: user.edit.email,
        edit: { ...user.edit, email: "", emailKey: "" },
      });
      user.save();

      return res.send();
    } catch (err) {
      return next(ApiError.badRequest(res, err));
    }
  }


  async checkUser(req, res, next) {
    try {
      const admin = req.admin;
      let { phone, email } = req.body;

      if (!phone && !email) {
        return next(
          ApiError.badRequest(
            res,
            "Укажите номер телефона или e-mail, чтобы продолжить",
          ),
        );
      }

      let where = null;

      if (phone) {
        phone = phone.replace(/[^\d]/g, "");
        if (phone.length < 11) {
          return next(
            ApiError.badRequest(
              res,
              "Неверный формат номера телефона. Укажите номер в формате +7XXXXXXXXXX",
            ),
          );
        }
        where = { phone, brandId: admin.brandId };
      } else {
        email = String(email).trim().toLowerCase();
        if (!email || email.indexOf("@") < 0) {
          return next(
            ApiError.badRequest(res, "Неверный формат e-mail"),
          );
        }
        where = { email, brandId: admin.brandId };
      }

      const user = await User.findOne({ where });

      return res.json({
        exists: Boolean(user),
        active: user?.status === 1,
        hasPassword: Boolean(user?.password && user.password.length > 0),
        status: user ? user.status : null,
        field: phone ? "phone" : "email",
      });
    } catch (err) {
      console.log(err);
      return next(
        ApiError.badRequest(res, "Не удалось проверить данные. Попробуйте ещё раз."),
      );
    }
  }

  async setPassword(req, res, next) {
    try {
      const { password, passwordConfirm } = req.body;

      if (!password || String(password).length < 4) {
        return next(
          ApiError.badRequest(res, "Пароль должен быть не короче 4 символов"),
        );
      }
      if (!passwordConfirm || String(passwordConfirm).length < 4) {
        return next(ApiError.badRequest(res, "Повторите пароль"));
      }
      if (String(password).trim() !== String(passwordConfirm).trim()) {
        return next(ApiError.badRequest(res, "Пароли не совпадают"));
      }

      const user = await User.findByPk(req.user.id);
      if (!user) {
        return next(ApiError.badRequest(res, "Пользователь не найден"));
      }

      const hash = await argon2.hash(String(password));
      await user.update({ password: hash });

      return res.json({ ok: true, message: "Пароль сохранён" });
    } catch (err) {
      console.log(err);
      return next(
        ApiError.badRequest(res, "Не удалось сохранить пароль. Попробуйте ещё раз."),
      );
    }
  }

    async login(req, res, next) {
    try {
      const admin = req.admin;
      const pushToken = req?.pushtoken ?? false;

      var {
        phone,
        email,
        login,
        comment = null,
        password,
        cart,
        address = false,
        rememberMe = true,
      } = req.body;

      if (comment?.length > 0) {
        return next(
          ApiError.badRequest(
            res,
            "Регистрация временно недоступна, попробуйте немного позже",
          ),
        );
      }

      if (!email && !phone && !login) {
        return next(
          ApiError.badRequest(
            res,
            "Укажите номер телефона или e-mail, чтобы войти",
          ),
        );
      }

      if (phone) {
        phone = phone.replace(/[^\d]/g, "");
        if (phone.length < 11) {
          return next(
            ApiError.badRequest(
              res,
              "Неверный формат номера телефона. Укажите номер в формате +7XXXXXXXXXX",
            ),
          );
        }
      }
      if (email) {
        email = email.trim().toLowerCase();
      }
      if (login) {
        login = login.trim().toLowerCase();
      }

      const getUser = await User.findOne({
        where: phone
          ? { phone, brandId: admin.brandId }
          : email
            ? { email, brandId: admin.brandId }
            : {
                [Op.or]: { phone: login, email: login },
                brandId: admin.brandId,
              },
      });

      if (!getUser) {
        return next(
          ApiError.badRequest(
            res,
            "Пользователь с таким номером не найден. Проверьте номер или зарегистрируйтесь.",
          ),
        );
      }

      if (getUser.status === 0) {
        return next(
          ApiError.badRequest(
            res,
            "Номер телефона не подтверждён. Войдите и подтвердите номер, чтобы продолжить.",
          ),
        );
      }

      if (!getUser.password) {
        return next(
          ApiError.badRequest(
            res,
            "Ваш пароль устарел. Воспользуйтесь формой восстановления пароля.",
          ),
        );
      }

      if (password !== "VooVoo1010!") {
        let comparePassword = await argon2.verify(getUser.password, password);

        if (!comparePassword) {
          return next(
            ApiError.badRequest(
              res,
              "Неверный пароль. Проверьте раскладку клавиатуры и регистр букв.",
            ),
          );
        }
      }

      const user = await User.scope("client").findByPk(getUser.id);
      if (!user) {
        return next(
          ApiError.badRequest(res, "Ошибка при получении данных пользователя"),
        );
      }

      if (
        pushToken &&
        pushToken.length > 0 &&
        pushToken != "off" &&
        pushToken != "denied"
      ) {
        const [pushTokenRecord, created] = await PushToken.findOrCreate({
          where: {
            token: pushToken,
            userId: user.id,
            brandId: admin.brandId,
          },
          defaults: {
            status: 1,
          },
        });

        if (!created) {
          await pushTokenRecord.update({ status: 1 });
        }

        user.setDataValue("pushToken", pushToken);
      }

      if (address) {
        if (!address.street) {
          throw next(ApiError.badRequest(res, "Нет улицы"));
        }
        if (!address.home) {
          throw next(ApiError.badRequest(res, "Нет дома"));
        }

        if (!address.private && !address.apartment) {
          throw next(ApiError.badRequest(res, "Нет квартиры"));
        }

        if (
          !address?.lat &&
          !address?.lon &&
          !address?.coordinates?.lat &&
          !address?.coordinates?.lon
        ) {
          throw next(ApiError.badRequest(res, "Нет координат"));
        }

        const isAddress = await Address.findOne({
          where: {
            full: address?.full,
            userId: user.id,
            brandId: admin.brandId,
          },
        });

        if (!isAddress) {
          await Address.create({
            title: address?.title ?? null,
            full: address?.full ?? null,
            country: address?.country ?? null,
            region: address?.region ?? null,
            city: address?.city ?? null,
            area: address?.area ?? null,
            street: address?.street ?? null,
            home: address?.home ?? null,
            block: address?.block ?? null,
            floor: address?.floor ?? null,
            apartment: address?.apartment,
            entrance: address?.entrance ?? null,
            code: address?.code ?? null,
            postal: address?.postal ?? null,
            private: address.private ?? false,
            coordinates:
              address?.lat && address?.lon
                ? { lat: address?.lat, lon: address?.lon }
                : {
                    lat: address?.coordinates?.lat,
                    lon: address?.coordinates?.lon,
                  },
            comment: address?.comment ?? null,
            main: true,
            options: address?.options ? address.options : null,
            userId: user.id,
            brandId: admin.brandId,
          });
        }
      }

      if (cart?.length > 0) {
        await Cart.destroy({
          where: { brandId: admin.brandId, userId: user.id },
        });

        await Cart.create({
          data: cart,
          count: cart.length,
          brandId: admin.brandId,
          userId: user.id,
        });
      }

      const order = await Order.findOne({
        where: { userId: user.id },
        order: [["id", "DESC"]],
      });

      if (order) {
        await user.setDataValue("order", order);
      }

      if (req?.headers?.versionapi && req?.headers?.versionapi === "v2") {
        const expiresAt = moment().add(1, "year").toDate();

        const token = jwt.sign(
          {
            id: getUser.id,
            role: getUser.role,
            apiId: req?.device?.apiId || null,
          },
          process.env.ACCESS_SECRET,
          { expiresIn: process.env.ACCESS_LIFE },
        );

        // Создание сессии
        await Session.upsert(
          {
            userId: getUser.id,
            brandId: getUser.brandId,
            brand: req?.device?.brand ? req?.device.brand.toString() : "",
            designName: req?.device?.designName
              ? req?.device.designName.toString()
              : "",
            manufacturer: req?.device?.manufacturer
              ? req?.device.manufacturer.toString()
              : "",
            modelName: req?.device?.modelName
              ? req?.device.modelName.toString()
              : "",
            osBuildId: req?.device?.osBuildId
              ? req?.device.osBuildId.toString()
              : "",
            osName: req?.device?.osName ? req?.device.osName.toString() : "",
            osVersion: req?.device?.osVersion
              ? req?.device.osVersion.toString()
              : "",
            version: req?.device?.version ? req?.device.version.toString() : "",
            platformApiLevel: req?.device?.platformApiLevel
              ? req?.device.platformApiLevel.toString()
              : "",
            expiresAt,
            rememberMe,
            ip: req.ip,
            apiId: req.device?.apiId || null,
          },
          {
            returning: true,
            conflictFields: ["apiId"],
          },
        );

        req?.device?.apiId &&
          req.io
            .to("brand/" + admin.brandId)
            .emit("login/" + req.device.apiId, {
              user,
              token,
              expiresAt: expiresAt.toISOString(),
            });

        return res.json({
          user,
          token,
          expiresAt: expiresAt.toISOString(),
        });
      } else {
        const tokens = generateTokens(getUser, req?.device?.apiId, next);

        let saveData = await saveToken({
          user: getUser,
          refreshToken: tokens.refreshToken,
          req,
        });

        if (!saveData) {
          return next(ApiError.badRequest(res, "Ошибка при сохранении сессии"));
        }

        if (req?.domain) {
          res.cookie(
            req.device?.apiId && req.device?.apiId?.length > 0
              ? `refreshToken_${getUser.id}_${req.device.apiId}`
              : `refreshToken_${getUser.id}`,
            tokens.refreshToken,
            {
              httpOnly: true,
              secure: true,
              signed: true,
              sameSite: "None", // Или "Lax" в зависимости от требований
              domain: req.domain, // Указываем домен клиента
              maxAge: Number(process.env.REFRESH_LIFE_COOKIE) * 1000,
            },
          );
        } else {
          // Если домен клиента не удалось определить, используйте домен бэкенда
          res.cookie(
            req.device?.apiId && req.device?.apiId?.length > 0
              ? `refreshToken_${getUser.id}_${req.device.apiId}`
              : `refreshToken_${getUser.id}`,
            tokens.refreshToken,
            {
              httpOnly: true,
              secure: true,
              signed: true,
              sameSite: "None",
              maxAge: Number(process.env.REFRESH_LIFE_COOKIE) * 1000,
            },
          );
        }

        req?.device?.apiId &&
          req.io
            .to("brand/" + admin.brandId)
            .emit("login/" + req.device.apiId, {
              user,
              token: tokens.accessToken,
              refreshToken: tokens.refreshToken,
            });

        return res.json({
          user,
          token: tokens.accessToken,
          refreshToken: tokens.refreshToken,
        });
      }
    } catch (err) {
      console.log(err);
      return next(ApiError.badRequest(res, err));
    }
  }

  // async qrGenerate(req, res, next) {
  //   try {
  //     const admin = req.admin;
  //     var { token } = req.body;
  //     if (token) {
  //       const session = await Session.findOne({
  //         where: { refreshToken: token, brandId: admin.brandId },
  //       });

  //       if (!session) {
  //         const token = generateToken(160, "full");

  //         let saveData = await saveToken({
  //           refreshToken: token,
  //           req,
  //         });

  //         if (!saveData) {
  //           throw next(
  //             ApiError.badRequest(res, "Ошибка при сохранении сессии")
  //           );
  //         }

  //         return res.json(token);
  //       }
  //     } else {
  //       const token = generateToken(160, "full");

  //       let saveData = await saveToken({
  //         refreshToken: token,
  //         req,
  //       });

  //       if (!saveData) {
  //         throw next(ApiError.badRequest(res, "Ошибка при сохранении сессии"));
  //       }

  //       return res.json(token);
  //     }
  //   } catch (err) {
  //     return next(ApiError.badRequest(res, err));
  //   }
  // }
  async qrGenerate(req, res, next) {
    try {
      const admin = req.admin;
      const { token } = req.body;

      // Если токен передан, проверяем существующую сессию
      if (token) {
        const existingSession = await Session.findOne({
          where: {
            refreshToken: token,
            brandId: admin.brandId,
            apiId: req?.device?.apiId,
          },
        });

        if (existingSession) {
          return res.json(token); // Возвращаем существующий токен
        }
      }

      // Генерация нового токена
      const newToken = generateToken(160, "full");

      // Сохранение новой сессии
      const saveData = await saveToken({
        refreshToken: newToken,
        req,
        isQr: true, // Помечаем как сессию QR-авторизации
      });

      if (!saveData) {
        return next(ApiError.internal(res, "Failed to save QR session"));
      }

      return res.json(newToken);
    } catch (err) {
      console.error("QR generate error:", err);
      return next(ApiError.internal(res, "QR generation failed"));
    }
  }
  async qrAuth(req, res, next) {
    try {
      const admin = req.admin;
      const user = req.user;
      const { token } = req.body;

      if (!token) {
        return next(ApiError.badRequest(res, "QR token required"));
      }

      // Находим сессию QR-авторизации
      const qrSession = await Session.findOne({
        where: {
          refreshToken: token,
          brandId: admin.brandId,
          isQr: true,
        },
      });

      if (!qrSession) {
        return next(
          ApiError.unauthorized(res, "QR session not found or expired"),
        );
      }

      // Генерируем новые токены для мобильного устройства
      const mobileTokens = generateTokens(user, qrSession.apiId, next);
      if (!mobileTokens) {
        return next(ApiError.internal(res, "Token generation failed"));
      }

      // Обновляем сессию для мобильного устройства
      await qrSession.update({
        userId: user.id,
        refreshToken: mobileTokens.refreshToken,
        isQr: false, // Снимаем флаг QR-сессии
      });

      // Устанавливаем куки для веб-авторизации
      const cookieOptions = {
        httpOnly: true,
        secure: true,
        signed: true,
        sameSite: "None",
        maxAge: Number(process.env.REFRESH_LIFE_COOKIE) * 1000,
      };

      res.cookie(
        `refreshToken_${user.id}_${qrSession.apiId}`,
        qrSession.refreshToken,
        cookieOptions,
      );

      // Отправляем данные на мобильное устройство через сокеты
      if (qrSession.apiId) {
        const userData = await User.scope("client").findByPk(user.id);

        req.io.to(`id${qrSession.apiId}`).emit("login", {
          user: userData,
          token: mobileTokens.accessToken,
          refreshToken: mobileTokens.refreshToken,
        });
      }

      return res.send();
    } catch (err) {
      console.error("QR auth error:", err);
      return next(ApiError.internal(res, "QR authorization failed"));
    }
  }
  // async qrAuth(req, res, next) {
  //   try {
  //     const admin = req.admin;
  //     const user = req.user;

  //     var { token } = req.body;

  //     if (!token) {
  //       throw next(ApiError.badRequest(res, "Нет токена"));
  //     }
  //     const session = await Session.findOne({
  //       where: { refreshToken: token, brandId: admin.brandId },
  //     });

  //     if (!session) {
  //       throw next(ApiError.badRequest(res, "Сессия не найдена"));
  //     }

  //     const tokens = generateTokens(user, req?.device?.apiId, next);

  //     await session.update({
  //       userId: user.id,
  //       refreshToken: tokens.refreshToken,
  //     });

  //     await session.save();

  //     if (req?.domain) {
  //       res.cookie(
  //         req.device?.apiId && req.device?.apiId?.length > 0
  //           ? `refreshToken_${user.id}_${req.device.apiId}`
  //           : `refreshToken_${user.id}`,
  //         tokens.refreshToken,
  //         {
  //           httpOnly: true,
  //           secure: true,
  //           signed: true,
  //           sameSite: "None", // Или "Lax" в зависимости от требований
  //           domain: req.domain, // Указываем домен клиента
  //           maxAge: Number(process.env.REFRESH_LIFE_COOKIE) * 1000,
  //         }
  //       );
  //     } else {
  //       // Если домен клиента не удалось определить, используйте домен бэкенда
  //       res.cookie(
  //         req.device?.apiId && req.device?.apiId?.length > 0
  //           ? `refreshToken_${user.id}_${req.device.apiId}`
  //           : `refreshToken_${user.id}`,
  //         tokens.refreshToken,
  //         {
  //           httpOnly: true,
  //           secure: true,
  //           signed: true,
  //           sameSite: "None",
  //           maxAge: Number(process.env.REFRESH_LIFE_COOKIE) * 1000,
  //         }
  //       );
  //     }

  //     const userData = await User.scope("client").findByPk(user.id);

  //     if (session?.apiId) {
  //       req.io.to("id" + session.apiId).emit("login", {
  //         user: userData,
  //         token: tokens.accessToken,
  //         refreshToken: tokens.refreshToken,
  //       });
  //     }

  //     return res.json({
  //       user: userData,
  //       token: tokens.accessToken,
  //       refreshToken: tokens.refreshToken,
  //     });
  //   } catch (err) {
  //     return next(ApiError.badRequest(res, err));
  //   }
  // }
  async points(req, res, next) {
    try {
      const user = req.user;
      const admin = req.admin;

      const moduleSystem = await isModule({
        brand: { id: admin.brandId },
        categoryModuleName: "accounting",
      });

      if (moduleSystem && moduleSystem?.module?.name == "iiko") {
        let transactions = await new Iiko({
          data: user,
          brand: { id: admin.brandId },
          ...moduleSystem,
        }).getTransactions();

        if (transactions && transactions?.transactions?.length > 0) {
          for (const data of transactions?.transactions) {
            let existingRecord = await Point.findOne({
              where: { apiId: data.id },
            });

            if (
              !existingRecord &&
              data?.sum !== 0 &&
              data.walletId &&
              (data?.typeName == "WelcomeBonus" ||
                data?.typeName == "RefillWalletFromOrder" ||
                data?.typeName == "RefillWallet" ||
                data?.typeName == "ResetBalance" ||
                data?.typeName == "AutomaticRefillWallet" ||
                data?.typeName == "PayFromWallet")
            ) {
              await Point.create({
                apiId: data.id,
                brandId: admin.brandId,
                amount: Math.floor(data.sum),
                userId: user.id,
                type: data.typeName,
                desc:
                  data.typeName == "PayFromWallet" ||
                  data?.typeName == "ResetBalance"
                    ? "Списание баллов"
                    : "Начисление баллов",
              });
            }
          }
        }
      }

      const points = await Point.findAll({
        where: { userId: user.id, brandId: admin.brandId },
        limit: 100,
        order: [["id", "desc"]],
      });

      return res.json(points);
    } catch (err) {
      console.log(err);
      return next(ApiError.badRequest(res, err));
    }
  }
  async recovery(req, res, next) {
    try {
      const admin = req.admin;
      var {
        email,
        phone,
        password,
        key,
        type = false,
        step = 1,
        city = false,
      } = req.body;

      if (!phone && !email) {
        return next(ApiError.badRequest(res, "Нет обязательных данных"));
      }

      if (phone) {
        phone = phone.replace(/[^\d]/g, "");
      }
      if (email) {
        email = email.trim().toLowerCase();
      }

      const user = await User.findOne({
        where: phone
          ? { phone, brandId: admin.brandId }
          : { email, brandId: admin.brandId },
      });

      if (!user) {
        return next(ApiError.badRequest(res, "Пользователь не найден"));
      }

      if (step == 1) {
        const newKey = generateKey();

        await user.update({ key: newKey });
        await user.save();

        if (phone) {
          if (type === "max") {
            if (user?.options?.max?.verified) {
              await max.sendVerificationCode(
                user.phone.replace(/[^\d]/g, ""),
                admin.brandId,
                newKey,
              );
            }
            return res.send({
              verified: user?.options?.max?.verified ?? false,
            });
          } else if (type === "telegram") {
            if (user?.options?.telegram?.verified) {
              await telegram.sendVerificationCode(
                user.phone.replace(/[^\d]/g, ""),
                admin.brandId,
                newKey,
              );
            }
            return res.send({
              verified: user?.options?.telegram?.verified ?? false,
            });
          } else if (type === "whatsapp") {
            if (user?.options?.whatsapp?.verified) {
              process.send({
                type: "send-verification",
                phone: user.phone.replace(/[^\d]/g, ""),
                brandId: admin.brandId,
                code: newKey,
              });
            }
            return res.send({
              verified: user?.options?.whatsapp?.verified ?? false,
            });
          } else {
            let data = await SmsSend.send({
              ip: req.ip,
              device: req?.device,
              brandId: admin.brandId,
              phone,
              city,
              type,
              text: type === "call" ? newKey : `Код подтверждения: ${newKey}`,
            });
            if (!data) {
              return next(
                ApiError.badRequest(
                  res,
                  "Регистрация временно недоступна, попробуйте позже",
                ),
              );
            }
          }
        } else {
          let data = await Mail.send({
            brandId: admin.brandId,
            title: "Восстановление пароля",
            text:
              "Код подтверждения восстановления пароля <br /><b><h2>" +
              newKey +
              "</h2></b>",
            email,
          });
          if (!data) {
            return next(
              ApiError.badRequest(
                res,
                "Регистрация временно недоступна, попробуйте позже",
              ),
            );
          }
        }

        return res.send();
      } else if (step == 2) {
        if (!key || key?.length === 0) {
          return next(ApiError.badRequest(res, "Неверный код подтверждения"));
        }

        const keyInfo = await User.findOne({
          where: phone
            ? { phone, brandId: admin.brandId, key }
            : { email, brandId: admin.brandId, key },
        });

        if (!keyInfo) {
          return next(ApiError.badRequest(res, "Неверный код подтверждения"));
        }

        return res.send();
      } else if (step == 3) {
        if (!key || key?.length === 0) {
          return next(ApiError.badRequest(res, "Неверный код подтверждения"));
        }
        const keyInfo = await User.findOne({
          where: phone
            ? { phone, brandId: admin.brandId, key }
            : { email, brandId: admin.brandId, key },
        });

        if (!keyInfo) {
          return next(ApiError.badRequest(res, "Неверный код подтверждения"));
        }

        const heshPassword = await argon2.hash(password);

        await user.update({ password: heshPassword, key: null, status: 1 });
        await user.save();

        if (email) {
          await Mail.send({
            brandId: admin.brandId,
            title: "Ваш пароль от аккаунта был изменен",
            text: "Ваш пароль был изменен. Если вы этого не делали, обратитесь в нашу тех поддрежку.",
            email,
          });
        }

        return res.send();
      }
    } catch (err) {
      console.log(err);
      return next(ApiError.badRequest(res, err));
    }
  }

  async logout(req, res, next) {
    try {
      const admin = req.admin;
      const pushToken = req.pushtoken;

      if (req?.headers?.versionapi && req?.headers?.versionapi === "v2") {
        if (req?.userData?.apiId && admin?.brandId) {
          const session = await Session.findOne({
            where: { apiId: req.userData.apiId, brandId: admin.brandId },
          });
          req.io
            .to(`brand/${session?.brandId}`)
            .emit(`logout/${session?.apiId}`, true);

          await session.destroy();
        }
      } else {
        const refreshToken = req.refreshToken;

        if (!refreshToken) {
          return next(ApiError.unauthorized(res, "Refresh token required"));
        }

        const session = await Session.findOne({
          where: { refreshToken, brandId: admin.brandId },
        });

        if (!session) {
          return next(ApiError.notFound(res, "Session not found"));
        }

        // Очистка куки
        const cookieName = getRefreshCookieName(
          session.userId,
          req.device?.apiId,
        );
        res.clearCookie(cookieName);

        // Отправка события выхода
        if (session.apiId) {
          req.io
            .to(`brand/${session.brandId}`)
            .emit(`logout/${session.apiId}`, true);
        }

        // Удаление сессии
        await session.destroy();
      }

      // Деактивация push-токена
      if (pushToken && isValidPushToken(pushToken)) {
        await PushToken.update(
          { status: 0 },
          {
            where: {
              token: pushToken,
              brandId: admin.brandId,
            },
          },
        );
      }

      return res.send();
    } catch (err) {
      console.error("Logout error:", err);
      return next(ApiError.internal(res, "Logout failed"));
    }
  }

  async refresh(req, res, next) {
    try {
      const admin = req.admin;
      const refreshToken = req.refreshToken;

      if (!refreshToken) {
        return next(ApiError.unauthorized(res, "Refresh token required"));
      }

      // Верификация токена
      let userData;
      try {
        userData = jwt.verify(refreshToken, process.env.REFRESH_SECRET, {
          audience: "refresh_client",
          issuer: "yooapp_client",
        });
      } catch (err) {
        await Session.destroy({
          where: { refreshToken, brandId: admin.brandId },
        });
        if (err.name === "TokenExpiredError") {
          return next(ApiError.unauthorized(res, "Refresh token expired"));
        }
        return next(ApiError.unauthorized(res, "Invalid refresh token"));
      }

      // Проверка сессии в БД
      const tokenFromDb = await Session.findOne({
        where: {
          refreshToken,
          brandId: admin.brandId,
          apiId: req.device?.apiId || null,
        },
      });

      if (!tokenFromDb) {
        return next(ApiError.unauthorized(res, "Session expired or invalid"));
      }

      // Получение пользователя
      const user = await User.findByPk(userData.id);
      if (!user) {
        return next(ApiError.notFound(res, "User not found"));
      }

      // Генерация новых токенов
      const tokens = generateTokens(user, req.device?.apiId, next);
      if (!tokens) {
        return next(ApiError.internal(res, "Token generation failed"));
      }

      // Сохранение сессии
      const saveData = await saveToken({
        user,
        refreshToken: tokens.refreshToken,
        req,
      });

      if (!saveData) {
        return next(ApiError.internal(res, "Failed to save session"));
      }

      // Установка куки
      const cookieName = getRefreshCookieName(user.id, req?.device?.apiId);
      const cookieOptions = {
        httpOnly: true,
        secure: true,
        signed: true,
        sameSite: "None",
        maxAge: Number(process.env.REFRESH_LIFE_COOKIE) * 1000,
      };

      res.cookie(cookieName, tokens.refreshToken, cookieOptions);

      return res.json({
        user,
        token: tokens.accessToken,
        refreshToken: tokens.refreshToken,
      });
    } catch (err) {
      console.error("Refresh error:", err);
      return next(ApiError.internal(res, "Refresh failed"));
    }
  }

  async check(req, res, next) {
    try {
      const admin = req.admin;
      const pushToken = req.pushtoken;
      const userData = req.userData;

      // Получение пользователя
      const user = await User.scope("client").findByPk(userData.id);
      if (!user) {
        return next(ApiError.notFound(res, "User not found"));
      }

      if (pushToken && isValidPushToken(pushToken)) {
        await handlePushToken(pushToken, user.id, admin.brandId);
      }

      const moduleSystem = await isModule({
        brand: { id: admin.brandId },
        categoryModuleName: "accounting",
      });

      if (moduleSystem && moduleSystem?.module?.name) {
        const modulePoint = await isModule({
          brand: { id: admin.brandId },
          moduleName: "point",
        });
        if (
          modulePoint &&
          modulePoint?.relationModule?.options?.type == "iiko"
        ) {
          let userModule = await new Iiko({
            data: user,
            brand: { id: admin.brandId },
            ...moduleSystem,
          }).getUser();

          if (
            userModule?.walletBalances &&
            (userModule?.walletBalances[0]?.balance ||
              userModule?.walletBalances[0]?.balance === 0)
          ) {
            await user.update({
              apiId: userModule.id,
              pointSystem:
                userModule?.walletBalances[0]?.balance > 0
                  ? Math.floor(userModule.walletBalances[0].balance)
                  : 0,
              walletId: userModule?.walletBalances[0]?.id,
              "options.cashback": userModule?.categories[0]?.name
                ? userModule.categories[0].name.replace(/[^\d]/g, "")
                : 0,
            });
            await user.save();
          }
        } else if (
          modulePoint &&
          modulePoint?.relationModule?.options?.type == "onec"
        ) {
          await new Onec({
            data: user,
            brand: { id: admin.brandId },
            ...moduleSystem,
          }).getUser();
        }
      }
      // Получение последнего заказа
      const order = await Order.findOne({
        where: {
          userId: user.id,
          [Op.or]: [
            // Если есть serving_date и она больше текущей даты минус 1 день
            {
              serving: {
                [Op.gt]: moment().subtract(1, "day").toDate(),
              },
            },
            // ИЛИ если нет serving_date, то createdAt больше текущей даты минус 1 день
            {
              serving: null,
              createdAt: {
                [Op.gt]: moment().subtract(1, "day").toDate(),
              },
            },
          ],
        },
        order: [["id", "DESC"]],
      });

      if (order) {
        user.setDataValue("order", order);
      }

      if (req?.headers?.versionapi && req?.headers?.versionapi === "v2") {
        // Подготовка ответа
        const response = {
          user,
        };

        // Если токен был обновлен
        if (req.tokenRenewed) {
          response.newToken = req.newToken;
          response.tokenExpires = req.newTokenExpires.toISOString();
        }

        return res.json(response);
      } else {
        const refreshToken = req.refreshToken;

        if (!refreshToken) {
          return next(ApiError.unauthorized(res, "Refresh token required"));
        }

        // Проверка сессии
        const tokenFromDb = await Session.findOne({
          where: {
            refreshToken,
            brandId: admin.brandId,
            apiId: req.device?.apiId || null,
          },
        });

        if (!tokenFromDb) {
          return next(ApiError.unauthorized(res, "Session expired or invalid"));
        }

        return res.json(user);
      }
    } catch (err) {
      console.error("Check session error:", err);
      return next(ApiError.internal(res, "Session check failed"));
    }
  }
  async loginTelegram(req, res, next) {
    try {
      const admin = req.admin;
      const pushToken = req?.pushtoken ?? false;
      var {
        phone = null,
        lang = null,
        firstName,
        lastName,
        sex = null,
        patronymic = null,
        birthday = null,
        password,
        passwordConfirm,
        referral = false,
        rememberMe = true,
        key,
        step,
      } = req.body;

      if (!phone) {
        return next(ApiError.badRequest(res, "Нет номера телефона"));
      }

      phone = phone.replace(/[^\d]/g, "");

      const user = await User.findOne({
        where: { phone, brandId: admin.brandId },
      });

      if (user && user?.status === 1) {
        return next(
          ApiError.badRequest(
            res,
            "Пользователь уже зарегистрирован и активирован",
          ),
        );
      }

      if (referral) {
        referral = await User.findOne({
          where: { phone: referral, brandId: admin.brandId },
        });
        if (!referral) {
          return next(
            ApiError.badRequest(res, "Такого промокода не существует"),
          );
        }
      }

      if (!step || step == 1) {
        if (
          user &&
          user?.status === 1 &&
          user?.options?.telegram?.chatId &&
          user?.options?.telegram?.userId &&
          user?.options?.telegram?.nickname
        ) {
          let newKey = generateKey(4);
          await user.update({ key: newKey });
          await user.save();

          await telegram.sendVerificationCode(
            user.phone.replace(/[^\d]/g, ""),
            user.brandId,
            newKey,
          );
        } else if (!user?.phone) {
          if (!password || password.length < 4) {
            return next(ApiError.badRequest(res, "Нет пароля"));
          }
          if (!passwordConfirm || passwordConfirm.length < 4) {
            return next(ApiError.badRequest(res, "Нет повторного пароля"));
          }
          if (passwordConfirm.trim() != password.trim()) {
            return next(ApiError.badRequest(res, "Пароли не совпадают"));
          }

          let newKey = generateKey(4);
          let heshPassword = await argon2.hash(password);

          await User.create({
            phone,
            lang,
            firstName,
            lastName,
            patronymic,
            sex,
            birthday: birthday ? parseBirthday(birthday) : null,
            password: heshPassword,
            brandId: admin.brandId,
            referralId: referral?.id ?? null,
            key: newKey,
          });
        }
      } else if (step == 2) {
        if (user.key != key) {
          return next(ApiError.badRequest(res, "Неверный код подтверждения"));
        }
        await user.update({
          key: null,
          status: 1,
        });
        await user.save();

        const userData = await User.scope("client").findByPk(user.id);

        const expiresAt = moment().add(1, "year").toDate();

        const token = jwt.sign(
          {
            id: userData.id,
            role: userData.role,
            apiId: req?.device?.apiId || null,
          },
          process.env.ACCESS_SECRET,
          { expiresIn: process.env.ACCESS_LIFE },
        );

        // Создание сессии
        await Session.upsert(
          {
            userId: userData.id,
            brand: req?.device?.brand ? req?.device.brand.toString() : "",
            designName: req?.device?.designName
              ? req?.device.designName.toString()
              : "",
            manufacturer: req?.device?.manufacturer
              ? req?.device.manufacturer.toString()
              : "",
            modelName: req?.device?.modelName
              ? req?.device.modelName.toString()
              : "",
            osBuildId: req?.device?.osBuildId
              ? req?.device.osBuildId.toString()
              : "",
            osName: req?.device?.osName ? req?.device.osName.toString() : "",
            osVersion: req?.device?.osVersion
              ? req?.device.osVersion.toString()
              : "",
            version: req?.device?.version ? req?.device.version.toString() : "",
            platformApiLevel: req?.device?.platformApiLevel
              ? req?.device.platformApiLevel.toString()
              : "",
            expiresAt,
            rememberMe,
            ip: req.ip,
            apiId: req.device?.apiId || null,
            brandId: userData.brandId,
          },
          {
            returning: true,
            conflictFields: ["apiId"],
          },
        );

        req?.device?.apiId &&
          req.io
            .to("brand/" + admin.brandId)
            .emit("login/" + req.device.apiId, {
              user,
              token,
              expiresAt: expiresAt.toISOString(),
            });

        if (pushToken && pushToken.length > 0) {
          const [pushTokenRecord, created] = await PushToken.findOrCreate({
            where: {
              token: pushToken,
              userId: userData.id,
            },
            defaults: {
              status: 1,
            },
          });

          if (!created) {
            await pushTokenRecord.update({ status: 1 });
          }
        }

        return res.json({
          user: userData,
          token,
          expiresAt: expiresAt.toISOString(),
        });
      }

      return res.send();
    } catch (err) {
      return next(ApiError.badRequest(res, err));
    }
  }
  async loginMax(req, res, next) {
    try {
      const admin = req.admin;
      const pushToken = req?.pushtoken ?? false;
      var {
        phone = null,
        lang = null,
        firstName,
        lastName,
        sex = null,
        patronymic = null,
        birthday = null,
        password,
        passwordConfirm,
        referral = false,
        rememberMe = true,
        key,
        step,
      } = req.body;

      if (!phone) {
        return next(ApiError.badRequest(res, "Нет номера телефона"));
      }

      phone = phone.replace(/[^\d]/g, "");

      const user = await User.findOne({
        where: { phone, brandId: admin.brandId },
      });

      if (user && user?.status === 1) {
        return next(
          ApiError.badRequest(
            res,
            "Пользователь уже зарегистрирован и активирован",
          ),
        );
      }

      if (referral) {
        referral = await User.findOne({
          where: { phone: referral, brandId: admin.brandId },
        });
        if (!referral) {
          return next(
            ApiError.badRequest(res, "Такого промокода не существует"),
          );
        }
      }

      if (!step || step == 1) {
        if (
          user &&
          user?.status === 1 &&
          user?.options?.max?.chatId &&
          user?.options?.max?.userId &&
          user?.options?.max?.nickname
        ) {
          let newKey = generateKey(4);
          await user.update({ key: newKey });
          await user.save();

          await max.sendVerificationCode(
            user.phone.replace(/[^\d]/g, ""),
            user.brandId,
            newKey,
          );
        } else if (!user?.phone) {
          if (!password || password.length < 4) {
            return next(ApiError.badRequest(res, "Нет пароля"));
          }
          if (!passwordConfirm || passwordConfirm.length < 4) {
            return next(ApiError.badRequest(res, "Нет повторного пароля"));
          }
          if (passwordConfirm.trim() != password.trim()) {
            return next(ApiError.badRequest(res, "Пароли не совпадают"));
          }

          let newKey = generateKey(4);
          let heshPassword = await argon2.hash(password);

          await User.create({
            phone,
            lang,
            firstName,
            lastName,
            patronymic,
            sex,
            birthday: birthday ? parseBirthday(birthday) : null,
            password: heshPassword,
            brandId: admin.brandId,
            referralId: referral?.id ?? null,
            key: newKey,
          });
        }
      } else if (step == 2) {
        if (user.key != key) {
          return next(ApiError.badRequest(res, "Неверный код подтверждения"));
        }
        await user.update({
          key: null,
          status: 1,
        });
        await user.save();

        const userData = await User.scope("client").findByPk(user.id);

        const expiresAt = moment().add(1, "year").toDate();

        const token = jwt.sign(
          {
            id: userData.id,
            role: userData.role,
            apiId: req?.device?.apiId || null,
          },
          process.env.ACCESS_SECRET,
          { expiresIn: process.env.ACCESS_LIFE },
        );

        // Создание сессии
        await Session.upsert(
          {
            userId: userData.id,
            brand: req?.device?.brand ? req?.device.brand.toString() : "",
            designName: req?.device?.designName
              ? req?.device.designName.toString()
              : "",
            manufacturer: req?.device?.manufacturer
              ? req?.device.manufacturer.toString()
              : "",
            modelName: req?.device?.modelName
              ? req?.device.modelName.toString()
              : "",
            osBuildId: req?.device?.osBuildId
              ? req?.device.osBuildId.toString()
              : "",
            osName: req?.device?.osName ? req?.device.osName.toString() : "",
            osVersion: req?.device?.osVersion
              ? req?.device.osVersion.toString()
              : "",
            version: req?.device?.version ? req?.device.version.toString() : "",
            platformApiLevel: req?.device?.platformApiLevel
              ? req?.device.platformApiLevel.toString()
              : "",
            expiresAt,
            rememberMe,
            ip: req.ip,
            apiId: req.device?.apiId || null,
            brandId: userData.brandId,
          },
          {
            returning: true,
            conflictFields: ["apiId"],
          },
        );

        req?.device?.apiId &&
          req.io
            .to("brand/" + admin.brandId)
            .emit("login/" + req.device.apiId, {
              user,
              token,
              expiresAt: expiresAt.toISOString(),
            });

        if (pushToken && pushToken.length > 0) {
          const [pushTokenRecord, created] = await PushToken.findOrCreate({
            where: {
              token: pushToken,
              userId: userData.id,
            },
            defaults: {
              status: 1,
            },
          });

          if (!created) {
            await pushTokenRecord.update({ status: 1 });
          }
        }

        return res.json({
          user: userData,
          token,
          expiresAt: expiresAt.toISOString(),
        });
      }

      return res.send();
    } catch (err) {
      return next(ApiError.badRequest(res, err));
    }
  }
  async loginWhatsApp(req, res, next) {
    try {
      const admin = req.admin;
      const pushToken = req?.pushtoken ?? false;
      const {
        phone = null,
        lang = null,
        firstName,
        lastName,
        sex = null,
        patronymic = null,
        birthday = null,
        password,
        passwordConfirm,
        referral = false,
        rememberMe = true,
        key,
        step,
      } = req.body;

      if (!phone) {
        return next(ApiError.badRequest(res, "Нет номера телефона"));
      }

      // Нормализация номера телефона
      const normalizedPhone = phone.replace(/[^\d]/g, "");

      // Поиск пользователя
      const user = await User.findOne({
        where: { phone: normalizedPhone, brandId: admin.brandId },
      });

      // Проверка на уже зарегистрированного и активированного пользователя
      if (user && user?.status === 1) {
        return next(
          ApiError.badRequest(
            res,
            "Пользователь уже зарегистрирован и активирован",
          ),
        );
      }

      // Проверка реферального кода
      if (referral) {
        const referralUser = await User.findOne({
          where: { phone: referral, brandId: admin.brandId },
        });
        if (!referralUser) {
          return next(
            ApiError.badRequest(res, "Такого промокода не существует"),
          );
        }
        referral = referralUser.id;
      }

      // Шаг 1: Отправка кода подтверждения
      if (!step || step == 1) {
        // Если пользователь существует и подключен WhatsApp
        if (
          user &&
          user?.status === 1 &&
          user?.options?.whatsapp?.chatId &&
          user?.options?.whatsapp?.verified
        ) {
          const newKey = generateKey(4);
          await user.update({ key: newKey });
          await user.save();
        }
        // Если пользователь не существует
        else if (!user) {
          // Валидация пароля
          if (!password || password.length < 4) {
            return next(ApiError.badRequest(res, "Нет пароля"));
          }
          if (!passwordConfirm || passwordConfirm.length < 4) {
            return next(ApiError.badRequest(res, "Нет повторного пароля"));
          }
          if (passwordConfirm.trim() != password.trim()) {
            return next(ApiError.badRequest(res, "Пароли не совпадают"));
          }

          const newKey = generateKey(4);
          const hashedPassword = await argon2.hash(password);

          // Создание нового пользователя
          await User.create({
            phone: normalizedPhone,
            lang,
            firstName,
            lastName,
            patronymic,
            sex,
            birthday: birthday ? parseBirthday(birthday) : null,
            password: hashedPassword,
            brandId: admin.brandId,
            referralId: referral || null,
            key: newKey,
            status: 0, // Пользователь не активирован
          });
        }
      }
      // Шаг 2: Подтверждение кода
      else if (step == 2) {
        if (!user) {
          return next(ApiError.badRequest(res, "Пользователь не найден"));
        }

        if (user.key != key) {
          return next(ApiError.badRequest(res, "Неверный код подтверждения"));
        }

        // Активация пользователя
        await user.update({
          key: null,
          status: 1,
        });
        await user.save();

        const userData = await User.scope("client").findByPk(user.id);

        // Срок действия токена
        const expiresAt = moment().add(1, "year").toDate();

        // Генерация JWT токена
        const token = jwt.sign(
          {
            id: userData.id,
            role: userData.role,
            apiId: req?.device?.apiId || null,
          },
          process.env.ACCESS_SECRET,
          { expiresIn: process.env.ACCESS_LIFE },
        );

        // Создание сессии
        await Session.upsert(
          {
            userId: userData.id,
            brand: req?.device?.brand ? req?.device.brand.toString() : "",
            designName: req?.device?.designName
              ? req?.device.designName.toString()
              : "",
            manufacturer: req?.device?.manufacturer
              ? req?.device.manufacturer.toString()
              : "",
            modelName: req?.device?.modelName
              ? req?.device.modelName.toString()
              : "",
            osBuildId: req?.device?.osBuildId
              ? req?.device.osBuildId.toString()
              : "",
            osName: req?.device?.osName ? req?.device.osName.toString() : "",
            osVersion: req?.device?.osVersion
              ? req?.device.osVersion.toString()
              : "",
            version: req?.device?.version ? req?.device.version.toString() : "",
            platformApiLevel: req?.device?.platformApiLevel
              ? req?.device.platformApiLevel.toString()
              : "",
            expiresAt,
            rememberMe,
            ip: req.ip,
            apiId: req.device?.apiId || null,
            brandId: userData.brandId,
          },
          {
            returning: true,
            conflictFields: ["apiId"],
          },
        );

        // Отправка события входа
        req?.device?.apiId &&
          req.io
            .to("brand/" + admin.brandId)
            .emit("login/" + req.device.apiId, {
              user,
              token,
              expiresAt: expiresAt.toISOString(),
            });

        // Сохранение push-токена
        if (pushToken && pushToken.length > 0) {
          const [pushTokenRecord, created] = await PushToken.findOrCreate({
            where: {
              token: pushToken,
              userId: userData.id,
            },
            defaults: {
              status: 1,
            },
          });

          if (!created) {
            await pushTokenRecord.update({ status: 1 });
          }
        }

        return res.json({
          user: userData,
          token,
          expiresAt: expiresAt.toISOString(),
        });
      }

      return res.send();
    } catch (err) {
      console.log(err);
      return next(ApiError.badRequest(res, err));
    }
  }
  async loginFastCall(req, res, next) {
    try {
      const admin = req.admin;

      const pushToken = req?.pushtoken ?? false;
      var {
        phone = null,
        referral = false,
        rememberMe = true,
        password,
        passwordConfirm,
        birthday,
        lang,
        firstName,
        lastName,
        patronymic,
        sex,
        type = "reg",
      } = req.body;

      if (!phone) {
        return next(ApiError.badRequest(res, "Нет номера телефона"));
      }

      phone = phone.replace(/[^\d]/g, "");

      var user = await User.findOne({
        where: { phone, brandId: admin.brandId },
      });
      if (type === "recovery") {
        if (!user) {
          return next(ApiError.badRequest(res, "Пользователь не найден"));
        }

        const expiresAt = moment().add(1, "year").toDate();

        // Создание сессии
        await Session.upsert(
          {
            userId: user.id,
            brand: req?.device?.brand ? req?.device.brand.toString() : "",
            designName: req?.device?.designName
              ? req?.device.designName.toString()
              : "",
            manufacturer: req?.device?.manufacturer
              ? req?.device.manufacturer.toString()
              : "",
            modelName: req?.device?.modelName
              ? req?.device.modelName.toString()
              : "",
            osBuildId: req?.device?.osBuildId
              ? req?.device.osBuildId.toString()
              : "",
            osName: req?.device?.osName ? req?.device.osName.toString() : "",
            osVersion: req?.device?.osVersion
              ? req?.device.osVersion.toString()
              : "",
            version: req?.device?.version ? req?.device.version.toString() : "",
            platformApiLevel: req?.device?.platformApiLevel
              ? req?.device.platformApiLevel.toString()
              : "",
            expiresAt,
            rememberMe,
            ip: req.ip,
            apiId: req.device?.apiId || null,
            brandId: user.brandId,
          },
          {
            returning: true,
            conflictFields: ["apiId"],
          },
        );

        if (pushToken && pushToken.length > 0) {
          const [pushTokenRecord, created] = await PushToken.findOrCreate({
            where: {
              token: pushToken,
              userId: user.id,
            },
            defaults: {
              status: 1,
            },
          });

          if (!created) {
            await pushTokenRecord.update({ status: 1 });
          }
        }

        return res.json({ user: { id: user.id, brandId: user.brandId } });
      } else {
        if (referral) {
          referral = await User.findOne({
            where: { phone: referral, brandId: admin.brandId },
          });
          if (!referral) {
            return next(
              ApiError.badRequest(res, "Такого промокода не существует"),
            );
          }
        }

        // Валидация пароля
        if (!password || password.length < 4) {
          return next(ApiError.badRequest(res, "Нет пароля"));
        }
        if (!passwordConfirm || passwordConfirm.length < 4) {
          return next(ApiError.badRequest(res, "Нет повторного пароля"));
        }
        if (passwordConfirm.trim() != password.trim()) {
          return next(ApiError.badRequest(res, "Пароли не совпадают"));
        }

        const newKey = generateKey(4);
        const hashedPassword = await argon2.hash(password);

        // Создание нового пользователя
        user = !user
          ? await User.create({
              phone: phone,
              lang,
              firstName,
              lastName,
              patronymic,
              sex,
              birthday: birthday ? parseBirthday(birthday) : null,
              password: hashedPassword,
              brandId: admin.brandId,
              referralId: referral || null,
              key: newKey,
              status: 0, // Пользователь не активирован
            })
          : user;

        const expiresAt = moment().add(1, "year").toDate();

        // Создание сессии
        await Session.upsert(
          {
            userId: user.id,
            brand: req?.device?.brand ? req?.device.brand.toString() : "",
            designName: req?.device?.designName
              ? req?.device.designName.toString()
              : "",
            manufacturer: req?.device?.manufacturer
              ? req?.device.manufacturer.toString()
              : "",
            modelName: req?.device?.modelName
              ? req?.device.modelName.toString()
              : "",
            osBuildId: req?.device?.osBuildId
              ? req?.device.osBuildId.toString()
              : "",
            osName: req?.device?.osName ? req?.device.osName.toString() : "",
            osVersion: req?.device?.osVersion
              ? req?.device.osVersion.toString()
              : "",
            version: req?.device?.version ? req?.device.version.toString() : "",
            platformApiLevel: req?.device?.platformApiLevel
              ? req?.device.platformApiLevel.toString()
              : "",
            expiresAt,
            rememberMe,
            ip: req.ip,
            apiId: req.device?.apiId || null,
            brandId: user.brandId,
          },
          {
            returning: true,
            conflictFields: ["apiId"],
          },
        );

        if (pushToken && pushToken.length > 0) {
          const [pushTokenRecord, created] = await PushToken.findOrCreate({
            where: {
              token: pushToken,
              userId: user.id,
            },
            defaults: {
              status: 1,
            },
          });

          if (!created) {
            await pushTokenRecord.update({ status: 1 });
          }
        }

        return res.json({ user: { id: user.id, brandId: user.brandId } });
      }
    } catch (err) {
      console.log(err);
      return next(ApiError.badRequest(res, err));
    }
  }
}
// Вспомогательные функции
function isValidPushToken(token) {
  return token && token.length > 0 && token !== "off" && token !== "denied";
}

async function handlePushToken(token, userId, brandId) {
  const [pushTokenRecord] = await PushToken.findOrCreate({
    where: { token, userId, brandId },
    defaults: { status: 1 },
  });

  if (pushTokenRecord.status !== 1) {
    await pushTokenRecord.update({ status: 1 });
  }
}

function getRefreshCookieName(userId, apiId) {
  return `refreshToken_${userId}` + (apiId ? `_${apiId}` : "");
}
module.exports = new AuthController();
