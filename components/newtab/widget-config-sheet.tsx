import { Drawer } from "@ui-sdk/react/drawer";
import { WIDGETS } from "@/lib/widgets";
import { useEditMode } from "@/components/newtab/edit-mode";
import { SidePanel } from "@/components/shared/side-panel";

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
        <div className="p-4">{Settings && <Settings />}</div>
      </SidePanel>
    </Drawer>
  );
}
