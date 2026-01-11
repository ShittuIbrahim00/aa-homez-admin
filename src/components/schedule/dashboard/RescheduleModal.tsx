import React, { useEffect, useState } from "react";
import DateTimePicker from "./DateTimePicker";

interface RescheduleModalProps {
  isOpen: boolean;
  onClose: () => void;
  newDate: string;
  setNewDate: (date: string) => void;
  newTime: string;
  setNewTime: (time: string) => void;
  onSubmit: () => void;
  isSubmitting: boolean;
}

const RescheduleModal: React.FC<RescheduleModalProps> = ({
  isOpen,
  onClose,
  newDate,
  setNewDate,
  newTime,
  setNewTime,
  onSubmit,
  isSubmitting,
}) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Close modal on Escape key press
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener("keydown", handleEscape);
    }

    return () => {
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  // Close modal when clicking on overlay
  const handleOverlayClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black bg-opacity-50 flex items-center justify-center p-2 sm:p-4 md:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reschedule-title"
      onClick={handleOverlayClick}
    >
      <div className="bg-white rounded-lg sm:rounded-xl max-w-md w-full p-3 sm:p-4 md:p-6 shadow-2xl border border-gray-200 overflow-y-visible max-h-[98vh] focus:outline-none focus:ring-2 focus:ring-orange-400">
        {/* Title */}
        <h3
          id="reschedule-title"
          className="text-lg sm:text-xl md:text-2xl font-semibold text-gray-900 mb-3 sm:mb-4 md:mb-6"
        >
          Reschedule Appointment
        </h3>

        {loading && (
          <div className="flex justify-center py-4">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-orange-600"></div>
          </div>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-md p-3 mb-4">
            <p className="text-red-700 text-sm">{error}</p>
          </div>
        )}

        <DateTimePicker
          selectedDate={newDate}
          setSelectedDate={setNewDate}
          selectedTime={newTime}
          setSelectedTime={setNewTime}
          disabled={loading}
          required={true}
          dateLabel="New Date"
          timeLabel="New Time"
        />

        {/* Actions */}
        <div className="flex justify-end gap-2 sm:gap-3">
          <button
            onClick={onClose}
            className="px-3 py-1.5 sm:px-4 sm:py-2 md:px-5 md:py-2 rounded-md bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium border border-gray-300 shadow-sm focus:outline-none focus:ring-2 focus:ring-gray-400 text-xs sm:text-sm"
          >
            Cancel
          </button>
          <button
            onClick={onSubmit}
            disabled={isSubmitting || !newDate || !newTime}
            className={`px-3 py-1.5 sm:px-4 sm:py-2 md:px-5 md:py-2 rounded-md bg-orange-600 hover:bg-orange-700 text-white font-semibold shadow-sm focus:outline-none focus:ring-2 focus:ring-orange-500 text-xs sm:text-sm ${
              isSubmitting || !newDate || !newTime
                ? "opacity-60 cursor-not-allowed"
                : ""
            }`}
          >
            {isSubmitting ? (
              <span className="flex items-center justify-center gap-1 sm:gap-2">
                <svg
                  className="animate-spin h-3 w-3 sm:h-4 sm:w-4 md:h-5 md:w-5 text-white"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                    fill="none"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                  />
                </svg>
                <span>Submitting...</span>
              </span>
            ) : (
              "Submit"
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default RescheduleModal;
