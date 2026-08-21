# Fluent Block Link — User Guide

<context>
For underlying architecture modifications, data flow, API contracts, and troubleshooting, please refer to: `_Architecture.md`.
</context>

**Fluent Block Link** 是一个轻量、高效的 Obsidian 插件，旨在通过快捷键一键锁定选区或当前行，智能生成/复用 Block ID，并将具备跨笔记全局跳转能力的别名双链（`[[Note#^id|alias]]`）写入系统剪切板。

---

<layer_1_quick_start>
## 快速上手

1. 在 Obsidian **设置 → 快捷键 (Hotkeys)** 中搜索 `Fluent Block Link`。
2. 为核心命令绑定快捷键（推荐：`Alt + C` 或 `Ctrl + Shift + C`）：
   - **`Copy block reference link`**（主要命令：生成带别名块引用）
3. 在任意笔记中：
   - **选中文字**：按下快捷键，自动在选中行尾追加 `^blockid`，并将 `[[当前笔记#^blockid|选中的文字]]` 复制到剪切板。
   - **未选文字**：光标停留在任意一行，按下快捷键，自动提取整行文字生成双链。
4. 粘贴（`Ctrl + V`）至 Vault 内的任意笔记、看板或画布中，点击即可精准定位与高亮跳转。
</layer_1_quick_start>

---

<layer_2_detailed_guide>
## 命令与设置参考

### 1. 注册命令列表

| 命令名称 (Command Name) | 内部 ID | 输出示例 | 说明 |
| :--- | :--- | :--- | :--- |
| **`Copy block reference link`** | `copy-reference` | `[[Note#^a1b2c3\|选中文本]]` | 根据设置格式复制（默认带别名） |
| **`Copy raw block link (without alias)`** | `copy-raw-reference` | `[[Note#^a1b2c3]]` | 纯块引用链接 |
| **`Copy block embed link`** | `copy-embed` | `![[Note#^a1b2c3]]` | 嵌入块格式 |

### 2. 插件设置选项

前往 **设置 → 社区插件 → Fluent Block Link**：

| 设置项 | 默认值 | 说明 |
| :--- | :--- | :--- |
| **Default link format** | `wikilink-with-alias` | 可切换为 `With alias`、`Raw link` 或 `Embed block` |
| **Clean alias formatting** | `true` | 自动清洗行首的 Markdown 标记（如 `# `、`- [ ] `、`* `、`> `） |
| **Show copy notice** | `true` | 复制成功后右上角弹出通知反馈 |

</layer_2_detailed_guide>

---

<layer_3_advanced>
## 目录布局与构建

### Twin Junction 布局（Publishing Mode）
- **物理 Git 仓库**：`C:\ObsidianPublish\fluent-block-link\`
- **工作区 Junction**：`C:\ObsidianDev\plugins\fluent-block-link` → `C:\ObsidianPublish\fluent-block-link`
- **Vault Junction**：`C:\ObsidianNote\.obsidian\plugins\fluent-block-link` → `C:\ObsidianPublish\fluent-block-link`

### 本地构建命令
```bash
npm install
npm run build    # 生产模式编译
npm run dev      # 监听开发模式
```
</layer_3_advanced>
