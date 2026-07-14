"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.sanitizeArticleHtml = sanitizeArticleHtml;
const sanitize_html_1 = __importDefault(require("sanitize-html"));
function sanitizeArticleHtml(html) {
    return (0, sanitize_html_1.default)(html, {
        allowedTags: [
            'p',
            'h1',
            'h2',
            'h3',
            'h4',
            'strong',
            'em',
            'u',
            's',
            'blockquote',
            'ul',
            'ol',
            'li',
            'a',
            'img',
            'code',
            'pre',
            'br',
            'hr',
            'table',
            'thead',
            'tbody',
            'tr',
            'td',
            'th',
        ],
        allowedAttributes: {
            a: ['href', 'target', 'rel'],
            img: ['src', 'alt', 'width', 'height'],
        },
        allowedSchemes: ['http', 'https', 'mailto'],
        disallowedTagsMode: 'discard',
    });
}
//# sourceMappingURL=sanitize-article-html.js.map