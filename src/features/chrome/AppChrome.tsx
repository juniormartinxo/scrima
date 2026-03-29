import {
  Group,
  Panel,
  Separator,
  useDefaultLayout,
} from "react-resizable-panels";
import type { AppCommand } from "../../shared/types/document";
import { useMediaQuery } from "../../shared/hooks/useMediaQuery";
import { getDocumentMetrics } from "../../shared/utils/documentMetrics";
import { BabuEditor } from "../editor/BabuEditor";
import { UnsavedChangesDialog } from "../document/UnsavedChangesDialog";
import {
  UNTITLED_DOCUMENT_NAME,
  getCommandLabel,
} from "../document/documentReducer";
import { useDocument } from "../document/useDocument";
import { PreviewPane } from "../preview/PreviewPane";
import { useTheme } from "../theme/useTheme";
import { useAppShortcuts } from "./useAppShortcuts";
import { useTauriCommandEvents } from "./useTauriCommandEvents";
import { useWindowCloseGuard } from "./useWindowCloseGuard";

const toolbarActions: Array<{ command: AppCommand; shortcut: string }> = [
  { command: "file:new", shortcut: "Ctrl+N" },
  { command: "file:open", shortcut: "Ctrl+O" },
  { command: "file:save", shortcut: "Ctrl+S" },
  { command: "file:saveAs", shortcut: "Ctrl+Shift+S" },
];

