import { useMemo } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { makeDateFormatter } from '../utils/dates.js';

/** Dates arrive in UTC and are shown in the administrator's timezone. */
export function useFormat() {
  const { timezone } = useAuth();
  return useMemo(() => makeDateFormatter(timezone), [timezone]);
}
