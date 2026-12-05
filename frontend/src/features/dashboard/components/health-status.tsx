"use client";

import { useHealth } from "../hooks/use-health";

export function HealthStatus() {
  const {
    data,
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
  } = useHealth();

  if (isLoading) {
    return (
      <div className="rounded-xl border bg-card p-6">
        <p className="text-muted-foreground">
          Checking backend connection...
        </p>
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="rounded-xl border border-red-300 bg-card p-6">
        <h2 className="font-semibold text-red-600">
          Backend connection failed
        </h2>

        <p className="mt-2 text-sm text-muted-foreground">
          {error instanceof Error
            ? error.message
            : "Backend data is unavailable"}
        </p>

        <button
          onClick={() => refetch()}
          disabled={isFetching}
          className="mt-4 rounded-md bg-primary px-4 py-2 text-sm text-primary-foreground disabled:opacity-50"
        >
          {isFetching ? "Checking..." : "Try again"}
        </button>
      </div>
    );
  }

  return (
    <div className="rounded-xl border bg-card p-6 shadow-sm">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">
          Backend API Status
        </h2>

        <span className="rounded-full bg-green-100 px-3 py-1 text-sm font-medium text-green-700">
          Connected
        </span>
      </div>

      <div className="mt-5 space-y-3 text-sm">
        <div className="flex justify-between gap-4">
          <span className="text-muted-foreground">
            Message
          </span>

          <span className="font-medium">
            {data.message}
          </span>
        </div>

        <div className="flex justify-between gap-4">
          <span className="text-muted-foreground">
            Version
          </span>

          <span className="font-medium">
            {data.version}
          </span>
        </div>

        <div className="flex justify-between gap-4">
          <span className="text-muted-foreground">
            Last checked
          </span>

          <span className="font-medium">
            {new Date(data.timestamp).toLocaleString("id-ID")}
          </span>
        </div>
      </div>

      <button
        onClick={() => refetch()}
        disabled={isFetching}
        className="mt-5 rounded-md bg-primary px-4 py-2 text-sm text-primary-foreground disabled:opacity-50"
      >
        {isFetching ? "Checking..." : "Refresh status"}
      </button>
    </div>
  );
}
