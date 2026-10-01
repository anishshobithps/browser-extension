import { LayoutGrid, Settings2 } from "lucide-react";
import { useSettings } from "@/hooks/use-settings";
import { useEditMode } from "@/components/newtab/edit-mode";
import { LinkIcon } from "@/components/shared/link-icons";
import { ScrollFade } from "@/components/newtab/scroll-fade";
import { WidgetCard, WidgetBody, WidgetMessage } from "@/components/newtab/widget-card";
import { Button } from "@/components/ui/button";

/** No header chrome — this widget is meant to read as a pure launcher, the
 *  fastest-scanning thing on the dashboard. `Configure` only appears on
 *  hover/focus, but the widget still carries a real (visually-hidden)
 *  heading so it shows up correctly in the page's structure. */
export function QuickLinks({ className }: { className?: string }) {
  const { settings } = useSettings();
  const { configure } = useEditMode();
  const links = settings.quickLinks;

  return (
    <WidgetCard className={className}>
      <WidgetBody className="@container group/quicklinks relative">
        <h2 className="sr-only">Quick links</h2>
        <Button
          type="button"
          variant="outline"
          size="icon-xs"
          onClick={() => configure("quicklinks")}
          aria-label="Configure quick links"
          className="absolute top-2 right-2 z-10 bg-background opacity-0 transition-opacity duration-150 ease-out group-hover/quicklinks:opacity-100 group-focus-within/quicklinks:opacity-100 focus-visible:opacity-100"
        >
          <Settings2 />
        </Button>

        {links.length === 0 ? (
          <WidgetMessage
            icon={<LayoutGrid />}
            title="No links yet"
            description="Pin the sites you visit most for one-click access."
            action={
              <Button size="sm" variant="outline" onClick={() => configure("quicklinks")}>
                <Settings2 className="size-3.5" /> Add links
              </Button>
            }
          />
        ) : (
          <ScrollFade viewportClassName="p-3 pt-10">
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
                      className="size-5 text-foreground/80 transition-colors duration-150 ease-out group-hover:text-brand-text"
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
