"use client";

import { TabBar, type Tab } from "@/components/ui/tab-bar";
import { ROUTES } from "@/configs/routes";
import { Award, CalendarClock, FileSignature, FileText, GraduationCap, LogOut, Users } from "lucide-react";

export type SupervisorTab = "loa" | "meetings" | "contract" | "promotions" | "resignations" | "employees" | "stp";

const tabs: Tab<SupervisorTab>[] = [
  { value: "loa", label: "LOA Processing", icon: <FileText className="h-4 w-4" />, accent: "border-emerald-300/40 dark:border-emerald-400/40 bg-emerald-100 dark:bg-[color-mix(in_oklch,var(--color-emerald-500)_20%,var(--surface))] text-emerald-700 dark:text-emerald-300" },
  { value: "meetings", label: "Meetings", icon: <CalendarClock className="h-4 w-4" />, accent: "border-indigo-300/40 dark:border-indigo-400/40 bg-indigo-100 dark:bg-[color-mix(in_oklch,var(--color-indigo-500)_20%,var(--surface))] text-indigo-700 dark:text-indigo-300" },
  { value: "contract", label: "Contract Signing", icon: <FileSignature className="h-4 w-4" />, accent: "border-sky-300/40 dark:border-sky-400/40 bg-sky-100 dark:bg-[color-mix(in_oklch,var(--color-sky-500)_20%,var(--surface))] text-sky-700 dark:text-sky-300" },
  { value: "promotions", label: "Promotions", icon: <Award className="h-4 w-4" />, accent: "border-amber-300/40 dark:border-amber-400/40 bg-amber-100 dark:bg-[color-mix(in_oklch,var(--color-amber-500)_20%,var(--surface))] text-amber-700 dark:text-amber-300" },
  { value: "resignations", label: "Resignations", icon: <LogOut className="h-4 w-4" />, accent: "border-rose-300/40 dark:border-rose-400/40 bg-rose-100 dark:bg-[color-mix(in_oklch,var(--color-rose-500)_20%,var(--surface))] text-rose-700 dark:text-rose-300" },
  { value: "employees", label: "Employees", icon: <Users className="h-4 w-4" />, accent: "border-cyan-300/40 dark:border-cyan-400/40 bg-cyan-100 dark:bg-[color-mix(in_oklch,var(--color-cyan-500)_20%,var(--surface))] text-cyan-700 dark:text-cyan-300" },
  // STP is its own route, so this tab stays a link while the others switch in place.
  { value: "stp", label: "STP", href: ROUTES.management.supervisorStp, icon: <GraduationCap className="h-4 w-4" />, accent: "border-purple-300/40 dark:border-purple-400/40 bg-purple-100 dark:bg-[color-mix(in_oklch,var(--color-purple-500)_20%,var(--surface))] text-purple-700 dark:text-purple-300" },
];

export function SupervisorTabs({
  active,
  onChange,
}: {
  active: SupervisorTab;
  onChange?: (tab: SupervisorTab) => void;
}) {
  return <TabBar tabs={tabs} active={active} onChange={onChange} />;
}
