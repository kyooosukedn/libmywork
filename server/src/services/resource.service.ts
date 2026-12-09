import prisma from '../config/database';
import { ResourceType } from '@prisma/client';

export interface CreateResourceDto {
  title: string;
  description: string;
  type: ResourceType;
  url?: string;
  filePath?: string;
  categoryId?: string;
  tags: string[];
  isFavorite?: boolean;
}

export interface UpdateResourceDto {
  title?: string;
  description?: string;
  type?: ResourceType;
  url?: string;
  categoryId?: string;
  tags?: string[];
  isFavorite?: boolean;
}

export class ResourceService {
  async getAll(userId: string) {
    return prisma.resource.findMany({
      where: { userId },
      include: {
        category: true,
        tags: {
          include: {
            tag: true,
          },
        },
        metadata: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getById(id: string, userId: string) {
    const resource = await prisma.resource.findFirst({
      where: { id, userId },
      include: {
        category: true,
        tags: {
          include: {
            tag: true,
          },
        },
        metadata: true,
      },
    });

    if (!resource) {
      throw new Error('Resource not found');
    }

    return resource;
  }

  async create(userId: string, data: CreateResourceDto) {
    const resource = await prisma.resource.create({
      data: {
        title: data.title,
        description: data.description,
        type: data.type,
        url: data.url,
        filePath: data.filePath,
        categoryId: data.categoryId,
        isFavorite: data.isFavorite || false,
        userId,
        metadata: {
          create: {
            views: 0,
          },
        },
      },
      include: {
        category: true,
        metadata: true,
      },
    });

    if (data.tags && data.tags.length > 0) {
      for (const tagName of data.tags) {
        let tag = await prisma.tag.findFirst({
          where: { name: tagName, userId },
        });

        if (!tag) {
          tag = await prisma.tag.create({
            data: {
              name: tagName,
              color: '#3b82f6',
              userId,
              metadata: {
                create: {
                  resourceCount: 0,
                  noteCount: 0,
                },
              },
            },
          });
        }

        await prisma.resourceTag.create({
          data: {
            resourceId: resource.id,
            tagId: tag.id,
          },
        });

        await prisma.tagMetadata.update({
          where: { tagId: tag.id },
          data: {
            resourceCount: { increment: 1 },
            lastUsedAt: new Date(),
          },
        });
      }
    }

    if (data.categoryId) {
      const categoryMetadata = await prisma.categoryMetadata.findUnique({
        where: { categoryId: data.categoryId },
      });

      if (categoryMetadata) {
        await prisma.categoryMetadata.update({
          where: { categoryId: data.categoryId },
          data: { resourceCount: { increment: 1 } },
        });
      }
    }

    return this.getById(resource.id, userId);
  }

  async update(id: string, userId: string, data: UpdateResourceDto) {
    await this.getById(id, userId);

    const resource = await prisma.resource.update({
      where: { id },
      data: {
        title: data.title,
        description: data.description,
        type: data.type,
        url: data.url,
        categoryId: data.categoryId,
        isFavorite: data.isFavorite,
      },
      include: {
        category: true,
        tags: {
          include: {
            tag: true,
          },
        },
        metadata: true,
      },
    });

    if (data.tags) {
      await prisma.resourceTag.deleteMany({
        where: { resourceId: id },
      });

      for (const tagName of data.tags) {
        let tag = await prisma.tag.findFirst({
          where: { name: tagName, userId },
        });

        if (!tag) {
          tag = await prisma.tag.create({
            data: {
              name: tagName,
              color: '#3b82f6',
              userId,
              metadata: {
                create: {
                  resourceCount: 0,
                  noteCount: 0,
                },
              },
            },
          });
        }

        await prisma.resourceTag.create({
          data: {
            resourceId: id,
            tagId: tag.id,
          },
        });
      }
    }

    return resource;
  }

  async delete(id: string, userId: string) {
    await this.getById(id, userId);

    await prisma.resource.delete({
      where: { id },
    });
  }

  async toggleFavorite(id: string, userId: string) {
    const resource = await this.getById(id, userId);

    return prisma.resource.update({
      where: { id },
      data: { isFavorite: !resource.isFavorite },
      include: {
        category: true,
        tags: {
          include: {
            tag: true,
          },
        },
        metadata: true,
      },
    });
  }

  async toggleArchive(id: string, userId: string) {
    const resource = await this.getById(id, userId);

    return prisma.resource.update({
      where: { id },
      data: { isArchived: !resource.isArchived },
      include: {
        category: true,
        tags: {
          include: {
            tag: true,
          },
        },
        metadata: true,
      },
    });
  }
}

export default new ResourceService();
