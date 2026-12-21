import { useState, useEffect } from "react";
import {
  ArrowLeft,
  Globe,
  ChevronDown,
  Plus,
  Copy,
  X,
  CalendarDays,
  Clock,
  Shield,
  CircleDollarSign,
  ExternalLink,
  Check,
  AlertCircle,
} from "lucide-react";
import "./AvailabilityPage.css";

const initialDays = [
  {
    name: "Monday",
    enabled: true,
    slots: [
      { start: "10:00", end: "13:00" },
      { start: "15:00", end: "18:00" },
    ],
  },
  {
    name: "Tuesday",
    enabled: true,
    slots: [
      { start: "10:00", end: "13:00" },
      { start: "14:00", end: "18:00" },
    ],
  },
  {
    name: "Wednesday",
    enabled: true,
    slots: [{ start: "10:00", end: "18:00" }],
  },
  {
    name: "Thursday",
    enabled: true,
    slots: [
      { start: "11:00", end: "13:00" },
      { start: "14:00", end: "18:00" },
    ],
  },
  { name: "Friday", enabled: true, slots: [{ start: "10:00", end: "16:00" }] },
  {
    name: "Saturday",
    enabled: true,
    slots: [{ start: "11:00", end: "14:00" }],
  },
  { name: "Sunday", enabled: false, slots: [] },
];

const initialUnavailable = [
  { id: 1, start: "2026-10-15", end: "2026-10-18", note: "Travelling" },
];

function formatDate(date) {
  if (!date) return "";
  return new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
  });
}

function formatTime12(time) {
  if (!time) return "";
  const [hours, minutes] = time.split(":").map(Number);
  const suffix = hours >= 12 ? "PM" : "AM";
  const displayHour = hours % 12 || 12;

  return `${displayHour}:${String(minutes).padStart(2, "0")} ${suffix}`;
}

function areHoursSame(source, target) {
  if (source.enabled !== target.enabled) return false;

  if (source.slots.length !== target.slots.length) return false;

  return source.slots.every(
    (slot, index) =>
      slot.start === target.slots[index].start &&
      slot.end === target.slots[index].end,
  );
}
const toDateKey = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const isDateInRange = (date, start, end) => {
  if (!start || !end) return false;
  return date >= start && date <= end;
};

const sampleExistingBookings = [
  {
    date: "2026-10-21",
    name: "Ananya Rao",
    time: "6:00 PM",
    type: "Voice",
  },
  {
    date: "2026-10-22",
    name: "Mamaearth",
    time: "2:00 PM",
    type: "Video",
  },
];

