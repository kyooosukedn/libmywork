import prisma from '../config/database';
import { Tag } from '@prisma/client';

export interface CreateTagDto {
  name: string;
  color: string;
  description?: string;
}

export interface UpdateTagDto {
  name?: string;
  color?: string;
  description?: string;
}

class TagService {
  async getAll(userId: string): Promise<Tag[]> {
    return prisma.tag.findMany({
      where: { userId },
      include: {
        metadata: true,
        resources: {
          include: {
            resource: true,
          },
        },
        notes: {
          include: {
            note: true,
          },
        },
      },
      orderBy: { name: 'asc' },
    });
  }

  async getById(id: string, userId: string): Promise<Tag | null> {
    return prisma.tag.findFirst({
      where: { id, userId },
      include: {
        metadata: true,
        resources: {
          include: {
            resource: {
              include: {
                category: true,
              },
            },
          },
        },
        notes: {
          include: {
            note: {
              include: {
                category: true,
              },
            },
          },
        },
      },
    });
  }

  async create(userId: string, data: CreateTagDto): Promise<Tag> {
    // Check if tag with same name already exists
    const existing = await prisma.tag.findFirst({
      where: {
        name: data.name,
        userId,
      },
    });

    if (existing) {
      throw new Error('Tag with this name already exists');
    }

    return prisma.tag.create({
      data: {
        name: data.name,
        color: data.color,
        description: data.description,
        userId,
        metadata: {
          create: {
            resourceCount: 0,
            noteCount: 0,
          },
        },
      },
      include: {
        metadata: true,
      },
    });
  }

  async update(
    id: string,
    userId: string,
    data: UpdateTagDto
  ): Promise<Tag | null> {
    const tag = await this.getById(id, userId);
    if (!tag) return null;

    // Check if new name conflicts with existing tag
    if (data.name && data.name !== tag.name) {
      const existing = await prisma.tag.findFirst({
        where: {
          name: data.name,
          userId,
          id: { not: id },
        },
      });

      if (existing) {
        throw new Error('Tag with this name already exists');
      }
    }

    return prisma.tag.update({
      where: { id },
      data: {
        name: data.name,
        color: data.color,
        description: data.description,
      },
      include: {
        metadata: true,
      },
    });
  }

  async delete(id: string, userId: string): Promise<boolean> {
    const tag = await this.getById(id, userId);
    if (!tag) return false;

    // Delete tag (cascade will handle relationships and metadata)
    await prisma.tag.delete({
      where: { id },
    });

    return true;
  }

  async getPopular(userId: string, limit: number = 10): Promise<Tag[]> {
    return prisma.tag.findMany({
      where: { userId },
      include: {
        metadata: true,
      },
      orderBy: [
        {
          metadata: {
            resourceCount: 'desc',
          },
        },
        {
          metadata: {
            noteCount: 'desc',
          },
        },
      ],
      take: limit,
    });
  }

  async getRecent(userId: string, limit: number = 10): Promise<Tag[]> {
    return prisma.tag.findMany({
      where: { userId },
      include: {
        metadata: true,
      },
      orderBy: {
        metadata: {
          lastUsedAt: 'desc',
        },
      },
      take: limit,
    });
  }
}

export default new TagService();
