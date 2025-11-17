import { Booking, BookingStatus } from '../models/Booking';
import { Room } from '../models/Room';
import mongoose from 'mongoose';

export interface RoomAnalytics {
  roomId: string;
  roomName: string;
  totalHours: number;
  totalRevenue: number;
}

/**
 * Analytics Service
 * Calculates room utilization and revenue statistics
 */
export class AnalyticsService {
  /**
   * Get analytics for all rooms within a date range
   * Only includes CONFIRMED bookings
   * @param fromDate - Start date (inclusive)
   * @param toDate - End date (inclusive)
   * @returns Array of room analytics
   */
  static async getRoomAnalytics(
    fromDate: Date,
    toDate: Date
  ): Promise<RoomAnalytics[]> {
    // Get all rooms
    const rooms = await Room.find();

    // Build date range query (end of day for toDate)
    const startOfDay = new Date(fromDate);
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date(toDate);
    endOfDay.setHours(23, 59, 59, 999);

    // Aggregate confirmed bookings by room
    const bookings = await Booking.aggregate([
      {
        $match: {
          status: BookingStatus.CONFIRMED,
          startTime: { $gte: startOfDay },
          endTime: { $lte: endOfDay },
        },
      },
      {
        $group: {
          _id: '$roomId',
          totalHours: {
            $sum: {
              $divide: [{ $subtract: ['$endTime', '$startTime'] }, 1000 * 60 * 60],
            },
          },
          totalRevenue: { $sum: '$totalPrice' },
        },
      },
    ]);

    // Create a map for quick lookup
    const bookingMap = new Map(
      bookings.map((b) => [b._id, { totalHours: b.totalHours, totalRevenue: b.totalRevenue }])
    );

    // Build result array with all rooms (even if no bookings)
    const analytics: RoomAnalytics[] = rooms.map((room) => {
      const bookingData = bookingMap.get(room.id) || { totalHours: 0, totalRevenue: 0 };
      return {
        roomId: room.id,
        roomName: room.name,
        totalHours: Math.round(bookingData.totalHours * 10) / 10, // Round to 1 decimal
        totalRevenue: bookingData.totalRevenue,
      };
    });

    return analytics;
  }
}
