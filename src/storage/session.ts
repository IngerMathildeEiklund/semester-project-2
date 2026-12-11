import { storage } from "./storage";
import type { UserProfile } from "../utils/types";
import { GUEST_PROFILE } from "../utils/types";

export function getStoredProfile(): UserProfile | null {
  return storage.load<UserProfile>("profile");
}

export function getDisplayUser(): UserProfile {
  return getStoredProfile() ?? GUEST_PROFILE;
}

export function continueAsAGuest(): void {
  storage.remove("accessToken");
  storage.save("profile", GUEST_PROFILE);
  storage.save("guest", "true");
}

export function endGuestSession(): void {
  storage.remove("profile");
}

export function isLoggedIn(): boolean {
  return !!storage.load<string>("accessToken");
}

export function isGuest(): boolean {
  return !isLoggedIn() && getStoredProfile() !== null;
}
export function redirect(): void {
  if (!storage.load("profile")) {
    window.location.href = `${import.meta.env.BASE_URL}pages/login.html`;
  }
}
