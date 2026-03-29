import type { PropsWithChildren } from "react";
import { useEffect, useMemo, useReducer } from "react";
import { getCurrentWindow } from "@tauri-apps/api/window";
import type { AppCommand } from "../../shared/types/document";
import { canUseTauriWindowApi } from "../../shared/utils/tauriRuntime";
import {
  createInitialDocumentState,
  documentReducer,
  getDocumentWindowTitle,
} from "./documentReducer";
import {
  createUntitledDocument,
  openMarkdownFile,
  saveDocument,
  saveDocumentAs,
} from "./fileService";
import { DocumentContext } from "./useDocument";

const COMMANDS_REQUIRING_CONFIRMATION = new Set<AppCommand>([
  "file:new",
  "file:open",
  "app:close-requested",
]);

function getErrorMessage(error: unknown) {
  if (error instanceof Error) {
    return error.message;
  }

  return "Ocorreu um erro inesperado ao executar o comando de arquivo.";
}

function requiresDirtyConfirmation(command: AppCommand) {
  return COMMANDS_REQUIRING_CONFIRMATION.has(command);
}

export function DocumentProvider({ children }: PropsWithChildren) {
  const [state, dispatch] = useReducer(
    documentReducer,
    undefined,
    createInitialDocumentState,
  );

  useEffect(() => {
    const nextTitle = getDocumentWindowTitle(state);
    document.title = nextTitle;

    if (!canUseTauriWindowApi()) {
      return;
    }

    void getCurrentWindow().setTitle(nextTitle).catch(() => {
      // Ignore browser-only runs where the Tauri window runtime is unavailable.
    });
  }, [state]);

  useEffect(() => {
    if (!state.pendingCommand) {
      return;
    }

    const command = state.pendingCommand;
    const confirmationCommand = state.confirmationCommand;
    const snapshot = {
      filePath: state.filePath,
      displayName: state.displayName,
      content: state.content,
    };

    async function runCommand(pendingCommand: AppCommand) {
      dispatch({ type: "document/setBusy", isBusy: true });

      try {
        switch (pendingCommand) {
          case "file:new": {
            dispatch({
              type: "document/loadDocument",
              document: createUntitledDocument(),
            });
            break;
          }
          case "file:open": {
            const openedDocument = await openMarkdownFile();

            if (openedDocument) {
              dispatch({ type: "document/loadDocument", document: openedDocument });
            }
            break;
          }
          case "file:save": {
            const savedDocument = snapshot.filePath
              ? await saveDocument(snapshot)
              : await saveDocumentAs(snapshot);

            if (savedDocument) {
              dispatch({ type: "document/markSaved", ...savedDocument });

              if (confirmationCommand) {
                dispatch({ type: "document/closeConfirmation" });
                dispatch({
                  type: "document/requestCommand",
                  command: confirmationCommand,
                });
              }
            }
            break;
          }
          case "file:saveAs": {
            const savedDocument = await saveDocumentAs(snapshot);

            if (savedDocument) {
              dispatch({ type: "document/markSaved", ...savedDocument });
            }
            break;
          }
          case "app:close-requested": {
            if (canUseTauriWindowApi()) {
              await getCurrentWindow().destroy();
            } else {
              window.close();
            }
            break;
          }
          default:
            break;
        }
      } catch (error) {
        dispatch({ type: "document/setError", error: getErrorMessage(error) });
      } finally {
        dispatch({ type: "document/setBusy", isBusy: false });
        dispatch({ type: "document/clearPendingCommand", command: pendingCommand });
      }
    }

    void runCommand(command);
  }, [
    state.pendingCommand,
    state.confirmationCommand,
    state.filePath,
    state.displayName,
    state.content,
  ]);

  const value = useMemo(
    () => ({
      state,
      updateContent(content: string) {
        dispatch({ type: "document/updateContent", content });
      },
      dispatchCommand(command: AppCommand) {
        if (state.isBusy) {
          return;
        }

        if (state.isDirty && requiresDirtyConfirmation(command)) {
          dispatch({ type: "document/openConfirmation", command });
          return;
        }

        dispatch({ type: "document/requestCommand", command });
      },
      clearPendingCommand() {
        dispatch({ type: "document/clearPendingCommand" });
      },
      setBusy(isBusy: boolean) {
        dispatch({ type: "document/setBusy", isBusy });
      },
      setLastError(error: string | null) {
        dispatch({ type: "document/setError", error });
      },
      confirmSaveAndContinue() {
        if (!state.confirmationCommand || state.isBusy) {
          return;
        }

        dispatch({ type: "document/requestCommand", command: "file:save" });
      },
      confirmDiscardAndContinue() {
        if (!state.confirmationCommand || state.isBusy) {
          return;
        }

        const command = state.confirmationCommand;
        dispatch({ type: "document/closeConfirmation" });
        dispatch({ type: "document/requestCommand", command });
      },
      cancelConfirmation() {
        if (state.isBusy) {
          return;
        }

        dispatch({ type: "document/closeConfirmation" });
      },
    }),
    [state],
  );

  return (
    <DocumentContext.Provider value={value}>{children}</DocumentContext.Provider>
  );
}