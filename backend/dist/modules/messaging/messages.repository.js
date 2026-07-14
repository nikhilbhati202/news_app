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
exports.MessagesRepository = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../prisma/prisma.service");
const SENDER_INCLUDE = {
    sender: { select: { id: true, email: true, role: true, profileData: true } },
};
let MessagesRepository = class MessagesRepository {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    create(data) {
        return this.prisma.message.create({ data, include: SENDER_INCLUDE });
    }
    async findMany(conversationId, filters) {
        const where = {
            conversationId,
            ...(filters.search
                ? { body: { contains: filters.search, mode: 'insensitive' } }
                : {}),
        };
        const [items, total] = await Promise.all([
            this.prisma.message.findMany({
                where,
                include: SENDER_INCLUDE,
                skip: filters.skip,
                take: filters.take,
                orderBy: { createdAt: 'desc' },
            }),
            this.prisma.message.count({ where }),
        ]);
        return { items: items.reverse(), total };
    }
    findLatestForConversations(conversationIds) {
        return this.prisma.message.findMany({
            where: { conversationId: { in: conversationIds } },
            include: SENDER_INCLUDE,
            orderBy: { createdAt: 'desc' },
            distinct: ['conversationId'],
        });
    }
};
exports.MessagesRepository = MessagesRepository;
exports.MessagesRepository = MessagesRepository = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], MessagesRepository);
//# sourceMappingURL=messages.repository.js.map