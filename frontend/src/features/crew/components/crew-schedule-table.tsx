"use client";
import { useMemo, useState } from "react";
import { useCrewSchedules } from "@/features/crew/hooks/use-crew-schedules";
import Link from "next/link";

function formatWorkDate(value: string) {
  if (!value) return "-";

  const [year, month, day] = value.split("-").map(Number);

  if (!year || !month || !day) return "-";

  const date = new Date(year, month - 1, day);

  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

function formatTime(value: string) {
  if (!value) return "-";
  return value.slice(0, 5);
}

function getStatusClass(status: string) {
  switch (status.toUpperCase()) {
    case "SCHEDULED":
      return "bg-blue-100 text-blue-700";

    case "IN_PROGRESS":
      return "bg-yellow-100 text-yellow-700";

    case "COMPLETED":
      return "bg-green-100 text-green-700";

    case "CANCELLED":
      return "bg-red-100 text-red-700";

    default:
      return "bg-gray-100 text-gray-700";
  }
}

export function CrewScheduleTable() {
  // Search state
  const [search, setSearch] = useState("");

  // Filter state
  const [selectedWorkDate, setSelectedWorkDate] = useState("");
  const [selectedEmployee, setSelectedEmployee] = useState("");
  const [selectedShift, setSelectedShift] = useState("");
  const [selectedLocation, setSelectedLocation] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("");

  // Fetch schedules
  const {
    data: schedules,
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
  } = useCrewSchedules();

  const scheduleList = useMemo(() => schedules ?? [],[schedules]);
  const employeeOptions = useMemo(() => {
    const employeeMap = new Map<string, string>();

    scheduleList.forEach((schedule) => {
      employeeMap.set(
        schedule.employeeId,
        `${schedule.employeeNumber} - ${schedule.employeeName}`
      );
    });

    return Array.from(employeeMap.entries())
      .map(([id, name]) => ({ id, name }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [scheduleList]);

  const shiftOptions = useMemo(() => {
    const shiftMap = new Map<string, string>();

    scheduleList.forEach((schedule) => {
      shiftMap.set(
        schedule.shiftId,
        `${schedule.shiftCode} - ${schedule.shiftName}`
      );
    });

    return Array.from(shiftMap.entries())
      .map(([id, name]) => ({ id, name }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [scheduleList]);

  const locationOptions = useMemo(() => {
    const locationMap = new Map<string, string>();

    scheduleList.forEach((schedule) => {
      locationMap.set(
        schedule.locationId,
        `${schedule.locationCode} - ${schedule.locationName}`
      );
    });

    return Array.from(locationMap.entries())
      .map(([id, name]) => ({ id, name }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [scheduleList]);

  const statusOptions = useMemo(
    () =>
      Array.from(
        new Set(scheduleList.map((schedule) => schedule.status))
      ).sort(),
    [scheduleList]
  );

  // Search and filter schedules
  const filteredSchedules = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return scheduleList.filter((schedule) => {
      const matchesSearch =
        !keyword ||
        [
          schedule.employeeNumber,
          schedule.employeeName,
          schedule.shiftCode,
          schedule.shiftName,
          schedule.locationCode,
          schedule.locationName,
        ].some((value) => value?.toLowerCase().includes(keyword));

      const matchesWorkDate =
        !selectedWorkDate ||
        schedule.workDate === selectedWorkDate;

      const matchesEmployee =
        !selectedEmployee ||
        schedule.employeeId === selectedEmployee;

      const matchesShift =
        !selectedShift ||
        schedule.shiftId === selectedShift;

      const matchesLocation =
        !selectedLocation ||
        schedule.locationId === selectedLocation;

      const matchesStatus =
        !selectedStatus ||
        schedule.status === selectedStatus;

      return (
        matchesSearch &&
        matchesWorkDate &&
        matchesEmployee &&
        matchesShift &&
        matchesLocation &&
        matchesStatus
      );
    });
  }, [
    scheduleList,
    search,
    selectedWorkDate,
    selectedEmployee,
    selectedShift,
    selectedLocation,
    selectedStatus,
  ]);

  function resetFilters() {
    setSearch("");
    setSelectedWorkDate("");
    setSelectedEmployee("");
    setSelectedShift("");
    setSelectedLocation("");
    setSelectedStatus("");
  }

  if (isLoading) {
    return (
      <div className="rounded-lg border p-8 text-center text-sm text-muted-foreground">
        Loading crew schedules...
      </div>
    );
  }

  if (isError) {
    return (
      <div className="rounded-lg border p-8 text-center">
        <p className="text-sm text-destructive">
          {error instanceof Error
            ? error.message
            : "Failed to load crew schedules."}
        </p>

        <button
          type="button"
          onClick={() => refetch()}
          className="mt-4 rounded-md border px-4 py-2 text-sm font-medium transition-colors hover:bg-muted"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Search and Filters */}
      <div className="space-y-4 rounded-lg border p-4">
        <div>
          <h3 className="font-semibold">Search & Filters</h3>

          <p className="text-sm text-muted-foreground">
            Search and filter schedules by employee, work date,
            shift, location, and status.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
          {/* Search */}
          <div className="space-y-2">
            <label
              htmlFor="schedule-search"
              className="text-sm font-medium"
            >
              Search
            </label>

            <input
              id="schedule-search"
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search employee, shift, location..."
              className="h-10 w-full rounded-md border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-ring"
            />
          </div>

          {/* Work Date */}
          <div className="space-y-2">
            <label
              htmlFor="schedule-work-date"
              className="text-sm font-medium"
            >
              Work Date
            </label>

            <input
              id="schedule-work-date"
              type="date"
              value={selectedWorkDate}
              onChange={(event) =>
                setSelectedWorkDate(event.target.value)
              }
              className="h-10 w-full rounded-md border bg-background px-3 text-sm"
            />
          </div>

          {/* Employee */}
          <div className="space-y-2">
            <label
              htmlFor="schedule-employee"
              className="text-sm font-medium"
            >
              Employee
            </label>

            <select
              id="schedule-employee"
              value={selectedEmployee}
              onChange={(event) =>
                setSelectedEmployee(event.target.value)
              }
              className="h-10 w-full rounded-md border bg-background px-3 text-sm"
            >
              <option value="">All Employees</option>

              {employeeOptions.map((employee) => (
                <option key={employee.id} value={employee.id}>
                  {employee.name}
                </option>
              ))}
            </select>
          </div>

          {/* Shift */}
          <div className="space-y-2">
            <label
              htmlFor="schedule-shift"
              className="text-sm font-medium"
            >
              Shift
            </label>

            <select
              id="schedule-shift"
              value={selectedShift}
              onChange={(event) =>
                setSelectedShift(event.target.value)
              }
              className="h-10 w-full rounded-md border bg-background px-3 text-sm"
            >
              <option value="">All Shifts</option>

              {shiftOptions.map((shift) => (
                <option key={shift.id} value={shift.id}>
                  {shift.name}
                </option>
              ))}
            </select>
          </div>

          {/* Location */}
          <div className="space-y-2">
            <label
              htmlFor="schedule-location"
              className="text-sm font-medium"
            >
              Location
            </label>

            <select
              id="schedule-location"
              value={selectedLocation}
              onChange={(event) =>
                setSelectedLocation(event.target.value)
              }
              className="h-10 w-full rounded-md border bg-background px-3 text-sm"
            >
              <option value="">All Locations</option>

              {locationOptions.map((location) => (
                <option key={location.id} value={location.id}>
                  {location.name}
                </option>
              ))}
            </select>
          </div>

          {/* Status */}
          <div className="space-y-2">
            <label
              htmlFor="schedule-status"
              className="text-sm font-medium"
            >
              Status
            </label>

            <select
              id="schedule-status"
              value={selectedStatus}
              onChange={(event) =>
                setSelectedStatus(event.target.value)
              }
              className="h-10 w-full rounded-md border bg-background px-3 text-sm"
            >
              <option value="">All Statuses</option>

              {statusOptions.map((status) => (
                <option key={status} value={status}>
                  {status.replaceAll("_", " ")}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Filter Summary and Actions */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-muted-foreground">
            Showing{" "}
            <span className="font-semibold text-foreground">
              {filteredSchedules.length}
            </span>{" "}
            of{" "}
            <span className="font-semibold text-foreground">
              {scheduleList.length}
            </span>{" "}
            schedules
          </p>

          <button
            type="button"
            onClick={resetFilters}
            className="rounded-md border px-4 py-2 text-sm font-medium transition-colors hover:bg-muted"
          >
            Reset Filters
          </button>
        </div>
      </div>

      {/* Schedule Summary */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          Total Schedules:{" "}
          <span className="font-semibold text-foreground">
            {filteredSchedules.length}
          </span>
        </p>

        {isFetching && (
          <p className="text-xs text-muted-foreground">
            Updating schedules...
          </p>
        )}
      </div>

      {/* Schedule Table */}
      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full min-w-275 text-sm">
          <thead className="bg-muted/50">
            <tr className="border-b text-left">
              <th className="px-4 py-3 font-semibold">
                Work Date
              </th>

              <th className="px-4 py-3 font-semibold">
                Employee Number
              </th>

              <th className="px-4 py-3 font-semibold">
                Employee Name
              </th>

              <th className="px-4 py-3 font-semibold">
                Shift
              </th>

              <th className="px-4 py-3 font-semibold">
                Working Hours
              </th>

              <th className="px-4 py-3 font-semibold">
                Location
              </th>

              <th className="px-4 py-3 text-center font-semibold">
                Status
              </th>

              <th className="px-4 py-3 font-semibold">
                Notes
              </th>
              <th className="px-4 py-3 text-center font-semibold">
                Actions
              </th>
            </tr>
          </thead>
 
          <tbody>
            {filteredSchedules.length === 0 ? (
              <tr>
                <td
                  colSpan={9}
                  className="px-4 py-12 text-center text-muted-foreground"
                >
                  No crew schedules found.
                </td>
              </tr>
            ) : (
              filteredSchedules.map((schedule) => (
                <tr
                  key={schedule.id}
                  className="border-b last:border-b-0 hover:bg-muted/30"
                >
                  <td className="px-4 py-3 whitespace-nowrap">
                    {formatWorkDate(schedule.workDate)}
                  </td>

                  <td className="px-4 py-3 font-medium whitespace-nowrap">
                    {schedule.employeeNumber}
                  </td>

                  <td className="px-4 py-3 font-medium">
                    {schedule.employeeName}
                  </td>

                  <td className="px-4 py-3">
                    <div className="font-medium">
                      {schedule.shiftName}
                    </div>

                    <div className="text-xs text-muted-foreground">
                      {schedule.shiftCode}
                    </div>
                  </td>

                  <td className="px-4 py-3 whitespace-nowrap">
                    {formatTime(schedule.startTime)} -{" "}
                    {formatTime(schedule.endTime)}
                  </td>

                  <td className="px-4 py-3">
                    <div className="font-medium">
                      {schedule.locationName}
                    </div>

                    <div className="text-xs text-muted-foreground">
                      {schedule.locationCode}
                    </div>
                  </td>

                  <td className="px-4 py-3 text-center">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${getStatusClass(
                        schedule.status
                      )}`}
                    >
                      {schedule.status.replaceAll("_", " ")}
                    </span>
                  </td>

                  <td className="px-4 py-3">
                    {schedule.notes || "-"}
                  </td>
                  
                  <td className="px-4 py-3 text-center">
                    <div className="flex items-center justify-center gap-2">
                      <Link href={`/crew/schedules/${schedule.id}`}
                          className="inline-flex items-center rounded-md bg-gray-600 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-gray-700"
                      >
                          View
                      </Link>
                      <Link href={`/crew/schedules/${schedule.id}/edit`}
                            className="inline-flex items-center rounded-md bg-blue-600 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-blue-700"
                      >
                        Edit
                      </Link>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
