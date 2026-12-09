import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import searchService, { SearchFilters } from '../services/search.service';

class SearchController {
  async search(req: AuthRequest, res: Response) {
    try {
      const filters: SearchFilters = {
        query: req.query.q as string,
        type: req.query.type as any,
        categoryId: req.query.categoryId as string,
        tags: req.query.tags
          ? (req.query.tags as string).split(',')
          : undefined,
        isFavorite:
          req.query.isFavorite === 'true'
            ? true
            : req.query.isFavorite === 'false'
            ? false
            : undefined,
        isPinned:
          req.query.isPinned === 'true'
            ? true
            : req.query.isPinned === 'false'
            ? false
            : undefined,
        isArchived:
          req.query.isArchived === 'true'
            ? true
            : req.query.isArchived === 'false'
            ? false
            : undefined,
      };

      const results = await searchService.search(req.userId!, filters);

      res.json(results);
    } catch (error) {
      console.error('Search error:', error);
      res.status(500).json({ error: 'Search failed' });
    }
  }

  async getRecentActivity(req: AuthRequest, res: Response) {
    try {
      const limit = parseInt(req.query.limit as string) || 10;
      const activity = await searchService.getRecentActivity(req.userId!, limit);

      res.json(activity);
    } catch (error) {
      console.error('Get recent activity error:', error);
      res.status(500).json({ error: 'Failed to fetch recent activity' });
    }
  }

  async getStatistics(req: AuthRequest, res: Response) {
    try {
      const stats = await searchService.getStatistics(req.userId!);

      res.json(stats);
    } catch (error) {
      console.error('Get statistics error:', error);
      res.status(500).json({ error: 'Failed to fetch statistics' });
    }
  }
}

export default new SearchController();
