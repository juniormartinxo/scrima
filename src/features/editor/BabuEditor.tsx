import Editor, { type OnMount } from "@monaco-editor/react";
import * as MonacoEditor from "monaco-editor";
import type { AppCommand } from "../../shared/types/document";
import type { ThemeMode } from "../theme/useTheme";

const MONACO_THEME_LIGHT = "babu-light";
const MONACO_THEME_DARK = "babu-dark";

function defineBabuThemes(monaco: typeof MonacoEditor) {
  monaco.editor.defineTheme(MONACO_THEME_LIGHT, {
    base: "vs",
    inherit: true,
    rules: [
      { token: "heading", foreground: "0F4C84", fontStyle: "bold" },
      { token: "string", foreground: "8C5A1D" },
      { token: "comment", foreground: "7E90A5", fontStyle: "italic" },
    ],
    colors: {
      "editor.background": "#FCFBF7",
      "editor.foreground": "#203245",
      "editorLineNumber.foreground": "#98A8B8",
      "editorLineNumber.activeForeground": "#35516E",
      "editorCursor.foreground": "#1B6CB7",
      "editor.selectionBackground": "#CFE4F8",
      "editor.inactiveSelectionBackground": "#E5EEF7",
      "editor.lineHighlightBackground": "#F3F7FB",
      "editorIndentGuide.background1": "#E3EAF1",
      "editorIndentGuide.activeBackground1": "#B8C8D8",
      "editorGutter.background": "#FCFBF7",
      "editorWidget.background": "#FFFFFF",
      "editorWidget.border": "#D6E1EC",
    },
  });

  monaco.editor.defineTheme(MONACO_THEME_DARK, {
    base: "vs-dark",
    inherit: true,
    rules: [
      { token: "heading", foreground: "B4D8FF", fontStyle: "bold" },
      { token: "string", foreground: "F3A55F" },
      { token: "comment", foreground: "78899B", fontStyle: "italic" },
    ],
    colors: {
      "editor.background": "#111B28",
      "editor.foreground": "#DCE6F0",
      "editorLineNumber.foreground": "#5F7388",
      "editorLineNumber.activeForeground": "#AFC4D8",
      "editorCursor.foreground": "#75B7FF",
      "editor.selectionBackground": "#23496E",
      "editor.inactiveSelectionBackground": "#1B334A",
      "editor.lineHighlightBackground": "#152131",
      "editorIndentGuide.background1": "#213347",
      "editorIndentGuide.activeBackground1": "#44627E",
      "editorGutter.background": "#111B28",
      "editorWidget.background": "#162233",
      "editorWidget.border": "#314A63",
    },
  });
}

function getMonacoTheme(theme: ThemeMode) {
  return theme === "light" ? MONACO_THEME_LIGHT : MONACO_THEME_DARK;
}

type BabuEditorProps = {
  value: string;
  disabled: boolean;
  theme: ThemeMode;
  onChange: (value: string) => void;
  onCommand: (command: AppCommand) => void;
};

export function BabuEditor({
  value,
  disabled,
  theme,
  onChange,
  onCommand,
}: BabuEditorProps) {
  const handleBeforeMount = (monaco: typeof MonacoEditor) => {
    defineBabuThemes(monaco);
  };

  const handleMount: OnMount = (editor, monaco) => {
    defineBabuThemes(monaco);

    editor.addCommand(
      MonacoEditor.KeyMod.CtrlCmd | MonacoEditor.KeyCode.KeyS,
      () => onCommand("file:save"),
    );
    editor.addCommand(
      MonacoEditor.KeyMod.CtrlCmd |
        MonacoEditor.KeyMod.Shift |
        MonacoEditor.KeyCode.KeyS,
      () => onCommand("file:saveAs"),
    );
    editor.addCommand(
      MonacoEditor.KeyMod.CtrlCmd | MonacoEditor.KeyCode.KeyO,
      () => onCommand("file:open"),
    );
    editor.addCommand(
      MonacoEditor.KeyMod.CtrlCmd | MonacoEditor.KeyCode.KeyN,
      () => onCommand("file:new"),
    );

    editor.focus();
  };

  return (
    <div className="editor-shell w-full h-full border border-border rounded-[22px] overflow-hidden bg-editor-bg shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]">
      <Editor
        beforeMount={handleBeforeMount}
        defaultLanguage="markdown"
        height="100%"
        loading="Carregando Monaco..."
        options={{
          automaticLayout: true,
          wordWrap: "on",
          minimap: { enabled: false },
          scrollBeyondLastLine: false,
          fontFamily: "Cascadia Code, Consolas, monospace",
          fontSize: 15,
          lineHeight: 24,
          padding: { top: 20, bottom: 20 },
          glyphMargin: false,
          folding: false,
          lineNumbersMinChars: 3,
          roundedSelection: true,
          renderLineHighlight: "line",
          smoothScrolling: true,
          readOnly: disabled,
          tabSize: 2,
          insertSpaces: true,
          overviewRulerBorder: false,
          scrollbar: {
            verticalScrollbarSize: 10,
            horizontalScrollbarSize: 10,
          },
        }}
        onChange={(nextValue) => onChange(nextValue ?? "")}
        onMount={handleMount}
        theme={getMonacoTheme(theme)}
        value={value}
      />
    </div>
  );
}