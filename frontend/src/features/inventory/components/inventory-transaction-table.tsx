"use client";

import { useMemo, useState } from "react";
import { useInventoryTransactions } from "../hooks/use-inventory-items";
import type { InventoryTransaction } from "../types/inventory";

function formatNumber(value: number): string {
  return new Intl.NumberFormat("id-ID").format(value);
}

function formatCurrency(value: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);
}

function formatDate(value: string): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function getTransactionLabel(type: string): string {
  const normalizedType = type.toUpperCase();

  if (normalizedType === "IN") return "Stock In";
  if (normalizedType === "OUT") return "Stock Out";

  return type;
}

function TransactionRow({transaction,}: 
    {
        transaction: InventoryTransaction;
    }) 
    {
        const isStockIn = transaction.transactionType.toUpperCase() === "IN";
        const totalValue = transaction.quantity * transaction.unitPrice;

  return (
    <tr className="hover:bg-gray-50">
      <td className="whitespace-nowrap px-5 py-4">
        <p className="text-sm font-medium text-gray-900">
          {transaction.transactionNumber}
        </p>
        <p className="mt-1 text-xs text-gray-500">
          {formatDate(transaction.transactionDate)}
        </p>
      </td>

      <td className="px-5 py-4">
        <p className="text-sm font-medium text-gray-900">
          {transaction.itemName}
        </p>
        <p className="mt-1 text-xs text-gray-500">
          {transaction.itemCode}
        </p>
      </td>

      <td className="px-5 py-4">
        <p className="text-sm font-medium text-gray-900">
          {transaction.locationName}
        </p>
        <p className="mt-1 text-xs text-gray-500">
          {transaction.locationCode}
        </p>
      </td>

      <td className="whitespace-nowrap px-5 py-4">
        <span
          className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${
            isStockIn
              ? "bg-green-100 text-green-700"
              : "bg-orange-100 text-orange-700"
          }`}
        >
          {getTransactionLabel(transaction.transactionType)}
        </span>
      </td>

      <td className="whitespace-nowrap px-5 py-4 text-right text-sm font-semibold">
        <span className={isStockIn ? "text-green-700" : "text-orange-700"}>
          {isStockIn ? "+" : "-"}
          {formatNumber(transaction.quantity)}
        </span>
      </td>

      <td className="whitespace-nowrap px-5 py-4 text-right text-sm text-gray-700">
        {formatCurrency(transaction.unitPrice)}
      </td>

      <td className="whitespace-nowrap px-5 py-4 text-right text-sm font-medium text-gray-900">
        {formatCurrency(totalValue)}
      </td>

      <td className="px-5 py-4 text-sm text-gray-700">
        {transaction.referenceNumber || "-"}
      </td>

      <td className="px-5 py-4 text-sm text-gray-700">
        <p className="max-w-56 whitespace-pre-wrap wrap-break-word">
          {transaction.notes || "-"}
        </p>
      </td>
    </tr>
  );
}

export function InventoryTransactionTable() {
  const [search, setSearch] = useState("");
  const [transactionType, setTransactionType] = useState("ALL");

  const {
    data: transactions,
    isLoading,
    isError,
    error,
    refetch,
  } = useInventoryTransactions();

  const filteredTransactions = useMemo(() => {
    if (!transactions) return [];

    const keyword = search.trim().toLowerCase();

    return transactions.filter((transaction) => {
      const matchesType =
        transactionType === "ALL" ||
        transaction.transactionType.toUpperCase() === transactionType;

      const matchesSearch =
        !keyword ||
        transaction.transactionNumber.toLowerCase().includes(keyword) ||
        transaction.itemName.toLowerCase().includes(keyword) ||
        transaction.itemCode.toLowerCase().includes(keyword) ||
        transaction.locationName.toLowerCase().includes(keyword) ||
        transaction.locationCode.toLowerCase().includes(keyword) ||
        (transaction.referenceNumber ?? "").toLowerCase().includes(keyword);

      return matchesType && matchesSearch;
    });
  }, [transactions, search, transactionType]);

  const stockInCount =
    transactions?.filter(
      (transaction) =>
        transaction.transactionType.toUpperCase() === "IN"
    ).length ?? 0;

  const stockOutCount =
    transactions?.filter(
      (transaction) =>
        transaction.transactionType.toUpperCase() === "OUT"
    ).length ?? 0;

  if (isLoading) {
    return (
      <div className="flex min-h-48 items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-gray-200 border-t-blue-600" />
          <p className="mt-3 text-sm text-gray-500">
            Loading inventory transactions...
          </p>
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-6">
        <h2 className="font-semibold text-red-700">
          Failed to load inventory transactions
        </h2>

        <p className="mt-2 text-sm text-red-600">
          {error instanceof Error
            ? error.message
            : "An unexpected error occurred."}
        </p>

        <button
          type="button"
          onClick={() => refetch()}
          className="mt-4 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Transaction Summary */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <p className="text-sm text-gray-500">Total Transactions</p>
          <p className="mt-2 text-2xl font-bold text-gray-900">
            {transactions?.length ?? 0}
          </p>
        </div>

        <div className="rounded-xl border border-green-200 bg-white p-5">
          <p className="text-sm text-gray-500">Stock In Transactions</p>
          <p className="mt-2 text-2xl font-bold text-green-700">
            {stockInCount}
          </p>
        </div>

        <div className="rounded-xl border border-orange-200 bg-white p-5">
          <p className="text-sm text-gray-500">Stock Out Transactions</p>
          <p className="mt-2 text-2xl font-bold text-orange-700">
            {stockOutCount}
          </p>
        </div>
      </div>

      {/* Filters */}
      <section className="rounded-xl border border-gray-200 bg-white p-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="transactionSearch"
              className="text-sm font-medium text-gray-700"
            >
              Search Transaction
            </label>

            <input
              id="transactionSearch"
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search item, location, or transaction number"
              className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <div>
            <label
              htmlFor="transactionType"
              className="text-sm font-medium text-gray-700"
            >
              Transaction Type
            </label>

            <select
              id="transactionType"
              value={transactionType}
              onChange={(event) => setTransactionType(event.target.value)}
              className="mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            >
              <option value="ALL">All Transactions</option>
              <option value="IN">Stock In</option>
              <option value="OUT">Stock Out</option>
            </select>
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between gap-3">
          <p className="text-sm text-gray-500">
            Showing {filteredTransactions.length} of{" "}
            {transactions?.length ?? 0} transactions
          </p>

          <button
            type="button"
            onClick={() => {
              setSearch("");
              setTransactionType("ALL");
            }}
            className="text-sm font-medium text-blue-600 hover:underline"
          >
            Reset Filters
          </button>
        </div>
      </section>

      {/* Transaction Table */}
      {!transactions || transactions.length === 0 ? (
        <div className="rounded-xl border border-gray-200 bg-white p-10 text-center">
          <h2 className="font-semibold text-gray-900">
            No inventory transactions found
          </h2>

          <p className="mt-2 text-sm text-gray-500">
            There are currently no inventory transaction records.
          </p>
        </div>
      ) : filteredTransactions.length === 0 ? (
        <div className="rounded-xl border border-gray-200 bg-white p-10 text-center">
          <h2 className="font-semibold text-gray-900">
            No matching transactions
          </h2>

          <p className="mt-2 text-sm text-gray-500">
            Try changing your search keyword or transaction type.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
          <div className="overflow-x-auto">
            <table className="min-w-300 w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  {[
                    "Transaction",
                    "Item",
                    "Location",
                    "Type",
                    "Quantity",
                    "Unit Price",
                    "Total Value",
                    "Reference",
                    "Notes",
                  ].map((heading) => (
                    <th
                      key={heading}
                      className="whitespace-nowrap px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500"
                    >
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {filteredTransactions.map((transaction) => (
                  <TransactionRow
                    key={transaction.id}
                    transaction={transaction}
                  />
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
