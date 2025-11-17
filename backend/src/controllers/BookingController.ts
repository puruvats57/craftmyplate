import { Request, Response } from 'express';
import { BookingService } from '../services/BookingService';
import { BookingCreateSchema } from '../services/BookingService';

/**
 * Booking Controller
 * Handles HTTP requests for booking operations
 */
export class BookingController {
  /**
   * POST /api/bookings
   * Create a new booking
   */
  static async create(req: Request, res: Response): Promise<void> {
    try {
      // Validate request body
      const validatedData = BookingCreateSchema.parse(req.body);

      const booking = await BookingService.createBooking({
        roomId: validatedData.roomId,
        userName: validatedData.userName,
        startTime: validatedData.startTime,
        endTime: validatedData.endTime,
      });

      res.status(201).json({
        bookingId: booking.bookingId,
        roomId: booking.roomId,
        userName: booking.userName,
        totalPrice: booking.totalPrice,
        status: booking.status,
      });
    } catch (error: any) {
      if (error.name === 'ZodError') {
        res.status(400).json({ error: error.errors[0].message });
        return;
      }

      // Check if it's a conflict error
      if (error.message.includes('already booked')) {
        res.status(409).json({ error: error.message });
        return;
      }

      res.status(400).json({ error: error.message || 'Failed to create booking' });
    }
  }

  /**
   * POST /api/bookings/:id/cancel
   * Cancel a booking
   */
  static async cancel(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      const booking = await BookingService.cancelBooking(id);

      res.status(200).json({
        message: 'Booking cancelled successfully',
        bookingId: booking.bookingId,
        status: booking.status,
      });
    } catch (error: any) {
      if (error.message === 'Booking not found') {
        res.status(404).json({ error: error.message });
        return;
      }

      res.status(400).json({ error: error.message || 'Failed to cancel booking' });
    }
  }

  /**
   * GET /api/bookings
   * Get all bookings (admin view)
   */
  static async getAll(req: Request, res: Response): Promise<void> {
    try {
      const bookings = await BookingService.getAllBookings();

      res.status(200).json(
        bookings.map((booking) => ({
          bookingId: booking.bookingId,
          roomId: booking.roomId,
          userName: booking.userName,
          startTime: booking.startTime,
          endTime: booking.endTime,
          totalPrice: booking.totalPrice,
          status: booking.status,
        }))
      );
    } catch (error: any) {
      res.status(500).json({ error: 'Failed to fetch bookings' });
    }
  }
}
