import client from './client';

export interface Booking {
  bookingId: string;
  roomId: string;
  userName: string;
  startTime: string;
  endTime: string;
  totalPrice: number;
  status: 'CONFIRMED' | 'CANCELLED';
}

export interface CreateBookingRequest {
  roomId: string;
  userName: string;
  startTime: string;
  endTime: string;
}

export interface CreateBookingResponse {
  bookingId: string;
  roomId: string;
  userName: string;
  totalPrice: number;
  status: string;
}

export interface ErrorResponse {
  error: string;
}

export const createBooking = async (
  data: CreateBookingRequest
): Promise<CreateBookingResponse> => {
  const response = await client.post<CreateBookingResponse>('/bookings', data);
  return response.data;
};

export const getBookings = async (): Promise<Booking[]> => {
  const response = await client.get<Booking[]>('/bookings');
  return response.data;
};

export const cancelBooking = async (bookingId: string): Promise<void> => {
  await client.post(`/bookings/${bookingId}/cancel`);
};
