import { Prisma } from '../../../generated/prisma';
import { PrismaService } from '../../prisma/prisma.service';
export declare class CategoriesRepository {
    private readonly prisma;
    constructor(prisma: PrismaService);
    findAll(onlyEnabled: boolean): Prisma.PrismaPromise<{
        name: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        slug: string;
        isEnabled: boolean;
    }[]>;
    findById(id: string): Prisma.Prisma__CategoryClient<{
        name: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        slug: string;
        isEnabled: boolean;
    } | null, null, import("generated/prisma/runtime/client").DefaultArgs, Prisma.PrismaClientOptions>;
    findByName(name: string): Prisma.Prisma__CategoryClient<{
        name: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        slug: string;
        isEnabled: boolean;
    } | null, null, import("generated/prisma/runtime/client").DefaultArgs, Prisma.PrismaClientOptions>;
    findBySlug(slug: string): Prisma.Prisma__CategoryClient<{
        name: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        slug: string;
        isEnabled: boolean;
    } | null, null, import("generated/prisma/runtime/client").DefaultArgs, Prisma.PrismaClientOptions>;
    findBySlugPrefix(slugBase: string): Prisma.PrismaPromise<{
        slug: string;
    }[]>;
    create(data: Prisma.CategoryCreateInput): Prisma.Prisma__CategoryClient<{
        name: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        slug: string;
        isEnabled: boolean;
    }, never, import("generated/prisma/runtime/client").DefaultArgs, Prisma.PrismaClientOptions>;
    update(id: string, data: Prisma.CategoryUpdateInput): Prisma.Prisma__CategoryClient<{
        name: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        slug: string;
        isEnabled: boolean;
    }, never, import("generated/prisma/runtime/client").DefaultArgs, Prisma.PrismaClientOptions>;
}
