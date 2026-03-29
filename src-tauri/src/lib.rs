mod menu;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let builder = tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_fs::init());

    menu::attach(builder)
        .run(tauri::generate_context!())
        .expect("error while running Babu");
}