function AvailabilityPage({ onBack, onComplete }) {
  const [tab, setTab] = useState("availability");
  const [days, setDays] = useState(initialDays);
  const [pendingSlot, setPendingSlot] = useState(null);
  const [unavailable, setUnavailable] = useState(initialUnavailable);
  const [timezone, setTimezone] = useState("Asia/Kolkata");
  const [breakTime, setBreakTime] = useState("15");
  const [notice, setNotice] = useState("24");
  const [bookingWindow, setBookingWindow] = useState("30");
  const [videoPrice, setVideoPrice] = useState("1500");
  const [voicePrice, setVoicePrice] = useState("800");
  const [duration, setDuration] = useState("30");

  const [copySource, setCopySource] = useState(null);
  const [copyTargets, setCopyTargets] = useState([]);
  const [showCopy, setShowCopy] = useState(false);

  const [showUnavailable, setShowUnavailable] = useState(false);

  const [calendarMonth, setCalendarMonth] = useState(new Date(2026, 9, 1));

  const [rangeStart, setRangeStart] = useState("");
  const [rangeEnd, setRangeEnd] = useState("");
  const [unavailableNote, setUnavailableNote] = useState("");

  const [showSave, setShowSave] = useState(false);
  const [showUnsavedModal, setShowUnsavedModal] = useState(false);
  const [pendingAction, setPendingAction] = useState(null);
  const [unsavedActionType, setUnsavedActionType] = useState("leave");

  const [saved, setSaved] = useState(true);
  const [toast, setToast] = useState("");

  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!toast) return;

    const timer = setTimeout(() => {
      setToast("");
    }, 3000);

    return () => clearTimeout(timer);
  }, [toast]);

  const changeCalendarMonth = (direction) => {
    setCalendarMonth(
      (current) =>
        new Date(current.getFullYear(), current.getMonth() + direction, 1),
    );
  };

  const selectCalendarDate = (date) => {
    const dateKey = toDateKey(date);

    if (!rangeStart || rangeEnd) {
      setRangeStart(dateKey);
      setRangeEnd("");
      return;
    }

    if (dateKey < rangeStart) {
      setRangeStart(dateKey);
      setRangeEnd("");
      return;
    }

    setRangeEnd(dateKey);
  };

  const calendarDays = () => {
    const year = calendarMonth.getFullYear();
    const month = calendarMonth.getMonth();

    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);

    const offset = (firstDay.getDay() + 6) % 7;

    return [
      ...Array(offset).fill(null),
      ...Array.from(
        { length: lastDay.getDate() },
        (_, index) => new Date(year, month, index + 1),
      ),
    ];
  };

  const selectedBookings = sampleExistingBookings.filter(
    (booking) =>
      rangeStart &&
      rangeEnd &&
      booking.date >= rangeStart &&
      booking.date <= rangeEnd,
  );

  const selectedDayCount =
    rangeStart && rangeEnd
      ? Math.round(
          (new Date(`${rangeEnd}T00:00:00`) -
            new Date(`${rangeStart}T00:00:00`)) /
            86400000,
        ) + 1
      : rangeStart
        ? 1
        : 0;

  const updateDay = (dayIndex, updater) => {
    setDays((old) =>
      old.map((day, index) => (index === dayIndex ? updater(day) : day)),
    );
    setSaved(false);
  };

  const updateSlot = (dayIndex, slotIndex, key, value) => {
    updateDay(dayIndex, (day) => ({
      ...day,
      slots: day.slots.map((slot, index) =>
        index === slotIndex ? { ...slot, [key]: value } : slot,
      ),
    }));
  };

  const minutesToTime = (minutes) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;

    return `${String(hours).padStart(2, "0")}:${String(mins).padStart(2, "0")}`;
  };

  const addSlot = (dayIndex) => {
    const day = days[dayIndex];

    const latestEnd = day.slots.length
      ? Math.max(
          ...day.slots.map((slot) => {
            const [hours, minutes] = slot.end.split(":").map(Number);
            return hours * 60 + minutes;
          }),
        )
      : 18 * 60;

    const startMinutes = Math.min(latestEnd + 60, 21 * 60);
    const endMinutes = Math.min(startMinutes + 120, 23 * 60 + 30);

    setPendingSlot({
      dayIndex,
      start: minutesToTime(startMinutes),
      end: minutesToTime(endMinutes),
    });
  };

  const confirmNewSlot = () => {
    if (!pendingSlot) return;

    const { dayIndex, start, end } = pendingSlot;
    const day = days[dayIndex];

    if (start >= end) {
      setToast("End time must be after start time");
      return;
    }

    const overlaps = day.slots.some(
      (slot) => start < slot.end && end > slot.start,
    );

    if (overlaps) {
      setToast("This time overlaps an existing slot");
      return;
    }

    updateDay(dayIndex, (current) => ({
      ...current,
      enabled: true,
      slots: [...current.slots, { start, end }].sort((a, b) =>
        a.start.localeCompare(b.start),
      ),
    }));

    setPendingSlot(null);
  };

  const cancelNewSlot = () => {
    setPendingSlot(null);
  };

  const removeSlot = (dayIndex, slotIndex) => {
    updateDay(dayIndex, (day) => ({
      ...day,
      slots: day.slots.filter((_, index) => index !== slotIndex),
    }));
  };

  const copyHours = () => {
    const source = days[copySource];
    setDays((old) =>
      old.map((day, index) =>
        copyTargets.includes(index)
          ? {
              ...day,
              enabled: source.enabled,
              slots: source.slots.map((slot) => ({ ...slot })),
            }
          : day,
      ),
    );
    setSaved(false);
    setShowCopy(false);
    setCopyTargets([]);
    setToast("Hours copied successfully");
  };

  const addUnavailableDays = () => {
    if (!rangeStart || !rangeEnd || rangeEnd < rangeStart) return;

    setUnavailable((old) => [
      ...old,
      {
        id: Date.now(),
        start: rangeStart,
        end: rangeEnd,
        note: unavailableNote.trim() || "Unavailable all day",
      },
    ]);

    setSaved(false);
    setShowUnavailable(false);
    setRangeStart("");
    setRangeEnd("");
    setUnavailableNote("");
    setToast("Unavailable days added");
  };

  const handleUnsavedNavigation = (action, type = "leave") => {
    if (!saved) {
      setPendingAction(() => action);
      setUnsavedActionType(type);
      setShowUnsavedModal(true);
    } else {
      action();
    }
  };

  const saveSettings = (onComplete) => {
    setShowSave(false);
    setIsSaving(true);
    setToast("");

    setTimeout(() => {
      setIsSaving(false);
      setSaved(true);
      setToast("Availability saved · Your booked calls stay as they are");

      if (onComplete) {
        onComplete();
      }
    }, 1200);
  };

  const resetRules = () => {
    setBreakTime("15");
    setNotice("24");
    setBookingWindow("30");
    setSaved(false);
  };

  const removeUnavailable = (id) => {
    setUnavailable((old) => old.filter((item) => item.id !== id));
    setSaved(false);
  };

  const copyBookingLink = async () => {
    try {
      await navigator.clipboard.writeText("https://creator.link/aisha");
      setToast("Booking link copied");
    } catch {
      setToast("Unable to copy booking link");
    }
  };

  const openBookingPage = () => {
    window.open("https://creator.link/aisha", "_blank", "noopener,noreferrer");
  };

  return (
    <div className="availability-page">
      <header className="availability-header">
        <div className="availability-heading">
          <button
            className="availability-back"
            onClick={() => handleUnsavedNavigation(onBack)}
          >
            <ArrowLeft size={15} /> Bookings
          </button>
          <h1>Availability</h1>
          <p>Set when people can book you, and what your calls cost.</p>
        </div>

        <div className="availability-header-actions">
          <label className="timezone-select">
            <Globe size={14} />
            <select
              value={timezone}
              onChange={(e) => {
                setTimezone(e.target.value);
                setSaved(false);
              }}
            >
              <option value="Asia/Kolkata">Asia/Kolkata (IST)</option>
              <option value="Asia/Dubai">Asia/Dubai (GST)</option>
              <option value="Europe/London">Europe/London</option>
              <option value="America/New_York">America/New York</option>
            </select>
            <ChevronDown size={13} />
          </label>

          <button
            className="availability-save"
            disabled={saved || isSaving}
            onClick={() => setShowSave(true)}
          >
            {isSaving ? "Saving..." : saved ? "Saved" : "Save availability"}
          </button>
        </div>
      </header>

      <div className="availability-tabs">
        <button
          className={tab === "availability" ? "active" : ""}
          onClick={() => setTab("availability")}
        >
          <CalendarDays size={15} />
          Availability
        </button>

        <button
          className={tab === "pricing" ? "active" : ""}
          onClick={() =>
            handleUnsavedNavigation(() => setTab("pricing"), "pricing")
          }
        >
          <CircleDollarSign size={15} />
          Pricing
        </button>
      </div>

      {tab === "availability" ? (
        <div className="availability-grid">
          <section className="availability-card weekly-card">
            <h2>Weekly hours</h2>
            <p className="availability-description">
              Set when you're free. Fans and brands book from these hours — you
              approve every request. Brand calls follow your AI agent's hours
              while it's on.
            </p>

            <div className="weekly-days">
              {days.map((day, dayIndex) => (
                <div
                  className={`weekly-day ${!day.enabled ? "day-disabled" : ""}`}
                  key={day.name}
                >
                  <label className="weekly-day-name">
                    <input
                      type="checkbox"
                      checked={day.enabled}
                      onChange={(e) =>
                        updateDay(dayIndex, (current) => ({
                          ...current,
                          enabled: e.target.checked,
                          slots:
                            e.target.checked && current.slots.length === 0
                              ? [{ start: "10:00", end: "13:00" }]
                              : current.slots,
                        }))
                      }
                    />
                    <strong>{day.name}</strong>
                  </label>

                  <div className="weekly-slots">
                    {day.enabled ? (
                      <>
                        {day.slots.map((slot, slotIndex) => (
                          <div className="weekly-time-slot" key={slotIndex}>
                            <label className="time-display">
                              <span>{formatTime12(slot.start)}</span>
                              <input
                                aria-label={`${day.name} start time`}
                                type="time"
                                value={slot.start}
                                onChange={(e) =>
                                  updateSlot(
                                    dayIndex,
                                    slotIndex,
                                    "start",
                                    e.target.value,
                                  )
                                }
                              />
                            </label>

                            <span>–</span>

                            <label className="time-display">
                              <span>{formatTime12(slot.end)}</span>
                              <input
                                aria-label={`${day.name} end time`}
                                type="time"
                                value={slot.end}
                                onChange={(e) =>
                                  updateSlot(
                                    dayIndex,
                                    slotIndex,
                                    "end",
                                    e.target.value,
                                  )
                                }
                              />
                            </label>
                            {day.slots.length > 1 && (
                              <button
                                className="remove-slot"
                                title="Remove time slot"
                                onClick={() => removeSlot(dayIndex, slotIndex)}
                              >
                                <X size={12} />
                              </button>
                            )}
                          </div>
                        ))}
                        {pendingSlot?.dayIndex === dayIndex ? (
                          <div className="new-slot-editor">
                            <TimeOptionSelect
                              value={pendingSlot.start}
                              onChange={(value) =>
                                setPendingSlot((current) => ({
                                  ...current,
                                  start: value,
                                }))
                              }
                              disabledTime={(time) =>
                                day.slots.some(
                                  (slot) =>
                                    time >= slot.start && time < slot.end,
                                )
                              }
                            />

                            <span className="new-slot-separator">–</span>

                            <TimeOptionSelect
                              value={pendingSlot.end}
                              onChange={(value) =>
                                setPendingSlot((current) => ({
                                  ...current,
                                  end: value,
                                }))
                              }
                              disabledTime={(time) =>
                                time <= pendingSlot.start ||
                                day.slots.some(
                                  (slot) =>
                                    pendingSlot.start < slot.end &&
                                    time > slot.start,
                                )
                              }
                            />

                            <button
                              type="button"
                              className="new-slot-confirm"
                              title="Confirm time slot"
                              onClick={confirmNewSlot}
                            >
                              <Check size={15} />
                            </button>

                            <button
                              type="button"
                              className="new-slot-cancel"
                              title="Cancel"
                              onClick={cancelNewSlot}
                            >
                              <X size={15} />
                            </button>
                          </div>
                        ) : (
                          <button
                            className="add-slot-button"
                            onClick={() => addSlot(dayIndex)}
                            disabled={pendingSlot !== null}
                            title="Add time slot"
                          >
                            <Plus size={15} />
                          </button>
                        )}
                      </>
                    ) : (
                      <span className="unavailable-label">Unavailable</span>
                    )}
                  </div>

                  <button
                    className="copy-day-button"
                    onClick={() => {
                      const matchingDays = days
                        .map((day, index) => index)
                        .filter(
                          (index) =>
                            index !== dayIndex &&
                            areHoursSame(days[dayIndex], days[index]),
                        );

                      const differentDays = days
                        .map((day, index) => index)
                        .filter(
                          (index) =>
                            index !== dayIndex && !matchingDays.includes(index),
                        );

                      const targets =
                        matchingDays.length > 0
                          ? differentDays.filter((index) => days[index].enabled)
                          : [1, 2, 3, 4].filter(
                              (index) =>
                                index !== dayIndex &&
                                days[index] &&
                                !matchingDays.includes(index),
                            );

                      setCopySource(dayIndex);
                      setCopyTargets(targets);
                      setShowCopy(true);
                    }}
                  >
                    Copy
                  </button>

                  {showCopy && copySource === dayIndex && (
                    <div className="copy-hours-popover">
                      <h3>Copy {days[copySource].name}'s hours to</h3>

                      <p className="copy-source-hours">
                        {days[copySource].slots
                          .map(
                            (slot) =>
                              `${formatTime12(slot.start)} – ${formatTime12(slot.end)}`,
                          )
                          .join(", ")}
                      </p>

                      {days.filter(
                        (day, index) =>
                          index !== copySource &&
                          areHoursSame(days[copySource], day),
                      ).length > 0 && (
                        <div className="copy-same-hours-message">
                          {days
                            .filter(
                              (day, index) =>
                                index !== copySource &&
                                areHoursSame(days[copySource], day),
                            )
                            .map((day) => day.name.slice(0, 3))
                            .join(", ")}{" "}
                          already have these hours — nothing to copy there.
                        </div>
                      )}

                      <div className="copy-popover-days">
                        {days.map((day, index) => {
                          if (index === copySource) return null;

                          const sameHours = areHoursSame(days[copySource], day);

                          return (
                            <label
                              key={day.name}
                              className={sameHours ? "same-hours-day" : ""}
                            >
                              <input
                                type="checkbox"
                                checked={
                                  sameHours || copyTargets.includes(index)
                                }
                                disabled={sameHours}
                                onChange={(e) =>
                                  setCopyTargets((old) =>
                                    e.target.checked
                                      ? [...old, index]
                                      : old.filter((i) => i !== index),
                                  )
                                }
                              />

                              <span>{day.name}</span>

                              {sameHours ? (
                                <small>Same hours</small>
                              ) : !day.enabled ? (
                                <small>Turns it on</small>
                              ) : null}
                            </label>
                          );
                        })}
                      </div>

                      <p className="copy-popover-note">
                        Replaces the hours on the days you pick.
                      </p>

                      <div className="copy-popover-actions">
                        <button
                          className="copy-cancel"
                          onClick={() => {
                            setShowCopy(false);
                            setCopyTargets([]);
                          }}
                        >
                          Cancel
                        </button>

                        <button
                          className="copy-confirm"
                          disabled={copyTargets.length === 0}
                          onClick={copyHours}
                        >
                          Copy to{" "}
                          {copyTargets.length === 1
                            ? days[copyTargets[0]].name
                            : `${copyTargets.length} days`}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div className="availability-info">
              <Shield size={14} />
              <span>
                Changes to your hours only apply to new bookings — calls already
                booked won't change. Every request needs your approval, and
                unanswered requests expire after 48h or 2h before the call.
              </span>
            </div>
          </section>

          <aside className="availability-right-column">
            <section className="availability-card unavailable-card">
              <h2>Unavailable days</h2>
              <p className="availability-description">
                No one can book you on these days. If your AI agent is on, it
                still takes brand calls.
              </p>

              <div className="unavailable-list">
                {unavailable.map((item) => (
                  <div className="unavailable-item" key={item.id}>
                    <div className="unavailable-date">
                      <span>
                        {formatDate(item.start).split(" ")[1]?.toUpperCase()}
                      </span>
                      <strong>
                        {formatDate(item.start).split(" ")[0]}
                        {item.start !== item.end &&
                          `–${formatDate(item.end).split(" ")[0]}`}
                      </strong>
                    </div>
                    <div className="unavailable-details">
                      <strong>{item.note}</strong>
                      <span>Unavailable all day</span>
                    </div>
                    <button
                      className="remove-unavailable"
                      title="Remove unavailable days"
                      onClick={() => removeUnavailable(item.id)}
                    >
                      <X size={15} />
                    </button>
                  </div>
                ))}
              </div>

              <button
                className="add-unavailable-button"
                onClick={() => setShowUnavailable(true)}
              >
                Add unavailable days
              </button>
            </section>

            <section className="availability-card rules-card">
              <h2>Booking rules</h2>
              <p className="availability-description">
                Recommended settings — most creators keep these.
              </p>

              <RuleSelect
                label="Break between calls"
                value={breakTime}
                onChange={(value) => {
                  setBreakTime(value);
                  setSaved(false);
                }}
                options={[
                  ["0", "No break"],
                  ["5", "5 min"],
                  ["10", "10 min"],
                  ["15", "15 min"],
                  ["30", "30 min"],
                  ["60", "60 min"],
                ]}
              />
              <RuleSelect
                label="Notice before a booking"
                value={notice}
                onChange={(value) => {
                  setNotice(value);
                  setSaved(false);
                }}
                options={[
                  ["1", "1 hour"],
                  ["2", "2 hours"],
                  ["6", "6 hours"],
                  ["12", "12 hours"],
                  ["24", "24 hours"],
                  ["48", "48 hours"],
                ]}
              />
              <RuleSelect
                label="Book up to"
                value={bookingWindow}
                onChange={(value) => {
                  setBookingWindow(value);
                  setSaved(false);
                }}
                options={[
                  ["7", "7 days ahead"],
                  ["14", "14 days ahead"],
                  ["30", "30 days ahead"],
                  ["60", "60 days ahead"],
                  ["90", "90 days ahead"],
                ]}
              />

              <button className="reset-rules" onClick={resetRules}>
                Reset to recommended
              </button>
            </section>

            <section className="availability-card barter-card">
              <h2>Barter collaborations</h2>
              <p className="availability-description">
                Whether brands can offer you a product-exchange deal instead of
                a paid one — based on your Instagram follower count.
              </p>
              <div className="barter-status">
                <span className="barter-dot" />
                <strong>
                  Available to you — under 10,000 Instagram followers
                </strong>
              </div>
              <p>
                AI never takes a barter call, even if your AI agent is on.
                You'll handle those yourself.
              </p>
            </section>
          </aside>
        </div>
      ) : (
        <div className="availability-pricing-layout">
          <section className="availability-card pricing-card">
            <h2>Call pricing</h2>
            <p className="availability-description">
              Set what fans pay for each type of call.
            </p>
            <div className="pricing-row">
              <div>
                <strong>Video call</strong>
                <span>One-to-one video session</span>
              </div>
              <label>
                ₹{" "}
                <input
                  type="number"
                  min="0"
                  value={videoPrice}
                  onChange={(e) => {
                    setVideoPrice(e.target.value);
                    setSaved(false);
                  }}
                />
              </label>
            </div>
            <div className="pricing-row">
              <div>
                <strong>Audio call</strong>
                <span>One-to-one voice session</span>
              </div>
              <label>
                ₹{" "}
                <input
                  type="number"
                  min="0"
                  value={voicePrice}
                  onChange={(e) => {
                    setVoicePrice(e.target.value);
                    setSaved(false);
                  }}
                />
              </label>
            </div>
            <div className="pricing-row">
              <div>
                <strong>Call duration</strong>
                <span>Choose your session length</span>
              </div>
              <select
                value={duration}
                onChange={(e) => {
                  setDuration(e.target.value);
                  setSaved(false);
                }}
              >
                <option value="15">15 minutes</option>
                <option value="30">30 minutes</option>
                <option value="45">45 minutes</option>
                <option value="60">60 minutes</option>
              </select>
            </div>
          </section>
        </div>
      )}

      <div className="booking-link-float">
        <Globe size={14} />
        <div>
          <span>Your booking page</span>
          <strong>creator.link/aisha</strong>
        </div>
        <button onClick={copyBookingLink}>Copy</button>
        <button className="booking-open-button" onClick={openBookingPage}>
          <ExternalLink size={13} /> Open
        </button>
      </div>

      {showUnavailable && (
        <div
          className="availability-modal-backdrop"
          onClick={() => {
            setShowUnavailable(false);
            setRangeStart("");
            setRangeEnd("");
            setUnavailableNote("");
          }}
        >
          <div className="c27-modal" onClick={(e) => e.stopPropagation()}>
            <button
              className="c27-close"
              onClick={() => {
                setShowUnavailable(false);
                setRangeStart("");
                setRangeEnd("");
                setUnavailableNote("");
              }}
            >
              <X size={19} />
            </button>

            <h2>Add unavailable days</h2>
            <p className="c27-subtitle">
              Pick the days you're not available. No one can book you on these
              days.
            </p>

            <div className="c27-calendar">
              <div className="c27-calendar-header">
                <button onClick={() => changeCalendarMonth(-1)}>
                  <ArrowLeft size={16} />
                </button>

                <strong>
                  {calendarMonth.toLocaleDateString("en-US", {
                    month: "long",
                    year: "numeric",
                  })}
                </strong>

                <button onClick={() => changeCalendarMonth(1)}>
                  <ArrowLeft
                    size={16}
                    style={{ transform: "rotate(180deg)" }}
                  />
                </button>
              </div>

              <div className="c27-weekdays">
                {["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].map((day) => (
                  <span key={day}>{day}</span>
                ))}
              </div>

              <div className="c27-calendar-grid">
                {calendarDays().map((date, index) => {
                  if (!date) {
                    return <span key={`empty-${index}`} />;
                  }

                  const dateKey = toDateKey(date);

                  const alreadyUnavailable = unavailable.some(
                    (item) => dateKey >= item.start && dateKey <= item.end,
                  );

                  const isStart = dateKey === rangeStart;
                  const isEnd = dateKey === rangeEnd;

                  const isSelected = rangeEnd
                    ? isDateInRange(dateKey, rangeStart, rangeEnd)
                    : isStart;

                  return (
                    <button
                      key={dateKey}
                      disabled={alreadyUnavailable}
                      className={[
                        "c27-date",
                        isSelected ? "selected" : "",
                        isStart ? "range-start" : "",
                        isEnd ? "range-end" : "",
                        alreadyUnavailable ? "blocked" : "",
                      ].join(" ")}
                      onClick={() => selectCalendarDate(date)}
                    >
                      {date.getDate()}
                    </button>
                  );
                })}
              </div>

              <div className="c27-existing-note">
                Oct 15–18 is already unavailable (Travelling)
              </div>
            </div>

            {rangeStart && (
              <div className="c27-range-summary">
                <CalendarDays size={15} />
                <strong>
                  {rangeEnd
                    ? `${formatDate(rangeStart)} – ${formatDate(rangeEnd)} · ${selectedDayCount} days unavailable`
                    : `${formatDate(rangeStart)} · Select an end date`}
                </strong>
              </div>
            )}

            <label className="c27-note-label">
              Note for yourself (optional)
              <input
                type="text"
                placeholder="e.g. Goa shoot"
                value={unavailableNote}
                onChange={(e) => setUnavailableNote(e.target.value)}
              />
            </label>

            {selectedBookings.length > 0 && (
              <div className="c27-booking-warning">
                <div className="c27-warning-heading">
                  <AlertCircle size={15} />
                  {selectedBookings.length} booked calls fall on these days
                </div>

                {selectedBookings.map((booking, index) => (
                  <div className="c27-booking-item" key={index}>
                    <strong>{booking.name}</strong>
                    <span>
                      {new Date(`${booking.date}T00:00:00`).toLocaleDateString(
                        "en-US",
                        { weekday: "short", month: "short", day: "numeric" },
                      )}
                      {" · "}
                      {booking.time} · {booking.type}
                    </span>
                  </div>
                ))}

                <p>
                  These calls stay booked. If you can't make one, cancel it from
                  Upcoming — they'll get your booking link to pick another time.
                </p>
              </div>
            )}

            <div className="c27-actions">
              <button
                className="modal-secondary"
                onClick={() => {
                  setShowUnavailable(false);
                  setRangeStart("");
                  setRangeEnd("");
                  setUnavailableNote("");
                }}
              >
                Cancel
              </button>

              <button
                className="modal-primary"
                disabled={!rangeStart || !rangeEnd}
                onClick={addUnavailableDays}
              >
                Add unavailable days
              </button>
            </div>
          </div>
        </div>
      )}

      {showSave && (
        <div className="availability-modal-backdrop">
          <div className="availability-modal save-modal">
            <button
              className="availability-modal-close"
              onClick={() => setShowSave(false)}
            >
              <X />
            </button>
            <h2>Save availability?</h2>
            <p>
              Your updated weekly hours, unavailable days and booking rules will
              apply to new booking requests.
            </p>
            <div className="availability-modal-actions">
              <button
                className="modal-secondary"
                onClick={() => setShowSave(false)}
              >
                Cancel
              </button>
              <button
                className="modal-primary"
                onClick={() => saveSettings(onComplete)}
              >
                Save availability
              </button>
            </div>
          </div>
        </div>
      )}

      {showUnsavedModal && (
        <div className="c41-overlay">
          <div className="c41-modal">
            <h2>Save changes to availability?</h2>

            <p>
              {unsavedActionType === "pricing"
                ? "You changed your weekly hours. Save them before you switch to Pricing, or they'll be lost."
                : "You changed your weekly hours. If you leave now, these changes won’t be saved."}
            </p>

            <div className="c41-actions">
              <button
                className="c41-discard"
                onClick={() => {
                  setShowUnsavedModal(false);
                  setSaved(true);

                  if (unsavedActionType === "pricing") {
                    setTab("pricing");
                  } else {
                    pendingAction?.();
                  }

                  setPendingAction(null);
                }}
              >
                Discard
              </button>
              <button
                className="c41-save"
                onClick={() => {
                  setShowUnsavedModal(false);
                  saveSettings(() => {
                    pendingAction?.();
                    setPendingAction(null);
                  });
                }}
              >
                {unsavedActionType === "pricing"
                  ? "Save availability"
                  : "Save and leave"}
              </button>

              <button
                className="c41-keep"
                onClick={() => setShowUnsavedModal(false)}
              >
                {unsavedActionType === "pricing"
                  ? "Stay on Availability"
                  : "Keep editing"}
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div className="availability-toast">
          <Check size={15} color="#ffffff" strokeWidth={2.5} />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}

function TimeOptionSelect({ value, onChange, disabledTime }) {
  const [open, setOpen] = useState(false);

  const options = Array.from({ length: 48 }, (_, index) => {
    const hours = Math.floor(index / 2);
    const minutes = (index % 2) * 30;

    return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
  });

  return (
    <div className="new-time-select">
      <button
        type="button"
        className="new-time-select-trigger"
        onClick={() => setOpen((current) => !current)}
      >
        {formatTime12(value)}
        <ChevronDown size={12} />
      </button>

      {open && (
        <div className="new-time-options">
          {options.map((time) => {
            const disabled = disabledTime(time);

            return (
              <button
                type="button"
                key={time}
                disabled={disabled}
                className={`new-time-option ${
                  value === time ? "selected" : ""
                }`}
                onClick={() => {
                  onChange(time);
                  setOpen(false);
                }}
              >
                <span>{formatTime12(time)}</span>

                {disabled ? (
                  <small>In use</small>
                ) : value === time ? (
                  <Check size={13} />
                ) : null}
              </button>
            );
          })}

          <div className="new-time-hint">
            Times already in your hours are greyed out.
          </div>
        </div>
      )}
    </div>
  );
}

function RuleSelect({ label, value, onChange, options }) {
  return (
    <label className="booking-rule-row">
      <span>{label}</span>
      <span className="rule-select-wrap">
        <select value={value} onChange={(e) => onChange(e.target.value)}>
          {options.map(([optionValue, optionLabel]) => (
            <option value={optionValue} key={optionValue}>
              {optionLabel}
            </option>
          ))}
        </select>
        <ChevronDown size={12} />
      </span>
    </label>
  );
}

export default AvailabilityPage;
