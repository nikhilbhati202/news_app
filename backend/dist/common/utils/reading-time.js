"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.calculateReadingTimeMinutes = calculateReadingTimeMinutes;
const WORDS_PER_MINUTE = 200;
function calculateReadingTimeMinutes(html) {
    const plainText = html.replace(/<[^>]*>/g, ' ');
    const wordCount = plainText.split(/\s+/).filter(Boolean).length;
    return Math.max(1, Math.ceil(wordCount / WORDS_PER_MINUTE));
}
//# sourceMappingURL=reading-time.js.map