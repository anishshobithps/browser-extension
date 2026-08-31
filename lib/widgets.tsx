import type { ComponentType } from "react";
import { Activity, LayoutGrid, ListTodo, Newspaper } from "lucide-react";
import { SiGithub } from "react-icons/si";
import { NewsPanel } from "@/components/newtab/news-panel";
import { WakatimeWidget } from "@/components/newtab/wakatime-widget";
import { QuickLinks } from "@/components/newtab/quick-links";
import { GithubTrending } from "@/components/newtab/github-trending";
import { TodoWidget } from "@/components/newtab/todo-widget";

/**
 * The catalog of widgets a user can place on their new tab. Adding a widget to
 * the dashboard is just adding an entry here, the settings UI, the add-widget
 * sheet, and the grid all read from this one registry.
 */

export type WidgetType = "news" | "wakatime" | "quicklinks" | "github" | "todo";

export interface WidgetDef {
  type: WidgetType;
  name: string;
  description: string;
  icon: ComponentType<{ className?: string }>;
  component: ComponentType<{ className?: string }>;
  /** Grid geometry used when the widget is added from the catalog. */
  default: { w: number; h: number; minW: number; minH: number };
}

export const WIDGETS: Record<WidgetType, WidgetDef> = {
  news: {
    type: "news",
    name: "News",
    description: "Hacker News, DEV, and Lobsters in one tabbed feed.",
    icon: Newspaper,
    component: NewsPanel,
    default: { w: 4, h: 16, minW: 3, minH: 6 },
  },
  wakatime: {
    type: "wakatime",
    name: "WakaTime",
    description: "Your coding activity for the last 7 days.",
    icon: Activity,
    component: WakatimeWidget,
    default: { w: 3, h: 7, minW: 3, minH: 5 },
  },
  quicklinks: {
    type: "quicklinks",
    name: "Quick Links",
    description: "A grid of shortcuts to the sites you use most.",
    icon: LayoutGrid,
    component: QuickLinks,
    default: { w: 3, h: 9, minW: 3, minH: 4 },
  },
  github: {
    type: "github",
    name: "GitHub Trending",
    description: "The most-starred repositories this week.",
    icon: SiGithub,
    component: GithubTrending,
    default: { w: 5, h: 9, minW: 3, minH: 5 },
  },
  todo: {
    type: "todo",
    name: "Tasks",
    description: "A lightweight to-do list, saved in this browser.",
    icon: ListTodo,
    component: TodoWidget,
    default: { w: 5, h: 7, minW: 3, minH: 4 },
  },
};

export const WIDGET_TYPES = Object.keys(WIDGETS) as WidgetType[];

export function isWidgetType(value: string): value is WidgetType {
  return value in WIDGETS;
}
