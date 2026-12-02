import { createAsyncThunk } from "@reduxjs/toolkit";
import { NotificationManager } from "react-notifications";
import api from ".";
import { apiRoutes } from "../config/api";
import socket from "../config/socket";
import { resetAddresses, updateAddresses } from "../store/reducers/addressSlice";
import { setAuth, setLoadingLogin, setToken, setUser } from "../store/reducers/authSlice";
import { resetCart } from "../store/reducers/cartSlice";
import { resetCheckout } from "../store/reducers/checkoutSlice";

const login = createAsyncThunk("auth/login", async (data, thunkAPI) => {
  thunkAPI.dispatch(setLoadingLogin(true))
  try {
    const response = await api.post(apiRoutes.AUTH_LOGIN, data);

    if (response?.data) {

      thunkAPI.dispatch(setUser(response.data.user))
      thunkAPI.dispatch(setToken(response.data.token))
      thunkAPI.dispatch(updateAddresses(response?.data?.user?.addresses ?? []))

      thunkAPI.dispatch(setAuth(true))

      socket.io.opts.query = { brandId: response.data.user.brandId ?? false, userId: response.data.user.id ?? false }
      socket.connect()
    }

    return response?.data;
  } catch (error) {
    const message =
      typeof error?.response?.data?.error === "string"
        ? error.response.data.error
        : error?.message || "Не удалось войти в аккаунт";
    NotificationManager.error(message);
    return thunkAPI.rejectWithValue({
      message,
      status: error?.response?.status ?? null,
    });
  } finally {
    thunkAPI.dispatch(setLoadingLogin(false))
  }
});

const logout = createAsyncThunk("auth/logout", async (_, thunkAPI) => {
  try {
    socket.disconnect()
    const response = await api.post(apiRoutes.AUTH_LOGOUT).finally(async () => {
      thunkAPI.dispatch(setAuth(false))
      thunkAPI.dispatch(setUser(false))
      thunkAPI.dispatch(setToken(false))
      thunkAPI.dispatch(resetCart())
      thunkAPI.dispatch(resetAddresses())
      thunkAPI.dispatch(resetCheckout())
    });

    return response?.data;
  } catch (error) {
    return thunkAPI.rejectWithValue(error);
  }
});

const checkAuth = async () => {
  const response = await api.post(apiRoutes.AUTH_CHECK)
  if (response && response.status === 200) {
    socket.io.opts.query = { brandId: response.data.user.brandId ?? false, userId: response.data.user.id ?? false }
    socket.connect()
  }
  return response?.data
}
const authRegister = async (params) => {
  const response = await api.post(apiRoutes.AUTH_REGISTRATION, params);
  return response?.data;
};
const checkRegistration = async (data) => {
  const response = await api.post(apiRoutes.AUTH_REGISTRATION_CHECK, data)
  return response?.data
}
const checkUser = async (data) => {
  const response = await api.post(apiRoutes.AUTH_CHECK_USER, data)
  return response?.data
}
const setPassword = async (data) => {
  const response = await api.post(apiRoutes.AUTH_SET_PASSWORD, data)
  return response?.data
}
const authMax = async (data) => {
  const response = await api.post(apiRoutes.AUTH_LOGIN_MAX, data)
  return response?.data
}
const authTelegram = async (data) => {
  const response = await api.post(apiRoutes.AUTH_TELEGRAM, data)
  return response?.data
}
const authFastCall = async (data) => {
  const response = await api.post(apiRoutes.AUTH_FAST_CALL, data)
  return response?.data
}
const authWhatsApp = async (data) => {
  const response = await api.post(apiRoutes.AUTH_WHATSAPP, data)
  return response?.data
}
const authActivate = async (data) => {
  const response = await api.post(apiRoutes.AUTH_ACTIVATE, data);
  return response?.data;
};

const authActivateEmail = async (key) => {
  const response = await api.post(apiRoutes.AUTH_ACTIVATE_EMAIL, { key });
  return response?.data;
};

const authEditPhone = async (data) => {
  const response = await api.post(apiRoutes.AUTH_EDIT_PHONE, data);
  return response?.data;
};

const authEditPassword = async (params) => {
  const response = await api.post(apiRoutes.AUTH_EDIT_PASSWORD, params);
  return response?.data;
};

const authNewKeyActivate = async (params) => {
  const response = await api.post(apiRoutes.AUTH_NEW_KEY_ACTIVATE, params);
  return response?.data;
};

const authPasswordRecovery = async (params) => {
  const response = await api.post(apiRoutes.AUTH_RECOVERY, params);
  return response?.data;
};

const authEditEmail = async (data) => {
  const response = await api.post(apiRoutes.AUTH_EDIT_EMAIL, data);
  return response?.data;
};
const authNewKeyRecovery = async (params) => {
  const data = await api.post(apiRoutes.AUTH_NEW_KEY_RECOVERY, params);
  return data;
};
const authQrGenerate = async (payloads) => {
  const response = await api.post(apiRoutes.AUTH_QR_GENERATE, payloads);
  return response?.data;
};

export {
  authQrGenerate,
  authActivate,
  authActivateEmail,
  authEditEmail,
  authNewKeyActivate,
  authEditPassword,
  authEditPhone,
  authPasswordRecovery,
  authNewKeyRecovery,
  authRegister,
  checkAuth,
  authFastCall,
  login,
  logout,
  authTelegram,
  authMax,
  authWhatsApp,
  checkRegistration,
  checkUser,
  setPassword
};

