import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Format a number as Ghanaian Cedi currency with a fixed symbol (₵).
 * Uses en-GB/en-GH style number grouping but forces explicit symbol to avoid SSR/CSR mismatches.
 */
export function formatCurrency(value: number | string | null | undefined, options?: Intl.NumberFormatOptions) {
  const num = typeof value === "number" ? value : Number(value || 0)
  const opts: Intl.NumberFormatOptions = {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
    ...options,
  }
  // Use en-GB to get day/month style grouping consistent across server and client in this app
  return `₵${num.toLocaleString("en-GB", opts)}`
}

export function formatAmount(value: number | string | null | undefined, options?: Intl.NumberFormatOptions) {
  // same as formatCurrency but without symbol; useful when prefixing + or -
  const num = typeof value === "number" ? value : Number(value || 0)
  const opts: Intl.NumberFormatOptions = {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
    ...options,
  }
  return num.toLocaleString("en-GB", opts)
}

export function formatDate(date: string | Date) {
  try {
    const d = typeof date === "string" ? new Date(date) : date
    return d.toLocaleDateString("en-GB")
  } catch (e) {
    return String(date)
  }
}

export const ADMIN_NAME = "Solomon Danso"

