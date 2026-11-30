"use client";

import React, { useState, useMemo } from "react";
import { Search, User, Plus, Phone } from "lucide-react";

export interface PartySummaryDto {
  id: string;
  name: string;
  urduName?: string;
  phone: string;
  balancePaisa: number;
  trustScore?: number;
  tag?: string;
}

export interface CustomerPickerProps {
  selectedPartyId?: string;
  onSelect: (party: PartySummaryDto) => void;
  allowCreateNew?: boolean;
  filterTag?: string;
  customers?: PartySummaryDto[];
  className?: string;
}

const DEFAULT_SAMPLE_CUSTOMERS: PartySummaryDto[] = [
  {
    id: "cust-1",
    name: "Muhammad Tariq",
    urduName: "محمد طارق",
    phone: "0300-1234567",
    balancePaisa: 250000, // Rs 2,500 receivable
    trustScore: 92,
    tag: "Regular",
  },
  {
    id: "cust-2",
    name: "Haji Abdul Rehman",
    urduName: "حاجی عبد الرحمٰن",
    phone: "0321-9876543",
    balancePaisa: -120000, // Rs 1,200 payable
    trustScore: 88,
    tag: "Wholesale",
  },
  {
    id: "cust-3",
    name: "Zubair Ahmad",
    urduName: "زبیر احمد",
    phone: "0333-5551234",
    balancePaisa: 645000, // Rs 6,450 receivable
    trustScore: 65,
    tag: "Overdue",
  },
  {
    id: "cust-4",
    name: "Chaudhry Akram",
    urduName: "چوہدری اکرم",
    phone: "0345-7778899",
    balancePaisa: 0,
    trustScore: 95,
    tag: "VIP",
  },
];

export function CustomerPicker({
  selectedPartyId,
  onSelect,
  allowCreateNew = true,
  filterTag,
  customers = DEFAULT_SAMPLE_CUSTOMERS,
  className = "",
}: CustomerPickerProps) {
  const [query, setQuery] = useState("");

  const filteredCustomers = useMemo(() => {
    let list = customers;
    if (filterTag) {
      list = list.filter((c) => c.tag?.toLowerCase() === filterTag.toLowerCase());
    }
    if (!query.trim()) {
      return list;
    }
    const q = query.toLowerCase().trim();
    return list.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        (c.urduName && c.urduName.includes(query)) ||
        c.phone.replace(/[^0-9]/g, "").includes(q.replace(/[^0-9]/g, ""))
    );
  }, [customers, filterTag, query]);

  const selectedCustomer = customers.find((c) => c.id === selectedPartyId);

  return (
    <div className={`flex flex-col gap-2 w-full ${className}`}>
      {/* Search Bar */}
      <div className="relative flex items-center">
        <Search className="absolute start-3 h-4 w-4 text-[var(--kkgs-stone)] pointer-events-none" />
        <input
          type="search"
          placeholder="Search name (English / اردو) or phone..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="w-full h-10 min-h-[44px] ps-9 pe-3 text-sm rounded-[10px] bg-white border border-[var(--line-strong)] outline-none focus:border-[var(--kkgs-slate)] focus:ring-2 focus:ring-[var(--kkgs-slate)]"
        />
      </div>

      {/* Customer List */}
      <div className="max-h-60 overflow-y-auto divide-y divide-[var(--line)] border border-[var(--line)] rounded-[10px] bg-white">
        {filteredCustomers.length === 0 ? (
          <div className="p-4 text-center text-xs text-[var(--kkgs-slate)]">
            No customer found matching "{query}"
            {allowCreateNew && (
              <button
                type="button"
                onClick={() => {
                  const newCust: PartySummaryDto = {
                    id: `cust-new-${Date.now()}`,
                    name: query.trim() || "New Customer",
                    phone: "",
                    balancePaisa: 0,
                  };
                  onSelect(newCust);
                }}
                className="mt-2 block mx-auto text-xs font-semibold text-[var(--kkgs-pine)] hover:underline inline-flex items-center gap-1 min-h-[44px] px-3 py-1"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add "{query}" as new customer</span>
              </button>
            )}
          </div>
        ) : (
          filteredCustomers.map((cust) => {
            const isSelected = cust.id === selectedPartyId;
            const rupees = Math.abs(Math.floor(cust.balancePaisa / 100));
            const isReceivable = cust.balancePaisa > 0;
            const isPayable = cust.balancePaisa < 0;

            return (
              <button
                key={cust.id}
                type="button"
                onClick={() => onSelect(cust)}
                className={`w-full flex items-center justify-between p-3 min-h-[44px] text-start transition-colors select-none outline-none focus:bg-[var(--accent-soft)] ${
                  isSelected ? "bg-[var(--accent-soft)] font-medium" : "hover:bg-[var(--paper)]"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-full bg-[var(--muted-bg)] text-[var(--kkgs-pine)] flex items-center justify-center font-bold text-xs shrink-0">
                    {cust.name.slice(0, 1)}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-[var(--kkgs-pine)]">
                        {cust.name}
                      </span>
                      {cust.urduName && (
                        <span
                          dir="rtl"
                          className="text-xs text-[var(--kkgs-slate)] font-urdu"
                          style={{ fontFamily: "var(--font-urdu-ui), sans-serif" }}
                        >
                          {cust.urduName}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-1 text-xs text-[var(--kkgs-slate)]">
                      <Phone className="h-3 w-3 text-[var(--kkgs-stone)]" />
                      <span>{cust.phone}</span>
                    </div>
                  </div>
                </div>

                {/* Balance Chip */}
                <div className="text-end shrink-0 ms-2">
                  <div
                    className={`text-xs font-bold tabular-nums ${
                      isReceivable
                        ? "text-[var(--success)]"
                        : isPayable
                        ? "text-[var(--danger)]"
                        : "text-[var(--kkgs-slate)]"
                    }`}
                  >
                    Rs {rupees.toLocaleString("en-PK")}
                  </div>
                  <div className="text-[10px] text-[var(--kkgs-stone)] font-medium">
                    {isReceivable ? "Lena hai" : isPayable ? "Dena hai" : "Nill"}
                  </div>
                </div>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}
