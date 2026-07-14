import { TagsRepository } from './tags.repository';
export declare class PublicTagsController {
    private readonly tagsRepository;
    constructor(tagsRepository: TagsRepository);
    list(): import("generated/prisma").Prisma.PrismaPromise<{
        name: string;
        id: string;
    }[]>;
}
