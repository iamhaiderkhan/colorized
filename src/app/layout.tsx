import type { Metadata } from "next";

import "./globals.css";

import * as React from "react";
import { AppRouterCacheProvider } from "@mui/material-nextjs/v14-appRouter";
import CssBaseline from "@mui/material/CssBaseline";
import { FxThemeProvider } from "@/theme/FxTheme";
import { display, mono, sans } from "@/theme/fonts";
import { ReduxProvider } from "@/redux/redux-provider";
export const metadata: Metadata = {
  title: "Colorized",
  description:
    "Pick a color and build a main, secondary, and tertiary palette with the 60-30-10 rule."
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${sans.variable} ${display.variable} ${mono.variable}`}
    >
      <body className={sans.className}>
        <AppRouterCacheProvider options={{ enableCssLayer: true }}>
          <ReduxProvider>
            <FxThemeProvider>
              <>
                {/* CssBaseline kickstart an elegant, consistent, and simple baseline to build upon. */}
                <CssBaseline />
                {children}
              </>
            </FxThemeProvider>
          </ReduxProvider>
        </AppRouterCacheProvider>
      </body>
    </html>
  );
}
