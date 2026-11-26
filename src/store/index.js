import { combineReducers, configureStore } from "@reduxjs/toolkit";
import {
  FLUSH,
  PAUSE,
  PERSIST,
  persistReducer,
  persistStore,
  PURGE,
  REGISTER,
  REHYDRATE,
} from "redux-persist";
import { encryptTransform } from "redux-persist-transform-encrypt";
import authSlice from "./reducers/authSlice";
import cartSlice from "./reducers/cartSlice";
import checkoutSlice from "./reducers/checkoutSlice";
import settingsSlice from "./reducers/settingsSlice";
import affiliateSlice from "./reducers/affiliateSlice";
import addressSlice from "./reducers/addressSlice";
import notificationSlice from "./reducers/notificationSlice";
import statusSlice from "./reducers/statusSlice";
import catalogSlice from "./reducers/catalogSlice";

const rootReducer = combineReducers({
  settings: settingsSlice,
  catalog: catalogSlice,
  notification: notificationSlice,
  auth: authSlice,
  cart: cartSlice,
  checkout: checkoutSlice,
  address: addressSlice,
  affiliate: affiliateSlice,
  status: statusSlice,
});

const encryptor = encryptTransform({ secretKey: "yooVooVoo1010!" });

/**
 * На сервере localStorage нет: используем no-op storage, иначе redux-persist
 * пишет предупреждение в лог при каждом SSR-рендере.
 */
const noopStorage = {
  getItem: () => Promise.resolve(null),
  setItem: (_key, value) => Promise.resolve(value),
  removeItem: () => Promise.resolve(),
};

const storage =
  typeof window !== "undefined"
    ? // eslint-disable-next-line global-require
      require("redux-persist/lib/storage").default
    : noopStorage;

const persistConfig = {
  key: "root",
  storage,
  transforms: [encryptor],
};

const persistedReducer = persistReducer(persistConfig, rootReducer);

const createMiddleware = (getDefaultMiddleware) =>
  getDefaultMiddleware({
    serializableCheck: {
      ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
    },
  });

/**
 * Фабрика стора для App Router: на сервере каждый запрос получает
 * изолированный store с preloadedState (конфиг тенанта + данные страницы),
 * иначе состояние протекало бы между запросами.
 */
export const makeStore = (preloadedState) => {
  const store = configureStore({
    reducer: persistedReducer,
    preloadedState,
    middleware: createMiddleware,
  });

  if (typeof window !== "undefined") {
    store.__persistor = persistStore(store);
  }

  return store;
};

let activeStore = null;

/** Провайдер регистрирует store текущего рендера (сервер и клиент). */
export const setActiveStore = (store) => {
  activeStore = store;
  return store;
};

export const getActiveStore = () => activeStore;

/**
 * Легаси-модули (axios-интерсепторы) берут store через default-экспорт.
 * Прокси, чтобы всегда попадать в store активного рендера, а не в глобальный.
 */
const storeProxy = {
  getState: () => activeStore?.getState() ?? {},
  dispatch: (...args) => activeStore?.dispatch(...args),
  subscribe: (...args) => activeStore?.subscribe(...args) ?? (() => {}),
  replaceReducer: (...args) => activeStore?.replaceReducer(...args),
};

export const persistor = typeof window !== "undefined" ? null : null;

export default storeProxy;
