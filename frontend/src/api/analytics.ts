import client from './client';

export interface RoomAnalytics {
  roomId: string;
  roomName: string;
  totalHours: number;
  totalRevenue: number;
}

export const getAnalytics = async (
  from: string,
  to: string
): Promise<RoomAnalytics[]> => {
  const response = await client.get<RoomAnalytics[]>('/analytics', {
    params: { from, to },
  });
  return response.data;
};
