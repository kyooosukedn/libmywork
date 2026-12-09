import prisma from '../config/database';
import { Resource, Note, Category, Tag } from '@prisma/client';

export interface SearchFilters {
  query?: string;
  type?: 'all' | 'resources' | 'notes' | 'categories' | 'tags';
  categoryId?: string;
  tags?: string[];
  isFavorite?: boolean;
  isPinned?: boolean;
  isArchived?: boolean;
}

export interface SearchResults {
  resources: Resource[];
  notes: Note[];
  categories: Category[];
  tags: Tag[];
  totalCount: number;
}

class SearchService {
  async search(userId: string, filters: SearchFilters): Promise<SearchResults> {
    const { query, type = 'all' } = filters;

    const results: SearchResults = {
      resources: [],
      notes: [],
      categories: [],
      tags: [],
      totalCount: 0,
    };

    // Build search conditions
    const searchCondition = query
      ? {
          OR: [
            { title: { contains: query, mode: 'insensitive' as const } },
            { description: { contains: query, mode: 'insensitive' as const } },
          ],
        }
      : {};

    // Search resources
    if (type === 'all' || type === 'resources') {
      const resourceWhere: any = {
        userId,
        ...searchCondition,
      };

      if (filters.categoryId) {
        resourceWhere.categoryId = filters.categoryId;
      }

      if (filters.isFavorite !== undefined) {
        resourceWhere.isFavorite = filters.isFavorite;
      }

      if (filters.isArchived !== undefined) {
        resourceWhere.isArchived = filters.isArchived;
      }

      if (filters.tags && filters.tags.length > 0) {
        resourceWhere.tags = {
          some: {
            tag: {
              name: { in: filters.tags },
            },
          },
        };
      }

      results.resources = await prisma.resource.findMany({
        where: resourceWhere,
        include: {
          category: true,
          tags: {
            include: {
              tag: true,
            },
          },
          metadata: true,
        },
        orderBy: { updatedAt: 'desc' },
        take: 50,
      });
    }

    // Search notes
    if (type === 'all' || type === 'notes') {
      const noteWhere: any = {
        userId,
      };

      if (query) {
        noteWhere.OR = [
          { title: { contains: query, mode: 'insensitive' as const } },
          { content: { contains: query, mode: 'insensitive' as const } },
        ];
      }

      if (filters.categoryId) {
        noteWhere.categoryId = filters.categoryId;
      }

      if (filters.isPinned !== undefined) {
        noteWhere.isPinned = filters.isPinned;
      }

      if (filters.tags && filters.tags.length > 0) {
        noteWhere.tags = {
          some: {
            tag: {
              name: { in: filters.tags },
            },
          },
        };
      }

      results.notes = await prisma.note.findMany({
        where: noteWhere,
        include: {
          category: true,
          tags: {
            include: {
              tag: true,
            },
          },
        },
        orderBy: [{ isPinned: 'desc' }, { updatedAt: 'desc' }],
        take: 50,
      });
    }

    // Search categories
    if (type === 'all' || type === 'categories') {
      const categoryWhere: any = {
        userId,
      };

      if (query) {
        categoryWhere.OR = [
          { name: { contains: query, mode: 'insensitive' as const } },
          { description: { contains: query, mode: 'insensitive' as const } },
        ];
      }

      results.categories = await prisma.category.findMany({
        where: categoryWhere,
        include: {
          parent: true,
          children: true,
          _count: {
            select: {
              resources: true,
              notes: true,
            },
          },
        },
        orderBy: { name: 'asc' },
        take: 20,
      });
    }

    // Search tags
    if (type === 'all' || type === 'tags') {
      const tagWhere: any = {
        userId,
      };

      if (query) {
        tagWhere.OR = [
          { name: { contains: query, mode: 'insensitive' as const } },
          { description: { contains: query, mode: 'insensitive' as const } },
        ];
      }

      results.tags = await prisma.tag.findMany({
        where: tagWhere,
        include: {
          metadata: true,
        },
        orderBy: { name: 'asc' },
        take: 20,
      });
    }

    // Calculate total count
    results.totalCount =
      results.resources.length +
      results.notes.length +
      results.categories.length +
      results.tags.length;

    return results;
  }

  async getRecentActivity(userId: string, limit: number = 10) {
    const recentResources = await prisma.resource.findMany({
      where: { userId },
      include: {
        category: true,
        tags: {
          include: {
            tag: true,
          },
        },
      },
      orderBy: { updatedAt: 'desc' },
      take: limit,
    });

    const recentNotes = await prisma.note.findMany({
      where: { userId },
      include: {
        category: true,
        tags: {
          include: {
            tag: true,
          },
        },
      },
      orderBy: { updatedAt: 'desc' },
      take: limit,
    });

    // Combine and sort by updatedAt
    const combined = [
      ...recentResources.map((r) => ({ ...r, itemType: 'resource' })),
      ...recentNotes.map((n) => ({ ...n, itemType: 'note' })),
    ].sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime());

    return combined.slice(0, limit);
  }

  async getStatistics(userId: string) {
    const [
      totalResources,
      totalNotes,
      totalCategories,
      totalTags,
      favoriteResources,
      pinnedNotes,
      archivedResources,
    ] = await Promise.all([
      prisma.resource.count({ where: { userId } }),
      prisma.note.count({ where: { userId } }),
      prisma.category.count({ where: { userId } }),
      prisma.tag.count({ where: { userId } }),
      prisma.resource.count({ where: { userId, isFavorite: true } }),
      prisma.note.count({ where: { userId, isPinned: true } }),
      prisma.resource.count({ where: { userId, isArchived: true } }),
    ]);

    const resourcesByType = await prisma.resource.groupBy({
      by: ['type'],
      where: { userId },
      _count: true,
    });

    return {
      totalResources,
      totalNotes,
      totalCategories,
      totalTags,
      favoriteResources,
      pinnedNotes,
      archivedResources,
      resourcesByType: resourcesByType.map((r) => ({
        type: r.type,
        count: r._count,
      })),
    };
  }
}

export default new SearchService();
