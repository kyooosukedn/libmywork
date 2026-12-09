import prisma from '../config/database';
import { Category } from '@prisma/client';

export interface CreateCategoryDto {
  name: string;
  description?: string;
  color: string;
  icon?: string;
  parentId?: string;
}

export interface UpdateCategoryDto {
  name?: string;
  description?: string;
  color?: string;
  icon?: string;
  parentId?: string | null;
}

export interface MoveCategoryDto {
  parentId?: string | null;
  order?: number;
}

class CategoryService {
  async getAll(userId: string): Promise<Category[]> {
    return prisma.category.findMany({
      where: { userId },
      include: {
        parent: true,
        children: {
          orderBy: { order: 'asc' },
        },
        _count: {
          select: {
            resources: true,
            notes: true,
          },
        },
      },
      orderBy: { order: 'asc' },
    });
  }

  async getById(id: string, userId: string): Promise<Category | null> {
    return prisma.category.findFirst({
      where: { id, userId },
      include: {
        parent: true,
        children: {
          orderBy: { order: 'asc' },
        },
        resources: {
          orderBy: { createdAt: 'desc' },
        },
        notes: {
          orderBy: { createdAt: 'desc' },
        },
        _count: {
          select: {
            resources: true,
            notes: true,
          },
        },
      },
    });
  }

  async create(userId: string, data: CreateCategoryDto): Promise<Category> {
    // Get the highest order number for this level
    const maxOrder = await prisma.category.findFirst({
      where: {
        userId,
        parentId: data.parentId || null,
      },
      orderBy: { order: 'desc' },
      select: { order: true },
    });

    const order = maxOrder ? maxOrder.order + 1 : 0;

    return prisma.category.create({
      data: {
        name: data.name,
        description: data.description,
        color: data.color,
        icon: data.icon,
        parentId: data.parentId,
        order,
        userId,
      },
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
    });
  }

  async update(
    id: string,
    userId: string,
    data: UpdateCategoryDto
  ): Promise<Category | null> {
    const category = await this.getById(id, userId);
    if (!category) return null;

    // Prevent circular parent relationships
    if (data.parentId) {
      const isCircular = await this.wouldCreateCircular(id, data.parentId);
      if (isCircular) {
        throw new Error('Cannot set parent: would create circular reference');
      }
    }

    return prisma.category.update({
      where: { id },
      data: {
        name: data.name,
        description: data.description,
        color: data.color,
        icon: data.icon,
        parentId: data.parentId,
      },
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
    });
  }

  async delete(id: string, userId: string): Promise<boolean> {
    const category = await this.getById(id, userId);
    if (!category) return false;

    // Move children to parent's level
    await prisma.category.updateMany({
      where: { parentId: id },
      data: { parentId: category.parentId },
    });

    await prisma.category.delete({
      where: { id },
    });

    return true;
  }

  async move(
    id: string,
    userId: string,
    data: MoveCategoryDto
  ): Promise<Category | null> {
    const category = await this.getById(id, userId);
    if (!category) return null;

    // Prevent circular parent relationships
    if (data.parentId) {
      const isCircular = await this.wouldCreateCircular(id, data.parentId);
      if (isCircular) {
        throw new Error('Cannot move: would create circular reference');
      }
    }

    const updateData: any = {};

    if (data.parentId !== undefined) {
      updateData.parentId = data.parentId;
    }

    if (data.order !== undefined) {
      updateData.order = data.order;
    }

    return prisma.category.update({
      where: { id },
      data: updateData,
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
    });
  }

  private async wouldCreateCircular(
    categoryId: string,
    newParentId: string
  ): Promise<boolean> {
    if (categoryId === newParentId) return true;

    let currentParentId: string | null = newParentId;

    while (currentParentId) {
      const parent = await prisma.category.findUnique({
        where: { id: currentParentId },
        select: { parentId: true },
      });

      if (!parent) break;

      if (parent.parentId === categoryId) return true;

      currentParentId = parent.parentId;
    }

    return false;
  }
}

export default new CategoryService();
