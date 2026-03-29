import { open, save } from "@tauri-apps/plugin-dialog";
import { readTextFile, writeTextFile } from "@tauri-apps/plugin-fs";
import type { DocumentRecord } from "../../shared/types/document";
import { ensureTauriRuntime } from "../../shared/utils/tauriRuntime";
import { UNTITLED_DOCUMENT_NAME } from "./documentReducer";

const MARKDOWN_EXTENSIONS = ["md", "markdown", "mdown"];

function normalizeFileSelection(selection: string | string[] | null) {
  if (Array.isArray(selection)) {
    return selection[0] ?? null;
  }

  return selection;
}

function getDisplayNameFromPath(filePath: string) {
  const normalizedPath = filePath.replace(/\\/g, "/");
  const segments = normalizedPath.split("/").filter(Boolean);
  return segments.length > 0 ? segments[segments.length - 1] : filePath;
}

function hasKnownMarkdownExtension(filePath: string) {
  const normalizedPath = filePath.toLowerCase();
  return MARKDOWN_EXTENSIONS.some((extension) => normalizedPath.endsWith(`.${extension}`));
}

function ensureDefaultMarkdownExtension(filePath: string) {
  return hasKnownMarkdownExtension(filePath) ? filePath : `${filePath}.md`;
}

export function createUntitledDocument(): DocumentRecord {
  return {
    filePath: null,
    displayName: UNTITLED_DOCUMENT_NAME,
    content: "",
  };
}

export async function openMarkdownFile(): Promise<DocumentRecord | null> {
  ensureTauriRuntime();

  const selection = normalizeFileSelection(
    await open({
      title: "Abrir arquivo Markdown",
      multiple: false,
      directory: false,
      filters: [
        {
          name: "Markdown",
          extensions: MARKDOWN_EXTENSIONS,
        },
      ],
    }),
  );

  if (!selection) {
    return null;
  }

  const content = await readTextFile(selection);

  return {
    filePath: selection,
    displayName: getDisplayNameFromPath(selection),
    content,
  };
}

export async function saveDocument(
  document: Pick<DocumentRecord, "filePath" | "displayName" | "content">,
): Promise<DocumentRecord> {
  if (!document.filePath) {
    throw new Error("Nao existe um caminho atual para salvar este documento.");
  }

  ensureTauriRuntime();
  await writeTextFile(document.filePath, document.content);

  return {
    filePath: document.filePath,
    displayName: document.displayName,
    content: document.content,
  };
}

export async function saveDocumentAs(
  document: Pick<DocumentRecord, "filePath" | "displayName" | "content">,
): Promise<DocumentRecord | null> {
  ensureTauriRuntime();

  const suggestedPath = document.filePath ?? document.displayName ?? UNTITLED_DOCUMENT_NAME;
  const selectedPath = await save({
    title: "Salvar documento Markdown",
    defaultPath: suggestedPath,
    filters: [
      {
        name: "Markdown",
        extensions: MARKDOWN_EXTENSIONS,
      },
    ],
  });

  if (!selectedPath) {
    return null;
  }

  const finalPath = ensureDefaultMarkdownExtension(selectedPath);
  await writeTextFile(finalPath, document.content);

  return {
    filePath: finalPath,
    displayName: getDisplayNameFromPath(finalPath),
    content: document.content,
  };
}