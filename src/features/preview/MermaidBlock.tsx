import { useEffect, useId, useMemo, useRef, useState } from "react";
import type { ThemeMode } from "../theme/useTheme";
import { useTheme } from "../theme/useTheme";

type MermaidModule = typeof import("mermaid").default;

type MermaidBlockProps = {
  code: string;
};

type MermaidRenderState =
  | { status: "rendering"; errorMessage: null }
  | { status: "ready"; errorMessage: null }
  | { status: "error"; errorMessage: string };

let mermaidModulePromise: Promise<MermaidModule> | null = null;

function getMermaidModule() {
  mermaidModulePromise ??= import("mermaid").then((module) => module.default);
  return mermaidModulePromise;
}

function getMermaidTheme(theme: ThemeMode) {
  return theme === "dark" ? "dark" : "default";
}

function getErrorMessage(error: unknown) {
  if (error instanceof Error && error.message) {
    return error.message;
  }

  return "Nao foi possivel renderizar este diagrama Mermaid.";
}

function mountSvg(container: HTMLDivElement, svgMarkup: string) {
  const parser = new DOMParser();
  const parsed = parser.parseFromString(svgMarkup, "image/svg+xml");
  const svgElement = parsed.documentElement;

  if (svgElement.nodeName.toLowerCase() !== "svg") {
    throw new Error("O Mermaid retornou uma saida SVG invalida.");
  }

  container.replaceChildren(document.importNode(svgElement, true));
}

export function MermaidBlock({ code }: MermaidBlockProps) {
  const { theme } = useTheme();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const renderCountRef = useRef(0);
  const [renderState, setRenderState] = useState<MermaidRenderState>({
    status: "rendering",
    errorMessage: null,
  });
  const blockId = useId();
  const renderIdBase = useMemo(
    () => `babu-mermaid-${blockId.replace(/[^a-zA-Z0-9_-]/g, "")}`,
    [blockId],
  );

  useEffect(() => {
    const container = containerRef.current;

    if (!container) {
      return;
    }

    const trimmedCode = code.trim();

    if (!trimmedCode) {
      container.replaceChildren();
      setRenderState({
        status: "error",
        errorMessage: "O bloco Mermaid esta vazio.",
      });
      return;
    }

    let cancelled = false;

    setRenderState({ status: "rendering", errorMessage: null });
    container.replaceChildren();

    async function renderDiagram() {
      try {
        const mermaid = await getMermaidModule();
        const renderId = `${renderIdBase}-${++renderCountRef.current}`;

        mermaid.initialize({
          startOnLoad: false,
          securityLevel: "strict",
          theme: getMermaidTheme(theme),
        });

        const { svg, bindFunctions } = await mermaid.render(renderId, trimmedCode);

        if (cancelled || !containerRef.current) {
          return;
        }

        mountSvg(containerRef.current, svg);
        bindFunctions?.(containerRef.current);
        setRenderState({ status: "ready", errorMessage: null });
      } catch (error) {
        if (cancelled || !containerRef.current) {
          return;
        }

        containerRef.current.replaceChildren();
        setRenderState({
          status: "error",
          errorMessage: getErrorMessage(error),
        });
      }
    }

    void renderDiagram();

    return () => {
      cancelled = true;
    };
  }, [code, renderIdBase, theme]);

  const isError = renderState.status === "error";
  const isRendering = renderState.status === "rendering";

  return (
    <figure
      className={[
        "m-0 mb-4 p-4 border rounded-[18px] bg-surface-subtle",
        isError
          ? "border-[rgba(179,32,32,0.22)] bg-[rgba(179,32,32,0.08)]"
          : "border-border",
      ].join(" ")}
    >
      <figcaption className="mb-2 text-accent-strong font-bold">
        Bloco Mermaid
      </figcaption>
      {isRendering ? (
        <p className="m-0 mb-[0.9rem] text-text-muted">Renderizando diagrama...</p>
      ) : null}
      {isError ? (
        <>
          <p className="m-0 mb-[0.9rem] text-text-muted">{renderState.errorMessage}</p>
          <pre className="m-0 whitespace-pre-wrap break-words font-mono text-[0.9rem] leading-[1.65] text-text-primary">
            {code}
          </pre>
        </>
      ) : null}
      <div
        ref={containerRef}
        aria-label="Diagrama Mermaid"
        className="w-full overflow-x-auto [&_svg]:block [&_svg]:max-w-full [&_svg]:h-auto [&_svg]:mx-auto"
        data-theme={theme}
      />
    </figure>
  );
}