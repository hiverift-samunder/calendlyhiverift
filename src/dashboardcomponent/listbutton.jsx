// src/dashboardcomponent/ListView.jsx
import React, { useState, useMemo } from "react";
import {
  format,
  addMonths,
  subMonths,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  isSameMonth,
  startOfWeek,
  endOfWeek,
} from "date-fns";
import {
  Plus,
  X,
  Copy,
  Calendar as CalendarIcon,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import ScheduleSwitcherDropdown from "./createschedule";

// Time options (12-hour format with 30-min intervals)
const timeOptions = Array.from({ length: 48 }, (_, i) => {
  const hour = Math.floor(i / 2) % 12 || 12;
  const minute = i % 2 === 0 ? "00" : "30";
  const period = Math.floor(i / 2) < 12 ? "am" : "pm";
  return `${hour}:${minute}${period}`;
});

const daysOfWeek = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const WEEKDAYS = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];

// Calendar Modal for selecting override dates
function OverrideCalendarModal({ isOpen, onClose, onApply, existingOverrides = [] }) {
  const [selectedDates, setSelectedDates] = useState([]);
  const [timeRanges, setTimeRanges] = useState([
    { id: Date.now(), from: "9:00am", to: "5:00pm" },
  ]);
  const [currentMonth, setCurrentMonth] = useState(new Date());

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const toggleDate = (date) => {
    const dateStr = format(date, "yyyy-MM-dd");
    if (date < today) return;

    setSelectedDates((prev) =>
      prev.includes(dateStr)
        ? prev.filter((d) => d !== dateStr)
        : [...prev, dateStr]
    );
  };

  const addTimeRange = () => {
    setTimeRanges((prev) => [
      ...prev,
      { id: Date.now() + Math.random(), from: "9:00am", to: "5:00pm" },
    ]);
  };

  const updateTimeRange = (id, field, value) => {
    setTimeRanges((prev) =>
      prev.map((tr) => (tr.id === id ? { ...tr, [field]: value } : tr))
    );
  };

  const removeTimeRange = (id) => {
    if (timeRanges.length <= 1) return;
    setTimeRanges((prev) => prev.filter((tr) => tr.id !== id));
  };

  const handleApply = () => {
    if (selectedDates.length === 0) return;
    const cleanRanges = timeRanges.map(({ id, ...r }) => r);
    onApply({ dates: selectedDates, timeRanges: cleanRanges });
    onClose();
  };

  if (!isOpen) return null;

  // Calendar grid
  const start = startOfWeek(startOfMonth(currentMonth), { weekStartsOn: 0 });
  const end = endOfWeek(endOfMonth(currentMonth), { weekStartsOn: 0 });
  const days = eachDayOfInterval({ start, end }).slice(0, 42);

  return (
    <div className="fixed inset-0 bg-black/30 flex items-center justify-center p-4 `z-9999` overflow-auto">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg sm:max-w-xl md:max-w-3xl lg:max-w-4xl max-h-[90vh] overflow-y-auto">
        <div className="p-4 sm:p-6 border-b border-gray-200">
          <div className="flex justify-between items-center">
            <h2 className="text-lg sm:text-xl font-semibold text-gray-900">
              Select dates to override availability
            </h2>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
              <X className="w-5 h-5 sm:w-6 sm:h-6" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-gray-200">
          {/* Calendar */}
          <div className="p-4 sm:p-6">
            <div className="flex justify-between items-center mb-3 sm:mb-4">
              <button
                onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
                className="p-1 sm:p-2 hover:bg-gray-100 rounded-full"
              >
                <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
              <h3 className="text-base sm:text-lg font-medium text-gray-900">
                {format(currentMonth, "MMMM yyyy")}
              </h3>
              <button
                onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
                className="p-1 sm:p-2 hover:bg-gray-100 rounded-full"
              >
                <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
            </div>

            <div className="grid grid-cols-7 gap-1 text-center text-xs font-medium text-gray-500 mb-1 sm:mb-2">
              {WEEKDAYS.map((d) => (
                <div key={d}>{d}</div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1">
              {days.map((date, i) => {
                const dateStr = format(date, "yyyy-MM-dd");
                const isSelected = selectedDates.includes(dateStr);
                const isOverridden = existingOverrides.includes(dateStr);
                const isToday = dateStr === format(new Date(), "yyyy-MM-dd");
                const isPast = date < today;

                return (
                  <button
                    key={i}
                    onClick={() => toggleDate(date)}
                    disabled={isPast}
                    className={`
                      h-8 sm:h-10 rounded-lg text-xs sm:text-sm font-medium transition
                      ${isPast ? "text-gray-300 cursor-not-allowed" : "cursor-pointer hover:bg-gray-100"}
                      ${isSelected ? "bg-blue-600 text-white" : ""}
                      ${isOverridden && !isSelected ? "ring-2 ring-orange-500 ring-inset" : ""}
                      ${isToday && !isSelected ? "text-blue-600 font-bold" : ""}
                      ${!isSameMonth(date, currentMonth) ? "text-gray-400" : "text-gray-900"}
                    `}
                  >
                    {format(date, "d")}
                  </button>
                );
              })}
            </div>

            {selectedDates.length > 0 && (
              <p className="mt-3 sm:mt-4 text-center text-xs sm:text-sm font-medium text-blue-600">
                {selectedDates.length} date{selectedDates.length > 1 ? "s" : ""} selected
              </p>
            )}
          </div>

          {/* Time Ranges */}
          <div className="p-4 sm:p-6 bg-gray-50">
            <h3 className="text-base sm:text-lg font-medium text-gray-900 mb-3 sm:mb-4">
              Available hours
            </h3>

            <div className="space-y-2 sm:space-y-3">
              {timeRanges.map((range) => (
                <div key={range.id} className="flex flex-wrap items-center gap-2 sm:gap-3">
                  <select
                    value={range.from}
                    onChange={(e) => updateTimeRange(range.id, "from", e.target.value)}
                    className="px-3 py-1.5 sm:px-4 sm:py-2 border border-gray-300 rounded-lg text-xs sm:text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 flex-1 min-w-[100px]"
                  >
                    {timeOptions.map((t) => (
                      <option key={t}>{t}</option>
                    ))}
                  </select>
                  <span className="text-gray-500">—</span>
                  <select
                    value={range.to}
                    onChange={(e) => updateTimeRange(range.id, "to", e.target.value)}
                    className="px-3 py-1.5 sm:px-4 sm:py-2 border border-gray-300 rounded-lg text-xs sm:text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 flex-1 min-w-[100px]"
                  >
                    {timeOptions.map((t) => (
                      <option key={t}>{t}</option>
                    ))}
                  </select>
                  {timeRanges.length > 1 && (
                    <button
                      onClick={() => removeTimeRange(range.id)}
                      className="text-gray-400 hover:text-red-600"
                    >
                      <X className="w-4 h-4 sm:w-5 sm:h-5" />
                    </button>
                  )}
                </div>
              ))}
            </div>

            <button
              onClick={addTimeRange}
              className="mt-3 sm:mt-4 flex items-center gap-2 text-xs sm:text-sm text-blue-600 hover:text-blue-700 font-medium"
            >
              <Plus className="w-3 h-3 sm:w-4 sm:h-4" />
              Add another time range
            </button>
          </div>
        </div>

        <div className="p-4 sm:p-6 border-t border-gray-200 flex flex-col sm:flex-row justify-end gap-2 sm:gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 sm:px-6 sm:py-2.5 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 font-medium text-xs sm:text-base order-2 sm:order-1"
          >
            Cancel
          </button>
          <button
            onClick={handleApply}
            disabled={selectedDates.length === 0}
            className="px-4 py-2 sm:px-6 sm:py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium disabled:opacity-50 disabled:cursor-not-allowed text-xs sm:text-base order-1 sm:order-2"
          >
            Apply to {selectedDates.length} date{selectedDates.length > 1 ? "s" : ""}
          </button>
        </div>
      </div>
    </div>
  );
}

// Main ListView Component
export default function ListView({
  showListView,
  setShowListView,
  currentScheduleId,
  currentScheduleName,
  onScheduleChange,
  timezone,
  setTimezone,
  timezones,
}) {
  const [weeklyHours, setWeeklyHours] = useState(() =>
    daysOfWeek.reduce(
      (acc, day, i) => ({
        ...acc,
        [day]: i >= 1 && i <= 5 ? [{ id: Date.now() + i, from: "9:00am", to: "5:00pm" }] : [],
      }),
      {}
    )
  );

  const [dateOverrides, setDateOverrides] = useState([]);
  const [showCalendarModal, setShowCalendarModal] = useState(false);

  const overriddenDates = dateOverrides.map((o) => o.date);

  const handleCalendarApply = ({ dates, timeRanges }) => {
    setDateOverrides((prev) => {
      const filtered = prev.filter((o) => !dates.includes(o.date));
      const newOnes = dates.map((date) => ({
        date,
        slots: timeRanges.map((r, i) => ({
          id: Date.now() + Math.random() + i,
          ...r,
        })),
      }));
      return [...filtered, ...newOnes].sort((a, b) => a.date.localeCompare(b.date));
    });
  };

  const onViewChange = (e) => {
    setShowListView(e.target.value === "list");
  };

  // Weekly slots handlers
  const addWeeklySlot = (day) => {
    setWeeklyHours((prev) => ({
      ...prev,
      [day]: [...(prev[day] || []), { id: Date.now() + Math.random(), from: "9:00am", to: "5:00pm" }],
    }));
  };

  const updateWeeklySlot = (day, id, field, value) => {
    setWeeklyHours((prev) => ({
      ...prev,
      [day]: prev[day].map((s) => (s.id === id ? { ...s, [field]: value } : s)),
    }));
  };

  const removeWeeklySlot = (day, id) => {
    setWeeklyHours((prev) => ({
      ...prev,
      [day]: prev[day].filter((s) => s.id !== id),
    }));
  };

  const copyToWeekdays = (sourceDay) => {
    const slots = weeklyHours[sourceDay] || [];
    if (slots.length === 0) return;
    setWeeklyHours((prev) => {
      const copy = { ...prev };
      daysOfWeek.slice(1, 6).forEach((day) => {
        copy[day] = slots.map((s) => ({ ...s, id: Date.now() + Math.random() }));
      });
      return copy;
    });
  };

  // Override handlers
  const addOverrideSlot = (date) => {
    setDateOverrides((prev) =>
      prev.map((o) =>
        o.date === date
          ? { ...o, slots: [...o.slots, { id: Date.now() + Math.random(), from: "9:00am", to: "5:00pm" }] }
          : o
      )
    );
  };

  const updateOverrideSlot = (date, id, field, value) => {
    setDateOverrides((prev) =>
      prev.map((o) =>
        o.date === date
          ? { ...o, slots: o.slots.map((s) => (s.id === id ? { ...s, [field]: value } : s)) }
          : o
      )
    );
  };

  const removeOverrideSlot = (date, id) => {
    setDateOverrides((prev) =>
      prev
        .map((o) => (o.date === date ? { ...o, slots: o.slots.filter((s) => s.id !== id) } : o))
        .filter((o) => o.slots.length > 0)
    );
  };

  const removeOverride = (date) => {
    setDateOverrides((prev) => prev.filter((o) => o.date !== date));
  };

  return (
    <>
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        {/* Header */}
        {/* <div className="p-4 sm:p-6 border-b border-gray-200">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-3 sm:mb-4 gap-4 sm:gap-0">
            <div>
              <p className="text-xs text-gray-500">Schedule</p>
              <ScheduleSwitcherDropdown
                currentScheduleId={currentScheduleId}
                currentScheduleName={currentScheduleName}
                onScheduleSelect={onScheduleChange}
              />
            </div>
            <div className="inline-flex rounded-lg border border-gray-300 bg-white p-1">
              <label className="cursor-pointer">
                <input
                  type="radio"
                  name="view"
                  value="list"
                  className="sr-only"
                  checked={showListView}
                  onChange={onViewChange}
                />
                <div className={`px-3 py-1.5 sm:px-4 sm:py-2 rounded-md text-xs sm:text-sm font-medium transition ${showListView ? "bg-gray-100 text-gray-900" : "text-gray-600 hover:bg-gray-50"}`}>
                  List
                </div>
              </label>
              <label className="cursor-pointer">
                <input
                  type="radio"
                  name="view"
                  value="calendar"
                  className="sr-only"
                  checked={!showListView}
                  onChange={onViewChange}
                />
                <div className={`px-3 py-1.5 sm:px-4 sm:py-2 rounded-md text-xs sm:text-sm font-medium transition ${!showListView ? "bg-gray-100 text-gray-900" : "text-gray-600 hover:bg-gray-50"}`}>
                  Calendar
                </div>
              </label>
            </div>
          </div>
        </div> */}

        {/* Body */}
        <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x">
          {/* Weekly Hours */}
          <div className="p-4 sm:p-8">
            <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-2 sm:mb-2">Weekly hours</h3>
            <p className="text-xs sm:text-sm text-gray-600 mb-4 sm:mb-6">Default availability for each day</p>

            <div className="space-y-4 sm:space-y-6">
              {daysOfWeek.map((day, i) => {
                const slots = weeklyHours[day] || [];
                const isWeekday = i >= 1 && i <= 5;

                return (
                  <div key={day} className="flex gap-3 sm:gap-5">
                    <div className={`w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center text-xs sm:text-sm font-semibold text-white ${isWeekday ? "bg-gray-900" : "bg-gray-300"}`}>
                      {WEEKDAYS[i]}
                    </div>
                    <div className="flex-1">
                      {slots.length > 0 ? (
                        <div className="space-y-2 sm:space-y-3">
                          {slots.map((slot, idx) => (
                            <div key={slot.id} className="flex flex-wrap items-center gap-2 sm:gap-3">
                              <select
                                value={slot.from}
                                onChange={(e) => updateWeeklySlot(day, slot.id, "from", e.target.value)}
                                className="px-3 py-1.5 sm:px-4 sm:py-2.5 border border-gray-300 rounded-lg text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 flex-1 min-w-[90px]"
                              >
                                {timeOptions.map((t) => <option key={t}>{t}</option>)}
                              </select>
                              <span className="text-gray-500">—</span>
                              <select
                                value={slot.to}
                                onChange={(e) => updateWeeklySlot(day, slot.id, "to", e.target.value)}
                                className="px-3 py-1.5 sm:px-4 sm:py-2.5 border border-gray-300 rounded-lg text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 flex-1 min-w-[90px]"
                              >
                                {timeOptions.map((t) => <option key={t}>{t}</option>)}
                              </select>
                              <button onClick={() => removeWeeklySlot(day, slot.id)} className="text-gray-400 hover:text-red-600">
                                <X className="w-4 h-4 sm:w-5 sm:h-5" />
                              </button>
                              {idx === 0 && isWeekday && (
                                <button onClick={() => copyToWeekdays(day)} className="text-gray-400 hover:text-gray-700" title="Copy to Mon–Fri">
                                  <Copy className="w-4 h-4 sm:w-5 sm:h-5" />
                                </button>
                              )}
                            </div>
                          ))}
                          {slots.length < 4 && (
                            <button onClick={() => addWeeklySlot(day)} className="mt-1 sm:mt-2 text-xs sm:text-sm text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1">
                              <Plus className="w-3 h-3 sm:w-4 sm:h-4" /> Add time range
                            </button>
                          )}
                        </div>
                      ) : (
                        <button onClick={() => addWeeklySlot(day)} className="text-xs sm:text-sm text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1 py-1 sm:py-2">
                          <Plus className="w-3 h-3 sm:w-4 sm:h-4" /> Set hours
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Timezone */}
            <div className="mt-6 sm:mt-8 pt-4 sm:pt-6 border-t border-gray-200">
              <label className="text-xs sm:text-sm font-medium text-gray-700 block mb-1 sm:mb-2">Time zone</label>
              <div className="relative max-w-full sm:max-w-sm">
                <select
                  value={timezone}
                  onChange={(e) => setTimezone(e.target.value)}
                  className="w-full px-3 py-1.5 sm:px-4 sm:py-2.5 border border-gray-300 rounded-lg text-xs sm:text-sm appearance-none bg-white pr-8 sm:pr-10 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {timezones.map((tz) => (
                    <option key={tz.value} value={tz.value}>{tz.label}</option>
                  ))}
                </select>
                <ChevronDown className="absolute right-2 sm:right-3 top-2 sm:top-3.5 w-3 h-3 sm:w-4 sm:h-4 text-gray-400 pointer-events-none" />
              </div>
            </div>
          </div>

          {/* Date-specific overrides */}
          <div className="p-4 sm:p-8 bg-gray-50">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 sm:mb-6 gap-4 sm:gap-0">
              <div>
                <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-1 sm:mb-1">Date-specific hours</h3>
                <p className="text-xs sm:text-sm text-gray-600">Override availability for specific dates</p>
              </div>
              <button
                onClick={() => setShowCalendarModal(true)}
                className="px-4 py-2 sm:px-5 sm:py-2.5 bg-blue-600 text-white text-xs sm:text-sm font-medium rounded-lg hover:bg-blue-700 flex items-center gap-2 shadow-sm"
              >
                <Plus className="w-3 h-3 sm:w-4 sm:h-4" /> Hours
              </button>
            </div>

            <div className="space-y-3 sm:space-y-4">
              {dateOverrides.length === 0 ? (
                <div className="text-center py-8 sm:py-12 text-gray-400 border-2 border-dashed border-gray-200 rounded-xl bg-white">
                  <CalendarIcon className="w-8 h-8 sm:w-12 sm:h-12 mx-auto mb-2 sm:mb-3 text-gray-300" />
                  <p className="text-xs sm:text-sm font-medium">No date overrides yet</p>
                </div>
              ) : (
                dateOverrides.map((override) => (
                  <div key={override.date} className="bg-white rounded-xl border border-gray-200 p-4 sm:p-5 shadow-sm">
                    <div className="flex justify-between items-center mb-3 sm:mb-4">
                      <div className="flex items-center gap-2 sm:gap-3">
                        <CalendarIcon className="w-4 h-4 sm:w-5 sm:h-5 text-gray-600" />
                        <span className="text-xs sm:text-base font-medium text-gray-900">
                          {format(new Date(override.date), "EEEE, MMMM d, yyyy")}
                        </span>
                      </div>
                      <button onClick={() => removeOverride(override.date)} className="text-gray-400 hover:text-red-600">
                        <X className="w-4 h-4 sm:w-5 sm:h-5" />
                      </button>
                    </div>

                    <div className="space-y-2 sm:space-y-3">
                      {override.slots.map((slot) => (
                        <div key={slot.id} className="flex flex-wrap items-center gap-2 sm:gap-3">
                          <select
                            value={slot.from}
                            onChange={(e) => updateOverrideSlot(override.date, slot.id, "from", e.target.value)}
                            className="px-3 py-1.5 sm:px-4 sm:py-2.5 border border-gray-300 rounded-lg text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 flex-1 min-w-[90px]"
                          >
                            {timeOptions.map((t) => <option key={t}>{t}</option>)}
                          </select>
                          <span className="text-gray-500">—</span>
                          <select
                            value={slot.to}
                            onChange={(e) => updateOverrideSlot(override.date, slot.id, "to", e.target.value)}
                            className="px-3 py-1.5 sm:px-4 sm:py-2.5 border border-gray-300 rounded-lg text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 flex-1 min-w-[90px]"
                          >
                            {timeOptions.map((t) => <option key={t}>{t}</option>)}
                          </select>
                          <button onClick={() => removeOverrideSlot(override.date, slot.id)} className="text-gray-400 hover:text-red-600">
                            <X className="w-4 h-4 sm:w-5 sm:h-5" />
                          </button>
                        </div>
                      ))}
                      {override.slots.length < 4 && (
                        <button onClick={() => addOverrideSlot(override.date)} className="text-xs sm:text-sm text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1">
                          <Plus className="w-3 h-3 sm:w-4 sm:h-4" /> Add time range
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Calendar Modal */}
      <OverrideCalendarModal
        isOpen={showCalendarModal}
        onClose={() => setShowCalendarModal(false)}
        onApply={handleCalendarApply}
        existingOverrides={overriddenDates}
      />
    </>
  );
}