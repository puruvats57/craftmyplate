import { Request, Response } from 'express';
import { AnalyticsService } from '../services/AnalyticsService';

/**
 * Analytics Controller
 * Handles HTTP requests for analytics
 */
export class AnalyticsController {
  /**
   * GET /api/analytics?from=YYYY-MM-DD&to=YYYY-MM-DD
   * Get room analytics for a date range
   */
  static async getRoomAnalytics(req: Request, res: Response): Promise<void> {
    try {
      const { from, to } = req.query;

      if (!from || !to) {
        res.status(400).json({ error: 'from and to query parameters are required (YYYY-MM-DD)' });
        return;
      }

      const fromDate = new Date(from as string);
      const toDate = new Date(to as string);

      if (isNaN(fromDate.getTime()) || isNaN(toDate.getTime())) {
        res.status(400).json({ error: 'Invalid date format. Use YYYY-MM-DD' });
        return;
      }

      if (fromDate > toDate) {
        res.status(400).json({ error: 'from date must be before or equal to to date' });
        return;
      }

      const analytics = await AnalyticsService.getRoomAnalytics(fromDate, toDate);

      res.status(200).json(analytics);
    } catch (error: any) {
      res.status(500).json({ error: 'Failed to fetch analytics' });
    }
  }
}
