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
exports.ConversationsRepository = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../prisma/prisma.service");
const REPORTER_INCLUDE = {
    reporter: { select: { id: true, email: true, profileData: true } },
};
let ConversationsRepository = class ConversationsRepository {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    findByReporterId(reporterId) {
        return this.prisma.conversation.findUnique({
            where: { reporterId },
            include: REPORTER_INCLUDE,
        });
    }
    findById(id) {
        return this.prisma.conversation.findUnique({
            where: { id },
            include: REPORTER_INCLUDE,
        });
    }
    create(reporterId) {
        return this.prisma.conversation.create({
            data: { reporterId },
            include: REPORTER_INCLUDE,
        });
    }
    touchLastMessageAt(id, at) {
        return this.prisma.conversation.update({
            where: { id },
            data: { lastMessageAt: at },
        });
    }
    findAllForAdmin() {
        return this.prisma.conversation.findMany({
            include: REPORTER_INCLUDE,
            orderBy: [{ lastMessageAt: 'desc' }, { createdAt: 'desc' }],
        });
    }
    upsertRead(conversationId, userId, lastReadAt) {
        return this.prisma.conversationRead.upsert({
            where: { conversationId_userId: { conversationId, userId } },
            create: { conversationId, userId, lastReadAt },
            update: { lastReadAt },
        });
    }
    findReadsForConversation(conversationId) {
        return this.prisma.conversationRead.findMany({ where: { conversationId } });
    }
    findReadForUser(conversationId, userId) {
        return this.prisma.conversationRead.findUnique({
            where: { conversationId_userId: { conversationId, userId } },
        });
    }
    async countUnreadForUser(conversationIds, userId) {
        if (conversationIds.length === 0)
            return new Map();
        const reads = await this.prisma.conversationRead.findMany({
            where: { conversationId: { in: conversationIds }, userId },
        });
        const lastReadByConversation = new Map(reads.map((r) => [r.conversationId, r.lastReadAt]));
        const counts = await Promise.all(conversationIds.map(async (conversationId) => {
            const lastReadAt = lastReadByConversation.get(conversationId);
            const count = await this.prisma.message.count({
                where: {
                    conversationId,
                    senderId: { not: userId },
                    ...(lastReadAt ? { createdAt: { gt: lastReadAt } } : {}),
                },
            });
            return [conversationId, count];
        }));
        return new Map(counts);
    }
};
exports.ConversationsRepository = ConversationsRepository;
exports.ConversationsRepository = ConversationsRepository = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], ConversationsRepository);
//# sourceMappingURL=conversations.repository.js.map