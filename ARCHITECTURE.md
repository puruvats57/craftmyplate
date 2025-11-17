# Architecture Documentation

This document describes the architecture, design decisions, and implementation details of the Workspace Booking System.

## System Overview

The system is built with a clean architecture pattern, separating concerns into distinct layers:
- **Routes**: HTTP request handling and routing
- **Controllers**: Request/response transformation
- **Services**: Business logic
- **Models**: Data persistence (MongoDB via Mongoose)

## Data Model

### Room Model

```typescript
{
  id: string (unique, indexed)
  name: string
  baseHourlyRate: number (min: 0)
  capacity: number (min: 1)
  timestamps: true (createdAt, updatedAt)
}
```

**Indexes:**
- `id`: Unique index for fast lookups

### Booking Model

```typescript
{
  bookingId: string (unique, indexed)
  roomId: string (indexed)
  userName: string
  startTime: Date (indexed)
  endTime: Date (indexed)
  totalPrice: number (min: 0)
  status: 'CONFIRMED' | 'CANCELLED' (indexed)
  timestamps: true
}
```

**Indexes:**
- `bookingId`: Unique index
- `roomId`: For filtering by room
- `startTime`: For time-range queries
- `endTime`: For time-range queries
- `status`: For filtering confirmed bookings
- Compound: `(roomId, startTime, endTime)` - For conflict checking
- Compound: `(roomId, status, startTime, endTime)` - For analytics queries

## Conflict Detection Logic

### Algorithm

Conflict detection is performed in the `BookingService.checkConflict()` method:

1. **Query for overlapping bookings:**
   ```javascript
   {
     roomId: targetRoomId,
     status: 'CONFIRMED',
     $or: [{
       startTime: { $lt: newEndTime },
       endTime: { $gt: newStartTime }
     }]
   }
   ```

2. **Overlap condition:**
   - Two time ranges overlap if: `startA < endB AND endA > startB`
   - This handles all overlap cases:
     - Complete overlap: A completely contains B or vice versa
     - Partial overlap: A starts before B ends and ends after B starts
     - Edge case: A ends exactly when B starts (no overlap per requirement)

3. **Edge cases handled:**
   - End time = start time: Not a conflict (per requirement Q5)
   - Past bookings: Filtered by checking `startTime >= now`
   - Cancelled bookings: Excluded from conflict check (only CONFIRMED status)

### Performance

- Uses MongoDB compound index `(roomId, startTime, endTime)` for efficient queries
- Only queries CONFIRMED bookings
- Returns first conflict found (sorted by startTime)

## Dynamic Pricing Method

### Pricing Rules

1. **Peak Hours**: 10 AM - 1 PM, 4 PM - 7 PM, Monday - Friday
   - Multiplier: 1.5× base rate

2. **Off-Peak Hours**: All other times
   - Multiplier: 1.0× base rate

3. **Hour Slot Calculation**:
   - Each hour that overlaps with the booking is charged as a full hour slot
   - Example: Booking 10:30 AM - 12:30 PM uses slots:
     - 10:00-11:00 (peak)
     - 11:00-12:00 (peak)
     - 12:00-13:00 (peak)
   - Total: 3 hour slots

### Implementation

The `PricingService` class handles all pricing logic:

1. **Timezone Handling**:
   - Converts UTC dates to Asia/Kolkata for peak hour determination
   - Uses `toLocaleString()` with timezone option

2. **Hour Slot Generation**:
   - Splits booking duration into hourly slots
   - Each slot represents a full hour (e.g., 10:00-11:00)
   - Partial hours are charged as full hour slots

3. **Price Calculation**:
   ```typescript
   totalPrice = sum(hourSlots.map(slot => 
     isPeakHour(slot.start) ? baseRate * 1.5 : baseRate
   ))
   ```

### Example Calculation

**Booking:**
- Room: Base rate ₹500/hour
- Time: Monday, 10:30 AM - 12:30 PM IST
- Duration: 2 hours

**Hour Slots:**
1. 10:00-11:00 (peak, 30 min overlap → full hour) = ₹500 × 1.5 = ₹750
2. 11:00-12:00 (peak, full hour) = ₹500 × 1.5 = ₹750
3. 12:00-13:00 (peak, 30 min overlap → full hour) = ₹500 × 1.5 = ₹750

**Total: ₹2,250** (3 hour slots)

## Cancellation Policy

### Rules

- Cancellation allowed only if > 2 hours before booking start time
- Time difference calculated in milliseconds: `(startTime - now) / (1000 * 60 * 60) > 2`
- Cancelled bookings are excluded from analytics queries

### Implementation

