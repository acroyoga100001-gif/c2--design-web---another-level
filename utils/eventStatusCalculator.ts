/**
 * EVENT STATUS CALCULATOR
 * 
 * This utility calculates time-based and marketing-based statuses for events.
 */

import { Event, TimeStatus, MarketingStatus, EventRegistration } from '../types';
import { convertToISO, convertDateRangeToISO } from './dateConverter';

/**
 * Calculate time status based on event dates
 * Uses dateStart (ISO) if available, otherwise parses date field
 */
export const calculateTimeStatus = (event: Event): TimeStatus => {
  const now = new Date();
  now.setHours(0, 0, 0, 0); // Reset to start of day for comparison
  
  let startDate: Date | null = null;
  let endDate: Date | null = null;
  
  try {
    // PRIORITY 1: Use dateStart if available (ISO format)
    if (event.dateStart) {
      startDate = new Date(event.dateStart + 'T00:00:00');
      if (isNaN(startDate.getTime())) {
        console.warn('Invalid dateStart for event:', event.id, event.dateStart);
        startDate = null;
      } else {
        if (event.dateEnd) {
          endDate = new Date(event.dateEnd + 'T23:59:59');
          if (isNaN(endDate.getTime())) {
            endDate = null;
          }
        } else if (event.endTime) {
          // Use endTime if provided
          endDate = new Date(event.dateStart + 'T' + event.endTime + ':00');
          if (isNaN(endDate.getTime())) {
            endDate = null;
          }
        } else {
          // Default end to same day at 23:59:59
          endDate = new Date(event.dateStart + 'T23:59:59');
        }
      }
    } else if (event.date && event.date !== 'TBD') {
      // PRIORITY 2: Convert date field to ISO and use it
      const dateRange = convertDateRangeToISO(event.date);
      if (dateRange) {
        startDate = new Date(dateRange.start + 'T00:00:00');
        endDate = new Date(dateRange.end + 'T23:59:59');
        if (isNaN(startDate.getTime())) {
          startDate = null;
        }
        if (endDate && isNaN(endDate.getTime())) {
          endDate = null;
        }
      } else {
        const isoDate = convertToISO(event.date);
        if (isoDate) {
          startDate = new Date(isoDate + 'T00:00:00');
          if (isNaN(startDate.getTime())) {
            startDate = null;
          } else {
            if (event.endTime) {
              endDate = new Date(isoDate + 'T' + event.endTime + ':00');
              if (isNaN(endDate.getTime())) {
                endDate = null;
              }
            } else {
              endDate = new Date(isoDate + 'T23:59:59');
            }
          }
        }
      }
    }
    
    // If we still don't have a date, try to determine from date string
    if (!startDate) {
      console.warn('Event without valid date:', event.id, event.title, event.date, event.dateStart);
      
      // Fallback: try to determine if event is past by checking year in date string
      if (event.date && event.date !== 'TBD') {
        const currentYear = new Date().getFullYear();
        const yearMatch = event.date.match(/\d{4}/);
        if (yearMatch) {
          const eventYear = parseInt(yearMatch[0]);
          if (eventYear < currentYear) {
            return 'PAST EXPERIENCES';
          }
        }
      }
      
      return 'UPCOMING EXPERIENCES';
    }
    
    // Normalize dates to start of day for comparison
    startDate.setHours(0, 0, 0, 0);
    if (endDate) {
      endDate.setHours(23, 59, 59, 999);
    }
    
    // If event hasn't started yet
    if (now < startDate) {
      return 'UPCOMING EXPERIENCES';
    }
    
    // If event has ended (past the end date)
    if (endDate && now > endDate) {
      return 'PAST EXPERIENCES';
    }
    
    // If event is currently happening (between start and end)
    // Note: Ongoing events stay in "Upcoming Experiences" until the date has ended
    if (now >= startDate && (!endDate || now <= endDate)) {
      return 'ONGOING';
    }
    
    // Default: if start date has passed but no end date, consider it ended after the day
    if (now > startDate) {
      return 'PAST EXPERIENCES';
    }
    
  } catch (e) {
    console.error('Error calculating time status:', e, event);
    
    // Fallback: try to determine status from date string
    if (event.date && event.date !== 'TBD') {
      const currentYear = new Date().getFullYear();
      const yearMatch = event.date.match(/\d{4}/);
      if (yearMatch) {
        const eventYear = parseInt(yearMatch[0]);
        if (eventYear < currentYear) {
          return 'PAST EXPERIENCES';
        }
      }
    }
    
    return 'UPCOMING EXPERIENCES';
  }
  
  return 'UPCOMING EXPERIENCES';
};

