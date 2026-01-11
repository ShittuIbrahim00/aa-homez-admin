import React, { useEffect, useRef } from "react";

interface ActionDropdownProps {
  schedule: any;
  onView: (schedule: any) => void;
  onApprove: (id: number) => void;
  onDecline: (id: number) => void;
  onReschedule: (id: number) => void;
  onClose: () => void;
}

const ActionDropdown: React.FC<ActionDropdownProps> = ({
  schedule,
  onView,
  onApprove,
  onDecline,
  onReschedule,
  onClose,
}) => {
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        onClose();
      }
    };

    // Close dropdown on Escape key
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEsc);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, [onClose]);

  const handleView = (e: React.MouseEvent) => {
    e.stopPropagation();
    onView(schedule);
    onClose();
  };

  const handleApprove = (e: React.MouseEvent) => {
    e.stopPropagation();
    onApprove(schedule.scid);
    onClose();
  };

  const handleDecline = (e: React.MouseEvent) => {
    e.stopPropagation();
    onDecline(schedule.scid);
    onClose();
  };

  const handleReschedule = (e: React.MouseEvent) => {
    e.stopPropagation();
    onReschedule(schedule.scid);
    onClose();
  };

  return (
    <div
      ref={dropdownRef}
      className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-xl py-2 border border-gray-200 z-50 transition-all duration-200 ease-in-out transform origin-top-right"
      role="menu"
      aria-orientation="vertical"
      aria-labelledby="options-menu"
    >
      <button
        onClick={handleView}
        className="block w-full text-left px-4 py-3 text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-700 transition-colors duration-150 flex items-center"
        role="menuitem"
      >
        <svg
          className="w-4 h-4 mr-3 text-blue-500"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
          ></path>
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
          ></path>
        </svg>
        View Details
      </button>

      {schedule.status.toLowerCase() === "pending" && (
        <>
          <div className="border-t border-gray-100 my-1"></div>
          <button
            onClick={handleApprove}
            className="block w-full text-left px-4 py-3 text-sm text-green-600 hover:bg-green-50 hover:text-green-700 transition-colors duration-150 flex items-center"
            role="menuitem"
          >
            <svg
              className="w-4 h-4 mr-3 text-green-500"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M5 13l4 4L19 7"
              ></path>
            </svg>
            Approve
          </button>
          <button
            onClick={handleDecline}
            className="block w-full text-left px-4 py-3 text-sm text-red-600 hover:bg-red-50 hover:text-red-700 transition-colors duration-150 flex items-center"
            role="menuitem"
          >
            <svg
              className="w-4 h-4 mr-3 text-red-500"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M6 18L18 6M6 6l12 12"
              ></path>
            </svg>
            Decline
          </button>
          <button
            onClick={handleReschedule}
            className="block w-full text-left px-4 py-3 text-sm text-amber-600 hover:bg-amber-50 hover:text-amber-700 transition-colors duration-150 flex items-center"
            role="menuitem"
          >
            <svg
              className="w-4 h-4 mr-3 text-amber-500"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
              ></path>
            </svg>
            Reschedule
          </button>
        </>
      )}
    </div>
  );
};

export default ActionDropdown;
