export declare function generateUniqueSlug(base: string, exists: (candidate: string) => Promise<boolean>): Promise<string>;
