import sanitizeHtml from "sanitize-html";

/**
 * Sanitizes inline HTML from translations, allowing only a small set of
 * formatting tags. Strips everything else (including scripts and event
 * handler attributes), so translations can be safely rendered with `{@html}`.
 */
export function sanitize(html: string): string {
	return sanitizeHtml(html, {
		allowedTags: ["a", "b", "i", "em", "strong", "code", "br"],
		allowedAttributes: {
			a: ["href", "target", "rel"],
			"*": ["class"],
		},
		allowedSchemes: ["http", "https", "mailto"],
	});
}
