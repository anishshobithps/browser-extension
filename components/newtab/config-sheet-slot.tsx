import { lazy, Suspense, useState } from "react";
import { useEditMode } from "@/components/newtab/edit-mode";

const WidgetConfigSheet = lazy(() =>
  import("@/components/newtab/widget-config-sheet").then((m) => ({
    default: m.WidgetConfigSheet,
  })),
);

export function ConfigSheetSlot() {
  const { configuring } = useEditMode();
  const [used, setUsed] = useState(false);
  if (configuring && !used) setUsed(true);
  if (!used) return null;
  return (
    <Suspense fallback={null}>
      <WidgetConfigSheet />
    </Suspense>
  );
}
