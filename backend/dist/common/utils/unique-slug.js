"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateUniqueSlug = generateUniqueSlug;
async function generateUniqueSlug(base, exists) {
    let candidate = base;
    let suffix = 2;
    while (await exists(candidate)) {
        candidate = `${base}-${suffix}`;
        suffix += 1;
    }
    return candidate;
}
//# sourceMappingURL=unique-slug.js.map