import type { ReactNode } from "react";
import { useDeferredValue } from "react";
import ReactMarkdown from "react-markdown";
import rehypeSanitize from "rehype-sanitize";
import remarkGfm from "remark-gfm";
import { MermaidBlock } from "./MermaidBlock";

type PreviewPaneProps = {
  markdown: string;
};

function getCodeText(children: ReactNode): string {
  if (typeof children === "string") {
    return children;
  }

  if (Array.isArray(children)) {
    return children
      .map((child) => (typeof child === "string" ? child : ""))
      .join("");
  }

  return "";
}

export function PreviewPane({ markdown }: PreviewPaneProps) {
  const deferredMarkdown = useDeferredValue(markdown);
  const isEmpty = deferredMarkdown.trim() === "";

  if (isEmpty) {
    return (
      <div
        className="w-full h-full border border-border rounded-[22px] overflow-auto p-6 bg-preview-bg shadow-[var(--panel-shadow)] grid content-center gap-[10px]"
        role="status"
      >
        <p className="m-0 mb-1 text-accent text-[0.78rem] font-bold tracking-[0.08em] uppercase">
          Preview
        </p>
        <h3 className="m-0 font-display">Nada para renderizar ainda</h3>
        <p className="max-w-[48ch] m-0 text-text-muted leading-[1.7]">
          Comece a escrever Markdown no editor para ver headings, listas,
          tabelas, task lists e blocos Mermaid aparecerem aqui.
        </p>
      </div>
    );
  }

  return (
    <div className="w-full h-full border border-border rounded-[22px] overflow-auto p-6 bg-preview-bg shadow-[var(--panel-shadow)] prose">
      <ReactMarkdown
        components={{
          code(props) {
            const { className, children } = props;
            const language = className?.replace("language-", "") ?? "";
            const codeText = getCodeText(children).replace(/\n$/, "");

            if (language === "mermaid") {
              return <MermaidBlock code={codeText} />;
            }

            return <code className={className}>{children}</code>;
          },
        }}
        rehypePlugins={[rehypeSanitize]}
        remarkPlugins={[remarkGfm]}
      >
        {deferredMarkdown}
      </ReactMarkdown>
    </div>
  );
}