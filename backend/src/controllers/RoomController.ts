import { Request, Response } from 'express';
import { RoomService } from '../services/RoomService';

/**
 * Room Controller
 * Handles HTTP requests for room operations
 */
export class RoomController {
  /**
   * GET /api/rooms
   * Get all rooms
   */
  static async getAll(req: Request, res: Response): Promise<void> {
    try {
      const rooms = await RoomService.getAllRooms();

      res.status(200).json(
        rooms.map((room) => ({
          id: room.id,
          name: room.name,
          baseHourlyRate: room.baseHourlyRate,
          capacity: room.capacity,
        }))
      );
    } catch (error: any) {
      res.status(500).json({ error: 'Failed to fetch rooms' });
    }
  }
}
