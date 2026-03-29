use serde::Serialize;
use tauri::{
    menu::{MenuBuilder, MenuItem, PredefinedMenuItem, SubmenuBuilder},
    AppHandle, Emitter, Runtime,
};

const COMMAND_EVENT_NAME: &str = "babu://command";
const FILE_NEW: &str = "file:new";
const FILE_OPEN: &str = "file:open";
const FILE_SAVE: &str = "file:save";
const FILE_SAVE_AS: &str = "file:saveAs";
const VIEW_TOGGLE_THEME: &str = "view:toggleTheme";
const APP_CLOSE_REQUESTED: &str = "app:close-requested";

#[derive(Clone, Serialize)]
struct CommandEventPayload {
    command: &'static str,
}

fn emit_command<R: Runtime>(app: &AppHandle<R>, command: &'static str) {
    if let Err(error) = app.emit(COMMAND_EVENT_NAME, CommandEventPayload { command }) {
        eprintln!("failed to emit menu command {command}: {error}");
    }
}

fn build_menu<R: Runtime>(app: &AppHandle<R>) -> tauri::Result<tauri::menu::Menu<R>> {
    let new_item = MenuItem::with_id(app, FILE_NEW, "&Novo", true, Some("Ctrl+N"))?;
    let open_item = MenuItem::with_id(app, FILE_OPEN, "&Abrir...", true, Some("Ctrl+O"))?;
    let save_item = MenuItem::with_id(app, FILE_SAVE, "&Salvar", true, Some("Ctrl+S"))?;
    let save_as_item =
        MenuItem::with_id(app, FILE_SAVE_AS, "Salvar &como...", true, Some("Ctrl+Shift+S"))?;
    let toggle_theme_item =
        MenuItem::with_id(app, VIEW_TOGGLE_THEME, "Alternar &tema", true, None::<&str>)?;
    let minimize_item = PredefinedMenuItem::minimize(app, Some("Mi&nimizar"))?;
    let close_window_item = MenuItem::with_id(
        app,
        APP_CLOSE_REQUESTED,
        "&Fechar janela",
        true,
        Some("Ctrl+W"),
    )?;

    let file_menu = SubmenuBuilder::new(app, "&Arquivo")
        .item(&new_item)
        .item(&open_item)
        .separator()
        .item(&save_item)
        .item(&save_as_item)
        .build()?;

    let view_menu = SubmenuBuilder::new(app, "&Exibir")
        .item(&toggle_theme_item)
        .build()?;

    let window_menu = SubmenuBuilder::new(app, "&Janela")
        .item(&minimize_item)
        .separator()
        .item(&close_window_item)
        .build()?;

    MenuBuilder::new(app)
        .item(&file_menu)
        .item(&view_menu)
        .item(&window_menu)
        .build()
}

pub fn attach(builder: tauri::Builder<tauri::Wry>) -> tauri::Builder<tauri::Wry> {
    builder
        .setup(|app| {
            let app_handle = app.handle().clone();
            let menu = build_menu(&app_handle)?;
            let _ = app.set_menu(menu)?;
            Ok(())
        })
        .on_menu_event(|app, event| match event.id().0.as_str() {
            FILE_NEW => emit_command(app, FILE_NEW),
            FILE_OPEN => emit_command(app, FILE_OPEN),
            FILE_SAVE => emit_command(app, FILE_SAVE),
            FILE_SAVE_AS => emit_command(app, FILE_SAVE_AS),
            VIEW_TOGGLE_THEME => emit_command(app, VIEW_TOGGLE_THEME),
            APP_CLOSE_REQUESTED => emit_command(app, APP_CLOSE_REQUESTED),
            _ => {}
        })
}