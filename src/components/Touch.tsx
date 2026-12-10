"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { recordPage } from "@/lib/touch";

// Notes each page view in the visitor's own browser (see lib/touch.ts). Renders nothing.
export default function Touch() {
  const path = usePathname();
  useEffect(() => { recordPage(); }, [path]);
  return null;
}
