"use client";

import React, { useState } from "react";
import {
  Headphones,
  Search,
  Clock,
  CheckCircle,
  AlertCircle,
  MessageSquare,
  Lock,
  Send,
  Plus,
  ShieldAlert,
  Store,
  Tag,
  ChevronRight,
  Filter,
} from "lucide-react";
import { AdminHeader } from "@/features/admin/shared/AdminHeader";
import { ReasonDialog } from "@/features/admin/shared/ReasonDialog";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Dialog } from "@/components/ui/Dialog";
import {
  getSupportTicketsAction,
  createSupportTicketAction,
  updateSupportTicketAction,
  addSupportTicketNoteAction,
} from "@/app/actions/admin";

export interface AdminSupportClientProps {
  initialTickets: Array<{
    id: string;
    shopId?: string;
    shopName?: string;
    userEmail: string;
    subject: string;
    category: string;
    priority: "LOW" | "MEDIUM" | "HIGH" | "URGENT";
    status: "OPEN" | "IN_PROGRESS" | "RESOLVED" | "CLOSED";
    createdAt: string;
    slaMinutesLeft: number;
    messages: Array<{
      sender: string;
      text: string;
      createdAt: string;
      isInternal?: boolean;
    }>;
  }>;
}

const CANNED_REPLIES = [
  {
    label: "ESC/POS Thermal Printer Pairing",
    text: "Please verify Bluetooth location permission is granted on Android 14. In Settings -> ESC/POS Printer, tap 'Search Bluetooth' and select 58mm or 80mm baud rate 9600.",
  },
  {
    label: "EasyPaisa / JazzCash Settlement SLA",
    text: "Inter-bank 1-link settlements settle within 2 business hours. If the customer screenshot has a valid 11-digit TRX ID, verify against the merchant statement.",
  },
  {
    label: "Offline Sync & Mutation Queue Invalidation",
    text: "If local counter entries are showing pending sync pill, ensure browser storage is not in Private Mode. When network connectivity restores, the service worker flushes the IndexedDB queue automatically.",
  },
  {
    label: "Ledger Discrepancy & Audit Hash Check",
    text: "Every ledger modification creates a cryptographic version entry in the hash chain. Please check the Audit Log tab to compare the pre-modification and post-modification balances.",
  },
];

