import { createContext, useContext } from "react";
import type { AppCommand, DocumentState } from "../../shared/types/document";

export type DocumentContextValue = {
  state: DocumentState;
  updateContent: (content: string) => void;
  dispatchCommand: (command: AppCommand) => void;
  clearPendingCommand: () => void;
  setBusy: (isBusy: boolean) => void;
  setLastError: (error: string | null) => void;
  confirmSaveAndContinue: () => void;
  confirmDiscardAndContinue: () => void;
  cancelConfirmation: () => void;
};

export const DocumentContext = createContext<DocumentContextValue | null>(null);

export function useDocument() {
  const context = useContext(DocumentContext);

  if (!context) {
    throw new Error("useDocument must be used within a DocumentProvider.");
  }

  return context;
}