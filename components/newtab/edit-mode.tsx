import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import type { WidgetType } from "@/lib/widgets";

/**
 * Dashboard-wide interaction state that a button in the top bar (the entry
 * point) and the grid, a widget, or a settings row (the consumers) all need
 * to share, so it lives in context rather than being threaded through props.
 */
interface EditMode {
  /** Whether the dashboard is in "arrange" mode. */
  editing: boolean;
  setEditing: (editing: boolean) => void;
  toggle: () => void;
  /** The widget whose configure sheet is open, or null. Independent of
   *  `editing` — a widget's own "Connect WakaTime" CTA opens this on the
   *  plain, non-customizing dashboard too. */
  configuring: WidgetType | null;
  configure: (type: WidgetType | null) => void;
  /** Posts a message to the page's polite live region — for a change a
   *  sighted user sees happen (a widget moving, a reset) that a
   *  screen-reader user would otherwise never be told about. */
  announce: (message: string) => void;
}

const EditModeContext = createContext<EditMode | null>(null);

const noop: EditMode = {
  editing: false,
  setEditing: () => {},
  toggle: () => {},
  configuring: null,
  configure: () => {},
  announce: () => {},
};

export function EditModeProvider({
  children,
  onAnnounce,
}: {
  children: ReactNode;
  /** Receives every `announce()` call. App.tsx wires this to the page's own
   *  live region, so this provider stays announcement-mechanism-agnostic. */
  onAnnounce?: (message: string) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [configuring, setConfiguring] = useState<WidgetType | null>(null);

  const value = useMemo<EditMode>(
    () => ({
      editing,
      setEditing,
      toggle: () => setEditing((e) => !e),
      configuring,
      configure: setConfiguring,
      announce: (message: string) => onAnnounce?.(message),
    }),
    [editing, configuring, onAnnounce],
  );

  return (
    <EditModeContext.Provider value={value}>{children}</EditModeContext.Provider>
  );
}

export function useEditMode(): EditMode {
  return useContext(EditModeContext) ?? noop;
}
