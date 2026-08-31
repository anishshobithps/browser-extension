import { HOUR, isFresh, readCache, writeCache } from "./cache";
import { fetchJson } from "./http";

export interface GeoLocation {
  lat: number;
  lon: number;
  city: string;
  country: string;
}

export interface WeatherSnapshot {
  location: GeoLocation;
  tempC: number;
  feelsLikeC: number;
  humidity: number;
  windKph: number;
  isDay: boolean;
  icon: WeatherIcon;
  condition: string;
  aqi?: number;
  pm25?: number;
}

export type WeatherIcon =
  | "clear"
  | "partly"
  | "cloudy"
  | "fog"
  | "drizzle"
  | "rain"
  | "snow"
  | "thunder";

const GEO_KEY = "geo:location";

function getDeviceCoords(): Promise<{ lat: number; lon: number }> {
  return new Promise((resolve, reject) => {
    if (!("geolocation" in navigator)) {
      reject(new Error("geolocation unsupported"));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => resolve({ lat: pos.coords.latitude, lon: pos.coords.longitude }),
      (err) => reject(err),
      { timeout: 8000, maximumAge: 10 * 60 * 1000, enableHighAccuracy: false },
    );
  });
}

async function reverseGeocode(
  lat: number,
  lon: number,
  signal?: AbortSignal,
): Promise<{ city: string; country: string }> {
  try {
    const d = await fetchJson<{
      city?: string;
      locality?: string;
      principalSubdivision?: string;
      countryCode?: string;
    }>(
      `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=en`,
      { signal },
    );
    return {
      city: d.city || d.locality || d.principalSubdivision || "",
      country: d.countryCode || "",
    };
  } catch {
    return { city: "", country: "" };
  }
}

async function ipLocation(signal?: AbortSignal): Promise<GeoLocation> {
  try {
    const d = await fetchJson<{
      success?: boolean;
      latitude: number;
      longitude: number;
      city: string;
      country_code: string;
    }>("https://ipwho.is/", { signal });
    if (d.latitude != null && d.success !== false) {
      return { lat: d.latitude, lon: d.longitude, city: d.city, country: d.country_code };
    }
    throw new Error("ipwho.is empty");
  } catch {
    const d = await fetchJson<{
      latitude: number;
      longitude: number;
      city: string;
      country_code: string;
    }>("https://ipapi.co/json/", { signal });
    return { lat: d.latitude, lon: d.longitude, city: d.city, country: d.country_code };
  }
}

async function resolveLocation(signal?: AbortSignal): Promise<GeoLocation> {
  const cached = readCache<GeoLocation>(GEO_KEY);
  if (isFresh(cached, 24 * HOUR)) return cached!.data;

  let location: GeoLocation;
  try {
    const { lat, lon } = await getDeviceCoords();
    const { city, country } = await reverseGeocode(lat, lon, signal);
    location = { lat, lon, city, country };
  } catch {
    location = await ipLocation(signal);
  }
  writeCache(GEO_KEY, location);
  return location;
}

const WMO: Record<number, [string, WeatherIcon]> = {
  0: ["Clear", "clear"],
  1: ["Mainly clear", "partly"],
  2: ["Partly cloudy", "partly"],
  3: ["Overcast", "cloudy"],
  45: ["Fog", "fog"],
  48: ["Rime fog", "fog"],
  51: ["Light drizzle", "drizzle"],
  53: ["Drizzle", "drizzle"],
  55: ["Dense drizzle", "drizzle"],
  56: ["Freezing drizzle", "drizzle"],
  57: ["Freezing drizzle", "drizzle"],
  61: ["Light rain", "rain"],
  63: ["Rain", "rain"],
  65: ["Heavy rain", "rain"],
  66: ["Freezing rain", "rain"],
  67: ["Freezing rain", "rain"],
  71: ["Light snow", "snow"],
  73: ["Snow", "snow"],
  75: ["Heavy snow", "snow"],
  77: ["Snow grains", "snow"],
  80: ["Rain showers", "rain"],
  81: ["Rain showers", "rain"],
  82: ["Violent showers", "rain"],
  85: ["Snow showers", "snow"],
  86: ["Snow showers", "snow"],
  95: ["Thunderstorm", "thunder"],
  96: ["Thunderstorm", "thunder"],
  99: ["Thunderstorm", "thunder"],
};

export async function getWeather(signal?: AbortSignal): Promise<WeatherSnapshot> {
  const location = await resolveLocation(signal);
  const { lat, lon } = location;

  const weather = await fetchJson<{
    current: {
      temperature_2m: number;
      apparent_temperature: number;
      relative_humidity_2m: number;
      wind_speed_10m: number;
      weather_code: number;
      is_day: number;
    };
  }>(
    `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}` +
      `&current=temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code,is_day` +
      `&wind_speed_unit=kmh&timezone=auto`,
    { signal },
  );

  let aqi: number | undefined;
  let pm25: number | undefined;
  try {
    const air = await fetchJson<{ current: { us_aqi: number; pm2_5: number } }>(
      `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat}&longitude=${lon}` +
        `&current=us_aqi,pm2_5&timezone=auto`,
      { signal },
    );
    aqi = Math.round(air.current.us_aqi);
    pm25 = Math.round(air.current.pm2_5);
  } catch {
    aqi = undefined;
  }

  const c = weather.current;
  const [condition, icon] = WMO[c.weather_code] ?? ["—", "cloudy"];

  return {
    location,
    tempC: Math.round(c.temperature_2m),
    feelsLikeC: Math.round(c.apparent_temperature),
    humidity: Math.round(c.relative_humidity_2m),
    windKph: Math.round(c.wind_speed_10m),
    isDay: c.is_day === 1,
    icon,
    condition,
    aqi,
    pm25,
  };
}
