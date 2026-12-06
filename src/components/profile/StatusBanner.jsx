"use client";

import { FaCheckCircle, FaExclamationCircle } from "react-icons/fa";

/**
 * A message above the My Profile form, e.g. "Password changed successfully."
 * Errors get a warning icon; the colours follow the Figma design, which uses
 * the same blue for every message.
 */
export default function StatusBanner({ tone = "success", children }) {
  const Icon = tone === "error" ? FaExclamationCircle : FaCheckCircle;

  return (
    <div className={`hhp-status hhp-status--${tone}`}>
      <Icon className="hhp-status-icon" aria-hidden="true" />
      <div className="hhp-status-text">{children}</div>
    </div>
  );
}
