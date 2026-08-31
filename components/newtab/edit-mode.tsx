import { createContext, useContext, useMemo, useState, type ReactNode } from "react";

/**
 * Whether the dashboard is in "arrange" mode. Lives in context because the entry
 * point (a button in the top bar) and the consumer (the grid) are siblings.
 */
interface EditMode {
  editing: boolean;
  setEditing: (editing: boolean) => void;
  toggle: () => void;
}

const EditModeContext = createContext<EditMode | null>(null);

export function EditModeProvider({ children }: { children: ReactNode }) {
  const [editing, setEditing] = useState(false);
  const value = useMemo<EditMode>(
    () => ({ editing, setEditing, toggle: () => setEditing((e) => !e) }),
    [editing],
  );
  return <EditModeContext.Provider value={value}>{children}</EditModeContext.Provider>;
}

export function useEditMode(): EditMode {
  return (
    useContext(EditModeContext) ?? {
      editing: false,
      setEditing: () => {},
      toggle: () => {},
    }
  );
}
