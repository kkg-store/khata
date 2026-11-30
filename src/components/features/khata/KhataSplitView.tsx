"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Search,
  Plus,
  Filter,
  ArrowUpDown,
  Download,
  BellRing,
  Archive,
  Phone,
  ArrowUpRight,
  ArrowDownLeft,
  Users,
  CheckSquare,
  Square,
  FileSpreadsheet,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Money } from "@/components/ui/Money";
import { PixelSprite } from "@/components/art/PixelSprite";
import { AddCustomerSheet } from "./AddCustomerSheet";
import { CustomerProfileView } from "./CustomerProfileView";
import type { PartySummaryDto, PartyDetailDto, TransactionItemDto } from "@/server/queries/khata";

export interface KhataSplitViewProps {
  initialCustomers: PartySummaryDto[];
  selectedCustomerDetail?: PartyDetailDto | null;
  selectedCustomerEntries?: TransactionItemDto[];
  totalCount: number;
}

export function KhataSplitView({
  initialCustomers,
  selectedCustomerDetail,
  selectedCustomerEntries = [],
  totalCount,
}: KhataSplitViewProps) {
  const router = useRouter();
  const [customers, setCustomers] = useState<PartySummaryDto[]>(initialCustomers);
  const [activeFilter, setActiveFilter] = useState<
    "ALL" | "OVERDUE" | "DUE_THIS_WEEK" | "ADVANCE" | "ARCHIVED"
  >("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(
    selectedCustomerDetail?.id || (initialCustomers[0]?.id ?? null)
  );
  const [addCustomerOpen, setAddCustomerOpen] = useState(false);
  const [selectedCustomerIds, setSelectedCustomerIds] = useState<string[]>([]);
  const [bulkMode, setBulkMode] = useState(false);

  // Filter & Search customers client-side for smooth UX
  const filteredCustomers = useMemo(() => {
    return customers.filter((c) => {
      // Filter tab
      if (activeFilter === "OVERDUE" && !c.isOverdue) return false;
      if (activeFilter === "ADVANCE" && c.status !== "DENA_HAI") return false;
      if (activeFilter === "ARCHIVED" && !c.isArchived) return false;
      if (activeFilter !== "ARCHIVED" && c.isArchived) return false;

      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchesName = c.name.toLowerCase().includes(q);
        const matchesUrdu = c.urduName && c.urduName.includes(searchQuery.trim());
        const matchesPhone = c.phone && c.phone.includes(q);
        const matchesKhata = c.khataNumber.toLowerCase().includes(q);
        return matchesName || matchesUrdu || matchesPhone || matchesKhata;
      }

      return true;
    });
  }, [customers, activeFilter, searchQuery]);

  // Bulk actions toggle
  const toggleSelectAll = () => {
    if (selectedCustomerIds.length === filteredCustomers.length) {
      setSelectedCustomerIds([]);
    } else {
      setSelectedCustomerIds(filteredCustomers.map((c) => c.id));
    }
  };

  const toggleSelectCustomer = (id: string) => {
    setSelectedCustomerIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  // Bulk reminder alert
  const handleBulkReminders = () => {
    alert(`Reminder batch queued for ${selectedCustomerIds.length} customers!`);
    setSelectedCustomerIds([]);
    setBulkMode(false);
  };

  const handleExportCsv = () => {
    const headers = ["KhataNumber,Name,Phone,BalanceRupees,Status"];
    const rows = filteredCustomers.map(
      (c) =>
        `"${c.khataNumber}","${c.name}","${c.phone || ""}","${Number(c.balancePaisa) / 100}","${
          c.status
        }"`
    );
    const blob = new Blob([[...headers, ...rows].join("\n")], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `khata-customers-${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
  };

  return (
    <div className="mx-auto max-w-[1400px]">
      {/* Khata Master Split Container */}
      <div className="flex flex-col lg:flex-row gap-6 min-h-[calc(100vh-140px)]">
        {/* Left List Pane (360px on desktop) */}
        <div className="w-full lg:w-[380px] shrink-0 space-y-4">
          {/* Top Bar: Title & Add Customer Button */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="font-display font-bold text-xl text-[var(--kkgs-pine)]">
                Khata Directory (کھاتہ فہرست)
              </h1>
              <p className="text-xs text-[var(--kkgs-slate)]">
                {totalCount} total customer accounts
              </p>
            </div>
            <Button
              variant="primary"
              size="sm"
              onClick={() => setAddCustomerOpen(true)}
              leftIcon={<Plus className="h-4 w-4" />}
            >
              Add customer
            </Button>
          </div>

          {/* Search Bar */}
          <div className="relative">
            <Search className="absolute start-3 top-3 h-4 w-4 text-[var(--kkgs-stone)] pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search name, phone or khata number..."
              className="w-full ps-9 pe-3 py-2 text-xs rounded-[10px] border border-[var(--line-strong)] bg-white placeholder:text-[var(--kkgs-stone)] outline-none focus:ring-2 focus:ring-[var(--kkgs-slate)] min-h-[40px]"
            />
          </div>

          {/* Filter Chips Bar */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
            {[
              { id: "ALL", label: "All (تمام)" },
              { id: "OVERDUE", label: "Overdue (واجب الادا)" },
              { id: "DUE_THIS_WEEK", label: "Due this week" },
              { id: "ADVANCE", label: "Advance (پیشگی)" },
              { id: "ARCHIVED", label: "Archived" },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setActiveFilter(f.id as any)}
                className={`px-3 py-1.5 rounded-full font-bold whitespace-nowrap transition select-none border min-h-[32px] ${
                  activeFilter === f.id
                    ? "bg-[var(--kkgs-pine)] text-white border-[var(--kkgs-pine)]"
                    : "bg-white text-[var(--kkgs-slate)] border-[var(--line)] hover:border-[var(--kkgs-slate)]"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          {/* Bulk Select Action Bar */}
          <div className="flex items-center justify-between text-xs text-[var(--kkgs-slate)] px-1">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setBulkMode(!bulkMode)}
                className="font-bold text-[var(--kkgs-pine)] hover:underline"
              >
                {bulkMode ? "Exit Select" : "Select multiple"}
              </button>
              {bulkMode && (
                <button
                  type="button"
                  onClick={toggleSelectAll}
                  className="text-xs hover:underline"
                >
                  {selectedCustomerIds.length === filteredCustomers.length
                    ? "Deselect all"
                    : "Select all"}
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={handleExportCsv}
              className="flex items-center gap-1 text-[var(--kkgs-pine)] font-semibold hover:underline"
              title="Export CSV"
            >
              <FileSpreadsheet className="h-3.5 w-3.5" />
              <span>Export</span>
            </button>
          </div>

          {bulkMode && selectedCustomerIds.length > 0 && (
            <div className="p-3 bg-[var(--paper)] border border-[var(--line)] rounded-[10px] flex items-center justify-between gap-2 animate-in fade-in duration-200">
              <span className="text-xs font-bold text-[var(--kkgs-pine)]">
                {selectedCustomerIds.length} selected
              </span>
              <div className="flex gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={handleBulkReminders}
                  leftIcon={<BellRing className="h-3.5 w-3.5" />}
                >
                  Send Reminders
                </Button>
              </div>
            </div>
          )}

          {/* Virtualized/Scrollable Customer List */}
          <div className="rounded-[16px] border border-[var(--line)] bg-white overflow-hidden shadow-xs divide-y divide-[var(--line)] max-h-[calc(100vh-320px)] overflow-y-auto">
            {filteredCustomers.length > 0 ? (
              filteredCustomers.map((c) => {
                const isSelected = selectedCustomerId === c.id;
                return (
                  <div
                    key={c.id}
                    onClick={() => {
                      if (bulkMode) {
                        toggleSelectCustomer(c.id);
                      } else {
                        setSelectedCustomerId(c.id);
                        // On mobile: push to URL
                        if (typeof window !== "undefined" && window.innerWidth < 1024) {
                          router.push(`/app/khata/${c.id}`);
                        }
                      }
                    }}
                    className={`p-3.5 transition cursor-pointer flex items-center justify-between gap-3 text-xs select-none ${
                      isSelected && !bulkMode
                        ? "bg-[var(--paper)] border-s-4 border-s-[var(--kkgs-pine)]"
                        : "hover:bg-[var(--paper)]"
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      {bulkMode ? (
                        <div className="text-[var(--kkgs-pine)]">
                          {selectedCustomerIds.includes(c.id) ? (
                            <CheckSquare className="h-4 w-4" />
                          ) : (
                            <Square className="h-4 w-4 text-[var(--kkgs-slate)]" />
                          )}
                        </div>
                      ) : (
                        <div className="h-9 w-9 rounded-full bg-[var(--muted-bg)] border border-[var(--line)] text-[var(--kkgs-pine)] font-display font-bold text-xs flex items-center justify-center shrink-0">
                          {c.name.slice(0, 2).toUpperCase()}
                        </div>
                      )}

                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-[var(--kkgs-pine)] truncate">
                            {c.name}
                          </span>
                          {c.isOverdue && (
                            <span className="px-1.5 py-0.2 rounded-full text-[9px] font-bold bg-rose-100 text-[var(--danger)]">
                              Overdue
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-[var(--kkgs-slate)] mt-0.5 truncate">
                          {c.phone || c.khataNumber}
                        </div>
                      </div>
                    </div>

                    <div className="text-end shrink-0">
                      <Money
                        paisa={c.balancePaisa}
                        direction={
                          c.status === "LENA_HAI"
                            ? "receivable"
                            : c.status === "DENA_HAI"
                            ? "payable"
                            : "neutral"
                        }
                        size="sm"
                      />
                      <div className="text-[10px] text-[var(--kkgs-slate)]">
                        {c.statusUrdu}
                      </div>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="p-8 text-center text-xs text-[var(--kkgs-slate)] space-y-3">
                <PixelSprite name="shop_front" scale={3} label="Empty shop" />
                <div>
                  <div className="font-bold text-[var(--kkgs-pine)]">No customers found</div>
                  <div className="mt-0.5">Try adjusting your search query or filters.</div>
                </div>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setAddCustomerOpen(true)}
                  leftIcon={<Plus className="h-3.5 w-3.5" />}
                >
                  Add Customer
                </Button>
              </div>
            )}
          </div>
        </div>

        {/* Right Pane: Customer Profile View (Desktop Split View) */}
        <div className="hidden lg:block flex-1 min-w-0">
          {selectedCustomerDetail ? (
            <CustomerProfileView
              party={selectedCustomerDetail}
              initialEntries={selectedCustomerEntries}
            />
          ) : (
            <div className="h-full min-h-[500px] rounded-[16px] border border-[var(--line)] bg-white flex flex-col items-center justify-center text-center p-8 space-y-3">
              <PixelSprite name="ledger" scale={3} label="Khata Ledger" />
              <div>
                <h3 className="font-display font-bold text-base text-[var(--kkgs-pine)]">
                  Select a Customer to View Ledger
                </h3>
                <p className="text-xs text-[var(--kkgs-slate)] max-w-sm mt-1">
                  Click on any customer from the list on the left to inspect running balance, installments, statements, and receipts.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Add Customer Sheet */}
      <AddCustomerSheet
        isOpen={addCustomerOpen}
        onClose={() => setAddCustomerOpen(false)}
        existingCustomers={customers}
        onCustomerCreated={(newParty) => {
          setCustomers((prev) => [newParty, ...prev]);
          setSelectedCustomerId(newParty.id);
          router.refresh();
        }}
      />
    </div>
  );
}
