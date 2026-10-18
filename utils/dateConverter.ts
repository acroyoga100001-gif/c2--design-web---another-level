/**
 * DATE CONVERTER UTILITY
 * 
 * Converts various date formats to ISO format (YYYY-MM-DD) for calculations
 */

/**
 * Convert any date format to ISO string (YYYY-MM-DD)
 * Supports:
 * - ISO format: "2025-11-22" or "2025-11-22T17:30:00"
 * - Custom format: "22 NOV 2025"
 * - Date ranges: "27-29 JUNE 2025" (returns start date)
 * - Date picker format: "2025-11-22"
 */
export const convertToISO = (dateStr: string): string | null => {
  if (!dateStr || dateStr === 'TBD' || dateStr.trim() === '') {
    return null;
  }

  // If already in ISO format (YYYY-MM-DD)
  if (dateStr.match(/^\d{4}-\d{2}-\d{2}$/)) {
    return dateStr;
  }

  // If ISO with time, extract date part
  if (dateStr.includes('T')) {
    return dateStr.split('T')[0];
  }

  try {
    // Try to parse as Date object first
    const dateObj = new Date(dateStr);
    if (!isNaN(dateObj.getTime())) {
      return formatDateToISO(dateObj);
    }

    // Handle date ranges like "27-29 JUNE 2025"
    if (dateStr.includes('-') && !dateStr.match(/^\d{4}-\d{2}-\d{2}/)) {
      const rangeMatch = dateStr.match(/(\d+)-(\d+)\s+([A-Z]+)\s+(\d+)/i);
      if (rangeMatch) {
        const [, startDay, , monthStr, year] = rangeMatch;
        const month = parseMonth(monthStr);
        if (month !== null) {
          return formatDateToISO(new Date(parseInt(year), month, parseInt(startDay)));
        }
      }
    }

    // Handle custom format like "22 NOV 2025"
    const parts = dateStr.trim().split(/\s+/);
    if (parts.length >= 3) {
      const day = parseInt(parts[0]);
      const monthStr = parts[1].toUpperCase();
      const year = parseInt(parts[2]);
      const month = parseMonth(monthStr);
      
      if (month !== null && !isNaN(day) && !isNaN(year)) {
        return formatDateToISO(new Date(year, month, day));
      }
    }

    // Try parsing as Date
    const parsed = new Date(dateStr);
    if (!isNaN(parsed.getTime())) {
      return formatDateToISO(parsed);
    }
  } catch (e) {
    console.error('Error converting date to ISO:', e, dateStr);
  }

  return null;
};

/**
 * Convert date range to ISO dates
 * Returns { start: "YYYY-MM-DD", end: "YYYY-MM-DD" } or null
 */
export const convertDateRangeToISO = (dateStr: string): { start: string; end: string } | null => {
  if (!dateStr || dateStr === 'TBD') return null;

  // Handle date ranges like "27-29 JUNE 2025"
  if (dateStr.includes('-') && !dateStr.match(/^\d{4}-\d{2}-\d{2}/)) {
    const rangeMatch = dateStr.match(/(\d+)-(\d+)\s+([A-Z]+)\s+(\d+)/i);
    if (rangeMatch) {
      const [, startDay, endDay, monthStr, year] = rangeMatch;
      const month = parseMonth(monthStr);
      if (month !== null) {
        return {
          start: formatDateToISO(new Date(parseInt(year), month, parseInt(startDay))),
          end: formatDateToISO(new Date(parseInt(year), month, parseInt(endDay)))
        };
      }
    }
  }

  // Single date - use as both start and end
  const isoDate = convertToISO(dateStr);
  if (isoDate) {
    return { start: isoDate, end: isoDate };
  }

  return null;
};

/**
 * Format Date object to ISO string (YYYY-MM-DD)
 */
const formatDateToISO = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

/**
 * Parse month string to month number (0-11)
 */
const parseMonth = (monthStr: string): number | null => {
  const months: Record<string, number> = {
    'JAN': 0, 'JANUARY': 0,
    'FEB': 1, 'FEBRUARY': 1,
    'MAR': 2, 'MARCH': 2,
    'APR': 3, 'APRIL': 3,
    'MAY': 4,
    'JUN': 5, 'JUNE': 5,
    'JUL': 6, 'JULY': 6,
    'AUG': 7, 'AUGUST': 7,
    'SEP': 8, 'SEPTEMBER': 8,
    'OCT': 9, 'OCTOBER': 9,
    'NOV': 10, 'NOVEMBER': 10,
    'DEC': 11, 'DECEMBER': 11
  };
  
  return months[monthStr.toUpperCase()] ?? null;
};

/**
 * Format ISO date to display format (e.g., "22 NOV 2025")
 */
export const formatISOToDisplay = (isoDate: string): string => {
  if (!isoDate) return '';
  
  try {
    const date = new Date(isoDate + 'T00:00:00');
    if (isNaN(date.getTime())) return isoDate;
    
    const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
    const day = date.getDate();
    const month = months[date.getMonth()];
    const year = date.getFullYear();
    
    return `${day} ${month} ${year}`;
  } catch (e) {
    return isoDate;
  }
};








