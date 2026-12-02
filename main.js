const { Plugin, Notice } = require("obsidian");

/**
 * Startup Empty Tab
 *
 * 思路：治本。
 *  1. 退出 Obsidian 前，先把主编辑区所有标签关掉 —— 这样存进 workspace.json 的布局是空的，
 *     下次启动 Obsidian 根本没东西可以恢复，连一帧都不会闪。
 *  2. 启动时再兜底清空一次（应对上次异常退出 / 刚装插件的第一次）。
 *  3. 启动瞬间用遮罩挡住主区域，兜住极端情况。
 *  4. 侧边栏、文件树、其他插件面板全部保留。
 */
const GUARD_CLASS = "startup-empty-tab-guard";
const GUARD_TIMEOUT = 8000;

module.exports = class StartupEmptyTab extends Plugin {
  onload() {
    this.injectStyle();
    this.guard();

    // 启动兜底：无论插件在启动的哪个阶段被加载，都清空一次（幂等）
    this.app.workspace.onLayoutReady(() => {
      const hadDocs = this.docLeaves().length > 0;
      this.resetToEmptyTab();
      if (hadDocs) {
        new Notice("Startup Empty Tab：已清空打开的标签");
      }
    });

    // 退出前先关掉所有标签，让保存的布局是空布局
    this.registerEvent(
      this.app.workspace.on("quit", () => {
        this.closeAllTabs();
      })
    );
    this.registerDomEvent(window, "beforeunload", () => {
      this.closeAllTabs();
    });

    this.addCommand({
      id: "reset-to-empty-tab",
      name: "关闭全部文档标签，回到新标签页",
      callback: () => this.resetToEmptyTab(),
    });
  }

  onunload() {
    this.releaseGuard();
    if (this.styleEl && this.styleEl.parentNode) {
      this.styleEl.parentNode.removeChild(this.styleEl);
    }
    this.styleEl = null;
  }

  /* ---------------- 启动遮罩 ---------------- */

  injectStyle() {
    if (this.styleEl) return;
    this.styleEl = document.createElement("style");
    this.styleEl.id = "startup-empty-tab-style";
    this.styleEl.textContent =
      "body." + GUARD_CLASS + " .workspace-split.mod-root{visibility:hidden !important;}";
    document.head.appendChild(this.styleEl);
  }

  guard() {
    try {
      document.body.classList.add(GUARD_CLASS);
    } catch (e) {
      /* ignore */
    }
    if (this._guardTimer) window.clearTimeout(this._guardTimer);
    // 兜底：万一逻辑异常，最多遮挡 8 秒，避免一直白屏
    this._guardTimer = window.setTimeout(() => this.releaseGuard(), GUARD_TIMEOUT);
  }

  releaseGuard() {
    if (this._guardTimer) {
      window.clearTimeout(this._guardTimer);
      this._guardTimer = null;
    }
    try {
      document.body.classList.remove(GUARD_CLASS);
    } catch (e) {
      /* ignore */
    }
  }

  /* ---------------- 关闭标签 ---------------- */

  /** 退出时调用：同步关掉主区域所有标签，并让 Obsidian 立刻把空布局落盘 */
  closeAllTabs() {
    const ws = this.app.workspace;
    const leaves = this.mainLeaves(ws.rootSplit);
    for (const leaf of leaves) {
      try {
        leaf.detach();
      } catch (e) {
        /* ignore */
      }
    }

    // 尽量让「空布局」马上写进 workspace.json（不同版本方法名不一致，逐个探测）
    try {
      if (typeof ws.requestSaveLayout === "function") ws.requestSaveLayout();
      else if (typeof ws.saveLayout === "function") ws.saveLayout();
    } catch (e) {
      /* ignore */
    }
  }

  /** 启动时调用：关掉文档标签，保证主区域只剩一个空白新标签页，然后揭开遮罩 */
  resetToEmptyTab() {
    const ws = this.app.workspace;
    if (!ws || !ws.rootSplit) {
      this.releaseGuard();
      return;
    }

    for (const leaf of this.docLeaves()) {
      try {
        leaf.detach();
      } catch (e) {
        console.warn("[startup-empty-tab] detach failed", e);
      }
    }

    window.setTimeout(() => {
      const empties = this.mainLeaves(ws.rootSplit).filter((leaf) => this.viewType(leaf) === "empty");

      for (let i = 1; i < empties.length; i++) {
        try {
          empties[i].detach();
        } catch (e) {
          /* ignore */
        }
      }

      let target = empties[0] || null;
      if (!target) {
        try {
          target = ws.getLeaf("tab");
        } catch (e) {
          target = null;
        }
      }
      if (target) {
        try {
          ws.setActiveLeaf(target, { focus: false });
        } catch (e) {
          /* ignore */
        }
      }

      window.setTimeout(() => this.releaseGuard(), 80);
    }, 0);
  }

  docLeaves() {
    return this.mainLeaves(this.app.workspace.rootSplit).filter((leaf) => this.viewType(leaf) !== "empty");
  }

  viewType(leaf) {
    if (!leaf || !leaf.view || typeof leaf.view.getViewType !== "function") return "";
    return leaf.view.getViewType();
  }

  /** 只收集主编辑区的叶子（rootSplit），不碰左右侧边栏 */
  mainLeaves(node, out = []) {
    if (!node) return out;
    const kids = node.children;
    if (Array.isArray(kids) && kids.length) {
      for (const kid of kids) this.mainLeaves(kid, out);
    } else if (node.view) {
      out.push(node);
    }
    return out;
  }
};
