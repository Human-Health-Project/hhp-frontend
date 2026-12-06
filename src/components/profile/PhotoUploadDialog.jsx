"use client";

import { useEffect, useRef, useState } from "react";
import { FaCloudUploadAlt } from "react-icons/fa";
import { PHOTO_TYPES } from "@/services/profilePhoto";

const ACCEPT = Object.keys(PHOTO_TYPES).join(",");

/**
 * "Drop your image here, or browse". Built on the native <dialog>, which
 * handles focus and Escape. Clicking outside the box closes it, as in the
 * design. The chosen file goes to onFile(); checking it is the caller's job.
 */
export default function PhotoUploadDialog({ open, busy, onClose, onFile }) {
  const dialogRef = useRef(null);
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    else if (!open && dialog.open) dialog.close();
  }, [open]);

  const takeFirst = (files) => {
    const file = files?.[0];
    if (file && !busy) onFile(file);
  };

  return (
    <dialog
      ref={dialogRef}
      className="hhp-photo-dialog"
      aria-label="Upload your photo"
      onCancel={(event) => {
        // Escape key: let React decide whether the dialog is open.
        event.preventDefault();
        if (!busy) onClose();
      }}
      onClick={(event) => {
        // A click on the dialog element itself is a click on the backdrop.
        if (event.target === event.currentTarget && !busy) onClose();
      }}
    >
      <div className="hhp-photo-inner">
        <div
          className={`hhp-photo-drop${dragging ? " is-dragging" : ""}`}
          onDragOver={(event) => {
            event.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(event) => {
            event.preventDefault();
            setDragging(false);
            takeFirst(event.dataTransfer.files);
          }}
        >
          {busy ? (
            <p className="hhp-photo-title" role="status">Uploading…</p>
          ) : (
            <>
              <FaCloudUploadAlt className="hhp-photo-icon" aria-hidden="true" />
              <p className="hhp-photo-title">
                Drop your image here, or{" "}
                <button type="button" className="hhp-photo-browse" onClick={() => inputRef.current?.click()}>
                  browse
                </button>
              </p>
              <p className="hhp-photo-hint">Supports JPG, PNG, and WebP</p>
            </>
          )}
          <input
            ref={inputRef}
            type="file"
            accept={ACCEPT}
            hidden
            onChange={(event) => {
              takeFirst(event.target.files);
              event.target.value = "";
            }}
          />
        </div>
      </div>
    </dialog>
  );
}
