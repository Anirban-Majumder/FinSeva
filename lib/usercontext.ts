import React from 'react';
import { Session } from '@supabase/supabase-js';

// undefined while we find out, null when signed out.
export const SessionContext = React.createContext<Session | null | undefined>(undefined);
