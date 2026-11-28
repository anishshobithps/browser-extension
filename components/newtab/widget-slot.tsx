import { Suspense } from "react";
import { WIDGETS, type WidgetType } from "@/lib/widgets";
import { Skeleton } from "@/components/shared/skeleton";

export function WidgetSlot({ type }: { type: WidgetType }) {
  const Widget = WIDGETS[type].component;
  return (
    <Suspense fallback={<Skeleton className="h-full rounded-xl" />}>
      <Widget className="h-full" />
    </Suspense>
  );
}
