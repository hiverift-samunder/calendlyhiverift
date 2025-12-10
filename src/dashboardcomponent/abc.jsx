// src/dashboardcomponent/CalendarView.jsx
import React, { useState } from "react";
import { Calendar, List } from "lucide-react";
import ScheduleSwitcherDropdown from "./createschedule";
import CalendarGrid from "./calendarbutton";
import ListView from "./listbutton";


const timezones = [
  { value: "America/New_York", label: "Eastern Time - US & Canada" },
  { value: "America/Chicago", label: "Central Time - US & Canada" },
  { value: "America/Denver", label: "Mountain Time - US & Canada" },
  { value: "America/Los_Angeles", label: "Pacific Time - US & Canada" },
  { value: "Europe/London", label: "London" },
  { value: "Europe/Paris", label: "Paris" },
  { value: "Asia/Tokyo", label: "Tokyo" },
  { value: "Australia/Sydney", label: "Sydney" },
];

const CalendarView = ({
  initialScheduleId = "default",
  initialScheduleName = "Working hours (default)",
  onScheduleChange,
  onDayClick,
  className = "",
  modalMode = false,  
  onClose = () => {},  
}) => {

  const [showListView, setShowListView] = useState(false);
  const [currentScheduleId, setCurrentScheduleId] = useState(initialScheduleId);
  const [currentScheduleName, setCurrentScheduleName] = useState(initialScheduleName);
  const [timezone, setTimezone] = useState("America/New_York");
  const [currentMonth, setCurrentMonth] = useState(new Date());

  const handleScheduleChange = (id, name) => {
    setCurrentScheduleId(id);
    setCurrentScheduleName(name);
    onScheduleChange?.(id, name);
  };

  // Header Component
  const ViewHeader = () => (
    <div className="bg-white border-b border-gray-200 px-12 py-4">
      <div className="flex justify-between items-center mb-4">
        {/* Left Side */}
        <div>
          <p className="text-xs text-gray-500 uppercase tracking-wider">Schedule</p>
          <ScheduleSwitcherDropdown
            currentScheduleId={currentScheduleId}
            currentScheduleName={currentScheduleName}
            onScheduleSelect={handleScheduleChange}
          />
        </div>

        {/* Toggle Buttons */}
        <div className="inline-flex rounded-lg border border-gray-300 bg-white p-1 shadow-sm ">
          <button
            onClick={() => setShowListView(true)}
            className={`flex items-center gap-2 px-5 py-2 rounded-md text-sm font-semibold transition-all left-10 ${
              showListView
                ? "bg-blue-600 text-white shadow-md shadow-blue-500/50"
                : "text-gray-600 hover:bg-gray-100"
            }`}
          >
            <List className={`w-5 h-5 ${showListView ? "text-white" : "text-gray-500"}`} />
            List
          </button>

          <button
            onClick={() => setShowListView(false)}
            className={`flex items-center gap-2 px-5 py-2 rounded-md text-sm font-semibold transition-all ${
              !showListView
                ? "bg-blue-600 text-white shadow-md shadow-blue-500/50"
                : "text-gray-600 hover:bg-gray-100"
            }`}
          >
            <Calendar className={`w-5 h-5 ${!showListView ? "text-white" : "text-gray-500"}`} />
            Calendar
          </button>
        </div>
      </div>

      <div className="text-sm text-gray-600">
        Active on:{" "}
        <span className="text-blue-600 font-medium underline hover:text-blue-700 cursor-pointer">
          1 event type
        </span>
      </div>
    </div>
  );

  /* ----------------------------------------
        MODAL MODE (center popup)
    ---------------------------------------- */
  if (modalMode) {
    return (
  <div
  className="
    fixed inset-0 z-[9999]
    bg-white/30 backdrop-blur-sm
    flex items-center justify-center
    px-3 sm:px-5
  "
>
  <div
    className="
      bg-white w-full max-w-4xl
      rounded-2xl shadow-xl border border-gray-200
      max-h-[90vh]
      flex flex-col
      overflow-hidden
    "
  >
    {/* Sticky Header */}
    <div className="relative border-b border-gray-200 bg-white sticky top-0 z-20">
      <button
        onClick={onClose}
        className="absolute right-3 top-4 p-2 rounded-lg hover:bg-gray-100 active:scale-95"
      >
        ✕
      </button>
      <ViewHeader />
    </div>

    {/* Main Content */}
    <div className="flex-1 overflow-y-auto p-2 sm:p-3">
      {!showListView ? (
        <CalendarGrid
          currentMonth={currentMonth}
          setCurrentMonth={setCurrentMonth}
          openDayEditor={onDayClick}
          timezone={timezone}
          setTimezone={setTimezone}
          timezones={timezones}
        />
      ) : (
        <ListView
          currentScheduleId={currentScheduleId}
          currentScheduleName={currentScheduleName}
          onScheduleChange={handleScheduleChange}
          timezone={timezone}
          setTimezone={setTimezone}
          timezones={timezones}
        />
      )}
    </div>

    {/* Footer */}
    <div className="flex justify-end gap-3 p-4 border-t bg-gray-50">
      <button
        onClick={onClose}
        className="px-4 py-2 text-gray-700 rounded-lg hover:bg-gray-200 active:scale-95"
      >
        Cancel
      </button>

      <button
        onClick={onClose}
        className="px-5 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 active:scale-95"
      >
        Apply
      </button>
    </div>
  </div>
</div>

    );
  }

  /* ----------------------------------------
        DEFAULT NON-MODAL VIEW
    ---------------------------------------- */
  return (
    <>
      {!showListView && (
        <div className={`bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden ${className}`}>
          <ViewHeader />
          <CalendarGrid
            currentMonth={currentMonth}
            setCurrentMonth={setCurrentMonth}
            openDayEditor={onDayClick}
            timezone={timezone}
            setTimezone={setTimezone}
            timezones={timezones}
          />
        </div>
      )}

      {showListView && (
        <div className={`bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden ${className}`}>
          <ViewHeader />
          <ListView
            currentScheduleId={currentScheduleId}
            currentScheduleName={currentScheduleName}
            onScheduleChange={handleScheduleChange}
            timezone={timezone}
            setTimezone={setTimezone}
            timezones={timezones}
          />
        </div>
      )}
    </>
  );
};

export default CalendarView;
