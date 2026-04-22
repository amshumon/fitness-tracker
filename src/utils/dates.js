// ============================
// Date & Time Utility Functions
// ============================

/**
 * Get today's date as YYYY-MM-DD string
 */
export function getToday() {
  return formatDate(new Date());
}

/**
 * Format a Date object to YYYY-MM-DD
 */
export function formatDate(date) {
  const d = new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Get formatted display date — "Tuesday, April 22"
 */
export function getDisplayDate(date = new Date()) {
  return new Date(date).toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });
}

/**
 * Get time-based greeting
 */
export function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 5) return 'Good Night';
  if (hour < 12) return 'Good Morning';
  if (hour < 17) return 'Good Afternoon';
  if (hour < 21) return 'Good Evening';
  return 'Good Night';
}

/**
 * Get current time as HH:MM:SS string
 */
export function getLiveTime() {
  const now = new Date();
  return now.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  });
}

/**
 * Get current time as HH:MM (24h) for comparisons
 */
export function getCurrentHHMM() {
  const now = new Date();
  return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
}

/**
 * Get the display name of the day (Mon, Tue, etc.)
 */
export function getDayName(date) {
  return new Date(date).toLocaleDateString('en-US', { weekday: 'short' });
}

/**
 * Get month name
 */
export function getMonthName(date) {
  return new Date(date).toLocaleDateString('en-US', { month: 'long' });
}

/**
 * Get all days of a month as array of date strings
 */
export function getMonthDays(year, month) {
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const days = [];
  
  // Padding for the first week (start on Sunday)
  const startPad = firstDay.getDay();
  for (let i = 0; i < startPad; i++) {
    days.push(null);
  }
  
  for (let d = 1; d <= lastDay.getDate(); d++) {
    days.push(formatDate(new Date(year, month, d)));
  }
  
  return days;
}

/**
 * Calculate streak of consecutive completed days
 */
export function calculateStreak(calendarData) {
  if (!calendarData || Object.keys(calendarData).length === 0) return 0;
  
  let streak = 0;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  for (let i = 0; i < 365; i++) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    const key = formatDate(date);
    
    if (calendarData[key]?.workoutDone) {
      streak++;
    } else if (i > 0) {
      break; // Stop at first gap (allow today to be incomplete)
    }
  }
  
  return streak;
}

/**
 * Format time string (HH:MM) for display
 */
export function formatTime(timeStr) {
  if (!timeStr) return '';
  const [h, m] = timeStr.split(':');
  const hour = parseInt(h);
  const ampm = hour >= 12 ? 'PM' : 'AM';
  const displayHour = hour % 12 || 12;
  return `${displayHour}:${m} ${ampm}`;
}

/**
 * Calculate minutes until a given HH:MM time
 * Returns negative if time has passed today
 */
export function minutesUntil(timeStr) {
  if (!timeStr) return Infinity;
  const [h, m] = timeStr.split(':').map(Number);
  const now = new Date();
  const target = new Date();
  target.setHours(h, m, 0, 0);
  return Math.round((target - now) / 60000);
}

/**
 * Format minutes to human readable string
 */
export function formatMinutes(mins) {
  if (mins < 0) return 'passed';
  if (mins < 1) return 'now';
  if (mins < 60) return `in ${mins}m`;
  const hours = Math.floor(mins / 60);
  const remaining = mins % 60;
  return remaining > 0 ? `in ${hours}h ${remaining}m` : `in ${hours}h`;
}