1. **Validation**: `BookingService.cancelBooking()`
   - Checks booking exists
   - Checks booking is not already cancelled
   - Validates 2-hour rule
   - Updates status to CANCELLED

2. **Analytics Exclusion**:
   - Analytics queries filter by `status: 'CONFIRMED'`
   - Cancelled bookings don't appear in revenue/hours calculations

## Analytics Calculation

### Method

Analytics are calculated using MongoDB aggregation:

```javascript
Booking.aggregate([
  {
    $match: {
      status: 'CONFIRMED',
      startTime: { $gte: fromDate },
      endTime: { $lte: toDate }
    }
  },
  {
    $group: {
      _id: '$roomId',
      totalHours: {
        $sum: {
          $divide: [
            { $subtract: ['$endTime', '$startTime'] },
            1000 * 60 * 60  // Convert ms to hours
          ]
        }
      },
      totalRevenue: { $sum: '$totalPrice' }
    }
  }
])
```

### Results

- Groups by `roomId`
- Calculates total hours as sum of `(endTime - startTime) / 3600000`
- Calculates total revenue as sum of `totalPrice`
- Rounds hours to 1 decimal place
- Includes all rooms (even with 0 bookings)

## Error Handling

### Validation

- **Request Validation**: Uses Zod schema validation in controllers
- **Business Logic Validation**: Service layer validates business rules
- **Database Validation**: Mongoose schemas enforce data types and constraints

### Error Responses

- **400 Bad Request**: Validation errors, business rule violations
- **404 Not Found**: Resource not found (booking, room)
- **409 Conflict**: Booking conflict detected
- **500 Internal Server Error**: Server errors

### Error Format

```json
{
  "error": "Human-readable error message"
}
```

## Scaling Considerations

### Database

1. **Indexes**: Already optimized with compound indexes for conflict checking and analytics
2. **Read Replicas**: For high read traffic (analytics, room listings)
3. **Sharding**: Partition bookings by `roomId` or date ranges if data grows large

### Caching

1. **Room Data**: Cache room list (infrequently changed)
2. **Analytics**: Cache analytics results with TTL (e.g., 5 minutes)
3. **Conflict Queries**: Redis cache for recent bookings (5-10 minute TTL)

### API Optimization

1. **Pagination**: Add pagination to bookings list (`GET /api/bookings`)
2. **Filtering**: Add query params for filtering bookings (room, date range, status)
3. **Batch Operations**: Support bulk booking creation for recurring meetings

### Queue System

1. **Async Processing**: Move analytics calculation to background job queue
2. **Notification Queue**: Email/SMS notifications for booking confirmations
3. **Reminder Queue**: Send reminders 1 hour before booking

### Monitoring

1. **Metrics**: Track booking creation rate, conflict rate, cancellation rate
2. **Logging**: Structured logging for all operations
3. **Alerting**: Alert on high conflict rates or system errors

### Security

1. **Authentication**: JWT-based auth for user identification
2. **Authorization**: Role-based access control (admin vs. user)
3. **Rate Limiting**: Prevent abuse of booking API
4. **Input Sanitization**: Validate and sanitize all inputs

## Testing Strategy

### Unit Tests

- **Services**: Test pricing calculation, conflict detection, cancellation logic
- **Models**: Test schema validation and indexes

### Integration Tests

- **API Endpoints**: Test full request/response cycle
- **Database Operations**: Test CRUD operations with test database

### E2E Tests

- **Booking Flow**: Create → View → Cancel booking
- **Analytics**: Create bookings → View analytics → Verify calculations

## AI Usage Notes

This project was built with assistance from AI tools (ChatGPT, Cursor). Here's where AI was particularly helpful:

1. **Initial Structure Setup**: AI helped generate the project structure and boilerplate code following best practices
2. **MongoDB Queries**: AI assisted with complex aggregation queries for analytics
3. **TypeScript Types**: AI helped ensure proper typing throughout the codebase
4. **React Components**: AI generated initial component structure, then manually refactored for clarity
5. **Conflict Detection Logic**: AI suggested the overlap algorithm, then verified and refined manually

**Post-AI Refactoring:**
- Manually reviewed all AI-generated code
- Refactored for clarity and maintainability
- Added comprehensive comments and documentation
- Ensured consistent coding style
- Fixed edge cases and improved error handling

**Key Learning:**
The value of AI assistance comes from the human's ability to:
- Guide the AI with clear requirements
- Review and understand the generated code
- Refactor for production quality
- Add domain-specific logic and edge cases
- Maintain clean architecture principles

This demonstrates the collaborative nature of modern development with AI tools—they accelerate initial development, but human expertise ensures code quality and maintainability.
