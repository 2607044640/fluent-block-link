import { Plugin, MarkdownView, Editor, Notice, TFile } from "obsidian";
import {
	FluentBlockLinkSettings,
	DEFAULT_SETTINGS,
	FluentBlockLinkSettingTab,
	LinkFormat,
} from "./settings";
import { generateBlockId, sanitizeAliasText, BLOCK_ID_REGEX } from "./utils";

export default class FluentBlockLinkPlugin extends Plugin {
	settings: FluentBlockLinkSettings = DEFAULT_SETTINGS;

	async onload(): Promise<void> {
		await this.loadSettings();

		// Synchronous settings tab registration at the top of onload
		this.addSettingTab(new FluentBlockLinkSettingTab(this.app, this));

		// Main command: Copy link based on user settings (default: with alias)
		this.addCommand({
			id: "copy-reference",
			name: "Copy block reference link",
			editorCallback: async (editor: Editor, view: MarkdownView) => {
				await this.processBlockLink(editor, view, this.settings.linkFormat);
			},
		});

		// Secondary command: Copy raw link without alias
		this.addCommand({
			id: "copy-raw-reference",
			name: "Copy raw block link (without alias)",
			editorCallback: async (editor: Editor, view: MarkdownView) => {
				await this.processBlockLink(editor, view, "wikilink-raw");
			},
		});

		// Secondary command: Copy embed link ![[...]]
		this.addCommand({
			id: "copy-embed",
			name: "Copy block embed link",
			editorCallback: async (editor: Editor, view: MarkdownView) => {
				await this.processBlockLink(editor, view, "embed");
			},
		});
	}

	async loadSettings(): Promise<void> {
		const loadedData = (await this.loadData()) as Partial<FluentBlockLinkSettings> | null;
		this.settings = Object.assign({}, DEFAULT_SETTINGS, loadedData ?? {});
	}

	async saveSettings(): Promise<void> {
		await this.saveData(this.settings);
	}

	/**
	 * Core handler: finds/creates block ID and copies markdown link to clipboard
	 */
	private async processBlockLink(
		editor: Editor,
		view: MarkdownView,
		format: LinkFormat
	): Promise<void> {
		const file = view.file;
		if (!file) {
			new Notice("⚠️ No active markdown file found");
			return;
		}

		const hasSelection = editor.somethingSelected();
		let targetLine: number;
		let rawAliasText = "";

		if (hasSelection) {
			rawAliasText = editor.getSelection();
			// Attach block ID to the line where selection finishes
			const toPos = editor.getCursor("to");
			targetLine = toPos.line;
		} else {
			const cursor = editor.getCursor();
			targetLine = cursor.line;
			rawAliasText = editor.getLine(targetLine);
		}

		const lineContent = editor.getLine(targetLine);

		// Handle purely blank line with no selection
		if (!hasSelection && lineContent.trim().length === 0) {
			new Notice("⚠️ Current line is empty, cannot create block reference");
			return;
		}

		// Check if target line already contains a block ID
		const match = lineContent.match(BLOCK_ID_REGEX);
		let blockId: string;

		if (match && match[1]) {
			blockId = match[1];
		} else {
			// Generate new unique block ID and append to target line
			blockId = generateBlockId(this.settings.blockIdLength);
			const trimmedLine = lineContent.replace(/\s+$/, "");
			const endPos = { line: targetLine, ch: lineContent.length };

			// Insert with leading space if line is not empty
			const insertText = trimmedLine.length > 0 ? ` ^${blockId}` : `^${blockId}`;
			
			// Replace from the trimmed end to the real end of line to maintain clean formatting
			const replaceStartPos = { line: targetLine, ch: trimmedLine.length };
			editor.replaceRange(insertText, replaceStartPos, endPos);
		}

		// Prepare alias
		const alias = sanitizeAliasText(
			rawAliasText,
			this.settings.cleanAliasText
		);

		// Generate the final Markdown link
		const link = this.buildMarkdownLink(file, blockId, alias, format);

		// Copy to clipboard
		try {
			await navigator.clipboard.writeText(link);
			if (this.settings.showNotice) {
				new Notice(`📋 Copied block link: ${link}`, 4000);
			}
		} catch (error) {
			console.error("[FluentBlockLink] Failed to write to clipboard:", error);
			new Notice("❌ Failed to copy to clipboard");
		}
	}

	/**
	 * Builds markdown link string using Obsidian fileManager and respects format setting.
	 * NOTE: We pass "" as sourcePath so Obsidian ALWAYS includes the filename (e.g. [[Note#^id|alias]])
	 * allowing the link to be pasted and clicked from ANY other note across the entire vault.
	 */
	private buildMarkdownLink(
		file: TFile,
		blockId: string,
		alias: string,
		format: LinkFormat
	): string {
		const subpath = `#^${blockId}`;

		if (format === "wikilink-with-alias" && alias.length > 0) {
			return this.app.fileManager.generateMarkdownLink(
				file,
				"",
				subpath,
				alias
			);
		}

		// Raw wikilink without alias
		const rawLink = this.app.fileManager.generateMarkdownLink(
			file,
			"",
			subpath
		);

		if (format === "embed") {
			return rawLink.startsWith("!") ? rawLink : `!${rawLink}`;
		}

		return rawLink;
	}
}
