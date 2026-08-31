import { useState } from "react";
import {
  ExternalLink,
  Info,
  KeyRound,
  LayoutDashboard,
  LayoutGrid,
  Search,
  Settings2,
} from "lucide-react";
import { openNewTab } from "@/lib/open-newtab";
import { LogoIcon } from "@/components/shared/logo-icon";
import { GeneralSettings } from "@/components/settings/general-settings";
import { WidgetsSettings } from "@/components/settings/widgets-settings";
import { BangsSettings } from "@/components/settings/bangs-settings";
import { QuickLinksSettings } from "@/components/settings/quicklinks-settings";
import { WakatimeSettings } from "@/components/settings/wakatime-settings";
import { AboutSettings } from "@/components/settings/about-settings";
import { Separator } from "@/components/ui/separator";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";

const SECTIONS = [
  { id: "general", label: "General", Icon: Settings2, Panel: GeneralSettings },
  {
    id: "widgets",
    label: "Widgets",
    Icon: LayoutDashboard,
    Panel: WidgetsSettings,
  },
  { id: "bangs", label: "Search Bangs", Icon: Search, Panel: BangsSettings },
  {
    id: "quicklinks",
    label: "Quick Links",
    Icon: LayoutGrid,
    Panel: QuickLinksSettings,
  },
  { id: "wakatime", label: "WakaTime", Icon: KeyRound, Panel: WakatimeSettings },
  { id: "about", label: "About", Icon: Info, Panel: AboutSettings },
] as const;

type SectionId = (typeof SECTIONS)[number]["id"];

function App() {
  const [active, setActive] = useState<SectionId>("general");
  const current = SECTIONS.find((s) => s.id === active) ?? SECTIONS[0];
  const Panel = current.Panel;

  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarHeader>
          <div className="flex items-center gap-2.5 px-2 py-1.5">
            <LogoIcon size={22} />
            <span className="font-display text-sm font-semibold">
              New Tab Settings
            </span>
          </div>
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Preferences</SidebarGroupLabel>
            <SidebarMenu>
              {SECTIONS.map((s) => (
                <SidebarMenuItem key={s.id}>
                  <SidebarMenuButton
                    isActive={active === s.id}
                    onClick={() => setActive(s.id)}
                  >
                    <s.Icon />
                    <span>{s.label}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroup>
          <SidebarGroup className="mt-auto">
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton onClick={openNewTab}>
                  <ExternalLink />
                  <span>Open new tab</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroup>
        </SidebarContent>
      </Sidebar>

      <SidebarInset className="h-svh min-w-0 overflow-hidden">
        <header className="flex h-14 shrink-0 items-center gap-2 border-b bg-background px-3 sm:px-4">
          <SidebarTrigger />
          <Separator orientation="vertical" className="!h-5" />
          <h1 className="truncate font-display text-sm font-semibold">
            {current.label}
          </h1>
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto">
          <div className="px-6 py-8 sm:px-10 sm:py-10">
            <Panel />
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}

export default App;
