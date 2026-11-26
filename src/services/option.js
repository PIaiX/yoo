import api from ".";
import { apiRoutes } from "../config/api";
import { resolveClientProjectName } from "../lib/project";

/**
 * Конфиг тенанта. projectName обязателен: бэкенд определяет модуль по домену.
 * В браузере берём текущий hostname (в dev — значение из env).
 */
const getOptions = async () => {
  const projectName = resolveClientProjectName();
  const response = await api.get(apiRoutes.OPTIONS, {
    params: projectName ? { projectName } : undefined,
  });
  return response?.data;
};

export { getOptions };
