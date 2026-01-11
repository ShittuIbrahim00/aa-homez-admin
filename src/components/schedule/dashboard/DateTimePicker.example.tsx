import React, { useState } from "react";
import DateTimePicker from "./DateTimePicker";

// Example of how to use the DateTimePicker component
const DateTimePickerExample: React.FC = () => {
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedTime, setSelectedTime] = useState("");

  return (
    <div className="p-6">
      <h2 className="text-xl font-bold mb-4">DateTimePicker Example</h2>

      <DateTimePicker
        selectedDate={selectedDate}
        setSelectedDate={setSelectedDate}
        selectedTime={selectedTime}
        setSelectedTime={setSelectedTime}
        required={true}
        dateLabel="Appointment Date"
        timeLabel="Appointment Time"
      />

      <div className="mt-4 p-4 bg-gray-100 rounded">
        <h3 className="font-semibold">Selected Values:</h3>
        <p>Date: {selectedDate || "None"}</p>
        <p>Time: {selectedTime || "None"}</p>
      </div>
    </div>
  );
};

export default DateTimePickerExample;
