import { api } from "./api";

// Profile photo upload goes to the Laravel backend (POST /api/profile/photo).
// It stays off until that endpoint is live; while it's off, the My Profile
// page shows the user's photo (e.g. from Google) or the silhouette, but no
// upload option. Turn it on by setting this to true.
export const PHOTO_UPLOAD_ENABLED = false;

export const MAX_PHOTO_BYTES = 5 * 1024 * 1024;

export const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"];

// Returns the message to show for a file we won't accept, or "" if it's fine.
export function photoProblem(file) {
  if (!PHOTO_TYPES.includes(file.type)) return "Unsupported file format.";
  if (file.size > MAX_PHOTO_BYTES) return "File size exceeds the 5MB limit.";
  return "";
}

// Uploads the photo and returns its public URL.
export async function uploadProfilePhoto(user, file) {
  const token = await user.getIdToken();
  const { photo_url: photoUrl } = await api.uploadProfilePhoto(token, file);
  if (!photoUrl) throw new Error("The upload response had no photo_url.");
  return photoUrl;
}
