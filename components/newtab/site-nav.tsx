import { type ComponentType, useState } from "react";
import { Check, LayoutDashboard, Menu, Settings } from "lucide-react";
import { openOptions } from "@/lib/open-options";
import { useMediaQuery } from "@/hooks/use-media-query";
import { useEditMode } from "@/components/newtab/edit-mode";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";

interface NavItem {
  label: string;
  hint: string;
  Icon: ComponentType<{ className?: string }>;
  href?: string;
  onClick?: () => void;
}

export function SiteNav() {
  // Below `sm` the icon row eats space the search bar needs, so it folds into
  // a drawer, the same pattern a site would use for a mobile menu.
  const isWide = useMediaQuery("(min-width: 640px)");
  // Arranging the grid only happens on the desktop layout.
  const isDesktop = useMediaQuery("(min-width: 1024px)");
  const { editing, setEditing } = useEditMode();

  const items: NavItem[] = [
    ...(isDesktop
      ? [
          {
            label: editing ? "Done" : "Customize",
            hint: "Add, remove, and rearrange widgets",
            Icon: editing ? Check : LayoutDashboard,
            onClick: () => setEditing(!editing),
          },
        ]
      : []),
    {
      label: "Settings",
      hint: "Bangs, quick links, widgets, WakaTime",
      Icon: Settings,
      onClick: openOptions,
    },
  ];

  return isWide ? <NavRow items={items} /> : <NavDrawer items={items} />;
}

function NavRow({ items }: { items: NavItem[] }) {
  return (
    <nav aria-label="Links" className="flex items-center gap-0.5">
      {items.map(({ label, Icon, href, onClick }) => (
        <Tooltip key={label}>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="icon-sm"
              asChild={!!href}
              onClick={onClick}
              aria-label={label}
            >
              {href ? (
                <a href={href} target="_blank" rel="noopener noreferrer">
                  <Icon className="size-4" />
                </a>
              ) : (
                <Icon className="size-4" />
              )}
            </Button>
          </TooltipTrigger>
          <TooltipContent>{label}</TooltipContent>
        </Tooltip>
      ))}
    </nav>
  );
}

function NavDrawer({ items }: { items: NavItem[] }) {
  const [open, setOpen] = useState(false);

  return (
    <Drawer open={open} onOpenChange={setOpen}>
      <DrawerTrigger asChild>
        <Button variant="ghost" size="icon-sm" aria-label="Open menu">
          <Menu className="size-4" />
        </Button>
      </DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle className="font-display tracking-tight">Menu</DrawerTitle>
          <DrawerDescription>Links and preferences</DrawerDescription>
        </DrawerHeader>
        <nav aria-label="Links" className="grid gap-1 p-3 pb-8">
          {items.map(({ label, hint, Icon, href, onClick }) => {
            const inner = (
              <>
                <Icon className="size-4 shrink-0 text-muted-foreground" />
                <span className="min-w-0 flex-1 text-left">
                  <span className="block truncate text-sm font-medium">
                    {label}
                  </span>
                  <span className="block truncate text-xs text-muted-foreground">
                    {hint}
                  </span>
                </span>
              </>
            );

            return (
              <DrawerClose key={label} asChild>
                <Button
                  variant="ghost"
                  asChild={!!href}
                  onClick={onClick}
                  className="h-auto justify-start gap-3 px-3 py-2.5"
                >
                  {href ? (
                    <a href={href} target="_blank" rel="noopener noreferrer">
                      {inner}
                    </a>
                  ) : (
                    inner
                  )}
                </Button>
              </DrawerClose>
            );
          })}
        </nav>
      </DrawerContent>
    </Drawer>
  );
}
