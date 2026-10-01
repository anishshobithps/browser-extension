import type { ComponentType, SVGProps } from "react";
import {
  Cloud,
  CloudDrizzle,
  CloudFog,
  CloudLightning,
  CloudMoon,
  CloudRain,
  CloudSnow,
  CloudSun,
  Moon,
  Sun,
} from "lucide-react";
import type { WeatherIcon } from "@/lib/weather";

type IconType = ComponentType<SVGProps<SVGSVGElement>>;

export function weatherIcon(icon: WeatherIcon, isDay: boolean): IconType {
  switch (icon) {
    case "clear":
      return isDay ? Sun : Moon;
    case "partly":
      return isDay ? CloudSun : CloudMoon;
    case "fog":
      return CloudFog;
    case "drizzle":
      return CloudDrizzle;
    case "rain":
      return CloudRain;
    case "snow":
      return CloudSnow;
    case "thunder":
      return CloudLightning;
    case "cloudy":
    default:
      return Cloud;
  }
}
