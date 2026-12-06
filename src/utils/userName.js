// Sign-up saves a user's name in Firebase as one string, "First Last".
// First names can only contain letters, so everything after the first space
// is the last name.
export function splitName(displayName) {
  const name = (displayName || "").trim();
  const space = name.indexOf(" ");
  if (space === -1) return { firstName: name, lastName: "" };
  return { firstName: name.slice(0, space), lastName: name.slice(space + 1).trim() };
}

export function fullName(user) {
  return (user?.displayName || "").trim() || user?.email || "";
}

// "Jessica D." for the header button; falls back to the start of the email.
export function shortName(user) {
  const { firstName, lastName } = splitName(user?.displayName);
  if (firstName) return lastName ? `${firstName} ${lastName.charAt(0).toUpperCase()}.` : firstName;
  if (user?.email) return user.email.split("@")[0];
  return "My Account";
}

const PROVIDER_NAMES = {
  "google.com": "Google",
  "microsoft.com": "Microsoft",
  "apple.com": "Apple",
  "facebook.com": "Facebook",
};

// True when the account has an HHP password (as opposed to Google etc. only).
export function hasPassword(user) {
  return Boolean(user?.providerData?.some((p) => p.providerId === "password"));
}

// "Google", "Microsoft"... for the first social sign-in on the account.
export function socialProviderName(user) {
  const provider = user?.providerData?.find((p) => PROVIDER_NAMES[p.providerId]);
  return provider ? PROVIDER_NAMES[provider.providerId] : "a social account";
}
