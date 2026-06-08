"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  ChevronDown,
  Loader2,
  CalendarX,
  PlusCircle,
  Calendar,
  Bell,
} from "lucide-react";
import { DashboardNavbar } from "@/components/dashboard/DashboardNavbar";
import { DashboardFooter } from "@/components/dashboard/DashboardFooter";
import { BookingFormModal } from "@/components/dashboard/BookingFormModal";
import { AppointmentDetailModal } from "@/components/dashboard/AppointmentDetailModal";
import { cn } from "@/lib/utils";
import {
  useGetMyFreelancersQuery,
  useGetAvailableSlotsQuery,
  useGetClientAppointmentsQuery,
  skipToken,
} from "@/store/api/bookingApi";

function toDateStr(d: Date) {
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
}

function fmt12(time: string) {
  const [h, m] = time.split(":").map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h >= 12 ? "PM" : "AM"}`;
}

const STATUS_STYLE: Record<string, string> = {
  Confirmed: "bg-green-500/10 text-green-600 border-green-500/20",
  Pending: "bg-yellow-500/10 text-yellow-600 border-yellow-500/20",
  Cancelled: "bg-red-500/10 text-red-500 border-red-500/20",
  Completed:
    "bg-md-surface-container-high text-md-on-surface-variant border-md-outline-variant/30",
  "No-show": "bg-red-500/10 text-red-400 border-red-500/20",
};

type Tab = "appointments" | "new";

export default function ClientBooking() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const [tab, setTab] = useState<Tab>("appointments");
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [isBookingOpen, setIsBookingOpen] = useState(false);
  const [detailAppt, setDetailAppt] = useState<any | null>(null);
  const [selectedFreelancerId, setSelectedFreelancerId] = useState("");
  const [apptFilter, setApptFilter] = useState<"upcoming" | "past" | "all">(
    "upcoming",
  );

  const { data: flData, isLoading: flLoading } = useGetMyFreelancersQuery();
  const freelancers: any[] = flData?.freelancers ?? [];
  const activeFreelancerId = selectedFreelancerId || freelancers[0]?._id || "";

  const dateStr = selectedDate ? toDateStr(selectedDate) : "";
  const { data: slotsData, isFetching: slotsFetching } =
    useGetAvailableSlotsQuery(
      activeFreelancerId && dateStr
        ? { freelancerId: activeFreelancerId, date: dateStr }
        : skipToken,
    );

  const {
    data: apptData,
    isLoading: apptLoading,
    refetch,
  } = useGetClientAppointmentsQuery();
  const allAppointments: any[] = apptData?.appointments ?? [];

  const filteredAppts = allAppointments
    .filter((a) => {
      const d = new Date(a.date);
      if (apptFilter === "upcoming")
        return d >= today && a.status !== "Cancelled";
      if (apptFilter === "past")
        return d < today || a.status === "Completed" || a.status === "No-show";
      return true;
    })
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  const availableSlots: string[] = slotsData?.available ?? [];
  const slotDuration: number = slotsData?.slotDuration ?? 30;

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayOfWeek = new Date(year, month, 1).getDay();
  const emptyOffset = firstDayOfWeek === 0 ? 6 : firstDayOfWeek - 1;
  const monthLabel = currentDate.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  const isPast = (day: number) => new Date(year, month, day) < today;
  const isSelected = (day: number) =>
    selectedDate?.getDate() === day &&
    selectedDate?.getMonth() === month &&
    selectedDate?.getFullYear() === year;

  // Highlight days that have existing appointments
  const apptDays = new Set(
    allAppointments
      .filter((a) => a.status !== "Cancelled")
      .map((a) => {
        const d = new Date(a.date);
        return d.getFullYear() === year && d.getMonth() === month
          ? d.getDate()
          : null;
      })
      .filter(Boolean),
  );

  return (
    <div className="bg-md-surface min-h-screen flex flex-col font-sans selection:bg-md-primary/20 selection:text-md-on-surface text-md-on-surface">
      <DashboardNavbar />

      <main className="flex-grow pt-32 pb-24 px-8 max-w-7xl mx-auto w-full">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-10"
        >
          <span className="text-[0.75rem] font-black tracking-widest uppercase text-md-on-surface-variant block mb-3">
            Schedule
          </span>
          <h1 className="text-[3.5rem] font-black leading-tight tracking-tighter text-md-primary mb-4 font-outfit uppercase">
            Appointments.
          </h1>
          <p className="text-lg text-md-on-surface-variant max-w-2xl font-medium">
            View your meetings or book a new session with your freelancer.
          </p>
        </motion.div>

        {/* Tabs */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="flex gap-3 mb-10 border-b border-md-outline-variant/20 pb-0"
        >
          {(
            [
              ["appointments", "My Appointments", Calendar],
              ["new", "Book New", PlusCircle],
            ] as const
          ).map(([key, label, Icon]) => (
            <button
              key={key}
              onClick={() => setTab(key)}
              className={cn(
                "flex items-center gap-2 px-6 py-4 font-black text-[10px] uppercase tracking-widest transition-all border-b-2 -mb-px",
                tab === key
                  ? "border-md-primary text-md-primary"
                  : "border-transparent text-md-on-surface-variant/60 hover:text-md-primary",
              )}
            >
              <Icon className="w-4 h-4" />
              {label}
              {key === "appointments" &&
                allAppointments.filter(
                  (a) => new Date(a.date) >= today && a.status === "Confirmed",
                ).length > 0 && (
                  <span className="ml-1 px-1.5 py-0.5 bg-md-primary text-md-on-primary text-[9px] font-black rounded-full">
                    {
                      allAppointments.filter(
                        (a) =>
                          new Date(a.date) >= today && a.status === "Confirmed",
                      ).length
                    }
                  </span>
                )}
            </button>
          ))}
        </motion.div>

        <AnimatePresence mode="wait">
          {/* ── APPOINTMENTS TAB ─────────────────────────────────────────── */}
          {tab === "appointments" && (
            <motion.div
              key="appointments"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              {/* Filter pills */}
              <div className="flex gap-3 mb-8">
                {(["upcoming", "past", "all"] as const).map((f) => (
                  <button
                    key={f}
                    onClick={() => setApptFilter(f)}
                    className={cn(
                      "px-5 py-2.5 rounded-full text-[10px] font-black uppercase tracking-widest transition-all",
                      apptFilter === f
                        ? "bg-md-primary text-md-on-primary shadow-md shadow-md-primary/20"
                        : "bg-md-surface-container-lowest border border-md-outline-variant/30 text-md-on-surface-variant hover:bg-md-surface-container-highest",
                    )}
                  >
                    {f}
                  </button>
                ))}
              </div>

              {apptLoading ? (
                <div className="flex items-center justify-center py-24 gap-3">
                  <Loader2 className="w-5 h-5 animate-spin text-md-primary" />
                  <span className="text-sm font-medium text-md-on-surface-variant">
                    Loading appointments...
                  </span>
                </div>
              ) : filteredAppts.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-24 gap-5 text-center">
                  <div className="w-20 h-20 rounded-[2rem] bg-md-surface-container-low border border-md-outline-variant/30 flex items-center justify-center">
                    <Bell className="w-10 h-10 text-md-on-surface-variant/20" />
                  </div>
                  <div>
                    <p className="font-black text-xl text-md-primary uppercase font-outfit tracking-tighter">
                      No appointments
                    </p>
                    <p className="text-sm text-md-on-surface-variant font-medium mt-2">
                      {apptFilter === "upcoming"
                        ? "No upcoming meetings. Book one below."
                        : "Nothing here yet."}
                    </p>
                  </div>
                  {apptFilter === "upcoming" && (
                    <button
                      onClick={() => setTab("new")}
                      className="flex items-center gap-2 px-8 py-4 primary-gradient text-md-on-primary font-black text-[10px] uppercase tracking-widest rounded-xl shadow-xl shadow-md-primary/20 hover:brightness-110 transition-all"
                    >
                      <PlusCircle className="w-4 h-4" /> Book a Session
                    </button>
                  )}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                  {filteredAppts.map((apt, idx) => {
                    const d = new Date(apt.date);
                    const freelancerName =
                      apt.freelancerId?.businessName ||
                      apt.freelancerId?.name ||
                      "Freelancer";
                    return (
                      <motion.button
                        key={apt._id}
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.35, delay: idx * 0.05 }}
                        onClick={() => setDetailAppt(apt)}
                        className={cn(
                          "text-left w-full p-7 rounded-[2rem] border transition-all hover:-translate-y-1 ambient-shadow group",
                          apt.status === "Cancelled" ||
                            apt.status === "Completed" ||
                            apt.status === "No-show"
                            ? "bg-md-surface-container-lowest/50 border-md-outline-variant/10 opacity-70"
                            : "bg-md-surface-container-lowest border-md-outline-variant/30 hover:border-md-primary/30",
                        )}
                      >
                        {/* Date badge + status */}
                        <div className="flex items-start justify-between mb-5">
                          <div className="flex flex-col items-center justify-center w-14 h-14 rounded-2xl bg-md-surface-container-low border border-md-outline-variant/30">
                            <span className="text-[9px] font-black text-md-primary uppercase leading-none">
                              {d.toLocaleDateString("en-US", {
                                month: "short",
                              })}
                            </span>
                            <span className="text-2xl font-black text-md-primary font-outfit leading-none">
                              {d.getDate()}
                            </span>
                          </div>
                          <span
                            className={cn(
                              "text-[9px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full border",
                              STATUS_STYLE[apt.status] ?? "",
                            )}
                          >
                            {apt.status}
                          </span>
                        </div>

                        {/* Title */}
                        <h3 className="font-black text-md-primary text-base uppercase tracking-tight font-outfit mb-2 truncate">
                          {apt.title}
                        </h3>

                        {/* Meta */}
                        <div className="space-y-1.5">
                          <p className="text-[10px] text-md-on-surface-variant/60 font-medium flex items-center gap-1.5">
                            <Clock className="w-3 h-3" />
                            {fmt12(apt.time)} · {apt.duration} min
                          </p>
                          <p className="text-[10px] text-md-on-surface-variant/60 font-medium truncate">
                            with {freelancerName}
                          </p>
                          {apt.meetingLink && (
                            <p className="text-[10px] text-md-primary font-black uppercase tracking-widest flex items-center gap-1">
                              <span className="w-1.5 h-1.5 rounded-full bg-md-primary inline-block" />
                              Meeting link attached
                            </p>
                          )}
                        </div>
                      </motion.button>
                    );
                  })}
                </div>
              )}
            </motion.div>
          )}

          {/* ── BOOK NEW TAB ─────────────────────────────────────────────── */}
          {tab === "new" && (
            <motion.div
              key="new"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              {/* Freelancer selector */}
              {flLoading ? (
                <div className="flex items-center gap-3 mb-10 text-md-on-surface-variant">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span className="text-sm font-medium">
                    Loading freelancers...
                  </span>
                </div>
              ) : freelancers.length === 0 ? (
                <div className="mb-10 p-6 bg-md-surface-container-low rounded-2xl border border-md-outline-variant/30 text-sm font-medium text-md-on-surface-variant">
                  You're not connected to any freelancer yet.
                </div>
              ) : (
                <div className="mb-10 flex flex-col sm:flex-row items-start sm:items-center gap-4">
                  <span className="text-[10px] font-black uppercase tracking-widest text-md-on-surface-variant shrink-0">
                    Booking with
                  </span>
                  <div className="relative w-full sm:w-72">
                    <select
                      value={activeFreelancerId}
                      onChange={(e) => {
                        setSelectedFreelancerId(e.target.value);
                        setSelectedDate(null);
                        setSelectedTime(null);
                      }}
                      className="w-full bg-md-surface-container-lowest border border-md-outline-variant/30 rounded-xl h-12 px-4 pr-10 focus:ring-0 focus:border-md-primary transition-all appearance-none cursor-pointer text-md-on-surface font-bold text-sm shadow-sm"
                    >
                      {freelancers.map((f: any) => (
                        <option key={f._id} value={f._id}>
                          {f.businessName || f.name}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-md-on-surface-variant w-4 h-4" />
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
                {/* Calendar */}
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.5 }}
                  className="lg:col-span-7 bg-md-surface-container-lowest rounded-[2rem] p-8 border border-md-outline-variant/30 ambient-shadow"
                >
                  <div className="flex justify-between items-center mb-10">
                    <h2 className="text-2xl font-black tracking-tighter text-md-primary font-outfit uppercase">
                      {monthLabel}
                    </h2>
                    <div className="flex space-x-4">
                      <button
                        onClick={() =>
                          setCurrentDate(new Date(year, month - 1, 1))
                        }
                        className="w-10 h-10 flex items-center justify-center rounded-full bg-md-surface-container-low hover:bg-md-surface-container-highest transition-colors border border-md-outline-variant/30 active:scale-95"
                      >
                        <ChevronLeft className="w-5 h-5 text-md-primary" />
                      </button>
                      <button
                        onClick={() =>
                          setCurrentDate(new Date(year, month + 1, 1))
                        }
                        className="w-10 h-10 flex items-center justify-center rounded-full bg-md-surface-container-low hover:bg-md-surface-container-highest transition-colors border border-md-outline-variant/30 active:scale-95"
                      >
                        <ChevronRight className="w-5 h-5 text-md-primary" />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-7 mb-4 px-2">
                    {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map(
                      (d) => (
                        <div
                          key={d}
                          className="text-center text-[10px] font-black text-md-on-surface-variant/60 uppercase tracking-widest py-2"
                        >
                          {d}
                        </div>
                      ),
                    )}
                  </div>

                  <div className="grid grid-cols-7 gap-2 px-2">
                    {Array.from({ length: emptyOffset }).map((_, i) => (
                      <div key={`e-${i}`} className="h-14" />
                    ))}
                    {Array.from({ length: daysInMonth }).map((_, i) => {
                      const day = i + 1;
                      const past = isPast(day);
                      const selected = isSelected(day);
                      const hasAppt = apptDays.has(day);
                      return (
                        <button
                          key={day}
                          onClick={() => {
                            if (!isPast(day)) {
                              setSelectedDate(new Date(year, month, day));
                              setSelectedTime(null);
                            }
                          }}
                          disabled={past || !activeFreelancerId}
                          className={cn(
                            "h-14 flex flex-col items-center justify-center rounded-xl font-black text-sm transition-all border relative",
                            past
                              ? "text-md-on-surface-variant/25 cursor-not-allowed border-transparent"
                              : selected
                                ? "bg-md-primary text-md-on-primary shadow-lg shadow-md-primary/20 scale-105 border-transparent"
                                : "bg-md-surface-container-low text-md-primary hover:bg-md-surface-container-highest border-md-outline-variant/30 active:scale-95",
                          )}
                        >
                          {day}
                          {hasAppt && !selected && (
                            <span className="absolute bottom-1.5 w-1 h-1 rounded-full bg-md-secondary-container" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </motion.div>

                {/* Slots */}
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.5, delay: 0.1 }}
                  className="lg:col-span-5"
                >
                  <div className="bg-md-surface-container-low rounded-[2rem] p-8 border border-md-outline-variant/30 shadow-sm min-h-[320px] flex flex-col">
                    <h3 className="text-[10px] font-black uppercase tracking-widest text-md-on-surface-variant mb-6 pl-1">
                      {selectedDate
                        ? `Available Slots — ${selectedDate.toLocaleDateString("en-US", { month: "short", day: "numeric" })}`
                        : "Available Slots"}
                    </h3>

                    {!selectedDate || !activeFreelancerId ? (
                      <div className="flex-grow flex items-center justify-center text-center text-sm font-medium text-md-on-surface-variant/50 p-4">
                        {!activeFreelancerId
                          ? "Select a freelancer above."
                          : "Select a date to see available slots."}
                      </div>
                    ) : slotsFetching ? (
                      <div className="flex-grow flex items-center justify-center gap-3">
                        <Loader2 className="w-5 h-5 animate-spin text-md-primary" />
                        <span className="text-sm font-medium text-md-on-surface-variant">
                          Checking availability...
                        </span>
                      </div>
                    ) : availableSlots.length === 0 ? (
                      <div className="flex-grow flex flex-col items-center justify-center gap-3 text-center">
                        <CalendarX className="w-10 h-10 text-md-on-surface-variant/30" />
                        <p className="text-sm font-black uppercase tracking-widest text-md-on-surface-variant/50">
                          {slotsData?.message ?? "No slots available"}
                        </p>
                        <p className="text-xs text-md-on-surface-variant/40 font-medium">
                          Try a different date.
                        </p>
                      </div>
                    ) : (
                      <>
                        <p className="text-[10px] text-md-on-surface-variant/50 font-medium mb-4 pl-1">
                          {slotDuration}-min sessions · {availableSlots.length}{" "}
                          slot{availableSlots.length !== 1 ? "s" : ""} open
                        </p>
                        <div className="grid grid-cols-2 gap-3">
                          {availableSlots.map((time) => (
                            <button
                              key={time}
                              onClick={() => {
                                setSelectedTime(time);
                                setIsBookingOpen(true);
                              }}
                              className={cn(
                                "py-4 px-4 rounded-xl border transition-all text-center font-black tracking-tight text-sm shadow-sm active:scale-95 flex items-center justify-center gap-2",
                                selectedTime === time
                                  ? "bg-md-secondary-container text-md-on-surface border-md-primary/10 shadow-md scale-[1.02]"
                                  : "bg-md-surface-container-lowest text-md-primary hover:border-md-primary border-md-outline-variant/30 hover:shadow-md",
                              )}
                            >
                              <Clock className="w-3.5 h-3.5 opacity-60" />
                              {fmt12(time)}
                            </button>
                          ))}
                        </div>
                      </>
                    )}
                  </div>
                </motion.div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <DashboardFooter />

      {/* Booking form modal */}
      <BookingFormModal
        isOpen={isBookingOpen}
        onClose={() => setIsBookingOpen(false)}
        selectedDate={selectedDate}
        selectedTime={selectedTime}
        freelancers={freelancers}
        selectedFreelancerId={activeFreelancerId}
        onSuccess={() => {
          setSelectedTime(null);
          refetch();
        }}
        mode="client" // ✅ THIS LINE FIXES EVERYTHING
      />

      {/* Appointment detail modal */}
      <AppointmentDetailModal
        appointment={detailAppt}
        onClose={() => {
          setDetailAppt(null);
          refetch();
        }}
      />
    </div>
  );
}
