/**
 * Pricing Service
 * Handles dynamic pricing based on peak hours
 * Peak hours: 10 AM - 1 PM, 4 PM - 7 PM, Monday - Friday (1.5x multiplier)
 * Off-peak: base rate
 */

export class PricingService {
  private static readonly PEAK_MULTIPLIER = 1.5;
  private static readonly PEAK_HOURS = [
    { start: 10, end: 13 }, // 10 AM - 1 PM
    { start: 16, end: 19 }, // 4 PM - 7 PM
  ];

  /**
   * Check if a given hour is in peak time
   * @param date - Date object (UTC or local, will be converted to IST)
   * @returns true if peak hour, false otherwise
   */
  private static isPeakHour(date: Date): boolean {
    // Get components in Asia/Kolkata timezone
    const kolkataFormatter = new Intl.DateTimeFormat('en-US', {
      timeZone: 'Asia/Kolkata',
      weekday: 'long',
      hour: 'numeric',
      hour12: false,
    });

    const parts = kolkataFormatter.formatToParts(date);
    const dayOfWeekStr = parts.find(p => p.type === 'weekday')?.value || '';
    const hourStr = parts.find(p => p.type === 'hour')?.value || '0';
    
    // Convert weekday name to number (0 = Sunday, 6 = Saturday)
    const dayMap: { [key: string]: number } = {
      'Sunday': 0, 'Monday': 1, 'Tuesday': 2, 'Wednesday': 3,
      'Thursday': 4, 'Friday': 5, 'Saturday': 6
    };
    const dayOfWeek = dayMap[dayOfWeekStr] ?? 0;
    const hour = parseInt(hourStr, 10);

    // Only Monday (1) through Friday (5) are peak days
    if (dayOfWeek === 0 || dayOfWeek === 6) {
      return false;
    }

    // Check if hour falls within peak periods
    for (const peakPeriod of this.PEAK_HOURS) {
      if (hour >= peakPeriod.start && hour < peakPeriod.end) {
        return true;
      }
    }

    return false;
  }

  /**
   * Calculate price for a single hour slot
   * @param baseRate - Base hourly rate of the room
   * @param hourStart - Start of the hour slot
   * @returns Price for this hour
   */
  private static getHourPrice(baseRate: number, hourStart: Date): number {
    return this.isPeakHour(hourStart) ? baseRate * this.PEAK_MULTIPLIER : baseRate;
  }

  /**
   * Calculate total price for a booking duration
   * Splits the duration into hourly slots and sums up prices
   * @param baseRate - Base hourly rate
   * @param startTime - Booking start time
   * @param endTime - Booking end time
   * @returns Total price for the booking
   */
  static calculateTotalPrice(
    baseRate: number,
    startTime: Date,
    endTime: Date
  ): number {
    const totalPrice = 0;
    const hourlySlots = this.getHourlySlots(startTime, endTime);

    return hourlySlots.reduce((sum, slot) => {
      return sum + this.getHourPrice(baseRate, slot.start);
    }, totalPrice);
  }

  /**
   * Split a time range into hourly slots
   * Each hour slot that overlaps with the booking is charged as a full hour
   * @param startTime - Start time
   * @param endTime - End time
   * @returns Array of hourly slot objects with start times
   */
  private static getHourlySlots(startTime: Date, endTime: Date): Array<{ start: Date; end: Date }> {
    const slots: Array<{ start: Date; end: Date }> = [];
    
    // Get the hour slot containing the start time
    const startHour = new Date(startTime);
    startHour.setMinutes(0, 0, 0);
    
    // Get the hour slot containing the end time
    const endHour = new Date(endTime);
    endHour.setMinutes(0, 0, 0);
    
    // If end time is exactly on the hour boundary, don't include that hour
    const endHourBoundary = new Date(endTime);
    endHourBoundary.setMinutes(0, 0, 0);
    const actualEndHour = endTime.getTime() === endHourBoundary.getTime() 
      ? new Date(endHourBoundary.getTime() - 1) // Exclude the end hour if exactly on boundary
      : endHour;
    
    let currentHour = new Date(startHour);

    // Iterate through each hour slot that overlaps with the booking
    while (currentHour <= actualEndHour) {
      const slotStart = new Date(currentHour);
      const slotEnd = new Date(currentHour);
      slotEnd.setHours(slotEnd.getHours() + 1);

      slots.push({
        start: slotStart,
        end: slotEnd,
      });

      currentHour.setHours(currentHour.getHours() + 1);
    }

    return slots;
  }
}
