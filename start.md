# Plano de Implementação do Babu

## Resumo
- Base nova do zero neste repositório vazio, usando `pnpm` + `Vite React + TypeScript` no frontend e `Tauri v2` no shell desktop, com desenvolvimento nativo em Windows.
- Arquitetura final: app de documento único no MVP, com `native menu + toolbar`, estado central de documento, editor Monaco à esquerda, preview Markdown sanitizado à direita e renderização Mermaid isolada por bloco.
- O fluxo de arquivo adotado será `Novo / Abrir / Salvar / Salvar como`, com modal padrão `Salvar / Descartar / Cancelar` sempre que houver risco de perder alterações.
- O plano abaixo é o conteúdo que deverá ser salvo como `PLAN.md` na raiz quando a execução puder mutar o repositório.

## Bibliotecas Escolhidas
- `tauri`, `@tauri-apps/api`: shell desktop e integração frontend/janela.
- `@tauri-apps/plugin-dialog`: abrir arquivo e salvar como via diálogos reais.
- `@tauri-apps/plugin-fs`: leitura e escrita reais de arquivos locais.
- `react`, `react-dom`, `typescript`: base da UI.
- `monaco-editor`, `@monaco-editor/react`: editor principal obrigatório, com integração React estável.
- `react-markdown`: renderização Markdown modular.
- `remark-gfm`: suporte a GFM (tabelas, task lists, strikethrough).
- `rehype-sanitize`: camada adicional de sanitização no pipeline do preview.
- `mermaid`: renderização de diagramas.
- `react-resizable-panels`: split view leve, acessível e fácil de persistir.
- `vitest`, `@testing-library/react`, `@testing-library/user-event`: testes unitários/componentes sem trazer stack excessiva.

## Arquitetura Final
- `src-tauri` ficará fino: registrar plugins, configurar janela, montar menu nativo e encaminhar eventos de menu para o frontend; sem lógica de negócio em Rust.
- O frontend concentrará a lógica em módulos por responsabilidade: `app`, `features/document`, `features/editor`, `features/preview`, `features/theme`, `shared`.
- O estado de documento ficará em `DocumentProvider` com `useReducer`, usando snapshot salvo para derivar `isDirty` com previsibilidade.
- O preview consumirá uma versão `useDeferredValue(content)` para manter a digitação fluida no Monaco.
- O fluxo de comandos será unificado: toolbar, atalhos e menu nativo dispararão o mesmo `AppCommand`.
- Mermaid será tratado em componente próprio, com `try/catch` por bloco, fallback amigável e `securityLevel: "strict"`.

## Estrutura de Pastas
```text
/
  package.json
  tsconfig.json
  vite.config.ts
  src/
    main.tsx
    app/App.tsx
    app/providers/AppProviders.tsx
    app/styles/tokens.css
    app/styles/globals.css
    app/styles/prose.css
    features/document/
    features/editor/
    features/preview/
    features/theme/
    features/chrome/
    shared/hooks/
    shared/utils/
    shared/types/
  src-tauri/
    Cargo.toml
    tauri.conf.json
    capabilities/default.json
    src/main.rs
    src/menu.rs
```

## Interfaces e Tipos Públicos
- `type AppCommand = "file:new" | "file:open" | "file:save" | "file:saveAs" | "view:toggleTheme" | "app:close-requested"`.
- `type ThemeMode = "light" | "dark"`.
- `type DocumentState = { filePath: string | null; displayName: string; content: string; savedContent: string; isDirty: boolean; isBusy: boolean; lastError: string | null; pendingCommand: AppCommand | null; }`.
- Evento Rust -> frontend: `babu://command` com payload `{ command: AppCommand }`.
- Serviço de arquivos no frontend: `openMarkdownFile()`, `saveDocument()`, `saveDocumentAs()`, `createUntitledDocument()`.
- Componente de preview receberá apenas `markdown: string` e nunca acesso direto a FS ou estado de janela.

