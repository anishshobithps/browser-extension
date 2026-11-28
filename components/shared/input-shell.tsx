import type { ComponentProps } from "react";
import { InputGroup } from "@ui-sdk/react/input";
import { cn } from "@/lib/cn";

export function InputShell({
  className,
  ...props
}: ComponentProps<typeof InputGroup>) {
  return (
    <InputGroup
      className={cn(
        "h-9 w-full min-w-0 items-center gap-2 rounded-md border border-input px-3 text-muted-foreground focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/50 [&_[data-slot=input]]:focus-visible:outline-none [&>svg]:size-4 [&>svg]:shrink-0",
        className,
      )}
      {...props}
    />
  );
}
