import type { PropsWithChildren } from "react";
import { DocumentProvider } from "../../features/document/DocumentProvider";
import { ThemeProvider } from "../../features/theme/ThemeProvider";

export function AppProviders({ children }: PropsWithChildren) {
  return (
    <ThemeProvider>
      <DocumentProvider>{children}</DocumentProvider>
    </ThemeProvider>
  );
}