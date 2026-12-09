import { Response } from 'express';
import { validationResult } from 'express-validator';
import categoryService, {
  CreateCategoryDto,
  UpdateCategoryDto,
  MoveCategoryDto,
} from '../services/category.service';
import { AuthRequest } from '../middleware/auth.middleware';

class CategoryController {
  async getAll(req: AuthRequest, res: Response) {
    try {
      const categories = await categoryService.getAll(req.userId!);
      res.json(categories);
    } catch (error) {
      console.error('Get all categories error:', error);
      res.status(500).json({ error: 'Failed to fetch categories' });
    }
  }

  async getById(req: AuthRequest, res: Response) {
    try {
      const category = await categoryService.getById(req.params.id, req.userId!);

      if (!category) {
        return res.status(404).json({ error: 'Category not found' });
      }

      res.json(category);
    } catch (error) {
      console.error('Get category by id error:', error);
      res.status(500).json({ error: 'Failed to fetch category' });
    }
  }

  async create(req: AuthRequest, res: Response) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const data: CreateCategoryDto = req.body;
      const category = await categoryService.create(req.userId!, data);

      res.status(201).json(category);
    } catch (error) {
      console.error('Create category error:', error);
      res.status(500).json({ error: 'Failed to create category' });
    }
  }

  async update(req: AuthRequest, res: Response) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const data: UpdateCategoryDto = req.body;
      const category = await categoryService.update(
        req.params.id,
        req.userId!,
        data
      );

      if (!category) {
        return res.status(404).json({ error: 'Category not found' });
      }

      res.json(category);
    } catch (error: any) {
      console.error('Update category error:', error);
      if (error.message?.includes('circular')) {
        return res.status(400).json({ error: error.message });
      }
      res.status(500).json({ error: 'Failed to update category' });
    }
  }

  async delete(req: AuthRequest, res: Response) {
    try {
      const success = await categoryService.delete(req.params.id, req.userId!);

      if (!success) {
        return res.status(404).json({ error: 'Category not found' });
      }

      res.status(204).send();
    } catch (error) {
      console.error('Delete category error:', error);
      res.status(500).json({ error: 'Failed to delete category' });
    }
  }

  async move(req: AuthRequest, res: Response) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const data: MoveCategoryDto = req.body;
      const category = await categoryService.move(req.params.id, req.userId!, data);

      if (!category) {
        return res.status(404).json({ error: 'Category not found' });
      }

      res.json(category);
    } catch (error: any) {
      console.error('Move category error:', error);
      if (error.message?.includes('circular')) {
        return res.status(400).json({ error: error.message });
      }
      res.status(500).json({ error: 'Failed to move category' });
    }
  }
}

export default new CategoryController();
