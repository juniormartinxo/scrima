import { useEffect } from "react";
import type { AppCommand } from "../../shared/types/document";

type UseAppShortcutsOptions = {
  disabled: boolean;
  onCommand: (command: AppCommand) => void;
};

function isEditableTarget(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) {
    return false;
  }

  return Boolean(
    target.closest(
      "input, textarea, select, [contenteditable='true'], [contenteditable=''], .monaco-editor",
    ),
  );
}

export function useAppShortcuts({
  disabled,
  onCommand,
}: UseAppShortcutsOptions) {
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (disabled || !event.ctrlKey || event.altKey) {
        return;
      }

      const key = event.key.toLowerCase();
      const isEditable = isEditableTarget(event.target);

      if (isEditable && key !== "s" && key !== "o" && key !== "n") {
        return;
      }

      if (key === "s" && event.shiftKey) {
        event.preventDefault();
        onCommand("file:saveAs");
        return;
      }

      if (key === "s") {
        event.preventDefault();
        onCommand("file:save");
        return;
      }

      if (key === "o") {
        event.preventDefault();
        onCommand("file:open");
        return;
      }

      if (key === "n") {
        event.preventDefault();
        onCommand("file:new");
      }
    }

    window.addEventListener("keydown", handleKeyDown, { capture: true });

    return () => {
      window.removeEventListener("keydown", handleKeyDown, { capture: true });
    };
  }, [disabled, onCommand]);
}