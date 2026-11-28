import type { ComponentProps, ReactNode } from "react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@ui-sdk/react/tooltip";

const HINT_DELAY = 200;

export function Hint({
  label,
  ...trigger
}: ComponentProps<typeof TooltipTrigger> & { label: ReactNode }) {
  return (
    <Tooltip delay={HINT_DELAY}>
      <TooltipTrigger {...trigger} />
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}
