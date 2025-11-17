import { Room, IRoom } from '../models/Room';

/**
 * Room Service
 * Handles room-related operations
 */
export class RoomService {
  /**
   * Get all rooms
   */
  static async getAllRooms(): Promise<IRoom[]> {
    return await Room.find().sort({ id: 1 });
  }

  /**
   * Get room by ID
   */
  static async getRoomById(roomId: string): Promise<IRoom | null> {
    return await Room.findOne({ id: roomId });
  }

  /**
   * Create a new room
   */
  static async createRoom(data: {
    id: string;
    name: string;
    baseHourlyRate: number;
    capacity: number;
  }): Promise<IRoom> {
    const room = new Room(data);
    return await room.save();
  }
}
