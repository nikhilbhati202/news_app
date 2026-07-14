import { SeoMetaDto } from './seo-meta.dto';
export declare class CreateArticleDto {
    headline: string;
    shortDescription: string;
    contentRich: string;
    featuredImageUrl: string;
    mediaUrls?: string[];
    categoryId: string;
    tags?: string[];
    location?: string;
    seoMeta?: SeoMetaDto;
}
