import type { AppProps } from "next/app";

import { NextUIProvider } from "@nextui-org/system";
import { ThemeProvider as NextThemesProvider } from "next-themes";
import { useRouter } from "next/router";

import { fontSans, fontMono } from "@/config/fonts";
import "@/styles/globals.css";

import React from 'react';
import { supabase } from '@/lib/supabaseClient';
import { Session } from '@supabase/supabase-js';
import { SessionContext } from '@/lib/usercontext';
import { TaxReturnProvider } from '@/lib/taxReturn';

export default function App({ Component, pageProps }: AppProps) {
  
  const [session, setSession] = React.useState<Session | null>();

  React.useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => setSession(session)
    );

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const router = useRouter();

  return (
    <SessionContext.Provider value={session}>
      <NextUIProvider navigate={router.push}>
        <NextThemesProvider>
          <TaxReturnProvider session={session}>
            <Component {...pageProps} />
          </TaxReturnProvider>
        </NextThemesProvider>
      </NextUIProvider>
    </SessionContext.Provider>
  );
}

export const fonts = {
  sans: fontSans.style.fontFamily,
  mono: fontMono.style.fontFamily,
};
