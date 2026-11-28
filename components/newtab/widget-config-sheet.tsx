import { Suspense } from "react";
import { Drawer } from "@ui-sdk/react/drawer";
import { WIDGETS } from "@/lib/widgets";
import { useEditMode } from "@/components/newtab/edit-mode";
import { SidePanel } from "@/components/shared/side-panel";
import { Skeleton } from "@/components/shared/skeleton";

export function WidgetConfigSheet() {
  const { configuring, configure } = useEditMode();
  const def = configuring ? WIDGETS[configuring] : null;
  const Settings = def?.settings;

  return (
    <Drawer
      side="end"
      open={!!configuring}
      onOpenChange={(open) => !open && configure(null)}
    >
      <SidePanel
        className="data-[side=left]:w-[min(28rem,100vw)] data-[side=right]:w-[min(28rem,100vw)]"
        title={def ? `Configure ${def.name}` : "Configure"}
        description="Changes apply immediately and save to this browser."
      >
        <div className="p-4">
          <Suspense fallback={<Skeleton className="h-40" />}>
            {Settings && <Settings />}
          </Suspense>
        </div>
      </SidePanel>
    </Drawer>
  );
}
