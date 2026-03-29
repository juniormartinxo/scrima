import { useEffect } from "react";
import { getCurrentWindow } from "@tauri-apps/api/window";
import { canUseTauriWindowApi } from "../../shared/utils/tauriRuntime";

type UseWindowCloseGuardOptions = {
  isBusy: boolean;
  isDirty: boolean;
  onCloseRequested: () => void;
};

export function useWindowCloseGuard({
  isBusy,
  isDirty,
  onCloseRequested,
}: UseWindowCloseGuardOptions) {
  useEffect(() => {
    if (!canUseTauriWindowApi()) {
      return;
    }

    let disposed = false;
    let unlisten: (() => void) | null = null;

    void getCurrentWindow()
      .onCloseRequested((event) => {
        if (isBusy) {
          event.preventDefault();
          return;
        }

        if (!isDirty) {
          return;
        }

        event.preventDefault();
        onCloseRequested();
      })
      .then((cleanup) => {
        if (disposed) {
          void cleanup();
          return;
        }

        unlisten = cleanup;
      })
      .catch(() => {
        // Ignore temporary bridge failures while the app is booting.
      });

    return () => {
      disposed = true;

      if (unlisten) {
        void unlisten();
      }
    };
  }, [isBusy, isDirty, onCloseRequested]);
}