## Plano de Implementação
- Fase 1: bootstrap do projeto com `Vite React TS`, instalação do Tauri v2, plugins de `dialog` e `fs`, configuração inicial de `tauri.conf.json`, `.gitignore`, scripts `dev/build/test/typecheck` e validação dos pré-requisitos do Windows (`rustup`, toolchain MSVC, WebView2 e `cargo-tauri`).
- Fase 2: criar shell visual com toolbar superior minimalista, workspace split horizontal, status de arquivo, tokens de tema e estilos globais para aparência polida em claro/escuro.
- Fase 3: implementar `DocumentProvider`, reducer e dispatcher de comandos; sincronizar título da janela com nome do arquivo e indicador de modificação.
- Fase 4: implementar `fileService` sobre APIs reais do Tauri; suportar abrir `.md/.markdown/.mdown`, salvar no caminho atual e `Salvar como` com extensão `.md` por padrão.
- Fase 5: integrar Monaco com tema customizado `babu-light` / `babu-dark`, word wrap, minimap desligado, padding confortável e atalhos principais de Windows (`Ctrl+N`, `Ctrl+O`, `Ctrl+S`, `Ctrl+Shift+S`).
- Fase 6: montar preview com `react-markdown + remark-gfm + rehype-sanitize`, `skipHtml` ativo e renderer customizado para blocos `language-mermaid`.
- Fase 7: implementar `MermaidBlock` assíncrono com ID único, render por bloco, fallback visual em caso de erro e preservação do restante do preview.
- Fase 8: integrar menu nativo Tauri (`File`, `View`, `Window`) refletindo os mesmos comandos da toolbar e dos atalhos.
- Fase 9: interceptar `novo`, `abrir` e fechamento da janela quando `isDirty=true`, exibindo modal `Salvar / Descartar / Cancelar`.
- Fase 10: revisar acoplamento, mover utilitários repetidos para `shared`, validar ergonomia visual e fazer acabamento de UX no preview, splitter e estados vazios/erro.

## Casos de Teste e Cenários
- Inicialização abre documento “Sem título”, preview vazio e estado não modificado.
- Digitar headings, listas, tabelas e task lists atualiza o preview em tempo real.
- Bloco Mermaid válido renderiza corretamente em tema claro e escuro.
- Bloco Mermaid inválido mostra fallback amigável sem quebrar os demais blocos Markdown.
- Abrir arquivo existente carrega conteúdo, atualiza título e zera `isDirty`.
- Salvar arquivo existente grava no disco e limpa o indicador de alteração.
- `Salvar como` cria novo arquivo e passa a usar o novo caminho como origem do documento.
- `Novo`, `Abrir` e fechar janela com alterações não salvas exibem o modal de decisão e respeitam `Salvar`, `Descartar` e `Cancelar`.
- Toolbar, menu nativo e atalhos executam exatamente o mesmo fluxo de comando.
- `pnpm typecheck`, `pnpm test`, `pnpm build` e `cargo check` passam sem erros.

## Assunções e Defaults
- MVP será de documento único; abas, vaults, backlinks, busca global e histórico ficam explicitamente fora de escopo.
- HTML cru em Markdown não será suportado no MVP; ficará escapado por segurança.
- O layout do split view terá tamanho persistido localmente, e o tema também será persistido localmente.
- O ambiente atual é Windows nativo (`PowerShell` em `D:\apps\babu`); o fluxo de desenvolvimento e build deve assumir toolchain MSVC, WebView2 disponível e instalação local de `cargo-tauri`.
- Convenções operacionais devem seguir Windows: caminhos exibidos com `\` quando fizer sentido no UX técnico, atalhos principais com `Ctrl` e validação local via terminal Windows em vez de `WSL`.
- Não haverá comandos Rust customizados de negócio; a integração será feita prioritariamente pelos plugins oficiais e por eventos de menu.
