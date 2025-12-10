// src/components/AvailabilityOverrideModal.jsx
import React, { useState, useMemo } from "react";
import {
  format,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  startOfWeek,
  endOfWeek,
  isSameMonth,
  isSameDay,
  addMonths,
  subMonths,
} from "date-fns";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

// Common time options (12-hour format with AM/PM)
const TIME_OPTIONS = [
  "12:00am", "12:30am",
  "1:00am", "1:30am",
  "2:00am", "2:30am",
  "3:00am", "3:30am",
  "4:00am", "4:30am",
  "5:00am", "5:30am",
  "6:00am", "6:30am",
  "7:00am", "7:30am",
  "8:00am", "8:30am",
  "9:00am", "9:30am",
  "10:00am", "10:30am",
  "11:00am", "11:30am",
  "12:00pm", "12:30pm",
  "1:00pm", "1:30pm",
  "2:00pm", "2:30pm",
  "3:00pm", "3:30pm",
  "4:00pm", "4:30pm",
  "5:00pm", "5:30pm",
  "6:00pm", "6:30pm",
  "7:00pm", "7:30pm",
  "8:00pm", "8:30pm",
  "9:00pm", "9:30pm",
  "10:00pm", "10:30pm",
  "11:00pm", "11:30pm",
];

export default function AvailabilityOverrideModal({
  isOpen,
  onClose,
  initialDate = new Date(),
}) {
  const [editMode, setEditMode] = useState("single");
  const [selectedDate, setSelectedDate] = useState(initialDate);
  const [currentMonth, setCurrentMonth] = useState(startOfMonth(initialDate));

  const [intervals, setIntervals] = useState([
    { id: 1, from: "9:00am", to: "5:00pm" },
  ]);

  const today = new Date();
  const weekdayName = format(selectedDate, "EEEE");

  // Calendar grid
  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(monthStart);
  const gridStart = startOfWeek(monthStart, { weekStartsOn: 0 });
  const gridEnd = endOfWeek(monthEnd, { weekStartsOn: 0 });

  const calendarDays = useMemo(
    () => eachDayOfInterval({ start: gridStart, end: gridEnd }),
    [gridStart, gridEnd]
  );

  const addInterval = () => {
    setIntervals((prev) => [
      ...prev,
      { id: Date.now(), from: "9:00am", to: "5:00pm" },
    ]);
  };

  const removeInterval = (id) => {
    if (intervals.length === 1) return;
    setIntervals((prev) => prev.filter((i) => i.id !== id));
  };

  const updateInterval = (id, field, value) => {
    setIntervals((prev) =>
      prev.map((i) => (i.id === id ? { ...i, [field]: value } : i))
    );
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50 overflow-y-auto">
      <div
        className="bg-white rounded-lg shadow-xl w-full max-w-2xl my-8"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">Set Availability</h2>
          <button
            onClick={onClose}
            className="p-2 rounded-md hover:bg-gray-100 transition-colors"
            aria-label="Close"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-200">
          <button
            onClick={() => setEditMode("single")}
            className={`flex-1 px-4 py-3 text-sm font-medium transition-colors border-b-2 ${
              editMode === "single"
                ? "border-blue-600 text-blue-600"
                : "border-transparent text-gray-600 hover:text-gray-900"
            }`}
          >
            Single Date
          </button>
          <button
            onClick={() => setEditMode("recurring")}
            className={`flex-1 px-4 py-3 text-sm font-medium transition-colors border-b-2 ${
              editMode === "recurring"
                ? "border-blue-600 text-blue-600"
                : "border-transparent text-gray-600 hover:text-gray-900"
            }`}
          >
            Every {weekdayName}
          </button>
        </div>

        <div className="p-5 space-y-6">
          {/* Calendar - Single Mode */}
          {editMode === "single" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-medium text-gray-900">
                  {format(currentMonth, "MMMM yyyy")}
                </h3>
                <div className="flex gap-1">
                  <button
                    onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
                    className="p-2 rounded-md hover:bg-gray-100"
                  >
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                    </svg>
                  </button>
                  <button
                    onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
                    className="p-2 rounded-md hover:bg-gray-100"
                  >
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[560px]">
                  <thead>
                    <tr>
                      {WEEKDAYS.map((day) => (
                        <th key={day} className="text-xs font-medium text-gray-500 pb-3 text-center">
                          {day}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {Array.from({ length: 6 }).map((_, weekIdx) => (
                      <tr key={weekIdx}>
                        {calendarDays
                          .slice(weekIdx * 7, weekIdx * 7 + 7)
                          .map((date) => {
                            const inMonth = isSameMonth(date, currentMonth);
                            const isSelected = isSameDay(date, selectedDate);
                            const isToday = isSameDay(date, today);

                            return (
                              <td key={date.toISOString()} className="text-center py-1">
                                <button
                                  onClick={() => inMonth && setSelectedDate(date)}
                                  disabled={!inMonth}
                                  className={`
                                    w-10 h-10 rounded-full text-sm font-medium transition-all
                                    ${!inMonth ? "text-gray-300" : "hover:bg-gray-100"}
                                    ${isSelected ? "bg-blue-600 text-white" : ""}
                                    ${isToday && !isSelected ? "text-blue-600 font-bold" : ""}
                                  `}
                                >
                                  {format(date, "d")}
                                </button>
                              </td>
                            );
                          })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <p className="text-sm text-gray-600">
                Selected:{" "}
                <span className="font-medium text-gray-900">
                  {format(selectedDate, "EEEE, MMMM d, yyyy")}
                </span>
              </p>
            </div>
          )}

          {/* Recurring Info */}
          {editMode === "recurring" && (
            <div className="text-center py-8 bg-gray-50 rounded-lg border border-gray-200">
              <p className="text-lg font-medium text-gray-900">
                Apply to <span className="text-blue-600">every {weekdayName}</span>
              </p>
              <p className="text-sm text-gray-600 mt-1">
                Changes will apply weekly on this day
              </p>
            </div>
          )}

          {/* Time Intervals */}
          <div className="space-y-5">
            <h3 className="text-lg font-medium text-gray-900">Available Hours</h3>

            <div className="space-y-4">
              {intervals.map((interval) => (
                <div key={interval.id} className="flex items-center gap-3 flex-wrap">
                  <select
                    value={interval.from}
                    onChange={(e) => updateInterval(interval.id, "from", e.target.value)}
                    className="w-36 px-3 py-2.5 border border-gray-300 rounded-md text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
                  >
                    {TIME_OPTIONS.map((time) => (
                      <option key={time} value={time}>
                        {time}
                      </option>
                    ))}
                  </select>

                  <span className="text-gray-500 text-lg">—</span>

                  <select
                    value={interval.to}
                    onChange={(e) => updateInterval(interval.id, "to",e.target.value)}
                    className="w-36 px-3 py-2.5 border border-gray-300 rounded-md text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
                  >
                    {TIME_OPTIONS.map((time) => (
                      <option key={time} value={time}>
                        {time}
                      </option>
                    ))}
                  </select>

                  {intervals.length > 1 && (
                    <button
                      onClick={() => removeInterval(interval.id)}
                      className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors"
                    >
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2.375 2.375 0 0115.963 21H8.037a2.375 2.375 0 01-2.17-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1H9a1 1 0 00-1 1v3m8 0V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3" />
                      </svg>
                    </button>
                  )}
                </div>
              ))}
            </div>

            <button
              onClick={addInterval}
              className="text-sm font-medium text-blue-600 hover:text-blue-700 flex items-center gap-2 transition-colors"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Add another time slot
            </button>
          </div>
        </div>

        {/* Footer */}
        <div className="flex flex-col sm:flex-row gap-3 justify-end px-5 py-4 bg-gray-50 border-t border-gray-200">
          <button
            onClick={onClose}
            className="px-5 py-2.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 transition-colors order-2 sm:order-1"
          >
            Cancel
          </button>
          <button
            onClick={onClose}
            className="px-6 py-2.5 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 shadow-sm transition-colors order-1 sm:order-2"
          >
            Apply Changes
          </button>
        </div>
      </div>
    </div>
  );
}