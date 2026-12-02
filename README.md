# Startup Empty Tab

Obsidian 启动时只保留一个空白「新标签页」：不加载上次的笔记、不新建笔记、不打开日记。

适合在意隐私、或者只想安静翻旧笔记的场景：打开软件不会把上次的内容直接摊在屏幕上，也不会莫名多出一个「未命名」文件。

## 功能

- **启动零加载**：退出时先把所有标签关掉，让保存的布局本身是空的，下次启动没有任何笔记可以恢复，连一帧都不会闪
- **不产生垃圾文件**：不会自动新建笔记或日记
- **启动遮罩兜底**：异常退出、强杀进程后再次启动，会在渲染前挡住主编辑区，避免闪现
- **侧边栏不受影响**：文件树、搜索结果、日历、其他插件面板原样保留
- **应急命令**：`关闭全部文档标签，回到新标签页`，可绑定快捷键，来人时一键清屏

## 安装

### 社区插件市场

搜索 **Startup Empty Tab** 安装并启用。

### BRAT（新版本尝鲜 / 自用）

1. 安装社区插件 **Obsidian42 - BRAT**
2. 命令面板运行 `BRAT: Add a beta plugin for testing`
3. 输入本仓库：`bimezach/startup-empty-tab`
4. 在第三方插件列表启用 **Startup Empty Tab**

### 手动安装

1. 在库目录下创建 `.obsidian/plugins/startup-empty-tab/`
2. 把 `main.js` 和 `manifest.json` 放入该目录
3. 重启 Obsidian，在 `设置 → 第三方插件` 中启用

> 安卓 / 平板：库目录通常位于内部存储（如 `Documents/我的库`）。部分文件管理器需要打开「显示隐藏文件」才能进入 `.obsidian`。

## 使用

1. 启动 Obsidian，主编辑区即为空白新标签页。
2. 想翻旧笔记，直接在左侧文件树点开即可。
3. 可选：`设置 → 快捷键` 搜索「回到新标签页」，绑定快捷键（例如 `Ctrl+Shift+Q`），随时一键关闭所有打开的笔记。

## 兼容性

- 桌面端（Windows / macOS / Linux）与移动端（Android / iOS）均可用
- 最低版本：Obsidian 1.4.0

## 已知限制

- 侧边栏文件树仍会显示笔记标题，需要更彻底可配合隐藏侧边栏使用。
- 插件会在启动时清空主编辑区，这是它的唯一职责；启用插件当下的标签也会被关闭一次。

## 开发

无需构建，`main.js` 为可直接运行的单文件源码：

```bash
git clone https://github.com/bimezach/startup-empty-tab.git
```

修改后同步到库的 `.obsidian/plugins/startup-empty-tab/`，重启 Obsidian 生效。

## 致谢

实现依赖 Obsidian 公开 API：`Workspace.onLayoutReady`、`Workspace.getLeaf`、`Workspace.on("quit")`、`WorkspaceItem.detach`。

## License

MIT

---

## English

**Startup Empty Tab** keeps Obsidian's main area empty on launch.

It closes all document tabs right before the app quits, so the persisted workspace layout is empty and nothing gets restored on the next start. A startup guard hides the editor while the workspace settles, covering crash / force-quit cases. No notes are created, no daily note is opened.

Command: *Close all document tabs and return to a new tab* — bind it to a hotkey for a one-press privacy screen.

MIT licensed. Works on desktop and mobile.

## Installation

1. In Obsidian, open **Settings → Community plugins**, search for **Startup Empty Tab**, and install it.
2. Alternatively, install the **BRAT** plugin and run `BRAT: Add a beta plugin for testing` with `bimezach/startup-empty-tab`.
3. Or copy `main.js` and `manifest.json` into `<vault>/.obsidian/plugins/startup-empty-tab/` and enable the plugin in the settings.

## Usage

1. Launch Obsidian. The main area opens an empty new tab: no previous note is restored and no new file is created.
2. Open notes from the file explorer whenever you need them.
3. Optional: bind the command **Close all document tabs and return to a new tab** to a hotkey for a one-press privacy screen.