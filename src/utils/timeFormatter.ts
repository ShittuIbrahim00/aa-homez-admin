import moment from "moment";

/**
 * Format time in 12-hour format (e.g., 2:30 PM)
 * @param time - The time to format (can be a Date object, moment object, or string)
 * @param includeSeconds - Whether to include seconds in the output
 * @returns Formatted time string in 12-hour format
 */
export const formatTime = (
  time: Date | string | moment.Moment,
  includeSeconds: boolean = false
): string => {
  const momentTime = moment(time);

  // Always use 12-hour format as requested
  return includeSeconds
    ? momentTime.format("h:mm:ss A")
    : momentTime.format("h:mm A");
};

/**
 * Format date and time in 12-hour format (e.g., Dec 13, 2023 2:30 PM)
 * @param dateTime - The date/time to format
 * @param includeSeconds - Whether to include seconds in the output
 * @returns Formatted date and time string in 12-hour format
 */
export const formatDateTime = (
  dateTime: Date | string | moment.Moment,
  includeSeconds: boolean = false
): string => {
  const momentTime = moment(dateTime);

  // Always use 12-hour format as requested
  return includeSeconds
    ? momentTime.format("MMM D, YYYY h:mm:ss A")
    : momentTime.format("MMM D, YYYY h:mm A");
};
