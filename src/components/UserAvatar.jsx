"use client";

import "./UserAvatar.css";

/**
 * The user's photo, or a grey silhouette when they haven't added one.
 * `shape` is "circle" (header menu) or "square" (My Profile page).
 */
export default function UserAvatar({ user, size = 32, shape = "circle", className = "" }) {
  const style = { width: size, height: size };
  const classes = `hhp-avatar hhp-avatar--${shape} ${className}`.trim();

  if (user?.photoURL) {
    return (
      <img
        src={user.photoURL}
        alt=""
        className={classes}
        style={style}
        referrerPolicy="no-referrer"
      />
    );
  }

  return (
    <span className={`${classes} hhp-avatar--empty`} style={style} aria-hidden="true">
      <svg viewBox="0 0 100 100" focusable="false">
        <circle cx="50" cy="38" r="18" />
        <path d="M14 100c0-22 16-36 36-36s36 14 36 36z" />
      </svg>
    </span>
  );
}
