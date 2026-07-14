import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { generateUniqueSlug } from '../../common/utils/unique-slug';
import { slugify } from '../../common/utils/slugify';
import { CategoriesRepository } from './categories.repository';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';

@Injectable()
export class CategoriesService {
  constructor(private readonly repository: CategoriesRepository) {}

  list(onlyEnabled: boolean) {
    return this.repository.findAll(onlyEnabled);
  }

  async getEnabledBySlug(slug: string) {
    const category = await this.repository.findBySlug(slug);
    if (!category || !category.isEnabled) {
      throw new NotFoundException('Category not found.');
    }
    return category;
  }

  async create(dto: CreateCategoryDto) {
    const existing = await this.repository.findByName(dto.name);
    if (existing) {
      throw new ConflictException('A category with this name already exists.');
    }

    const base = slugify(dto.name);
    const slug = await generateUniqueSlug(base, async (candidate) => {
      const matches = await this.repository.findBySlugPrefix(candidate);
      return matches.some((m) => m.slug === candidate);
    });

    return this.repository.create({ name: dto.name, slug });
  }

  async update(id: string, dto: UpdateCategoryDto) {
    const category = await this.repository.findById(id);
    if (!category) {
      throw new NotFoundException('Category not found.');
    }

    if (dto.name && dto.name !== category.name) {
      const existing = await this.repository.findByName(dto.name);
      if (existing) {
        throw new ConflictException(
          'A category with this name already exists.',
        );
      }
    }

    return this.repository.update(id, {
      name: dto.name,
      isEnabled: dto.isEnabled,
    });
  }
}
