import { App, PluginSettingTab, Setting } from "obsidian";
import type FluentBlockLinkPlugin from "./main";

export type LinkFormat = "wikilink-with-alias" | "wikilink-raw" | "embed";

export interface FluentBlockLinkSettings {
	linkFormat: LinkFormat;
	blockIdLength: number;
	cleanAliasText: boolean;
	showNotice: boolean;
}

export const DEFAULT_SETTINGS: FluentBlockLinkSettings = {
	linkFormat: "wikilink-with-alias",
	blockIdLength: 6,
	cleanAliasText: true,
	showNotice: true,
};

export class FluentBlockLinkSettingTab extends PluginSettingTab {
	plugin: FluentBlockLinkPlugin;

	constructor(app: App, plugin: FluentBlockLinkPlugin) {
		super(app, plugin);
		this.plugin = plugin;
	}

	display(): void {
		const { containerEl } = this;
		containerEl.empty();

		new Setting(containerEl)
			.setName("Fluent Block Link Settings")
			.setHeading();

		new Setting(containerEl)
			.setName("Default link format")
			.setDesc("Choose the markdown link style copied to clipboard")
			.addDropdown((dropdown) => {
				dropdown
					.addOption("wikilink-with-alias", "With alias: [[Note#^blockid|Selected text]]")
					.addOption("wikilink-raw", "Raw link: [[Note#^blockid]]")
					.addOption("embed", "Embed block: ![[Note#^blockid]]")
					.setValue(this.plugin.settings.linkFormat)
					.onChange(async (value) => {
						this.plugin.settings.linkFormat = value as LinkFormat;
						await this.plugin.saveSettings();
					});
			});

		new Setting(containerEl)
			.setName("Clean alias formatting")
			.setDesc("Automatically strip markdown prefixes (headers '# ', list bullets '- [ ] ', '* ', blockquotes '> ') from alias for cleaner link text")
			.addToggle((toggle) => {
				toggle
					.setValue(this.plugin.settings.cleanAliasText)
					.onChange(async (value) => {
						this.plugin.settings.cleanAliasText = value;
						await this.plugin.saveSettings();
					});
			});

		new Setting(containerEl)
			.setName("Show copy notice")
			.setDesc("Show a notification popup when link is copied to clipboard")
			.addToggle((toggle) => {
				toggle
					.setValue(this.plugin.settings.showNotice)
					.onChange(async (value) => {
						this.plugin.settings.showNotice = value;
						await this.plugin.saveSettings();
					});
			});
	}
}
