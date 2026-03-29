import type { AppCommand } from "../../shared/types/document";
import {
  getCommandLabel,
  getUnsavedChangesCopy,
} from "./documentReducer";

type UnsavedChangesDialogProps = {
  command: AppCommand;
  disabled: boolean;
  onSave: () => void;
  onDiscard: () => void;
  onCancel: () => void;
};

export function UnsavedChangesDialog({
  command,
  disabled,
  onSave,
  onDiscard,
  onCancel,
}: UnsavedChangesDialogProps) {
  const copy = getUnsavedChangesCopy(command);

  return (
    <div
      className="fixed inset-0 z-20 grid place-items-center p-6 bg-[rgba(15,26,38,0.42)] backdrop-blur-[14px] max-[640px]:p-3.5"
      role="presentation"
    >
      <section
        aria-describedby="unsaved-dialog-description"
        aria-labelledby="unsaved-dialog-title"
        aria-modal="true"
        className="w-full max-w-[520px] p-6 border border-border-strong rounded-[28px] bg-surface shadow-[0_32px_80px_rgba(12,24,39,0.24)] max-[640px]:px-4"
        role="dialog"
      >
        <p className="m-0 mb-1 text-accent text-[0.78rem] font-bold tracking-[0.08em] uppercase">
          Alteracoes nao salvas
        </p>
        <h2
          id="unsaved-dialog-title"
          className="mt-0 mb-[10px] font-display text-[clamp(1.6rem,4vw,2rem)] leading-[1.08]"
        >
          {copy.title}
        </h2>
        <p
          className="m-0 mb-3 text-text-muted leading-[1.6]"
          id="unsaved-dialog-description"
        >
          {copy.description}
        </p>
        <p className="m-0 mb-[18px] text-text-muted">
          Acao pendente: <strong>{getCommandLabel(command)}</strong>
        </p>

        <div className="flex flex-wrap items-center gap-3 justify-end max-[640px]:justify-stretch max-[640px]:[&>*]:w-full max-[640px]:[&>*]:justify-center">
          <button
            className="btn btn-md btn-accent"
            disabled={disabled}
            type="button"
            onClick={onSave}
          >
            <span>Salvar</span>
            <kbd className="px-2 py-1 rounded-full bg-surface-solid text-text-soft text-xs">
              Ctrl+S
            </kbd>
          </button>

          <button
            className="btn btn-md btn-warning"
            disabled={disabled}
            type="button"
            onClick={onDiscard}
          >
            Descartar
          </button>

          <button
            className="btn btn-sm"
            disabled={disabled}
            type="button"
            onClick={onCancel}
          >
            Cancelar
          </button>
        </div>
      </section>
    </div>
  );
}
