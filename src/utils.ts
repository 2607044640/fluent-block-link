/**
 * Character set used for generating Obsidian-compatible block IDs
 */
const ALPHANUMERIC_CHARS = "abcdefghijklmnopqrstuvwxyz0123456789";
const ALPHA_FIRST_CHARS = "abcdefghijklmnopqrstuvwxyz";

/**
 * Regex to detect existing block ID at the end of a line
 * Matches: " ^block-id-123" or "^block-id-123" with optional trailing whitespace
 */
export const BLOCK_ID_REGEX = /(?:\s+|^)\^([a-zA-Z0-9-]+)\s*$/;

/**
 * Generates a random alphanumeric block ID of specified length.
 * Always starts with a letter for maximum compatibility.
 */
export function generateBlockId(length = 6): string {
	const validLength = Math.max(4, Math.min(length, 16));
	let result = ALPHA_FIRST_CHARS[Math.floor(Math.random() * ALPHA_FIRST_CHARS.length)];
	for (let i = 1; i < validLength; i++) {
		result += ALPHANUMERIC_CHARS[Math.floor(Math.random() * ALPHANUMERIC_CHARS.length)];
	}
	return result;
}

/**
 * Cleans alias text by removing markdown headers, list markers, quotes, and existing block IDs.
 * Also flattens multi-line selections into a single readable string.
 */
export function sanitizeAliasText(text: string, cleanMarkdown = true): string {
	let cleaned = text.trim();

	// Flatten newlines to spaces for clean wikilink display
	cleaned = cleaned.replace(/[\r\n]+/g, " ");

	// Strip trailing block ID if captured in selection
	cleaned = cleaned.replace(/(?:\s+|^)\^[a-zA-Z0-9-]+\s*$/, "");

	if (cleanMarkdown) {
		// Strip Markdown headers (# Heading)
		cleaned = cleaned.replace(/^#+\s+/, "");
		// Strip Blockquotes (> Quote)
		cleaned = cleaned.replace(/^>\s+/, "");
		// Strip task checkboxes and list bullets (- [ ] task, - bullet, * bullet, 1. item)
		cleaned = cleaned.replace(/^[-*+]\s+(?:\[[ xX]\]\s+)?/, "");
		cleaned = cleaned.replace(/^\d+\.\s+/, "");
	}

	// Collapse multiple spaces
	cleaned = cleaned.replace(/\s{2,}/g, " ").trim();

	// Escape pipe character if any, to avoid breaking wikilink [[note#^id|alias]]
	cleaned = cleaned.replace(/\|/g, "\\|");

	return cleaned;
}
