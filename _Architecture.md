# Fluent Block Link — Architecture

## 1. 架构概览与数据流

### 核心数据流时序
```
User Trigger (Hotkey / Command)
   ↓
main.ts: processBlockLink(editor, view, format)
   ↓
[1. 目标锁定与选区捕获]
   ├─ If hasSelection  → rawAlias = editor.getSelection(), targetLine = toPos.line
   └─ Else (noSelection) → rawAlias = editor.getLine(cursor.line), targetLine = cursor.line
   ↓
[2. Block ID 检测与生成]
   ├─ Regex 匹配行末 /(?:\s+|^)\^([a-zA-Z0-9-]+)\s*$/
   ├─ If 已存在 Block ID → 复用已有 blockId
   └─ Else → generateBlockId(6), 在行尾插入 ` ^${blockId}`
   ↓
[3. 别名清洗 (Sanitization)]
   utils.ts: sanitizeAliasText(rawAlias, cleanMarkdown)
   ├─ 拍平多行换行为单空格
   ├─ 剔除 Markdown 语法标记 (#, >, - [ ], *, \d+.)
   ├─ 剔除末尾捕获的 ^blockid
   └─ 转义管道符 \| 防止破坏 Wikilink 语法
   ↓
[4. 全局跨笔记链接构建]
   app.fileManager.generateMarkdownLink(file, "", `#^${blockId}`, alias)
   (注: sourcePath 必须传空字符串 ""，以强制 Obsidian 包含源笔记文件名)
   ↓
[5. 系统剪切板写入与通知]
   navigator.clipboard.writeText(link) → new Notice(...)
```

---

## 2. 模块职责与边界（Scope Boundaries）

| 模块 (Module) | 文件 (File) | 核心职责 (Responsible For) | 禁止包含 (MUST NOT Contain) |
| :--- | :--- | :--- | :--- |
| **Plugin Core** | `src/main.ts` | 插件生命周期、命令注册、视图/选区交互、双链构建与剪切板派发 | 具体文本清洗规则、设置页 DOM 渲染细节 |
| **Settings Tab** | `src/settings.ts` | 设置项数据存储、设置面板 UI 渲染与双向绑定 | 编辑器操作、Block ID 生成逻辑 |
| **Utilities** | `src/utils.ts` | 纯函数：Block ID 随机生成算法、行末正则判定、别名 Markdown 净化 | Obsidian App 实例引用、DOM 依赖、状态变更 |

---

## 3. 核心 API 签名与副作用（API Signatures & Side-Effects）

| 方法 | 签名 | 副作用 (Side-Effects) |
| :--- | :--- | :--- |
| `generateBlockId` | `(length?: number): string` | 纯计算，无副作用（生成以字母开头的 6 位小写字母+数字 ID） |
| `sanitizeAliasText` | `(text: string, cleanMarkdown?: boolean): string` | 纯计算，无副作用（清洗换行、标题符、列表符、管道符） |
| `processBlockLink` | `(editor: Editor, view: MarkdownView, format: LinkFormat): Promise<void>` | **修改编辑器文本**（若无 Block ID 则在行尾追加）、**修改系统剪切板**、触发 Notice |
| `buildMarkdownLink` | `(file: TFile, blockId: string, alias: string, format: LinkFormat): string` | 纯计算，调用 Obsidian `fileManager.generateMarkdownLink` 生成全局链接 |

---

## 4. 关键系统契约（Key Invariants）

1. **强制全局跨笔记链接契约 (`sourcePath = ""` Invariant)**:
   - 调用 `app.fileManager.generateMarkdownLink(file, "", ...)` 时，`sourcePath` 必须始终传空字符串 `""`。
   - *(Why chosen over alternatives: 若传入 `file.path` 作为 `sourcePath`，Obsidian 会判定为当前文件内部锚点，生成类似 `[[#^id]]` 的缺省文件名链接，导致粘贴到其他笔记时点击完全失效)*。
2. **幂等性 Block ID 契约 (Idempotent Block Reference)**:
   - 多次在同一行触发命令，必须严格复用已存在的 `^blockid`，绝不在行末重复追加多重 Block ID。
3. **设置项 Heading 规范契约 (Scanner Heading Compliance)**:
   - 设置面板中绝不使用包含 `"settings"` 或插件名的 `setHeading()`，绝不插入原生 `<h2>`/`<h3>` 标签。
   - *(Why chosen over alternatives: Obsidian Community Review Scanner 会将设置标题中包含 settings/plugin-name 判定为 Hard Blocking Error)*。
4. **命令 ID 命名空间契约 (Clean Command ID)**:
   - 命令 ID（如 `copy-reference`）禁止携带 `fluent-block-link:` 等前缀，由 Obsidian 运行时自动处理命名空间隔离。

---

## 5. 常见问题排查（Troubleshooting）

- **Q: 为什么粘贴到其他笔记后点击无反应？**
  - **排查**：检查复制出来的链接是否带有目标笔记名（例如 `[[NoteName#^id|alias]]`）。若显示为 `[[#^id|alias]]`，检查 `buildMarkdownLink` 中的 `sourcePath` 是否误传了 `file.path`。
- **Q: 发布至官方商店 Scanner 报错 “Build output does not match”？**
  - **排查**：确保每次修改源码后先执行 `git commit`，然后再创建 Git Tag 并推送。官方 Scanner 是根据 Tag 指向的 Commit 源码在 CI 中重新构建对比的。
