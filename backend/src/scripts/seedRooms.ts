import dotenv from 'dotenv';
import { connectDatabase } from '../config/database';
import { RoomService } from '../services/RoomService';

dotenv.config();

const rooms = [
  { id: '101', name: 'Cabin 1', baseHourlyRate: 500, capacity: 4 },
  { id: '102', name: 'Cabin 2', baseHourlyRate: 600, capacity: 6 },
  { id: '103', name: 'Conference Hall', baseHourlyRate: 1000, capacity: 20 },
  { id: '104', name: 'Meeting Room Alpha', baseHourlyRate: 750, capacity: 8 },
  { id: '105', name: 'Collaboration Space', baseHourlyRate: 400, capacity: 10 },
];

async function seedRooms() {
  try {
    await connectDatabase();

    console.log('🌱 Seeding rooms...');

    for (const roomData of rooms) {
      try {
        // Check if room already exists
        const existing = await RoomService.getRoomById(roomData.id);
        if (existing) {
          console.log(`⏭️  Room ${roomData.id} already exists, skipping...`);
          continue;
        }

        await RoomService.createRoom(roomData);
        console.log(`✅ Created room: ${roomData.name} (${roomData.id})`);
      } catch (error: any) {
        console.error(`❌ Error creating room ${roomData.id}:`, error.message);
      }
    }

    console.log('✨ Seeding complete!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  }
}

seedRooms();