export function AppChrome() {
  const { theme, toggleTheme } = useTheme();
  const isCompactLayout = useMediaQuery("(max-width: 1100px)");
  const layoutPersistence = useDefaultLayout({
    id: isCompactLayout ? "babu-workspace-vertical" : "babu-workspace-horizontal",
    panelIds: ["editor", "preview"],
  });
  const {
    state,
    updateContent,
    dispatchCommand,
    clearPendingCommand,
    setLastError,
    confirmSaveAndContinue,
    confirmDiscardAndContinue,
    cancelConfirmation,
  } = useDocument();

  function handleCommand(command: AppCommand) {
    if (command === "view:toggleTheme") {
      toggleTheme();
      return;
    }

    dispatchCommand(command);
  }

  useAppShortcuts({
    disabled: state.isBusy || Boolean(state.confirmationCommand),
    onCommand: handleCommand,
  });

  useTauriCommandEvents({ onCommand: handleCommand });

  useWindowCloseGuard({
    isBusy: state.isBusy,
    isDirty: state.isDirty,
    onCloseRequested: () => dispatchCommand("app:close-requested"),
  });

  const { lineCount, wordCount, characterCount } = getDocumentMetrics(state.content);
  const savedCharacterCount = state.savedContent.length;
  const pendingCommandLabel = state.pendingCommand
    ? getCommandLabel(state.pendingCommand)
    : null;

  return (
    <main className="relative min-h-screen">
      {/* Chrome frame — outer card that wraps the entire UI */}
      <div className="grid grid-rows-[auto_auto_minmax(0,1fr)_auto] gap-[18px] p-[18px] border border-border rounded bg-surface shadow-[var(--surface-shadow)] backdrop-blur-[20px] min-h-[calc(100vh-3rem)] max-[640px]:min-h-[calc(100vh-1.75rem)] max-[640px]:p-3.5 max-[640px]:rounded-3xl">

        {/* ── Top bar ─────────────────────────────────────────────────────── */}
        <header className="flex items-center justify-between gap-4 px-1 pt-1 max-[1100px]:flex-col max-[1100px]:items-stretch">
          {/* Brand */}
          <div className="flex items-center gap-3">
            <div
              className="w-[35px] h-[35px] grid place-items-center rounded-sm bg-cyan-950 text-[#fff8f0] font-display font-bold text-[1.35rem] shadow-[0_18px_40px_rgba(19,41,70,0.2)] sm:text-base"
              aria-hidden="true"
            >
              B
            </div>
            <div>
              <p className="m-0 mb-1 text-accent text-[0.78rem] font-bold tracking-[0.08em] uppercase">
                Markdown desktop workspace
              </p>
              <h1 className="m-0 font-display text-[clamp(2rem,5vw,2.75rem)] leading-none sm:text-sm">
                Babu
              </h1>
            </div>
          </div>

          {/* Toolbar */}
          <div
            className="flex flex-wrap items-center gap-3 justify-end max-[1100px]:justify-start"
            role="toolbar"
            aria-label="Acoes principais"
          >
            {toolbarActions.map((action) => (
              <button
                key={action.command}
                className="btn btn-md"
                type="button"
                disabled={state.isBusy}
                onClick={() => handleCommand(action.command)}
              >
                <span>{getCommandLabel(action.command)}</span>
                <kbd className="px-2 py-1 rounded-full bg-surface-solid text-text-soft text-xs">
                  {action.shortcut}
                </kbd>
              </button>
            ))}

            <button
              className="btn btn-md btn-accent"
              type="button"
              onClick={() => handleCommand("view:toggleTheme")}
            >
              <span>{theme === "light" ? "Tema escuro" : "Tema claro"}</span>
              <kbd className="px-2 py-1 rounded-full bg-surface-solid text-text-soft text-xs">
                {theme === "light" ? "Dark" : "Light"}
              </kbd>
            </button>
          </div>
        </header>

        {/* ── Title bar ───────────────────────────────────────────────────── */}
        <section
          className="flex items-center justify-between gap-4 px-[22px] py-[18px] border border-border rounded-[24px] bg-surface-subtle max-[1100px]:flex-col max-[1100px]:items-stretch max-[640px]:px-4"
          aria-label="Contexto do documento"
        >
          <div className="flex items-center gap-3 max-[640px]:flex-wrap">
            <span className="inline-flex items-center gap-2 px-3 py-2 rounded-full text-[0.83rem] bg-surface-solid border border-border font-semibold">
              {state.displayName}
            </span>
            {state.isDirty ? (
              <span className="inline-flex items-center gap-2 px-3 py-2 rounded-full text-[0.83rem] bg-[rgba(179,93,24,0.12)] text-warning">
                Alteracoes nao salvas
              </span>
            ) : (
              <span className="inline-flex items-center gap-2 px-3 py-2 rounded-full text-[0.83rem] bg-[rgba(29,143,90,0.12)] text-success">
                Sincronizado
              </span>
            )}
          </div>

          <div className="flex items-center gap-3 max-[640px]:flex-wrap">
            <span className="inline-flex items-center gap-2 px-3 py-2 rounded-full text-[0.83rem] border border-border text-text-muted">
              {state.filePath ?? "Documento sem caminho em disco"}
            </span>
            <span className="inline-flex items-center gap-2 px-3 py-2 rounded-full text-[0.83rem] border border-border text-text-muted">
              {state.displayName === UNTITLED_DOCUMENT_NAME
                ? "Documento unico"
                : "Arquivo local"}
            </span>
          </div>
        </section>

        {/* ── Workspace ───────────────────────────────────────────────────── */}
        <Group
          {...layoutPersistence}
          className="min-h-0 w-full"
          orientation={isCompactLayout ? "vertical" : "horizontal"}
        >
          <Panel
            id="editor"
            className="min-w-0 min-h-0 flex"
            defaultSize={54}
            minSize={30}
          >
            <article
              className="flex-1 min-h-0 grid grid-rows-[auto_minmax(0,1fr)] border border-border rounded-[28px] bg-surface-raised overflow-hidden"
              aria-label="Editor"
            >
              <header className="flex items-start justify-between gap-4 px-[22px] pt-5 pb-[18px] border-b border-border max-[640px]:px-4">
                <div>
                  <p className="m-0 mb-1 text-accent text-[0.78rem] font-bold tracking-[0.08em] uppercase">
                    Editor
                  </p>
                  <h2 className="m-0 font-display text-[1.35rem]">
                    Monaco em modo Markdown
                  </h2>
                </div>
                <span className="shrink-0 inline-flex items-center gap-2 px-3 py-2 rounded-full text-[0.83rem] border border-border text-text-muted">
                  {state.isBusy ? "Processando arquivo" : `${lineCount} linhas`}
                </span>
              </header>

              <div className="min-h-0 p-[18px] max-[640px]:px-4">
                <BabuEditor
                  disabled={state.isBusy}
                  onChange={updateContent}
                  onCommand={handleCommand}
                  theme={theme}
                  value={state.content}
                />
              </div>
            </article>
          </Panel>

          <Separator
            className={
              isCompactLayout
                ? "relative grid place-items-center shrink-0 rounded-full transition-colors duration-[140ms] h-[18px] my-1 hover:bg-[rgba(27,108,183,0.08)] data-[resize-handle-active]:bg-[rgba(27,108,183,0.08)]"
                : "relative grid place-items-center shrink-0 rounded-full transition-colors duration-[140ms] w-[18px] mx-1 hover:bg-[rgba(27,108,183,0.08)] data-[resize-handle-active]:bg-[rgba(27,108,183,0.08)]"
            }
          >
            <span
              className={
                isCompactLayout
                  ? "block rounded-full bg-border-strong w-[74px] h-[5px]"
                  : "block rounded-full bg-border-strong w-[5px] h-[74px]"
              }
            />
          </Separator>

          <Panel
            id="preview"
            className="min-w-0 min-h-0 flex"
            defaultSize={46}
            minSize={24}
          >
            <article
              className="flex-1 min-h-0 grid grid-rows-[auto_minmax(0,1fr)] border border-border rounded-[28px] bg-surface-raised overflow-hidden"
              aria-label="Preview"
            >
              <header className="flex items-start justify-between gap-4 px-[22px] pt-5 pb-[18px] border-b border-border max-[640px]:px-4">
                <div>
                  <p className="m-0 mb-1 text-accent text-[0.78rem] font-bold tracking-[0.08em] uppercase">
                    Preview
                  </p>
                  <h2 className="m-0 font-display text-[1.35rem]">
                    Markdown sanitizado
                  </h2>
                </div>
                <span className="shrink-0 inline-flex items-center gap-2 px-3 py-2 rounded-full text-[0.83rem] border border-border text-text-muted">
                  {state.isDirty ? "Atualizando em tempo real" : "Render pronto"}
                </span>
              </header>

              <div className="min-h-0 p-[18px] max-[640px]:px-4">
                {state.lastError ? (
                  <div className="mb-4 p-[18px] border rounded-[20px] bg-[rgba(179,32,32,0.1)] border-[rgba(179,32,32,0.22)]">
                    <strong className="block mb-2 text-accent-strong">
                      Falha no comando
                    </strong>
                    <p className="m-0">{state.lastError}</p>
                    <button
                      className="btn btn-sm mt-3"
                      type="button"
                      onClick={() => setLastError(null)}
                    >
                      Dispensar
                    </button>
                  </div>
                ) : null}

                <PreviewPane markdown={state.content} />
              </div>
            </article>
          </Panel>
        </Group>

        {/* ── Status bar ──────────────────────────────────────────────────── */}
        <footer className="flex flex-wrap items-center justify-between gap-4 px-2 pt-1.5 pb-0.5 text-text-muted text-[0.88rem] max-[1100px]:flex-col max-[1100px]:items-stretch">
          <div className="flex flex-wrap items-center gap-3">
            <span>{state.isBusy ? "Status: processando" : "Status: pronto"}</span>
            <span>{state.isDirty ? "Dirty: sim" : "Dirty: nao"}</span>
            <span>{lineCount} linhas</span>
            <span>{wordCount} palavras</span>
            <span>{characterCount} caracteres</span>
            <span>{savedCharacterCount} no snapshot salvo</span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {pendingCommandLabel ? (
              <>
                <span>Comando pendente: {pendingCommandLabel}</span>
                <button
                  className="btn btn-sm"
                  type="button"
                  onClick={clearPendingCommand}
                >
                  Limpar
                </button>
              </>
            ) : (
              <span>
                {isCompactLayout
                  ? "Workspace empilhado com divisor persistente."
                  : "Workspace redimensionavel com layout persistente."}
              </span>
            )}
          </div>
        </footer>
      </div>

      {/* ── Unsaved changes dialog ─────────────────────────────────────────── */}
      {state.confirmationCommand ? (
        <UnsavedChangesDialog
          command={state.confirmationCommand}
          disabled={state.isBusy}
          onCancel={cancelConfirmation}
          onDiscard={confirmDiscardAndContinue}
          onSave={confirmSaveAndContinue}
        />
      ) : null}
    </main>
  );
}
