declare global {
  interface Window {
    __TAURI_INTERNALS__?: unknown;
  }
}

export function canUseTauriWindowApi() {
  return (
    typeof window !== "undefined" &&
    typeof window.__TAURI_INTERNALS__ !== "undefined"
  );
}

export function ensureTauriRuntime() {
  if (!canUseTauriWindowApi()) {
    throw new Error(
      "Os comandos de arquivo exigem a aplicacao rodando no runtime do Tauri.",
    );
  }
}