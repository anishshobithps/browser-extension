import { lazy, type ComponentType } from "react";
import { Activity, LayoutGrid, ListTodo, Newspaper } from "lucide-react";
import { SiGithub } from "react-icons/si";

const NewsPanel = lazy(() =>
  import("@/components/newtab/news-panel").then((m) => ({ default: m.NewsPanel })),
);
const WakatimeWidget = lazy(() =>
  import("@/components/newtab/wakatime-widget").then((m) => ({ default: m.WakatimeWidget })),
);
const QuickLinks = lazy(() =>
  import("@/components/newtab/quick-links").then((m) => ({ default: m.QuickLinks })),
);
const GithubTrending = lazy(() =>
  import("@/components/newtab/github-trending").then((m) => ({ default: m.GithubTrending })),
);
const TodoWidget = lazy(() =>
  import("@/components/newtab/todo-widget").then((m) => ({ default: m.TodoWidget })),
);
const NewsSourcesConfig = lazy(() =>
  import("@/components/settings/news-sources-config").then((m) => ({
    default: m.NewsSourcesConfig,
  })),
);
const WakatimeConfig = lazy(() =>
  import("@/components/settings/wakatime-config").then((m) => ({ default: m.WakatimeConfig })),
);
const QuickLinksConfig = lazy(() =>
  import("@/components/settings/quicklinks-config").then((m) => ({
    default: m.QuickLinksConfig,
  })),
);

/**
 * The catalog of widgets a user can place on their new tab. Adding a widget
 * to the dashboard is one entry here — the settings UI, the widget picker,
 * and the grid all read from this one registry. A widget only needs a
 * `settings` panel if it has something to configure.
 */

export type WidgetType = "news" | "wakatime" | "quicklinks" | "github" | "todo";

export type WidgetCategory = "news" | "developer" | "productivity";

export interface WidgetSize {
  w: number;
  h: number;
  minW: number;
  minH: number;
  maxW?: number;
  maxH?: number;
}

export interface WidgetDef {
  type: WidgetType;
  name: string;
  description: string;
  category: WidgetCategory;
  icon: ComponentType<{ className?: string }>;
  component: ComponentType<{ className?: string }>;
  /** Grid geometry: the size a widget is added at, and the bounds Customize
   *  mode's resize handle (and keyboard resize) clamps to. */
  size: WidgetSize;
  /** Renders inline in the new-tab configure sheet and in the Widgets
   *  settings row. Omitted for widgets with nothing to configure. */
  settings?: ComponentType;
}

export const WIDGETS: Record<WidgetType, WidgetDef> = {
  news: {
    type: "news",
    name: "News",
    description: "Hacker News, DEV, and Lobsters, merged into one feed.",
    category: "news",
    icon: Newspaper,
    component: NewsPanel,
    size: { w: 6, h: 15, minW: 3, minH: 6 },
    settings: NewsSourcesConfig,
  },
  github: {
    type: "github",
    name: "Trending",
    description: "The most-starred GitHub repositories this week.",
    category: "developer",
    icon: SiGithub,
    component: GithubTrending,
    size: { w: 3, h: 15, minW: 3, minH: 5 },
  },
  wakatime: {
    type: "wakatime",
    name: "WakaTime",
    description: "Your coding activity for the last 7 days.",
    category: "developer",
    icon: Activity,
    component: WakatimeWidget,
    size: { w: 3, h: 5, minW: 3, minH: 5, maxH: 10 },
    settings: WakatimeConfig,
  },
  quicklinks: {
    type: "quicklinks",
    name: "Quick links",
    description: "A grid of shortcuts to the sites you use most.",
    category: "productivity",
    icon: LayoutGrid,
    component: QuickLinks,
    size: { w: 3, h: 5, minW: 3, minH: 4 },
    settings: QuickLinksConfig,
  },
  todo: {
    type: "todo",
    name: "Tasks",
    description: "A lightweight to-do list, saved in this browser.",
    category: "productivity",
    icon: ListTodo,
    component: TodoWidget,
    size: { w: 3, h: 5, minW: 3, minH: 4 },
  },
};

export const WIDGET_TYPES = Object.keys(WIDGETS) as WidgetType[];

export const WIDGET_CATEGORIES: Array<{ id: WidgetCategory; label: string }> = [
  { id: "news", label: "News" },
  { id: "developer", label: "Developer" },
  { id: "productivity", label: "Productivity" },
];

export function isWidgetType(value: string): value is WidgetType {
  return value in WIDGETS;
}
