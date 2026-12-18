import { createContext, useContext, useEffect, useMemo, useState } from 'react';

/** Media chosen in the library. It follows the administrator to the Publish page. */
const SelectionContext = createContext(null);
export const useSelection = () => useContext(SelectionContext);

const KEY = 'sf-selection';
const restore = () => {
  try {
    return JSON.parse(sessionStorage.getItem(KEY)) || [];
  } catch {
    return [];
  }
};

export function SelectionProvider({ children }) {
  const [ids, setIds] = useState(restore);
  useEffect(() => {
    try {
      sessionStorage.setItem(KEY, JSON.stringify(ids));
    } catch {
      /* private browsing: the selection just will not survive a reload */
    }
  }, [ids]);

  const value = useMemo(
    () => ({
      ids,
      has: (id) => ids.includes(id),
      toggle: (id) => setIds((list) => (list.includes(id) ? list.filter((i) => i !== id) : [...list, id])),
      add: (more) => setIds((list) => [...new Set([...list, ...more])]),
      remove: (gone) => setIds((list) => list.filter((id) => !gone.includes(id))),
      set: setIds,
      clear: () => setIds([]),
    }),
    [ids]
  );
  return <SelectionContext.Provider value={value}>{children}</SelectionContext.Provider>;
}
