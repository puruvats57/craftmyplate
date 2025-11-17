import mongoose, { Schema, Document } from 'mongoose';

export enum BookingStatus {
  CONFIRMED = 'CONFIRMED',
  CANCELLED = 'CANCELLED',
}

export interface IBooking extends Document {
  bookingId: string;
  roomId: string;
  userName: string;
  startTime: Date;
  endTime: Date;
  totalPrice: number;
  status: BookingStatus;
}

const BookingSchema = new Schema<IBooking>(
  {
    bookingId: { type: String, required: true, unique: true },
    roomId: { type: String, required: true, index: true },
    userName: { type: String, required: true },
    startTime: { type: Date, required: true, index: true },
    endTime: { type: Date, required: true, index: true },
    totalPrice: { type: Number, required: true, min: 0 },
    status: {
      type: String,
      enum: Object.values(BookingStatus),
      default: BookingStatus.CONFIRMED,
      index: true,
    },
  },
  { timestamps: true }
);

// Compound index for efficient conflict checking
BookingSchema.index({ roomId: 1, startTime: 1, endTime: 1 });
BookingSchema.index({ roomId: 1, status: 1, startTime: 1, endTime: 1 });

export const Booking = mongoose.model<IBooking>('Booking', BookingSchema);
