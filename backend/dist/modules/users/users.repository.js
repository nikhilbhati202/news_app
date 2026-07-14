"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UsersRepository = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../prisma/prisma.service");
let UsersRepository = class UsersRepository {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    findById(id) {
        return this.prisma.user.findUnique({ where: { id } });
    }
    findByEmail(email) {
        return this.prisma.user.findUnique({ where: { email } });
    }
    create(data) {
        return this.prisma.user.create({ data });
    }
    async findManyByRole(role, filters) {
        const where = {
            role,
            ...(filters.isActive !== undefined ? { isActive: filters.isActive } : {}),
            ...(filters.search
                ? { email: { contains: filters.search, mode: 'insensitive' } }
                : {}),
        };
        const [items, total] = await Promise.all([
            this.prisma.user.findMany({
                where,
                skip: filters.skip,
                take: filters.take,
                orderBy: { createdAt: 'desc' },
            }),
            this.prisma.user.count({ where }),
        ]);
        return { items, total };
    }
    findByIdAndRole(id, role) {
        return this.prisma.user.findFirst({ where: { id, role } });
    }
    findAllByRole(role) {
        return this.prisma.user.findMany({ where: { role, isActive: true } });
    }
    delete(id) {
        return this.prisma.user.delete({ where: { id } });
    }
    update(id, data) {
        return this.prisma.user.update({ where: { id }, data });
    }
    recordFailedLogin(id, attempts, lockedUntil) {
        return this.prisma.user.update({
            where: { id },
            data: { failedLoginAttempts: attempts, lockedUntil },
        });
    }
    resetLoginAttempts(id) {
        return this.prisma.user.update({
            where: { id },
            data: { failedLoginAttempts: 0, lockedUntil: null },
        });
    }
    setPassword(id, passwordHash, mustChangePassword) {
        return this.prisma.user.update({
            where: { id },
            data: {
                passwordHash,
                mustChangePassword,
                failedLoginAttempts: 0,
                lockedUntil: null,
            },
        });
    }
};
exports.UsersRepository = UsersRepository;
exports.UsersRepository = UsersRepository = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], UsersRepository);
//# sourceMappingURL=users.repository.js.map