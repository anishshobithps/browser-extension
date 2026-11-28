import { ExternalLink, Info, KeyRound, LayoutDashboard, LayoutGrid, Search, Settings2 } from "lucide-react";
import { Button } from "@ui-sdk/react/button";
import { Tabs, TabsList, TabsPanel, TabsTab, TabsTabIcon } from "@ui-sdk/react/tabs";
import { openNewTab } from "@/lib/open-newtab";
import { useMediaQuery } from "@/hooks/use-media-query";
import { LogoIcon } from "@/components/shared/logo-icon";
import { GeneralSettings } from "@/components/settings/general-settings";
import { WidgetsSettings } from "@/components/settings/widgets-settings";
import { BangsSettings } from "@/components/settings/bangs-settings";
import { QuickLinksSettings } from "@/components/settings/quicklinks-settings";
import { WakatimeSettings } from "@/components/settings/wakatime-settings";
import { AboutSettings } from "@/components/settings/about-settings";

const SECTIONS = [
  { id: "general", label: "General", Icon: Settings2, Panel: GeneralSettings },
  { id: "widgets", label: "Widgets", Icon: LayoutDashboard, Panel: WidgetsSettings },
  { id: "bangs", label: "Search Bangs", Icon: Search, Panel: BangsSettings },
  { id: "quicklinks", label: "Quick Links", Icon: LayoutGrid, Panel: QuickLinksSettings },
  { id: "wakatime", label: "WakaTime", Icon: KeyRound, Panel: WakatimeSettings },
  { id: "about", label: "About", Icon: Info, Panel: AboutSettings },
] as const;

function App() {
  const isWide = useMediaQuery("(min-width: 768px)");

  return (
    <Tabs
      defaultValue="general"
      orientation={isWide ? "vertical" : "horizontal"}
      className="h-svh bg-background text-foreground"
    >
      <div className="flex shrink-0 flex-col gap-3 border-border p-3 max-md:border-b md:w-60 md:border-e">
        <div className="flex items-center gap-2.5 px-2 py-1.5">
          <LogoIcon size={22} />
          <h1 className="font-display text-sm font-semibold">New Tab Settings</h1>
        </div>
        <TabsList
          aria-label="Settings"
          className="gap-1 border-0 max-md:overflow-x-auto max-md:overflow-y-hidden max-md:[scrollbar-width:none]"
        >
          {SECTIONS.map(({ id, label, Icon }) => (
            <TabsTab
              key={id}
              value={id}
              className="m-0 h-9 shrink-0 justify-start gap-2 rounded-md border-0 px-2.5 hover:bg-accent data-selected:bg-accent"
            >
              <TabsTabIcon>
                <Icon className="size-4" />
              </TabsTabIcon>
              {label}
            </TabsTab>
          ))}
        </TabsList>
        <Button
          data-variant="ghost"
          onClick={openNewTab}
          className="justify-start px-2.5 md:mt-auto"
        >
          <ExternalLink aria-hidden="true" /> Open new tab
        </Button>
      </div>

      <div className="min-h-0 min-w-0 flex-1 overflow-y-auto">
        {SECTIONS.map(({ id, Panel }) => (
          <TabsPanel key={id} value={id} className="p-0 px-6 py-8 text-sm sm:px-10 sm:py-10">
            <Panel />
          </TabsPanel>
        ))}
      </div>
    </Tabs>
  );
}

export default App;
