import type { ComponentType, SVGProps } from "react";
import { SiDevdotto, SiLobsters, SiYcombinator } from "react-icons/si";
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
import type { SourceId } from "@/lib/news";
import type { WeatherIcon } from "@/lib/weather";

type IconType = ComponentType<SVGProps<SVGSVGElement>>;

export const SOURCE_ICON: Record<SourceId, IconType> = {
  hackernews: SiYcombinator,
  devto: SiDevdotto,
  lobsters: SiLobsters,
};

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
