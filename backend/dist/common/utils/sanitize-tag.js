"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.sanitizeTagName = sanitizeTagName;
exports.sanitizeTagNames = sanitizeTagNames;
function sanitizeTagName(raw) {
    return raw
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9\s-]/g, '')
        .replace(/\s+/g, ' ')
        .trim();
}
function sanitizeTagNames(raw) {
    const seen = new Set();
    for (const value of raw) {
        const cleaned = sanitizeTagName(value);
        if (cleaned) {
            seen.add(cleaned);
        }
    }
    return Array.from(seen);
}
//# sourceMappingURL=sanitize-tag.js.map