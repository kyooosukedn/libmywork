import { Response } from 'express';
import { validationResult } from 'express-validator';
import resourceService from '../services/resource.service';
import { AuthRequest } from '../middleware/auth.middleware';

export class ResourceController {
  async getAll(req: AuthRequest, res: Response) {
    try {
      const resources = await resourceService.getAll(req.userId!);
      res.json(resources);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch resources' });
    }
  }

  async getById(req: AuthRequest, res: Response) {
    try {
      const resource = await resourceService.getById(req.params.id, req.userId!);
      res.json(resource);
    } catch (error) {
      if (error instanceof Error && error.message === 'Resource not found') {
        return res.status(404).json({ error: error.message });
      }
      res.status(500).json({ error: 'Failed to fetch resource' });
    }
  }

  async create(req: AuthRequest, res: Response) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const resource = await resourceService.create(req.userId!, req.body);
      res.status(201).json(resource);
    } catch (error) {
      res.status(500).json({ error: 'Failed to create resource' });
    }
  }

  async update(req: AuthRequest, res: Response) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const resource = await resourceService.update(
        req.params.id,
        req.userId!,
        req.body
      );
      res.json(resource);
    } catch (error) {
      if (error instanceof Error && error.message === 'Resource not found') {
        return res.status(404).json({ error: error.message });
      }
      res.status(500).json({ error: 'Failed to update resource' });
    }
  }

  async delete(req: AuthRequest, res: Response) {
    try {
      await resourceService.delete(req.params.id, req.userId!);
      res.status(204).send();
    } catch (error) {
      if (error instanceof Error && error.message === 'Resource not found') {
        return res.status(404).json({ error: error.message });
      }
      res.status(500).json({ error: 'Failed to delete resource' });
    }
  }

  async toggleFavorite(req: AuthRequest, res: Response) {
    try {
      const resource = await resourceService.toggleFavorite(req.params.id, req.userId!);
      res.json(resource);
    } catch (error) {
      if (error instanceof Error && error.message === 'Resource not found') {
        return res.status(404).json({ error: error.message });
      }
      res.status(500).json({ error: 'Failed to toggle favorite' });
    }
  }

  async toggleArchive(req: AuthRequest, res: Response) {
    try {
      const resource = await resourceService.toggleArchive(req.params.id, req.userId!);
      res.json(resource);
    } catch (error) {
      if (error instanceof Error && error.message === 'Resource not found') {
        return res.status(404).json({ error: error.message });
      }
      res.status(500).json({ error: 'Failed to toggle archive' });
    }
  }
}

export default new ResourceController();
