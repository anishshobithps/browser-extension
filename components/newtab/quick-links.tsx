import { LayoutGrid, Settings2 } from "lucide-react";
import { openOptions } from "@/lib/open-options";
import { useSettings } from "@/hooks/use-settings";
import { LinkIcon } from "@/components/shared/link-icons";
import { ScrollFade } from "@/components/newtab/scroll-fade";
import { WidgetCard, WidgetHeader, WidgetBody } from "@/components/newtab/widget-card";
import { Button } from "@/components/ui/button";

export function QuickLinks({ className }: { className?: string }) {
  const { settings } = useSettings();
  const links = settings.quickLinks;

  return (
    <WidgetCard className={className}>
      <WidgetHeader
        icon={<LayoutGrid />}
        title="Quick Links"
        action={
          <Button
            variant="outline"
            size="icon-xs"
            onClick={openOptions}
            aria-label="Edit quick links"
          >
            <Settings2 />
          </Button>
        }
      />
      {/* Column count follows the widget's own width, it is user-resizable. */}
      <WidgetBody className="@container">
        {links.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 py-8 text-center">
            <LayoutGrid className="size-8 text-muted-foreground/40" />
            <div className="space-y-1">
              <p className="font-display text-sm font-semibold tracking-tight">
                No links yet
              </p>
              <p className="text-balance text-xs text-muted-foreground">
                Pin the sites you visit most for one-click access.
              </p>
            </div>
            <Button size="sm" variant="outline" onClick={openOptions}>
              <Settings2 className="size-3.5" /> Add links
            </Button>
          </div>
        ) : (
          <ScrollFade viewportClassName="p-3">
            <div className="grid grid-cols-3 gap-2 @[18rem]:grid-cols-4 @[28rem]:grid-cols-5 @[40rem]:grid-cols-6">
              {links.map((link) => (
                <Button
                  key={link.id}
                  asChild
                  variant="outline"
                  className="group h-auto flex-col gap-1.5 whitespace-normal px-2 py-2.5 font-normal"
                >
                  <a
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={link.label}
                  >
                    <LinkIcon
                      url={link.url}
                      label={link.label}
                      className="size-5 text-foreground/80 transition-colors group-hover:text-brand-text"
                    />
                    <span className="max-w-full truncate text-xs text-muted-foreground group-hover:text-foreground">
                      {link.label}
                    </span>
                  </a>
                </Button>
              ))}
            </div>
          </ScrollFade>
        )}
      </WidgetBody>
    </WidgetCard>
  );
}
