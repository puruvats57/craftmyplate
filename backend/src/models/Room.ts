import mongoose, { Schema, Document } from 'mongoose';

export interface IRoom extends Document {
  id: string;
  name: string;
  baseHourlyRate: number;
  capacity: number;
}

const RoomSchema = new Schema<IRoom>(
  {
    id: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    baseHourlyRate: { type: Number, required: true, min: 0 },
    capacity: { type: Number, required: true, min: 1 },
  },
  { timestamps: true }
);

export const Room = mongoose.model<IRoom>('Room', RoomSchema);
