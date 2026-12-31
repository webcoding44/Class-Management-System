"use client";

import Dashboard from "@/components/Dashboard";
import { INITIAL_CLASSES } from "@/lib/classes";

export default function Page() {
  return <Dashboard initial={INITIAL_CLASSES} />;
}
