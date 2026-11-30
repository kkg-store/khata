"use client";

import { useState } from "react";
import { Users, UserPlus, Trash2, Shield, AlertCircle, X, CheckCircle2 } from "lucide-react";
import type { CustomerHouseholdData, HouseholdMemberItem } from "../types";
import { getCustomerString } from "../translations";
import { inviteHouseholdMemberAction, removeHouseholdMemberAction } from "../server/actions";

interface CustomerHouseholdViewProps {
  data: CustomerHouseholdData;
  lang?: "en" | "ur";
}

export function CustomerHouseholdView({ data, lang = "en" }: CustomerHouseholdViewProps) {
  const isUrdu = lang === "ur";
  const [members, setMembers] = useState(data.members);
  const [isInviteOpen, setIsInviteOpen] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [relation, setRelation] = useState(getCustomerString("relationSpouse", lang));
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) return;

    try {
      setIsSubmitting(true);
      await inviteHouseholdMemberAction({ name: name.trim(), phone: phone.trim(), relation });
      setMembers([
        ...members,
        {
          id: `member-${Date.now()}`,
          name: name.trim(),
          phone: phone.trim(),
          relation,
          relationUrdu: relation,
          role: "VIEW_AND_ORDER_ONLY",
          addedAt: new Date().toLocaleDateString("en-PK"),
        },
      ]);
      setIsInviteOpen(false);
      setName("");
      setPhone("");
    } catch {
      // Ignored
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRemove = async () => {
    if (!confirm(getCustomerString("removeMemberConfirm", lang))) return;
    try {
      await removeHouseholdMemberAction();
      setMembers([]);
    } catch {
      // Ignored
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Title */}
      <div className="bg-[var(--card)] border border-[var(--line)] rounded-3xl p-6 sm:p-8 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Users className="h-5 w-5 text-[var(--kkgs-pine)]" />
            <h1 className="font-display text-2xl font-bold tracking-tight text-[var(--text-strong)]">
              {getCustomerString("householdTitle", lang)}
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-1">
            {getCustomerString("householdSubtitle", lang)}
          </p>
        </div>

        <button
          onClick={() => setIsInviteOpen(true)}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-[var(--kkgs-pine)] hover:bg-[var(--kkgs-pine)]/90 text-white text-xs font-semibold shadow-xs transition active:scale-[0.98] self-start sm:self-auto shrink-0"
        >
          <UserPlus className="h-4 w-4" />
          <span>{getCustomerString("inviteMemberBtn", lang)}</span>
        </button>
      </div>

      {/* Permissions Explanation Card */}
      <div className="p-5 rounded-3xl bg-[var(--accent-soft)]/50 border border-[var(--line)] flex items-start gap-3.5 text-xs">
        <Shield className="h-5 w-5 text-[var(--kkgs-pine)] shrink-0 mt-0.5" />
        <div className="space-y-1">
          <h4 className="font-bold text-sm text-[var(--kkgs-pine)]">
            {getCustomerString("memberRole", lang)}
          </h4>
          <p className="text-[var(--text-muted)] leading-relaxed">
            {getCustomerString("memberRoleExplanation", lang)}
          </p>
        </div>
      </div>

      {/* Members List */}
      <div className="bg-[var(--card)] border border-[var(--line)] rounded-3xl p-6 sm:p-8 shadow-xs space-y-4">
        <h3 className="font-display font-bold text-base text-[var(--text-strong)] pb-3 border-b border-[var(--line)]">
          Authorized Family Members ({members.length})
        </h3>

        {members.length === 0 ? (
          <div className="py-8 text-center text-xs text-[var(--text-muted)] space-y-2">
            <Users className="h-8 w-8 mx-auto text-[var(--line-strong)]" />
            <p className="font-semibold text-sm text-[var(--text-strong)]">No household members added</p>
            <p>You can authorize family members to view your balance and order groceries.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {members.map((m) => (
              <div
                key={m.id}
                className="flex items-center justify-between p-4 rounded-2xl bg-[var(--paper)] border border-[var(--line)] text-xs"
              >
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-2xl bg-[var(--card)] border border-[var(--line)] flex items-center justify-center font-bold text-sm text-[var(--kkgs-pine)]">
                    {m.name[0]}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-[var(--text-strong)]">{m.name}</span>
                      <span className="text-[10px] bg-[var(--accent-soft)] text-[var(--kkgs-pine)] px-2 py-0.5 rounded-full font-semibold">
                        {isUrdu ? m.relationUrdu : m.relation}
                      </span>
                    </div>
                    <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
                      {m.phone} • Added on {m.addedAt}
                    </p>
                  </div>
                </div>

                <button
                  onClick={handleRemove}
                  className="p-2 rounded-xl border border-[var(--line)] bg-[var(--card)] hover:bg-[var(--danger-bg)] text-[var(--text-muted)] hover:text-[var(--danger)] transition"
                  title="Remove member"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Invite Member Modal */}
      {isInviteOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs select-none">
          <div className="bg-[var(--card)] border border-[var(--line)] rounded-3xl max-w-sm w-full p-6 shadow-2xl animate-in zoom-in-95 space-y-4 text-xs">
            <div className="flex justify-between items-center border-b border-[var(--line)] pb-3">
              <h3 className="font-bold text-sm text-[var(--text-strong)]">
                {getCustomerString("inviteMemberBtn", lang)}
              </h3>
              <button
                onClick={() => setIsInviteOpen(false)}
                className="p-1 rounded-lg hover:bg-[var(--muted-bg)] text-[var(--text-muted)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleInvite} className="space-y-3">
              <div>
                <label className="block text-[11px] font-semibold text-[var(--text-strong)] mb-1">
                  {getCustomerString("memberNameLabel", lang)} *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Asad Kamran"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[var(--line)] bg-[var(--paper)] text-xs text-[var(--text-strong)]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[var(--text-strong)] mb-1">
                  {getCustomerString("memberPhoneLabel", lang)} *
                </label>
                <input
                  type="tel"
                  required
                  placeholder="e.g. 0300 1234567"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[var(--line)] bg-[var(--paper)] text-xs text-[var(--text-strong)]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[var(--text-strong)] mb-1">
                  {getCustomerString("memberRelationLabel", lang)}
                </label>
                <select
                  value={relation}
                  onChange={(e) => setRelation(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[var(--line)] bg-[var(--paper)] text-xs text-[var(--text-strong)]"
                >
                  <option value={getCustomerString("relationSpouse", lang)}>{getCustomerString("relationSpouse", lang)}</option>
                  <option value={getCustomerString("relationChild", lang)}>{getCustomerString("relationChild", lang)}</option>
                  <option value={getCustomerString("relationParent", lang)}>{getCustomerString("relationParent", lang)}</option>
                  <option value={getCustomerString("relationSibling", lang)}>{getCustomerString("relationSibling", lang)}</option>
                </select>
              </div>

              <div className="pt-2 flex justify-end gap-2 border-t border-[var(--line)]">
                <button
                  type="button"
                  onClick={() => setIsInviteOpen(false)}
                  className="px-3 py-2 rounded-xl border border-[var(--line)] font-semibold"
                >
                  {getCustomerString("cancel", lang)}
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-4 py-2 rounded-xl bg-[var(--kkgs-pine)] text-white font-semibold"
                >
                  {isSubmitting ? getCustomerString("loading", lang) : getCustomerString("save", lang)}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
