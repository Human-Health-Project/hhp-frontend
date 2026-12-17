"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { FaCube, FaSignOutAlt, FaUser } from "react-icons/fa";
import UserAvatar from "../components/UserAvatar";
import { fullName, shortName } from "../utils/userName";

// There's no programs page for signed-in users yet, so the Programs link stays
// hidden until there is one. Set this to its path to show it.
const PROGRAMS_HREF = null;

/** The signed-in user's button in the desktop header ("Jessica D.") and its menu. */
export default function UserMenu({ user, onLogout }) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef(null);
  const buttonRef = useRef(null);
  const panelId = useId();

  useEffect(() => {
    if (!open) return undefined;

    const closeOnOutsideClick = (event) => {
      if (!menuRef.current?.contains(event.target)) setOpen(false);
    };
    const closeOnEscape = (event) => {
      if (event.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };

    document.addEventListener("mousedown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("mousedown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [open]);

  const close = () => setOpen(false);

  return (
    <div className="user-menu hhp-desktop-only" ref={menuRef}>
      <button
        ref={buttonRef}
        type="button"
        className="btn user-btn"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((isOpen) => !isOpen)}
      >
        {shortName(user)}
      </button>

      {open && (
        <div id={panelId} className="user-panel">
          <div className="user-panel-head">
            <UserAvatar user={user} size={36} />
            <div className="user-panel-who">
              <p className="user-panel-name">{fullName(user)}</p>
              {user.displayName && <p className="user-panel-email">{user.email}</p>}
            </div>
          </div>

          <Link href="/profile" className="user-panel-item" onClick={close}>
            <FaUser aria-hidden="true" /> My Profile
          </Link>

          {PROGRAMS_HREF && (
            <Link href={PROGRAMS_HREF} className="user-panel-item" onClick={close}>
              <FaCube aria-hidden="true" /> Programs
            </Link>
          )}

          <button
            type="button"
            className="user-panel-item"
            onClick={() => {
              close();
              onLogout();
            }}
          >
            <FaSignOutAlt aria-hidden="true" /> Log Out
          </button>
        </div>
      )}
    </div>
  );
}
