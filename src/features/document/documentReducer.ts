import type {
  AppCommand,
  DocumentRecord,
  DocumentState,
} from "../../shared/types/document";

export const UNTITLED_DOCUMENT_NAME = "Sem titulo.md";

const INITIAL_CONTENT = `# Babu

## Documento unico
Escreva aqui para validar o estado central do documento.

- O reducer deriva isDirty a partir do snapshot salvo.
- A toolbar dispara AppCommands centralizados.
- O titulo da janela acompanha o nome do arquivo e as alteracoes.
`;

export type DocumentAction =
  | { type: "document/updateContent"; content: string }
  | { type: "document/loadDocument"; document: DocumentRecord }
  | { type: "document/requestCommand"; command: AppCommand }
  | { type: "document/clearPendingCommand"; command?: AppCommand }
  | { type: "document/setBusy"; isBusy: boolean }
  | { type: "document/setError"; error: string | null }
  | { type: "document/openConfirmation"; command: AppCommand }
  | { type: "document/closeConfirmation" }
  | {
      type: "document/markSaved";
      filePath?: string | null;
      displayName?: string;
      content?: string;
    };

function withDerivedState(
  state: Omit<DocumentState, "isDirty">,
): DocumentState {
  return {
    ...state,
    isDirty: state.content !== state.savedContent,
  };
}

export function createInitialDocumentState(): DocumentState {
  return withDerivedState({
    filePath: null,
    displayName: UNTITLED_DOCUMENT_NAME,
    content: INITIAL_CONTENT,
    savedContent: INITIAL_CONTENT,
    isBusy: false,
    lastError: null,
    pendingCommand: null,
    confirmationCommand: null,
  });
}

export function getCommandLabel(command: AppCommand) {
  switch (command) {
    case "file:new":
      return "Novo";
    case "file:open":
      return "Abrir";
    case "file:save":
      return "Salvar";
    case "file:saveAs":
      return "Salvar como";
    case "view:toggleTheme":
      return "Alternar tema";
    case "app:close-requested":
      return "Fechar aplicativo";
  }
}

export function getUnsavedChangesCopy(command: AppCommand) {
  switch (command) {
    case "file:new":
      return {
        title: "Salvar antes de criar um novo documento?",
        description:
          "Se voce continuar sem salvar, as alteracoes atuais serao substituidas por um novo arquivo em branco.",
      };
    case "file:open":
      return {
        title: "Salvar antes de abrir outro arquivo?",
        description:
          "Se voce continuar sem salvar, as alteracoes atuais poderao ser perdidas ao carregar outro documento.",
      };
    case "app:close-requested":
      return {
        title: "Salvar antes de fechar a janela?",
        description:
          "Se voce continuar sem salvar, as alteracoes atuais serao perdidas ao encerrar esta janela do Babu.",
      };
    default:
      return {
        title: "Existem alteracoes nao salvas.",
        description:
          "Escolha se deseja salvar, descartar ou cancelar antes de continuar.",
      };
  }
}

export function getDocumentWindowTitle(
  state: Pick<DocumentState, "displayName" | "isDirty">,
) {
  return `${state.displayName}${state.isDirty ? " *" : ""} - Babu`;
}

export function documentReducer(
  state: DocumentState,
  action: DocumentAction,
): DocumentState {
  switch (action.type) {
    case "document/updateContent":
      return withDerivedState({
        ...state,
        content: action.content,
        lastError: null,
      });
    case "document/loadDocument":
      return withDerivedState({
        filePath: action.document.filePath,
        displayName: action.document.displayName,
        content: action.document.content,
        savedContent: action.document.content,
        isBusy: false,
        lastError: null,
        pendingCommand: null,
        confirmationCommand: null,
      });
    case "document/requestCommand":
      return withDerivedState({
        ...state,
        pendingCommand: action.command,
        lastError: null,
      });
    case "document/clearPendingCommand":
      if (action.command && state.pendingCommand !== action.command) {
        return state;
      }

      return withDerivedState({
        ...state,
        pendingCommand: null,
      });
    case "document/setBusy":
      return withDerivedState({
        ...state,
        isBusy: action.isBusy,
      });
    case "document/setError":
      return withDerivedState({
        ...state,
        lastError: action.error,
      });
    case "document/openConfirmation":
      return withDerivedState({
        ...state,
        confirmationCommand: action.command,
        lastError: null,
      });
    case "document/closeConfirmation":
      return withDerivedState({
        ...state,
        confirmationCommand: null,
      });
    case "document/markSaved": {
      const nextContent = action.content ?? state.content;

      return withDerivedState({
        ...state,
        filePath:
          action.filePath === undefined ? state.filePath : action.filePath,
        displayName: action.displayName ?? state.displayName,
        content: nextContent,
        savedContent: nextContent,
        isBusy: false,
        lastError: null,
      });
    }
    default:
      return state;
  }
}