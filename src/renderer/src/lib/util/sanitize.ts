import sanitizeHtml from "sanitize-html";

export function sanitize(html: string): string {
	return sanitizeHtml(html, {
		allowedTags: ["a", "b", "i", "em", "strong", "code", "br", "ul", "ol", "li"],
		allowedAttributes: {
			a: ["href", "target", "rel"],
			"*": ["class"],
		},
		allowedSchemes: ["http", "https", "mailto"],
	});
}
