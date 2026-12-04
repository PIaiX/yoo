import api from "./index";
import { apiRoutes } from "../config/api";

/** Публичное меню-расписание (календарь) для виджета. */
export const getCalendar = async (params) => {
  const response = await api.get(apiRoutes.CALENDAR, { params });
  return response?.data;
};

export default { getCalendar };