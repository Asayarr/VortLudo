use std::fs;

use tauri::{
    menu::{Menu, MenuItem},
    tray::{MouseButton, MouseButtonState, TrayIconBuilder, TrayIconEvent},
    AppHandle, Emitter, Manager,
};
use tauri_plugin_global_shortcut::{Code, GlobalShortcutExt, Modifiers, Shortcut, ShortcutState};

/// 显示 / 隐藏主窗口（老板键与托盘共用）
fn toggle_main(app: &AppHandle) {
    if let Some(w) = app.get_webview_window("main") {
        let visible = w.is_visible().unwrap_or(false);
        let minimized = w.is_minimized().unwrap_or(false);
        if visible && !minimized {
            let _ = app.emit("window-hidden", true);
            let _ = w.hide();
        } else {
            let _ = w.show();
            let _ = w.unminimize();
            let _ = w.set_focus();
            let _ = app.emit("window-hidden", false);
        }
    }
}

fn save_path(app: &AppHandle) -> Result<std::path::PathBuf, String> {
    let dir = app.path().app_data_dir().map_err(|e| e.to_string())?;
    Ok(dir.join("save.json"))
}

#[tauri::command]
fn load_save(app: AppHandle) -> Result<String, String> {
    let p = save_path(&app)?;
    if !p.exists() {
        return Ok(String::new());
    }
    fs::read_to_string(p).map_err(|e| e.to_string())
}

#[tauri::command]
fn write_save(app: AppHandle, payload: String) -> Result<(), String> {
    let p = save_path(&app)?;
    if let Some(dir) = p.parent() {
        fs::create_dir_all(dir).map_err(|e| e.to_string())?;
    }
    // 先写临时文件再替换，避免写一半断电导致存档损坏
    let tmp = p.with_extension("json.tmp");
    fs::write(&tmp, payload).map_err(|e| e.to_string())?;
    fs::rename(&tmp, &p).map_err(|e| e.to_string())
}

#[tauri::command]
fn hide_window(app: AppHandle) {
    if let Some(w) = app.get_webview_window("main") {
        let _ = app.emit("window-hidden", true);
        let _ = w.hide();
    }
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let boss_key = Shortcut::new(Some(Modifiers::CONTROL | Modifiers::ALT), Code::KeyH);

    tauri::Builder::default()
        .plugin(
            tauri_plugin_global_shortcut::Builder::new()
                .with_handler(move |app, shortcut, event| {
                    if shortcut == &boss_key && event.state() == ShortcutState::Pressed {
                        toggle_main(app);
                    }
                })
                .build(),
        )
        .setup(move |app| {
            if let Err(e) = app.global_shortcut().register(boss_key) {
                // 被其它软件占用时不崩溃，前端会显示提示
                eprintln!("boss key register failed: {e}");
                let _ = app.emit("boss-key-failed", e.to_string());
            }

            let toggle = MenuItem::with_id(app, "toggle", "显示 / 隐藏  (Ctrl+Alt+H)", true, None::<&str>)?;
            let top = MenuItem::with_id(app, "top", "切换窗口置顶  (F8)", true, None::<&str>)?;
            let quit = MenuItem::with_id(app, "quit", "退出 VortLudo", true, None::<&str>)?;
            let menu = Menu::with_items(app, &[&toggle, &top, &quit])?;

            let mut tray = TrayIconBuilder::with_id("main-tray")
                .tooltip("VortLudo · 世界语词游")
                .menu(&menu)
                .show_menu_on_left_click(false)
                .on_menu_event(|app, event| match event.id.as_ref() {
                    "toggle" => toggle_main(app),
                    "top" => {
                        let _ = app.emit("tray-toggle-top", ());
                    }
                    "quit" => app.exit(0),
                    _ => {}
                })
                .on_tray_icon_event(|tray, event| {
                    if let TrayIconEvent::Click {
                        button: MouseButton::Left,
                        button_state: MouseButtonState::Up,
                        ..
                    } = event
                    {
                        toggle_main(tray.app_handle());
                    }
                });
            if let Some(icon) = app.default_window_icon() {
                tray = tray.icon(icon.clone());
            }
            tray.build(app)?;
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![load_save, write_save, hide_window])
        .run(tauri::generate_context!())
        .expect("error while running VortLudo");
}