export function AdminSupportClient({ initialTickets }: AdminSupportClientProps) {
  const [tickets, setTickets] = useState(initialTickets);
  const [selectedTicketId, setSelectedTicketId] = useState<string>(
    initialTickets[0]?.id || ""
  );
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [priorityFilter, setPriorityFilter] = useState("ALL");

  // Conversation input state
  const [replyText, setReplyText] = useState("");
  const [isInternalNote, setIsInternalNote] = useState(false);
  const [replyReason, setReplyReason] = useState("");
  const [sendingReply, setSendingReply] = useState(false);

  // New ticket modal
  const [newTicketModal, setNewTicketModal] = useState(false);
  const [newEmail, setNewEmail] = useState("");
  const [newSubject, setNewSubject] = useState("");
  const [newCategory, setNewCategory] = useState("GENERAL");
  const [newPriority, setNewPriority] = useState<"LOW" | "MEDIUM" | "HIGH" | "URGENT">("MEDIUM");
  const [newMessage, setNewMessage] = useState("");
  const [newTicketReason, setNewTicketReason] = useState("");
  const [creatingTicket, setCreatingTicket] = useState(false);

  const selectedTicket = tickets.find((t) => t.id === selectedTicketId);

  const handleFilter = async (st = statusFilter, pr = priorityFilter) => {
    const res = await getSupportTicketsAction({ status: st, priority: pr });
    setTickets(res);
  };

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTicket || !replyText.trim() || replyReason.trim().length < 10) return;
    setSendingReply(true);
    try {
      await addSupportTicketNoteAction({
        ticketId: selectedTicket.id,
        note: replyText.trim(),
        isInternal: isInternalNote,
        reason: replyReason.trim(),
      });
      setReplyText("");
      setReplyReason("");
      const refreshed = await getSupportTicketsAction();
      setTickets(refreshed);
    } finally {
      setSendingReply(false);
    }
  };

  const handleStatusChange = async (
    status: "OPEN" | "IN_PROGRESS" | "RESOLVED" | "CLOSED"
  ) => {
    if (!selectedTicket) return;
    await updateSupportTicketAction({
      ticketId: selectedTicket.id,
      status,
      reason: `Support staff updated ticket state to ${status}`,
    });
    const refreshed = await getSupportTicketsAction();
    setTickets(refreshed);
  };

  const handleCreateTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEmail || !newSubject || !newMessage || newTicketReason.trim().length < 10) return;
    setCreatingTicket(true);
    try {
      const res = await createSupportTicketAction({
        userEmail: newEmail.trim(),
        subject: newSubject.trim(),
        category: newCategory,
        priority: newPriority,
        message: newMessage.trim(),
        reason: newTicketReason.trim(),
      });
      setNewTicketModal(false);
      setNewEmail("");
      setNewSubject("");
      setNewMessage("");
      setNewTicketReason("");
      const refreshed = await getSupportTicketsAction();
      setTickets(refreshed);
      if (res.ticket?.id) setSelectedTicketId(res.ticket.id);
    } finally {
      setCreatingTicket(false);
    }
  };

  return (
    <div className="space-y-6">
      <AdminHeader
        title="Customer Support Desk"
        titleUrdu="کسٹمر سپورٹ پورٹل"
        description="Ticket triage, SLA countdowns, canned response dispatch, and linked store diagnostic views with support access compliance."
        descriptionUrdu="دکانداروں اور صارفین کی شکایات، ٹکٹس اور تکنیکی رہنمائی۔"
        icon={Headphones}
        badge={`${tickets.length} Active Tickets`}
        actions={
          <Button
            variant="primary"
            size="sm"
            onClick={() => setNewTicketModal(true)}
            className="gap-2"
          >
            <Plus className="h-4 w-4" />
            <span>Create Support Ticket</span>
          </Button>
        }
      />

      {/* Persistent Support Diagnostic Banner */}
      {selectedTicket?.shopId && (
        <div className="bg-[var(--accent-soft)] border border-[var(--kkgs-pine)]/30 rounded-xl px-4 py-2.5 flex items-center justify-between text-xs text-[var(--text-strong)]">
          <div className="flex items-center gap-2.5">
            <Store className="h-4 w-4 text-[var(--kkgs-pine)] shrink-0" />
            <span>
              <strong>Linked Tenant Context:</strong> {selectedTicket.shopName || selectedTicket.shopId} (ID: {selectedTicket.shopId})
            </span>
          </div>
          <span className="text-[11px] font-mono font-semibold text-[var(--kkgs-pine)]">
            Diagnostics Available
          </span>
        </div>
      )}

      {/* Main Split Layout: Inbox List (1 col) + Conversation Detail (2 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Tickets Inbox Column */}
        <Card className="p-4 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-[var(--text-strong)] uppercase tracking-wider">
              Ticket Inbox
            </h3>
            <div className="flex items-center gap-1.5">
              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  handleFilter(e.target.value, priorityFilter);
                }}
                className="text-[11px] px-2 py-1 rounded-lg border border-[var(--line)] bg-[var(--paper)] text-[var(--text-strong)]"
              >
                <option value="ALL">All Status</option>
                <option value="OPEN">Open</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="RESOLVED">Resolved</option>
              </select>
            </div>
          </div>

          <div className="space-y-2 overflow-y-auto max-h-[620px]">
            {tickets.length === 0 ? (
              <p className="text-xs text-[var(--text-muted)] py-8 text-center">
                No tickets matching criteria.
              </p>
            ) : (
              tickets.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setSelectedTicketId(t.id)}
                  className={`w-full text-start p-3 rounded-xl border transition ${
                    selectedTicketId === t.id
                      ? "bg-[var(--kkgs-pine)]/10 border-[var(--kkgs-pine)]/40 shadow-xs"
                      : "bg-[var(--paper)] border-[var(--line)] hover:bg-[var(--muted-bg)]"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-mono text-[10px] font-bold text-[var(--kkgs-pine)]">
                      {t.id}
                    </span>
                    <Badge
                      variant={
                        t.priority === "URGENT"
                          ? "danger"
                          : t.priority === "HIGH"
                          ? "secondary"
                          : "default"
                      }
                      className="text-[9px] uppercase px-1.5 py-0"
                    >
                      {t.priority}
                    </Badge>
                  </div>
                  <p className="font-bold text-xs text-[var(--text-strong)] truncate mt-1">
                    {t.subject}
                  </p>
                  <p className="text-[11px] text-[var(--text-muted)] truncate mt-0.5">
                    {t.userEmail}
                  </p>
                  <div className="flex justify-between items-center text-[10px] font-mono text-[var(--text-muted)] mt-2 pt-1.5 border-t border-[var(--line)]/60">
                    <span>{t.category}</span>
                    <span className="text-[var(--kkgs-pine)] font-semibold">
                      SLA: {t.slaMinutesLeft}m
                    </span>
                  </div>
                </button>
              ))
            )}
          </div>
        </Card>

        {/* Conversation & Action Column (2 cols) */}
        <Card className="lg:col-span-2 p-5 flex flex-col justify-between space-y-4 min-h-[600px]">
          {selectedTicket ? (
            <>
              {/* Ticket Header & Status Selector */}
              <div className="border-b border-[var(--line)] pb-4 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-[var(--kkgs-pine)]">
                        {selectedTicket.id}
                      </span>
                      <h2 className="text-base font-bold text-[var(--text-strong)]">
                        {selectedTicket.subject}
                      </h2>
                    </div>
                    <p className="text-xs text-[var(--text-muted)] mt-0.5">
                      Customer: <span className="font-medium text-[var(--text-strong)]">{selectedTicket.userEmail}</span> · Opened {new Date(selectedTicket.createdAt).toLocaleString()}
                    </p>
                  </div>

                  {/* Status Dropdown */}
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-[var(--text-muted)]">Status:</span>
                    <select
                      value={selectedTicket.status}
                      onChange={(e) => handleStatusChange(e.target.value as any)}
                      className="text-xs font-bold px-2.5 py-1.5 rounded-lg border border-[var(--line)] bg-[var(--paper)] text-[var(--text-strong)]"
                    >
                      <option value="OPEN">OPEN</option>
                      <option value="IN_PROGRESS">IN PROGRESS</option>
                      <option value="RESOLVED">RESOLVED</option>
                      <option value="CLOSED">CLOSED</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Message Thread */}
              <div className="flex-1 space-y-3 overflow-y-auto max-h-[380px] p-2">
                {selectedTicket.messages.map((m, idx) => (
                  <div
                    key={idx}
                    className={`p-3.5 rounded-xl border text-xs leading-relaxed ${
                      m.isInternal
                        ? "bg-[var(--warning-bg)]/40 border-[var(--warning)]/30 text-[var(--text-strong)]"
                        : "bg-[var(--paper)] border-[var(--line)] text-[var(--text-strong)]"
                    }`}
                  >
                    <div className="flex justify-between items-center text-[10px] text-[var(--text-muted)] mb-1">
                      <span className="font-bold flex items-center gap-1.5">
                        {m.isInternal && (
                          <span className="text-[var(--warning)] flex items-center gap-0.5 font-bold">
                            <Lock className="h-3 w-3" /> [Internal Staff Note]
                          </span>
                        )}
                        <span>{m.sender}</span>
                      </span>
                      <span className="font-mono">
                        {new Date(m.createdAt).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>
                    <p className="whitespace-pre-wrap">{m.text}</p>
                  </div>
                ))}
              </div>

              {/* Canned Responses Chips */}
              <div className="space-y-1.5 pt-2 border-t border-[var(--line)]">
                <span className="text-[11px] font-semibold text-[var(--text-muted)] block">
                  Quick Canned Reply Templates:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {CANNED_REPLIES.map((c, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setReplyText(c.text)}
                      className="px-2 py-1 rounded-md text-[10px] font-medium bg-[var(--paper)] hover:bg-[var(--muted-bg)] border border-[var(--line)] text-[var(--text-strong)] transition"
                    >
                      {c.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Reply Form */}
              <form onSubmit={handleSendReply} className="space-y-3">
                <textarea
                  rows={3}
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder="Type your response to the customer or internal note..."
                  className="w-full text-xs rounded-xl border border-[var(--line)] bg-[var(--paper)] p-3 text-[var(--text-strong)] focus:outline-none focus:ring-2 focus:ring-[var(--kkgs-pine)]"
                  required
                />

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="internal-note"
                      checked={isInternalNote}
                      onChange={(e) => setIsInternalNote(e.target.checked)}
                      className="h-4 w-4 text-[var(--warning)] rounded border-[var(--line)]"
                    />
                    <label htmlFor="internal-note" className="text-xs text-[var(--text-muted)] select-none">
                      Private staff note (Hidden from customer)
                    </label>
                  </div>

                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      placeholder="Admin reason (min 10 chars)..."
                      value={replyReason}
                      onChange={(e) => setReplyReason(e.target.value)}
                      className="px-3 py-1.5 text-xs rounded-lg border border-[var(--line)] bg-[var(--paper)] text-[var(--text-strong)] w-48 sm:w-60"
                      required
                    />
                    <Button
                      type="submit"
                      variant="primary"
                      size="sm"
                      disabled={!replyText.trim() || replyReason.trim().length < 10 || sendingReply}
                      isLoading={sendingReply}
                      className="gap-1.5 text-xs"
                    >
                      <Send className="h-3.5 w-3.5" />
                      <span>{isInternalNote ? "Save Note" : "Send Reply"}</span>
                    </Button>
                  </div>
                </div>
              </form>
            </>
          ) : (
            <div className="py-24 text-center text-xs text-[var(--text-muted)]">
              Select a support ticket from the inbox to view thread and respond.
            </div>
          )}
        </Card>
      </div>

      {/* New Ticket Modal */}
      <Dialog open={newTicketModal} onOpenChange={setNewTicketModal}>
        <form onSubmit={handleCreateTicket} className="space-y-4">
          <div className="border-b border-[var(--line)] pb-3">
            <h3 className="text-base font-bold text-[var(--text-strong)]">
              Create Support Incident Ticket
            </h3>
            <p className="text-xs text-[var(--text-muted)]">
              Manually file a customer support ticket for tracking and SLA dispatch.
            </p>
          </div>

          <div className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-[var(--text-strong)] mb-1">
                Customer Email *
              </label>
              <input
                type="email"
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                placeholder="storeowner@kkgs.store"
                className="w-full px-3 py-1.5 text-xs rounded-lg border border-[var(--line)] bg-[var(--paper)] text-[var(--text-strong)]"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[var(--text-strong)] mb-1">
                  Category *
                </label>
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  className="w-full px-3 py-1.5 text-xs rounded-lg border border-[var(--line)] bg-[var(--paper)] text-[var(--text-strong)]"
                >
                  <option value="GENERAL">General Inquiries</option>
                  <option value="HARDWARE_PRINTER">ESC/POS Thermal Printer</option>
                  <option value="PAYMENT_RECONCILIATION">EasyPaisa / JazzCash Settlement</option>
                  <option value="LEDGER_SYNC">Offline Sync & Entries</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[var(--text-strong)] mb-1">
                  Priority *
                </label>
                <select
                  value={newPriority}
                  onChange={(e) => setNewPriority(e.target.value as any)}
                  className="w-full px-3 py-1.5 text-xs rounded-lg border border-[var(--line)] bg-[var(--paper)] text-[var(--text-strong)]"
                >
                  <option value="LOW">LOW (48h SLA)</option>
                  <option value="MEDIUM">MEDIUM (24h SLA)</option>
                  <option value="HIGH">HIGH (4h SLA)</option>
                  <option value="URGENT">URGENT (1h SLA)</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--text-strong)] mb-1">
                Subject *
              </label>
              <input
                type="text"
                value={newSubject}
                onChange={(e) => setNewSubject(e.target.value)}
                placeholder="Brief summary of inquiry"
                className="w-full px-3 py-1.5 text-xs rounded-lg border border-[var(--line)] bg-[var(--paper)] text-[var(--text-strong)]"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--text-strong)] mb-1">
                Message Content *
              </label>
              <textarea
                rows={3}
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                placeholder="Full description of the incident..."
                className="w-full px-3 py-1.5 text-xs rounded-lg border border-[var(--line)] bg-[var(--paper)] text-[var(--text-strong)]"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--text-strong)] mb-1">
                Administrative Reason (Mandatory / لازمی وجہ) *
              </label>
              <input
                type="text"
                value={newTicketReason}
                onChange={(e) => setNewTicketReason(e.target.value)}
                placeholder="Customer reached out via WhatsApp official helpline"
                className="w-full px-3 py-1.5 text-xs rounded-lg border border-[var(--line)] bg-[var(--paper)] text-[var(--text-strong)]"
                required
              />
              <span className="text-[10px] text-[var(--text-muted)] mt-0.5 block">
                {newTicketReason.trim().length}/10 min characters
              </span>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-[var(--line)]">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => setNewTicketModal(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              disabled={
                !newEmail ||
                !newSubject ||
                !newMessage ||
                newTicketReason.trim().length < 10 ||
                creatingTicket
              }
              isLoading={creatingTicket}
            >
              Create Ticket
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
