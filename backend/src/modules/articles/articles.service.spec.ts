import {
  ConflictException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { ArticleStatus, NotificationType } from '../../../generated/prisma';
import { ArticlesService } from './articles.service';

// sanitize-article-html pulls in sanitize-html -> htmlparser2, an ESM-only
// package Jest's default CJS transform can't parse. None of the methods
// under test (submit/review/publish/getPublicBySlug/recordView) call it —
// only create()/update() do. A factory is required (not just jest.mock(path))
// because auto-mocking still loads the real module once to infer its shape.
jest.mock('../../common/utils/sanitize-article-html', () => ({
  sanitizeArticleHtml: jest.fn((html: string) => html),
}));

function buildArticle(overrides: Record<string, unknown> = {}) {
  return {
    id: 'article-1',
    slug: 'test-slug',
    headline: 'Test Headline',
    shortDescription: 'A short description of the test article for unit tests.',
    contentRich: '<p>body</p>',
    featuredImageUrl: 'https://example.com/img.png',
    mediaUrls: [],
    status: ArticleStatus.DRAFT,
    categoryId: 'cat-1',
    authorId: 'author-1',
    location: null,
    publishDate: null,
    seoMeta: { title: 't', description: 'd', keywords: [] },
    metrics: { viewsCount: 0, readingTime: 1 },
    feedbackNote: null,
    createdAt: new Date(),
    updatedAt: new Date(),
    ...overrides,
  };
}

describe('ArticlesService', () => {
  let service: ArticlesService;
  let articlesRepository: {
    findById: jest.Mock;
    findBySlug: jest.Mock;
    update: jest.Mock;
    create: jest.Mock;
    delete: jest.Mock;
    slugConflicts: jest.Mock;
    setTags: jest.Mock;
    findRelated: jest.Mock;
    findTrending: jest.Mock;
    incrementViews: jest.Mock;
  };
  let categoriesRepository: { findById: jest.Mock };
  let tagsRepository: { findOrCreateMany: jest.Mock };
  let auditLog: { record: jest.Mock };
  let queue: { schedulePublish: jest.Mock; cancelScheduledPublish: jest.Mock };
  let notifications: {
    notify: jest.Mock;
    notifyAllAdmins: jest.Mock;
    notifyMany: jest.Mock;
  };
  let revalidation: { revalidateTag: jest.Mock };

  beforeEach(() => {
    articlesRepository = {
      findById: jest.fn(),
      findBySlug: jest.fn(),
      update: jest.fn((id: string, data: Record<string, unknown>) =>
        Promise.resolve(buildArticle({ id, ...data })),
      ),
      create: jest.fn(),
      delete: jest.fn(),
      slugConflicts: jest.fn().mockResolvedValue(false),
      setTags: jest.fn(),
      findRelated: jest.fn().mockResolvedValue([]),
      findTrending: jest.fn(),
      incrementViews: jest.fn(),
    };
    categoriesRepository = { findById: jest.fn() };
    tagsRepository = { findOrCreateMany: jest.fn() };
    auditLog = { record: jest.fn() };
    queue = { schedulePublish: jest.fn(), cancelScheduledPublish: jest.fn() };
    notifications = {
      notify: jest.fn(),
      notifyAllAdmins: jest.fn(),
      notifyMany: jest.fn(),
    };
    revalidation = { revalidateTag: jest.fn() };

    service = new ArticlesService(
      articlesRepository as any,
      categoriesRepository as any,
      tagsRepository as any,
      auditLog as any,
      queue as any,
      notifications as any,
      revalidation as any,
    );
  });

  describe('submit', () => {
    it('moves a DRAFT article to PENDING_APPROVAL and notifies all admins', async () => {
      articlesRepository.findById.mockResolvedValue(
        buildArticle({ status: ArticleStatus.DRAFT, authorId: 'author-1' }),
      );

      await service.submit('article-1', 'author-1');

      expect(articlesRepository.update).toHaveBeenCalledWith('article-1', {
        status: ArticleStatus.PENDING_APPROVAL,
        feedbackNote: null,
      });
      expect(notifications.notifyAllAdmins).toHaveBeenCalledWith(
        expect.objectContaining({ type: NotificationType.ARTICLE_SUBMITTED }),
      );
    });

    it("rejects submitting another reporter's article", async () => {
      articlesRepository.findById.mockResolvedValue(
        buildArticle({ authorId: 'someone-else' }),
      );

      await expect(service.submit('article-1', 'author-1')).rejects.toThrow(
        ForbiddenException,
      );
      expect(articlesRepository.update).not.toHaveBeenCalled();
    });

    it('rejects submitting an article that is not DRAFT/REJECTED', async () => {
      articlesRepository.findById.mockResolvedValue(
        buildArticle({ status: ArticleStatus.PENDING_APPROVAL }),
      );

      await expect(service.submit('article-1', 'author-1')).rejects.toThrow(
        ConflictException,
      );
    });

    it('throws NotFoundException for a missing article', async () => {
      articlesRepository.findById.mockResolvedValue(null);

      await expect(service.submit('missing', 'author-1')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('review', () => {
    it('rejects a pending article and notifies the reporter with feedback', async () => {
      articlesRepository.findById.mockResolvedValue(
        buildArticle({ status: ArticleStatus.PENDING_APPROVAL }),
      );

      await service.review(
        'article-1',
        { decision: 'REJECT', feedbackNote: 'needs work' },
        'admin-1',
      );

      expect(articlesRepository.update).toHaveBeenCalledWith('article-1', {
        status: ArticleStatus.REJECTED,
        feedbackNote: 'needs work',
      });
      expect(notifications.notify).toHaveBeenCalledWith(
        'author-1',
        expect.objectContaining({ type: NotificationType.ARTICLE_REJECTED }),
      );
    });

    it('approves a pending article and publishes it immediately when no publishAt is given (SRS §14.2)', async () => {
      articlesRepository.findById
        .mockResolvedValueOnce(
          buildArticle({ status: ArticleStatus.PENDING_APPROVAL }),
        )
        .mockResolvedValueOnce(
          buildArticle({ status: ArticleStatus.APPROVED, slug: 'my-slug' }),
        );
      categoriesRepository.findById.mockResolvedValue({
        id: 'cat-1',
        isEnabled: true,
      });

      await service.review('article-1', { decision: 'APPROVE' }, 'admin-1');

      expect(articlesRepository.update).toHaveBeenCalledWith('article-1', {
        status: ArticleStatus.APPROVED,
        feedbackNote: null,
      });
      expect(articlesRepository.update).toHaveBeenCalledWith(
        'article-1',
        expect.objectContaining({ status: ArticleStatus.PUBLISHED }),
      );
      expect(notifications.notify).toHaveBeenCalledWith(
        'author-1',
        expect.objectContaining({ type: NotificationType.ARTICLE_PUBLISHED }),
      );
      expect(revalidation.revalidateTag).toHaveBeenCalledWith(
        'public-articles',
      );
    });

    it('rejects reviewing an article that is not PENDING_APPROVAL', async () => {
      articlesRepository.findById.mockResolvedValue(
        buildArticle({ status: ArticleStatus.DRAFT }),
      );

      await expect(
        service.review('article-1', { decision: 'APPROVE' }, 'admin-1'),
      ).rejects.toThrow(ConflictException);
    });
  });

  describe('publish', () => {
    it('publishes an APPROVED article immediately, notifies the reporter, and revalidates the site', async () => {
      articlesRepository.findById.mockResolvedValue(
        buildArticle({ status: ArticleStatus.APPROVED, slug: 'my-slug' }),
      );
      categoriesRepository.findById.mockResolvedValue({
        id: 'cat-1',
        isEnabled: true,
      });

      await service.publish('article-1', 'admin-1');

      expect(articlesRepository.update).toHaveBeenCalledWith(
        'article-1',
        expect.objectContaining({ status: ArticleStatus.PUBLISHED }),
      );
      expect(notifications.notify).toHaveBeenCalledWith(
        'author-1',
        expect.objectContaining({ type: NotificationType.ARTICLE_PUBLISHED }),
      );
      expect(revalidation.revalidateTag).toHaveBeenCalledWith(
        'public-articles',
      );
      expect(revalidation.revalidateTag).toHaveBeenCalledWith(
        'article:my-slug',
      );
    });

    it('schedules a future publish instead of publishing immediately', async () => {
      const future = new Date(Date.now() + 60 * 60 * 1000).toISOString();
      articlesRepository.findById.mockResolvedValue(
        buildArticle({ status: ArticleStatus.APPROVED }),
      );
      categoriesRepository.findById.mockResolvedValue({
        id: 'cat-1',
        isEnabled: true,
      });

      await service.publish('article-1', 'admin-1', future);

      expect(queue.schedulePublish).toHaveBeenCalled();
      expect(articlesRepository.update).toHaveBeenCalledWith(
        'article-1',
        expect.objectContaining({ status: ArticleStatus.SCHEDULED }),
      );
      expect(notifications.notify).not.toHaveBeenCalled();
      expect(revalidation.revalidateTag).not.toHaveBeenCalled();
    });

    it("enforces BR-2: refuses to publish when the article's category is disabled", async () => {
      articlesRepository.findById.mockResolvedValue(
        buildArticle({ status: ArticleStatus.APPROVED }),
      );
      categoriesRepository.findById.mockResolvedValue({
        id: 'cat-1',
        isEnabled: false,
      });

      await expect(service.publish('article-1', 'admin-1')).rejects.toThrow(
        ConflictException,
      );
      expect(articlesRepository.update).not.toHaveBeenCalled();
    });

    it('rejects publishing a DRAFT article', async () => {
      articlesRepository.findById.mockResolvedValue(
        buildArticle({ status: ArticleStatus.DRAFT }),
      );

      await expect(service.publish('article-1', 'admin-1')).rejects.toThrow(
        ConflictException,
      );
    });
  });

  describe('getPublicBySlug', () => {
    it('never increments the view count as a side effect', async () => {
      articlesRepository.findBySlug.mockResolvedValue(
        buildArticle({ status: ArticleStatus.PUBLISHED }),
      );

      await service.getPublicBySlug('test-slug');

      expect(articlesRepository.incrementViews).not.toHaveBeenCalled();
    });

    it('404s for an unpublished article', async () => {
      articlesRepository.findBySlug.mockResolvedValue(
        buildArticle({ status: ArticleStatus.DRAFT }),
      );

      await expect(service.getPublicBySlug('test-slug')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('recordView', () => {
    it('increments the view count for a published article', async () => {
      articlesRepository.findBySlug.mockResolvedValue(
        buildArticle({ id: 'article-1', status: ArticleStatus.PUBLISHED }),
      );

      await service.recordView('test-slug');

      expect(articlesRepository.incrementViews).toHaveBeenCalledWith(
        'article-1',
      );
    });
  });
});
