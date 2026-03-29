import { useEffect } from "react";
import { listen, type UnlistenFn } from "@tauri-apps/api/event";
import type {
  AppCommand,
  AppCommandEventPayload,
} from "../../shared/types/document";
import { canUseTauriWindowApi } from "../../shared/utils/tauriRuntime";

const COMMAND_EVENT_NAME = "babu://command";

type UseTauriCommandEventsOptions = {
  onCommand: (command: AppCommand) => void;
};

export function useTauriCommandEvents({
  onCommand,
}: UseTauriCommandEventsOptions) {
  useEffect(() => {
    if (!canUseTauriWindowApi()) {
      return;
    }

    let disposed = false;
    let unlisten: UnlistenFn | null = null;

    void listen<AppCommandEventPayload>(COMMAND_EVENT_NAME, (event) => {
      onCommand(event.payload.command);
    })
      .then((cleanup) => {
        if (disposed) {
          void cleanup();
          return;
        }

        unlisten = cleanup;
      })
      .catch(() => {
        // Ignore browser-only runs and temporary event bridge failures.
      });

    return () => {
      disposed = true;

      if (unlisten) {
        void unlisten();
      }
    };
  }, [onCommand]);
}