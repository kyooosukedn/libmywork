import { Response } from 'express';
import { validationResult } from 'express-validator';
import tagService, { CreateTagDto, UpdateTagDto } from '../services/tag.service';
import { AuthRequest } from '../middleware/auth.middleware';

class TagController {
  async getAll(req: AuthRequest, res: Response) {
    try {
      const tags = await tagService.getAll(req.userId!);
      res.json(tags);
    } catch (error) {
      console.error('Get all tags error:', error);
      res.status(500).json({ error: 'Failed to fetch tags' });
    }
  }

  async getById(req: AuthRequest, res: Response) {
    try {
      const tag = await tagService.getById(req.params.id, req.userId!);

      if (!tag) {
        return res.status(404).json({ error: 'Tag not found' });
      }

      res.json(tag);
    } catch (error) {
      console.error('Get tag by id error:', error);
      res.status(500).json({ error: 'Failed to fetch tag' });
    }
  }

  async create(req: AuthRequest, res: Response) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const data: CreateTagDto = req.body;
      const tag = await tagService.create(req.userId!, data);

      res.status(201).json(tag);
    } catch (error: any) {
      console.error('Create tag error:', error);
      if (error.message?.includes('already exists')) {
        return res.status(400).json({ error: error.message });
      }
      res.status(500).json({ error: 'Failed to create tag' });
    }
  }

  async update(req: AuthRequest, res: Response) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const data: UpdateTagDto = req.body;
      const tag = await tagService.update(req.params.id, req.userId!, data);

      if (!tag) {
        return res.status(404).json({ error: 'Tag not found' });
      }

      res.json(tag);
    } catch (error: any) {
      console.error('Update tag error:', error);
      if (error.message?.includes('already exists')) {
        return res.status(400).json({ error: error.message });
      }
      res.status(500).json({ error: 'Failed to update tag' });
    }
  }

  async delete(req: AuthRequest, res: Response) {
    try {
      const success = await tagService.delete(req.params.id, req.userId!);

      if (!success) {
        return res.status(404).json({ error: 'Tag not found' });
      }

      res.status(204).send();
    } catch (error) {
      console.error('Delete tag error:', error);
      res.status(500).json({ error: 'Failed to delete tag' });
    }
  }

  async getPopular(req: AuthRequest, res: Response) {
    try {
      const limit = parseInt(req.query.limit as string) || 10;
      const tags = await tagService.getPopular(req.userId!, limit);
      res.json(tags);
    } catch (error) {
      console.error('Get popular tags error:', error);
      res.status(500).json({ error: 'Failed to fetch popular tags' });
    }
  }

  async getRecent(req: AuthRequest, res: Response) {
    try {
      const limit = parseInt(req.query.limit as string) || 10;
      const tags = await tagService.getRecent(req.userId!, limit);
      res.json(tags);
    } catch (error) {
      console.error('Get recent tags error:', error);
      res.status(500).json({ error: 'Failed to fetch recent tags' });
    }
  }
}

export default new TagController();
