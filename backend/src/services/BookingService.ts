import { Booking, BookingStatus, IBooking } from '../models/Booking';
import { Room, IRoom } from '../models/Room';
import { PricingService } from './PricingService';
import { z } from 'zod';

export const BookingCreateSchema = z.object({
  roomId: z.string().min(1, 'Room ID is required'),
  userName: z.string().min(1, 'User name is required'),
  startTime: z.coerce.date(),
  endTime: z.coerce.date(),
});

export interface BookingConflict {
  startTime: Date;
  endTime: Date;
}

/**
 * Booking Service
 * Handles business logic for bookings: creation, conflict checking, cancellation
 */
export class BookingService {
  /**
   * Generate unique booking ID
   */
  private static generateBookingId(): string {
    return `b${Date.now()}${Math.random().toString(36).substr(2, 5)}`;
  }

  /**
   * Check for booking conflicts
   * A conflict occurs when:
   * - New startTime < existing endTime AND new endTime > existing startTime
   * - AND existing booking is CONFIRMED
   * @param roomId - Room to check
   * @param startTime - New booking start time
   * @param endTime - New booking end time
   * @param excludeBookingId - Optional booking ID to exclude from check (for updates)
   * @returns Conflict details if found, null otherwise
   */
  static async checkConflict(
    roomId: string,
    startTime: Date,
    endTime: Date,
    excludeBookingId?: string
  ): Promise<BookingConflict | null> {
    const conflictQuery: any = {
      roomId,
      status: BookingStatus.CONFIRMED,
      $or: [
        // New booking starts before existing ends AND new booking ends after existing starts
        {
          startTime: { $lt: endTime },
          endTime: { $gt: startTime },
        },
      ],
    };

    if (excludeBookingId) {
      conflictQuery.bookingId = { $ne: excludeBookingId };
    }

    const conflict = await Booking.findOne(conflictQuery).sort({ startTime: 1 });

    if (conflict) {
      return {
        startTime: conflict.startTime,
        endTime: conflict.endTime,
      };
    }

    return null;
  }

  /**
   * Validate booking time constraints
   * @param startTime - Start time
   * @param endTime - End time
   * @throws Error if validation fails
   */
  private static validateBookingTimes(startTime: Date, endTime: Date): void {
    if (startTime >= endTime) {
      throw new Error('Start time must be before end time');
    }

    const durationMs = endTime.getTime() - startTime.getTime();
    const durationHours = durationMs / (1000 * 60 * 60);

    if (durationHours > 12) {
      throw new Error('Booking duration cannot exceed 12 hours');
    }

    if (startTime < new Date()) {
      throw new Error('Cannot book in the past');
    }
  }

  /**
   * Format conflict error message
   */
  private static formatConflictMessage(conflict: BookingConflict): string {
    const startStr = conflict.startTime.toLocaleString('en-US', {
      timeZone: 'Asia/Kolkata',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
    const endStr = conflict.endTime.toLocaleString('en-US', {
      timeZone: 'Asia/Kolkata',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });

    return `Room already booked from ${startStr} to ${endStr}`;
  }

  /**
   * Create a new booking
   * @param data - Booking data
   * @returns Created booking
   * @throws Error if validation fails or conflict exists
   */
  static async createBooking(data: {
    roomId: string;
    userName: string;
    startTime: Date;
    endTime: Date;
  }): Promise<IBooking> {
    // Validate times
    this.validateBookingTimes(data.startTime, data.endTime);

    // Check if room exists
    const room = await Room.findOne({ id: data.roomId });
    if (!room) {
      throw new Error('Room not found');
    }

    // Check for conflicts
    const conflict = await this.checkConflict(
      data.roomId,
      data.startTime,
      data.endTime
    );

    if (conflict) {
      throw new Error(this.formatConflictMessage(conflict));
    }

    // Calculate price
    const totalPrice = PricingService.calculateTotalPrice(
      room.baseHourlyRate,
      data.startTime,
      data.endTime
    );

    // Create booking
    const bookingId = this.generateBookingId();
    const booking = new Booking({
      bookingId,
      roomId: data.roomId,
      userName: data.userName,
      startTime: data.startTime,
      endTime: data.endTime,
      totalPrice,
      status: BookingStatus.CONFIRMED,
    });

    return await booking.save();
  }

  /**
   * Cancel a booking
   * Allowed only if > 2 hours before startTime
   * @param bookingId - Booking ID to cancel
   * @throws Error if booking not found or cancellation not allowed
   */
  static async cancelBooking(bookingId: string): Promise<IBooking> {
    const booking = await Booking.findOne({ bookingId });

    if (!booking) {
      throw new Error('Booking not found');
    }

    if (booking.status === BookingStatus.CANCELLED) {
      throw new Error('Booking is already cancelled');
    }

    // Check 2-hour rule (in Asia/Kolkata timezone)
    const now = new Date();
    const startTime = new Date(booking.startTime);
    const hoursUntilStart = (startTime.getTime() - now.getTime()) / (1000 * 60 * 60);

    if (hoursUntilStart <= 2) {
      throw new Error(
        'Cancellation is only allowed more than 2 hours before the booking start time'
      );
    }

    booking.status = BookingStatus.CANCELLED;
    return await booking.save();
  }

  /**
   * Get all bookings (for admin view)
   */
  static async getAllBookings(): Promise<IBooking[]> {
    return await Booking.find().sort({ startTime: 1 });
  }

  /**
   * Get booking by ID
   */
  static async getBookingById(bookingId: string): Promise<IBooking | null> {
    return await Booking.findOne({ bookingId });
  }
}
