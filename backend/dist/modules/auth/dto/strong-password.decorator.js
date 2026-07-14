"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.IsStrongPassword = IsStrongPassword;
const common_1 = require("@nestjs/common");
const class_validator_1 = require("class-validator");
const STRONG_PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).+$/;
function IsStrongPassword() {
    return (0, common_1.applyDecorators)((0, class_validator_1.IsString)(), (0, class_validator_1.MinLength)(8), (0, class_validator_1.MaxLength)(128), (0, class_validator_1.Matches)(STRONG_PASSWORD_REGEX, {
        message: 'Password must contain at least one uppercase letter, one lowercase letter, one number, and one symbol.',
    }));
}
//# sourceMappingURL=strong-password.decorator.js.map