import { getDisplayUser, isLoggedIn } from "../storage/session";
import { GUEST_PROFILE } from "../utils/types";
import type { OneProfileResponse } from "../utils/types";
import { formatCurrency } from "./card";
import { get } from "../api/apiClient";
import { logOut } from "../api/auth";
import { endGuestSession } from "../storage/session";
import { isDark, renderThemeIcon, toggleTheme } from "../storage/theme";
import { ALL_PROFILES_URL } from "../api/constants";
import { initTheme } from "../storage/theme";
import { redirect } from "../storage/session";

export async function buildSidebar(): Promise<HTMLElement> {
  const sidebar = document.createElement("aside");
  sidebar.classList.add("sidebar", "flex", "flex-col", "gap-4");
  sidebar.id = "sidebar";
  sidebar.classList.add("flex", "flex-col", "bg-mist-100", "dark:bg-mist-900");
  const loggedIn = isLoggedIn();
  const user = getDisplayUser();

  const userInfo = document.createElement("section");
  userInfo.classList.add(
    "flex",
    "flex-col",
    "items-center",
    "justify-center",
    "mt-6",
    "gap-4",
  );
  const avatarImage = document.createElement("img");
  avatarImage.src = user.avatar?.url ?? GUEST_PROFILE.avatar?.url ?? "";
  avatarImage.alt = user.avatar?.alt ?? GUEST_PROFILE.avatar?.alt ?? "";
  avatarImage.classList.add("w-30", "h-30", "rounded-full", "object-cover");

  const username = document.createElement("h2");
  username.textContent = loggedIn
    ? `Hello, ${user.name}!`
    : `Hello, ${GUEST_PROFILE.name}!`;
  username.classList.add("font-bold");
  userInfo.append(avatarImage, username);
  sidebar.append(userInfo);
  const nav = document.createElement("nav");
  nav.classList.add("flex", "flex-col", "gap-4");
  if (!loggedIn) {
    const endSessionBTN = document.createElement("button");
    endSessionBTN.textContent = "End session";
    endSessionBTN.addEventListener("click", () => {
      endGuestSession();
      window.location.href = `${import.meta.env.BASE_URL}pages/login.html`;
    });
    endSessionBTN.classList.add("btn");
    nav.append(endSessionBTN);
  }

  sidebar.append(nav);
  if (loggedIn) {
    const credits = document.createElement("p");
    credits.textContent = `Loading...`;
    userInfo.append(credits);
    try {
      const response = await get<OneProfileResponse>(
        `${ALL_PROFILES_URL}/${encodeURIComponent(user.name)}`,
      );
      credits.textContent = response?.data
        ? `Balance ${formatCurrency(String(response.data.credits))}`
        : "No credits";
    } catch {
      credits.textContent = "No credits";
    }

    const viewProfileBTN = document.createElement("button");
    viewProfileBTN.addEventListener("click", () => {
      window.location.href = `${import.meta.env.BASE_URL}pages/profile.html?name=${encodeURIComponent(user.name)}`;
    });
    const logoutBTN = document.createElement("button");
    logoutBTN.addEventListener("click", () => {
      logOut();
    });
    viewProfileBTN.textContent = "View Profile";
    logoutBTN.textContent = "Logout";
    viewProfileBTN.classList.add("btn");
    logoutBTN.classList.add("btn");
    nav.append(viewProfileBTN, logoutBTN);
    sidebar.append(nav);
  }

  return sidebar;
}

export function buildHeader(sidebar: HTMLElement): HTMLElement {
  const header = document.createElement("header");
  header.classList.add(
    "flex",
    "items-center",
    "p-4",
    "relative",
    "z-50",
    'justify-between',
    "relative",
  );
  const homepageLink = document.createElement('a');
  homepageLink.href = import.meta.env.BASE_URL;
  homepageLink.setAttribute('aria-label', 'bidbot homepage');
  const logoPath = (dark: boolean) => `${import.meta.env.BASE_URL}logo/${dark ? "logolight.svg" : "logodark.svg"}`;
  const logo = document.createElement('img');
  logo.alt = 'bidbot logo';
  logo.classList.add('h-8', 'lg:h-10');
  logo.src = logoPath(isDark());
  logo.addEventListener('click', () => {
    window.location.href = `${import.meta.env.BASE_URL}`;
  })
  homepageLink.append(logo);

  const themeModeToggle = document.createElement("button");
  themeModeToggle.classList.add(
    "flex",
    "flex-row",
    "items-center",
  );
  themeModeToggle.id = "theme-mode-toggle";
  renderThemeIcon(themeModeToggle);
  themeModeToggle.addEventListener("click", () => {
    toggleTheme();
    renderThemeIcon(themeModeToggle);
    logo.src = logoPath(isDark());
  });
  const toggle = document.createElement("button");
  toggle.id = "menu-toggle";
  toggle.textContent = "☰";
  toggle.classList.add('justify-end-safe');
  toggle.setAttribute("aria-controls", sidebar.id);

  const overlay = document.createElement("div");
  overlay.id = "sidebar-overlay";
  overlay.classList.add(
    "fixed",
    "inset-0",
    "backdrop-brightness-50",
    "transition-opacity",
    "duration-300",
    "opacity-0",
    "pointer-events-none",
  );
  document.body.append(overlay);

  const setOpen = (isOpen: boolean) => {
    sidebar.classList.toggle("open", isOpen);
    toggle.setAttribute("aria-expanded", String(isOpen));
    toggle.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
    toggle.textContent = isOpen ? "✕" : "☰";
    toggle.classList.add("text-xl");

    overlay.classList.toggle("opacity-100", isOpen);
    overlay.classList.toggle("opacity-0", !isOpen);
    overlay.classList.toggle("pointer-events-none", !isOpen);
  };
  setOpen(false);

  toggle.addEventListener("click", () => {
    setOpen(!sidebar.classList.contains("open"));
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && sidebar.classList.contains("open")) {
      setOpen(false);
      toggle.focus();
    }
  });
  header.append(toggle,homepageLink, themeModeToggle);
  return header;
}

export async function init(): Promise<void> {
  if (document.body.dataset.layoutInit) return;
  document.body.dataset.layoutInit = "true";

  redirect();
  initTheme();
  const sidebar = await buildSidebar();
  document.body.prepend(sidebar, buildHeader(sidebar));
}