/**
 * Parse custom date format like "22 NOV 2025"
 */
const parseCustomDate = (dateStr: string): Date => {
  const months: Record<string, number> = {
    'JAN': 0, 'JANUARY': 0, 'FEB': 1, 'FEBRUARY': 1, 'MAR': 2, 'MARCH': 2,
    'APR': 3, 'APRIL': 3, 'MAY': 4, 'JUN': 5, 'JUNE': 5,
    'JUL': 6, 'JULY': 6, 'AUG': 7, 'AUGUST': 7, 'SEP': 8, 'SEPTEMBER': 8,
    'OCT': 9, 'OCTOBER': 9, 'NOV': 10, 'NOVEMBER': 10, 'DEC': 11, 'DECEMBER': 11
  };
  
  const parts = dateStr.trim().split(/\s+/);
  if (parts.length >= 3) {
    const day = parseInt(parts[0]);
    const monthStr = parts[1].toUpperCase();
    const year = parseInt(parts[2]);
    
    if (months[monthStr] !== undefined) {
      return new Date(year, months[monthStr], day, 0, 0, 0);
    }
  }
  
  // Fallback to current date
  return new Date();
};

/**
 * Parse event date for sorting purposes
 * Uses dateStart if available, otherwise parses date field
 */
export const parseEventDateForSorting = (event: Event | string): Date => {
  // If event object is passed, use dateStart or date
  if (typeof event === 'object') {
    if (event.dateStart) {
      return new Date(event.dateStart + 'T00:00:00');
    }
    if (event.date && event.date !== 'TBD') {
      const isoDate = convertToISO(event.date);
      if (isoDate) {
        return new Date(isoDate + 'T00:00:00');
      }
    }
    return new Date(0); // Put events without date at the end
  }
  
  // Legacy: string date parsing
  const dateStr = event;
  if (!dateStr || dateStr === 'TBD') return new Date(0);
  
  const isoDate = convertToISO(dateStr);
  if (isoDate) {
    return new Date(isoDate + 'T00:00:00');
  }
  
  return new Date(0);
};

/**
 * Calculate marketing status based on paid registrations and capacity
 * Uses percentage-based logic:
 * - AVAILABLE: 0% tickets sold
 * - FEW SPOTS LEFT: 25% tickets sold
 * - 10 SPOTS LEFT: ~90% capacity (10 spots left)
 * - 6 SPOTS LEFT: ~94% capacity (6 spots left)
 * - 4 SPOTS LEFT: ~96% capacity (4 spots left)
 * - 2 SPOTS LEFT: ~98% capacity (2 spots left)
 * - FULLY BOOKED: 100% capacity
 */
export const calculateMarketingStatus = (
  event: Event,
  paidRegistrations: number
): MarketingStatus => {
  if (!event.maxCapacity || event.maxCapacity === 0) {
    return MarketingStatus.AVAILABLE;
  }
  
  const percentage = (paidRegistrations / event.maxCapacity) * 100;
  const spotsLeft = event.maxCapacity - paidRegistrations;
  
  // If fully booked (100%)
  if (paidRegistrations >= event.maxCapacity) {
    return MarketingStatus.FULLY_BOOKED;
  }
  
  // Specific spot counts (priority over percentage)
  if (spotsLeft <= 2) {
    return MarketingStatus.TWO_SPOTS_LEFT;
  }
  if (spotsLeft <= 4) {
    return MarketingStatus.FOUR_SPOTS_LEFT;
  }
  if (spotsLeft <= 6) {
    return MarketingStatus.SIX_SPOTS_LEFT;
  }
  if (spotsLeft <= 10) {
    return MarketingStatus.TEN_SPOTS_LEFT;
  }
  
  // Percentage-based: FEW SPOTS LEFT at 25%
  if (percentage >= 25) {
    return MarketingStatus.FEW_SPOTS_LEFT;
  }
  
  // AVAILABLE: 0% to 24%
  return MarketingStatus.AVAILABLE;
};

/**
 * Get count of paid registrations for an event
 */
export const getPaidRegistrationsCount = (
  eventId: string,
  registrations: EventRegistration[]
): number => {
  return registrations.filter(
    reg => reg.eventId === eventId && reg.hasPaid === true
  ).length;
};

/**
 * Calculate percentage of capacity filled
 */
export const calculateCapacityPercentage = (
  paidRegistrations: number,
  maxCapacity: number
): number => {
  if (!maxCapacity || maxCapacity === 0) return 0;
  return Math.min(100, Math.round((paidRegistrations / maxCapacity) * 100));
};

