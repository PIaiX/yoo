import axios from "axios";
import { DADATA_URL_STREET, DADATA_TOKEN } from "../config/api";

// Проверка, лежит ли точка [lon, lat] внутри полигона [[lon, lat], ...]
const isPointInPolygon = (point, polygon) => {
  const x = point[0];
  const y = point[1];
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const xi = polygon[i][0],
      yi = polygon[i][1];
    const xj = polygon[j][0],
      yj = polygon[j][1];
    const intersect =
      yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
};

// Фильтруем подсказки DaData по зонам доставки
const filterSuggestionsByZones = (suggestions, zones) => {
  if (!zones?.length) return suggestions;
  return suggestions.filter((suggestion) => {
    const lat = parseFloat(suggestion.data?.geo_lat);
    const lon = parseFloat(suggestion.data?.geo_lon);
    // Если координат нет — оставляем (например, подсказка уровня населённого пункта)
    if (isNaN(lat) || isNaN(lon)) return true;
    return zones.some((zone) => {
      const polygon = zone.data;
      if (!polygon?.length) return false;
      return isPointInPolygon([lon, lat], polygon);
    });
  });
};

const getDadataStreets = async ({
  query,
  city,
  locations,
  token,
  count = 20,
}) => {
  let locationsData = locations || [];
  if (city && city.length > 0) {
    city.forEach((e) => locationsData.push({ city: e.toLowerCase() }));
  }

  return await axios.post(
    DADATA_URL_STREET,
    JSON.stringify({
      query,
      locations: locationsData,
      count,
      from_bound: { value: "city" },
      to_bound: { value: "house" },
      restrict_value: locationsData.length > 0,
    }),
    {
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        Authorization: "Token " + (token ?? DADATA_TOKEN),
      },
    },
  );
};

export { getDadataStreets, filterSuggestionsByZones, isPointInPolygon };
