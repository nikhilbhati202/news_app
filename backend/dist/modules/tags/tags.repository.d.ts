import { PrismaService } from '../../prisma/prisma.service';
export declare class TagsRepository {
    private readonly prisma;
    constructor(prisma: PrismaService);
    findOrCreateMany(names: string[]): Promise<{
        name: string;
        id: string;
    }[]>;
    findAll(): import("generated/prisma").Prisma.PrismaPromise<{
        name: string;
        id: string;
    }[]>;
}
