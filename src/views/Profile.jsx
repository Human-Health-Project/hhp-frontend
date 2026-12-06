"use client";

import { useState } from "react";
import {
  EmailAuthProvider,
  reauthenticateWithCredential,
  updatePassword,
  updateProfile,
  verifyBeforeUpdateEmail,
} from "firebase/auth";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import { useAuth } from "../context/AuthContext";
import RequireAuth from "../components/RequireAuth";
import UserAvatar from "../components/UserAvatar";
import StatusBanner from "../components/profile/StatusBanner";
import PhotoUploadDialog from "../components/profile/PhotoUploadDialog";
import { PHOTO_UPLOAD_ENABLED, photoProblem, uploadProfilePhoto } from "../services/profilePhoto";
import { hasPassword, socialProviderName, splitName } from "../utils/userName";
import "./Profile.css";

// Letters in any language, with single spaces, hyphens or apostrophes between
// them (Anne-Marie, O'Brien, José, Mary Ann).
const NAME_PATTERN = /^[\p{L}\p{M}]+(?:[ '’-][\p{L}\p{M}]+)*$/u;
const NAME_MAX_LENGTH = 50;
const PASSWORD_MIN_LENGTH = 8;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const MESSAGES = {
  firstNameRequired: "First name is required.",
  lastNameRequired: "Last name is required.",
  nameCharacters: "Name can only contain letters, spaces, hyphens and apostrophes.",
  nameTooLong: `Name cannot exceed ${NAME_MAX_LENGTH} characters.`,
  invalidEmail: "Please enter a valid email address.",
  currentPasswordRequired: "Current password is required.",
  currentPasswordIncorrect: "Current password is incorrect.",
  newPasswordRequired: "New password required.",
  passwordTooShort: `Password must be at least ${PASSWORD_MIN_LENGTH} characters.`,
  passwordsDontMatch: "Passwords do not match.",
  passwordSameAsBefore: "New password cannot be the same as before.",
  sessionExpired: "Your session has expired, please log in again.",
  saveFailed: "Unable to save changes.",
  uploadFailed: "Failed to upload image. Please try again.",
  firstNameChanged: "First name changed successfully.",
  lastNameChanged: "Last name changed successfully.",
  passwordChanged: "Password changed successfully.",
  checkEmail: "Please check your email to verify your new address.",
  photoChanged: "Photo changed successfully.",
};

const EMPTY_PASSWORDS = { currentPassword: "", newPassword: "", confirmPassword: "" };

export default function Profile() {
  return (
    <RequireAuth>
      <ProfileForm />
    </RequireAuth>
  );
}

function ProfileForm() {
  const { currentUser: user, refreshUser, logout } = useAuth();
  const passwordUser = hasPassword(user);
  const saved = splitName(user.displayName);

  const [form, setForm] = useState({
    firstName: saved.firstName,
    lastName: saved.lastName,
    email: user.email || "",
    ...EMPTY_PASSWORDS,
  });
  const [shown, setShown] = useState({ currentPassword: false, newPassword: false, confirmPassword: false });
  const [messages, setMessages] = useState([]);
  const [invalid, setInvalid] = useState({});
  const [saving, setSaving] = useState(false);
  const [photoOpen, setPhotoOpen] = useState(false);
  const [uploading, setUploading] = useState(false);

  // What the user has changed so far. Save Changes stays greyed out until
  // something has; typing only the current password doesn't count.
  const changes = {
    firstName: form.firstName.trim() !== saved.firstName,
    lastName: form.lastName.trim() !== saved.lastName,
    email: passwordUser && form.email.trim().toLowerCase() !== (user.email || "").toLowerCase(),
    password: passwordUser && Boolean(form.newPassword || form.confirmPassword),
  };
  const hasChanges = Object.values(changes).some(Boolean);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const toggleShown = (field) => setShown((current) => ({ ...current, [field]: !current[field] }));

  async function handleSubmit(event) {
    event.preventDefault();
    if (saving || !hasChanges) return;

    const { errors, fields } = validate(form, changes);
    setInvalid(fields);
    if (errors.length) {
      setMessages(errors.map((text) => ({ tone: "error", text })));
      return;
    }

    setSaving(true);
    const done = [];
    try {
      // Changing the email or password needs the current password first.
      if (changes.email || changes.password) {
        await confirmCurrentPassword(user, form.currentPassword);
      }

      if (changes.firstName || changes.lastName) {
        await updateProfile(user, { displayName: `${form.firstName.trim()} ${form.lastName.trim()}` });
        if (changes.firstName) done.push(MESSAGES.firstNameChanged);
        if (changes.lastName) done.push(MESSAGES.lastNameChanged);
      }

      if (changes.password) {
        await updatePassword(user, form.newPassword);
        done.push(MESSAGES.passwordChanged);
      }

      // The email only changes once the user clicks the link Firebase sends
      // to the new address.
      if (changes.email) {
        await verifyBeforeUpdateEmail(user, form.email.trim(), {
          url: `${window.location.origin}/login`,
        });
        done.push(MESSAGES.checkEmail);
      }

      setForm((current) => ({ ...current, ...EMPTY_PASSWORDS }));
      setMessages(done.map((text) => ({ tone: "success", text })));
    } catch (error) {
      if (!error?.code?.startsWith("hhp/")) console.error("Saving the profile failed", error);
      setInvalid(error?.code === "hhp/wrong-current-password" ? { currentPassword: true } : {});
      setMessages([
        ...done.map((text) => ({ tone: "success", text })),
        { tone: "error", text: messageFor(error) },
      ]);
    } finally {
      setSaving(false);
      if (done.length) refreshUser();
    }
  }

  async function handlePhoto(file) {
    const problem = photoProblem(file);
    if (problem) {
      setPhotoOpen(false);
      setMessages([{ tone: "error", text: problem }]);
      return;
    }

    setUploading(true);
    try {
      const photoURL = await uploadProfilePhoto(user, file);
      await updateProfile(user, { photoURL });
      await refreshUser();
      setMessages([{ tone: "success", text: MESSAGES.photoChanged }]);
    } catch (error) {
      console.error("Photo upload failed", error);
      setMessages([{ tone: "error", text: MESSAGES.uploadFailed }]);
    } finally {
      setUploading(false);
      setPhotoOpen(false);
    }
  }

  const textField = (name, label, props = {}) => (
    <div className="hhp-profile-field">
      <label htmlFor={`profile-${name}`} className="hhp-profile-label">{label}</label>
      <input
        id={`profile-${name}`}
        name={name}
        className="hhp-profile-input"
        value={form[name]}
        onChange={handleChange}
        aria-invalid={invalid[name] || undefined}
        {...props}
      />
    </div>
  );

  const passwordField = (name, label, autoComplete) => (
    <div className="hhp-profile-field">
      <label htmlFor={`profile-${name}`} className="hhp-profile-label">{label}</label>
      <div className="hhp-profile-passwordWrap">
        <input
          id={`profile-${name}`}
          name={name}
          type={shown[name] ? "text" : "password"}
          className="hhp-profile-input"
          value={form[name]}
          onChange={handleChange}
          placeholder="Type"
          autoComplete={autoComplete}
          aria-invalid={invalid[name] || undefined}
        />
        <button
          type="button"
          className="hhp-profile-eye"
          onClick={() => toggleShown(name)}
          aria-label={`${shown[name] ? "Hide" : "Show"} ${label.toLowerCase()}`}
          aria-pressed={shown[name]}
        >
          {shown[name] ? <FaEye aria-hidden="true" /> : <FaEyeSlash aria-hidden="true" />}
        </button>
      </div>
    </div>
  );

  const photo = <UserAvatar user={user} size={120} shape="square" />;

  return (
    <div className="hhp-profile-page">
      <section className="hhp-profile-card" aria-labelledby="hhp-profile-title">
        <h1 id="hhp-profile-title" className="hhp-profile-title">My Profile</h1>

        <div className="hhp-profile-panel">
          {PHOTO_UPLOAD_ENABLED ? (
            <button
              type="button"
              className="hhp-profile-photo"
              onClick={() => setPhotoOpen(true)}
              aria-label={user.photoURL ? "Upload new photo" : "Upload your photo"}
            >
              {photo}
              <span className={`hhp-profile-photoText${user.photoURL ? " is-hover" : ""}`} aria-hidden="true">
                {user.photoURL ? "Upload New Photo" : "Upload your photo"}
              </span>
            </button>
          ) : (
            <div className="hhp-profile-photo is-static">{photo}</div>
          )}

          <div className="hhp-profile-messages" aria-live="polite">
            {messages.map(({ tone, text }) => (
              <StatusBanner key={`${tone}-${text}`} tone={tone}>
                {text === MESSAGES.sessionExpired ? (
                  <>
                    {text}{" "}
                    <button type="button" className="hhp-status-link" onClick={logout}>
                      Log in again
                    </button>
                  </>
                ) : (
                  text
                )}
              </StatusBanner>
            ))}
          </div>

          <form className="hhp-profile-form" onSubmit={handleSubmit} noValidate>
            {textField("firstName", "First Name", { autoComplete: "given-name" })}
            {textField("lastName", "Last Name", { autoComplete: "family-name" })}
            {textField("email", "Email", {
              type: "email",
              autoComplete: "email",
              readOnly: !passwordUser,
              "aria-describedby": passwordUser ? undefined : "profile-social-note",
            })}

            {passwordUser ? (
              <>
                {passwordField("currentPassword", "Current Password", "current-password")}
                {passwordField("newPassword", "New Password", "new-password")}
                {passwordField("confirmPassword", "Confirm New Password", "new-password")}
              </>
            ) : (
              <p id="profile-social-note" className="hhp-profile-note">
                You signed in with {socialProviderName(user)}, so your email and password are
                managed by your {socialProviderName(user)} account.
              </p>
            )}

            <button
              type="submit"
              className="hhp-profile-save"
              disabled={saving || !hasChanges}
              aria-busy={saving || undefined}
            >
              {saving ? "Saving…" : "Save Changes"}
            </button>
          </form>
        </div>
      </section>

      {PHOTO_UPLOAD_ENABLED && (
        <PhotoUploadDialog
          open={photoOpen}
          busy={uploading}
          onClose={() => setPhotoOpen(false)}
          onFile={handlePhoto}
        />
      )}
    </div>
  );
}

// Checks the fields that are changing. Returns the messages to show and which
// fields to mark as invalid.
function validate(form, changes) {
  const errors = [];
  const fields = {};
  const fail = (field, text) => {
    if (!errors.includes(text)) errors.push(text);
    fields[field] = true;
  };

  const checkName = (field, requiredMessage) => {
    const value = form[field].trim();
    if (!value) fail(field, requiredMessage);
    else if (value.length > NAME_MAX_LENGTH) fail(field, MESSAGES.nameTooLong);
    else if (!NAME_PATTERN.test(value)) fail(field, MESSAGES.nameCharacters);
  };

  if (changes.firstName) checkName("firstName", MESSAGES.firstNameRequired);
  if (changes.lastName) checkName("lastName", MESSAGES.lastNameRequired);

  if (changes.email && !EMAIL_PATTERN.test(form.email.trim())) {
    fail("email", MESSAGES.invalidEmail);
  }

  if ((changes.email || changes.password) && !form.currentPassword) {
    fail("currentPassword", MESSAGES.currentPasswordRequired);
  }

  if (changes.password) {
    if (!form.newPassword) fail("newPassword", MESSAGES.newPasswordRequired);
    else if (form.newPassword.length < PASSWORD_MIN_LENGTH) fail("newPassword", MESSAGES.passwordTooShort);
    else if (form.currentPassword && form.newPassword === form.currentPassword) {
      fail("newPassword", MESSAGES.passwordSameAsBefore);
    }
    if (form.newPassword && form.newPassword !== form.confirmPassword) {
      fail("confirmPassword", MESSAGES.passwordsDontMatch);
    }
  }

  return { errors, fields };
}

async function confirmCurrentPassword(user, password) {
  try {
    await reauthenticateWithCredential(user, EmailAuthProvider.credential(user.email, password));
  } catch (error) {
    if (["auth/wrong-password", "auth/invalid-credential", "auth/invalid-login-credentials"].includes(error?.code)) {
      const wrong = new Error(MESSAGES.currentPasswordIncorrect);
      wrong.code = "hhp/wrong-current-password";
      throw wrong;
    }
    throw error;
  }
}

function messageFor(error) {
  switch (error?.code) {
    case "hhp/wrong-current-password":
      return MESSAGES.currentPasswordIncorrect;
    case "auth/requires-recent-login":
    case "auth/user-token-expired":
      return MESSAGES.sessionExpired;
    case "auth/invalid-email":
    case "auth/invalid-new-email":
      return MESSAGES.invalidEmail;
    case "auth/weak-password":
      return MESSAGES.passwordTooShort;
    default:
      return MESSAGES.saveFailed;
  }
}
