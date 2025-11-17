import client from './client';

export interface Room {
  id: string;
  name: string;
  baseHourlyRate: number;
  capacity: number;
}

export const getRooms = async (): Promise<Room[]> => {
  const response = await client.get<Room[]>('/rooms');
  return response.data;
};
