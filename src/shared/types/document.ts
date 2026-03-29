export type AppCommand =
  | "file:new"
  | "file:open"
  | "file:save"
  | "file:saveAs"
  | "view:toggleTheme"
  | "app:close-requested";

export type AppCommandEventPayload = {
  command: AppCommand;
};

export type DocumentRecord = {
  filePath: string | null;
  displayName: string;
  content: string;
};

export type DocumentState = {
  filePath: string | null;
  displayName: string;
  content: string;
  savedContent: string;
  isDirty: boolean;
  isBusy: boolean;
  lastError: string | null;
  pendingCommand: AppCommand | null;
  confirmationCommand: AppCommand | null;
};