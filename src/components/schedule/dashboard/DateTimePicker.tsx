import React, { useState, useEffect, ReactElement } from "react";
import { useAvailableSlots } from "@/hooks/useAvailableSlots";
import { getSettings } from "@/services/settings.service";

interface DateTimePickerProps {
  selectedDate: string;
  setSelectedDate: (date: string) => void;
  selectedTime: string;
  setSelectedTime: (time: string) => void;
  disabled?: boolean;
  required?: boolean;
  dateLabel?: string;
  timeLabel?: string;
}

const DateTimePicker: React.FC<DateTimePickerProps> = ({
  selectedDate,
  setSelectedDate,
  selectedTime,
  setSelectedTime,
  disabled = false,
  required = false,
  dateLabel = "Date",
  timeLabel = "Time",
}) => {
  const { availableSlots, loading } = useAvailableSlots();
  const [filteredTimes, setFilteredTimes] = useState<string[]>([]);
  const [showCalendar, setShowCalendar] = useState(false);
  const [currentMonth, setCurrentMonth] = useState<Date>(new Date()); // Start with current month for calendar display
  const [timeFormat, setTimeFormat] = useState<"12" | "24">("12"); // Default to 12-hour format

  // Fetch agency settings to get time format
  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const settingsResponse = await getSettings();
        const settings = settingsResponse.data;
        if (settings && settings.timeFormat) {
          setTimeFormat(settings.timeFormat);
        }
      } catch (err) {
        console.error("Error fetching settings:", err);
        // Keep default 12-hour format if settings can't be fetched
      }
    };

    fetchSettings();
  }, []);

  // Filter available times when date changes
  useEffect(() => {
    if (selectedDate && availableSlots.length > 0) {
      // Check if selected date is today
      const today = new Date();
      const selectedDateObj = new Date(selectedDate);
      const isToday = selectedDateObj.toDateString() === today.toDateString();

      let timesForDate = availableSlots
        .filter((slot) => slot.date === selectedDate)
        .map((slot) => slot.time);

      // If selecting today, filter out past times
      if (isToday) {
        const currentTimeInMinutes = today.getHours() * 60 + today.getMinutes();
        timesForDate = timesForDate.filter((time) => {
          const [hours, minutes] = time.split(":").map(Number);
          const timeInMinutes = hours * 60 + minutes;
          return timeInMinutes > currentTimeInMinutes;
        });
      }

      // Sort times in chronological order (by converting to minutes for comparison)
      const sortedTimes = [...timesForDate].sort((a, b) => {
        const [aHours, aMinutes] = a.split(":").map(Number);
        const [bHours, bMinutes] = b.split(":").map(Number);
        return aHours * 60 + aMinutes - (bHours * 60 + bMinutes);
      });

      setFilteredTimes(sortedTimes);
    } else {
      setFilteredTimes([]);
    }
  }, [selectedDate, availableSlots]);

  // Get unique dates from available slots
  const availableDates = [...new Set(availableSlots.map((slot) => slot.date))];

  // Check if a date is available
  const isDateAvailable = (date: string) => {
    return availableDates.includes(date);
  };

  // Handle date selection from calendar
  const handleDateSelect = (date: string) => {
    setSelectedDate(date);
    setShowCalendar(false);
  };

  // Navigate to previous month
  const prevMonth = () => {
    setCurrentMonth((prev) => {
      const newMonth = new Date(prev);
      newMonth.setMonth(newMonth.getMonth() - 1);
      return newMonth;
    });
  };

  // Navigate to next month
  const nextMonth = () => {
    setCurrentMonth((prev) => {
      const newMonth = new Date(prev);
      newMonth.setMonth(newMonth.getMonth() + 1);
      return newMonth;
    });
  };

  // Get days in month
  const getDaysInMonth = (year: number, month: number) => {
    return new Date(year, month + 1, 0).getDate();
  };

  // Get first day of month (0 = Sunday, 1 = Monday, etc.)
  const getFirstDayOfMonth = (year: number, month: number) => {
    return new Date(year, month, 1).getDay();
  };

  // Format time based on agency settings
  const formatTimeDisplay = (time: string) => {
    if (timeFormat === "24") {
      return time; // Already in 24-hour format
    }

    // Convert 24-hour format to 12-hour format with AM/PM
    try {
      const [hours, minutes] = time.split(":").map(Number);
      if (isNaN(hours) || isNaN(minutes)) return time;

      const period = hours >= 12 ? "PM" : "AM";
      const displayHours = hours % 12 || 12;
      return `${displayHours}:${minutes.toString().padStart(2, "0")} ${period}`;
    } catch (e) {
      return time; // Return original if conversion fails
    }
  };

  // Render calendar days
  const renderCalendar = () => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const daysInMonth = getDaysInMonth(year, month);
    const firstDayOfMonth = getFirstDayOfMonth(year, month);

    const days: ReactElement[] = [];

    // Add empty cells for days before the first day of the month
    for (let i = 0; i < firstDayOfMonth; i++) {
      days.push(
        <div
          key={`empty-${i}`}
          className="p-2 text-sm rounded-md bg-gray-50"
        ></div>
      );
    }

    // Add cells for each day of the month
    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(year, month, day);
      // Format date as YYYY-MM-DD without timezone conversion issues
      const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(
        day
      ).padStart(2, "0")}`;
      const isAvailableFromSlots = isDateAvailable(dateStr);
      const isSelected = selectedDate === dateStr;
      const now = new Date();
      const isToday = date.toDateString() === now.toDateString();

      // For today, we should check if there are still times available later in the day
      // regardless of whether today is in the availableSlots list
      const isTodayDate = date.toDateString() === new Date().toDateString();

      // Check if today has any potential time slots based on current time vs agency schedule
      const todayHasFutureSlots =
        isTodayDate &&
        availableSlots.some((slot) => {
          const slotDate = new Date(slot.date);
          const [hours, minutes] = slot.time.split(":").map(Number);
          const slotDateTime = new Date(slotDate);
          slotDateTime.setHours(hours, minutes, 0, 0); // Set the time portion of the date
          return (
            slotDate.toDateString() === new Date().toDateString() &&
            slotDateTime > now
          ); // Check if the time slot is in the future
        });

      // Determine if date is available for selection
      // For today: available if it's in availableSlots OR if it's today and has future time slots
      // For other dates: only if in availableSlots
      const isAvailable = isTodayDate
        ? isAvailableFromSlots || todayHasFutureSlots
        : isAvailableFromSlots;

      // Allow today if it's available and time hasn't passed
      // For today, check if all available times have passed
      let isPastDate = false;
      if (isToday && isAvailable) {
        // If it's today and available, check if all times have passed
        const todayTimes = availableSlots
          .filter((slot) => slot.date === dateStr)
          .map((slot) => slot.time);

        // If there are no available times for today, mark as past
        if (todayTimes.length === 0) {
          isPastDate = true;
        } else {
          // Check if ALL times for today have passed
          // Sort times chronologically to get the latest time
          const sortedTimes = [...todayTimes].sort((a, b) => {
            const [aHours, aMinutes] = a.split(":").map(Number);
            const [bHours, bMinutes] = b.split(":").map(Number);
            return aHours * 60 + aMinutes - (bHours * 60 + bMinutes);
          });

          const latestTime = sortedTimes[sortedTimes.length - 1];
          const [hours, minutes] = latestTime.split(":").map(Number);
          const latestDateTime = new Date(now);
          latestDateTime.setHours(hours, minutes, 0, 0); // Set to the time when the latest appointment ends, with seconds and ms to 0

          // Mark as past only if the latest time has passed
          isPastDate = now > latestDateTime;
        }
      } else {
        // For other dates, use the original logic
        const todayStart = new Date(now);
        todayStart.setHours(0, 0, 0, 0);
        isPastDate = date < todayStart;
      }

      days.push(
        <button
          key={day}
          onClick={() =>
            isAvailable && !isPastDate && handleDateSelect(dateStr)
          }
          disabled={!isAvailable || isPastDate}
          className={`p-2 text-sm rounded-md ${
            isSelected
              ? "bg-orange-600 text-white"
              : isToday
              ? "bg-blue-100 text-blue-800 font-bold"
              : isAvailable && !isPastDate
              ? "bg-white text-gray-800 hover:bg-gray-100"
              : "bg-gray-100 text-gray-400 cursor-not-allowed"
          }`}
        >
          <div className="font-medium">{day}</div>
        </button>
      );
    }

    return <div className="grid grid-cols-7 gap-1">{days}</div>;
  };

  return (
    <div>
      {/* Date Input with Calendar */}
      <div className="mb-3 sm:mb-4 md:mb-5">
        <label
          htmlFor="date-input"
          className="block text-xs sm:text-sm font-medium text-gray-700 mb-1"
        >
          {dateLabel} {required && <span className="text-red-500">*</span>}
        </label>
        <div className="relative">
          <input
            type="text"
            id="date-input"
            className="w-full border border-gray-300 rounded-md p-2 sm:p-2.5 md:p-3 text-gray-800 focus:outline-none focus:ring-2 focus:ring-orange-500 text-xs sm:text-sm"
            value={
              selectedDate
                ? new Date(selectedDate).toLocaleDateString("en-US", {
                    weekday: "long",
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })
                : ""
            }
            onClick={() => {
              if (!disabled) {
                // Reset current month to current date when calendar opens
                if (!showCalendar) {
                  setCurrentMonth(new Date());
                }
                setShowCalendar(!showCalendar);
              }
            }}
            readOnly
            placeholder="Select a date"
            aria-required={required}
            disabled={disabled || loading}
          />
          <button
            type="button"
            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500"
            onClick={() => {
              if (!disabled) {
                // Reset current month to current date when calendar opens
                if (!showCalendar) {
                  setCurrentMonth(new Date());
                }
                setShowCalendar(!showCalendar);
              }
            }}
            disabled={disabled}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5"
              viewBox="0 0 20 20"
              fill="currentColor"
            >
              <path
                fillRule="evenodd"
                d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z"
                clipRule="evenodd"
              />
            </svg>
          </button>

          {showCalendar && !disabled && (
            <div className="absolute z-10 mt-1 bg-white border border-gray-200 rounded-md shadow-lg p-3 w-full max-h-[70vh] overflow-y-auto">
              <div className="flex justify-between items-center mb-2">
                <button
                  onClick={prevMonth}
                  className="p-1 rounded-md hover:bg-gray-100"
                  aria-label="Previous month"
                  disabled={disabled}
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-5 w-5 text-gray-600"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                  >
                    <path
                      fillRule="evenodd"
                      d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z"
                      clipRule="evenodd"
                    />
                  </svg>
                </button>
                <h4 className="text-sm font-medium text-gray-700">
                  {currentMonth.toLocaleDateString("en-US", {
                    month: "long",
                    year: "numeric",
                  })}
                </h4>
                <button
                  onClick={nextMonth}
                  className="p-1 rounded-md hover:bg-gray-100"
                  aria-label="Next month"
                  disabled={disabled}
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-5 w-5 text-gray-600"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                  >
                    <path
                      fillRule="evenodd"
                      d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z"
                      clipRule="evenodd"
                    />
                  </svg>
                </button>
              </div>
              <div className="grid grid-cols-7 gap-1 mb-2">
                {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((day) => (
                  <div
                    key={day}
                    className="text-center text-xs font-medium text-gray-500 p-1"
                  >
                    {day}
                  </div>
                ))}
              </div>
              {renderCalendar()}
              <div className="mt-2 text-xs text-gray-500">
                <div className="flex items-center">
                  <div className="w-3 h-3 bg-orange-600 rounded mr-1"></div>
                  <span>Selected date</span>
                </div>
                <div className="flex items-center mt-1">
                  <div className="w-3 h-3 bg-blue-100 rounded mr-1"></div>
                  <span>Today</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Time Input */}
      <div className="mb-4 sm:mb-5 md:mb-6">
        <label
          htmlFor="time-input"
          className="block text-xs sm:text-sm font-medium text-gray-700 mb-1"
        >
          {timeLabel} {required && <span className="text-red-500">*</span>}
        </label>
        <select
          id="time-input"
          className="w-full border border-gray-300 rounded-md p-2 sm:p-2.5 md:p-3 text-gray-800 focus:outline-none focus:ring-2 focus:ring-orange-500 text-xs sm:text-sm"
          value={selectedTime}
          onChange={(e) => setSelectedTime(e.target.value)}
          aria-required={required}
          disabled={disabled || loading || !selectedDate}
        >
          <option value="">Select a time</option>
          {filteredTimes.map((time) => (
            <option key={time} value={time}>
              {formatTimeDisplay(time)}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
};

export default DateTimePicker;
