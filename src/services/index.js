import axios from "axios";
import { apiRoutes, BASE_URL } from "../config/api";
import { languageCode } from "../helpers/all";
import store from "../store";
import { resolveClientProjectName } from "../lib/project";

/**
 * Клиент API. Исполняется и на сервере (при SSR клиентских компонентов),
 * поэтому device-фингерпринт вычисляется лениво и только в браузере.
 * Серверные запросы за публичными данными идут через src/lib/api/server.js —
 * без токенов пользователя и без утечки секретов в клиент.
 */
const api = axios.create({
  baseURL: BASE_URL,
  withCredentials: true,
});

const readDevice = () => {
  if (typeof navigator === "undefined") {
    return {
      brand: "",
      osName: "",
      osVersion: "",
      language: "ru",
      lang: "ru",
      brandId: null,
    };
  }

  let client = null;
  try {
    const { ClientJS } = require("clientjs");
    client = new ClientJS();
  } catch (e) {
    client = null;
  }

  const language = languageCode(navigator.language ?? "ru");

  return {
    brand: client?.getBrowser?.() ?? "",
    osName: client?.getOS?.() ?? "",
    osVersion: client?.getOSVersion?.() ?? "",
    language,
    lang: language,
    brandId: null,
  };
};

export const device = readDevice();

// Обработчик для обновления токена
let isRefreshing = false;
let failedRequests = [];

const processFailedRequests = (error, token = null) => {
  failedRequests.forEach((prom) => {
    if (error) prom.reject(error);
    else prom.resolve(token);
  });
  failedRequests = [];
};

api.interceptors.response.use(
  (response) => {
    if (response.data?.newToken) {
      const { newToken } = response.data;
      store.dispatch({ type: "auth/setToken", payload: newToken });
    }
    return response;
  },
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest?._retry) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedRequests.push({ resolve, reject });
        })
          .then((token) => {
            originalRequest.headers.authorization = `Access ${token}`;
            return api(originalRequest);
          })
          .catch((err) => Promise.reject(err));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const { data } = await api.get(apiRoutes.AUTH_CHECK);

        if (data.newToken) {
          originalRequest.headers.authorization = `Access ${data.newToken}`;
          processFailedRequests(null, data.newToken);
          return api(originalRequest);
        }

        store.dispatch({ type: "auth/setAuth", payload: false });
        store.dispatch({ type: "auth/setUser", payload: false });
        store.dispatch({ type: "auth/setToken", payload: false });
        return Promise.reject(error);
      } catch (err) {
        store.dispatch({ type: "auth/setAuth", payload: false });
        store.dispatch({ type: "auth/setUser", payload: false });
        store.dispatch({ type: "auth/setToken", payload: false });
        processFailedRequests(err);
        return Promise.reject(err);
      } finally {
        isRefreshing = false;
      }
    }

    if (error.response?.status === 403) {
      store.dispatch({ type: "auth/setAuth", payload: false });
      store.dispatch({ type: "auth/setUser", payload: false });
      store.dispatch({ type: "auth/setToken", payload: false });
    }

    return Promise.reject(error);
  }
);

api.interceptors.request.use(
  (config) => {
    const state = store.getState();
    const device = readDevice();

    device.lang = state.auth?.user?.lang ? state.auth?.user?.lang : device.lang;
    device.apiId = state?.settings?.apiId ?? null;
    device.ip = state?.settings?.ip;

    if (state?.settings?.ip) config.headers.ip = state.settings.ip;
    config.headers.versionapi = "v2";
    const projectName = resolveClientProjectName();
    if (projectName) config.headers.projectname = projectName;
    config.headers.device = JSON.stringify(device);
    config.headers.token = state?.settings?.token
      ? `API ${state.settings.token}`
      : false;

    const token = state?.auth?.token ?? false;
    if (token) config.headers.authorization = `Access ${token}`;

    return config;
  },
  (error) => Promise.reject(error)
);

export default api;
