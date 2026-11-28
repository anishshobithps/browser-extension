import { useEffect, useState } from "react";
import { isExtension } from "@/lib/extension";
import { hasAccess, requestAccess, watchAccess } from "@/lib/permissions";

export function useHostAccess(origin?: string) {
  const [granted, setGranted] = useState<boolean | null>(() =>
    origin && isExtension() ? null : true,
  );

  useEffect(() => {
    const check = () => void hasAccess(origin).then(setGranted);
    check();
    return watchAccess(check);
  }, [origin]);

  return { granted, request: () => void requestAccess(origin) };
}
