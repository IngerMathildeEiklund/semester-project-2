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
  sidebar.classList.add(
    "sidebar",
    "flex",
    "flex-col",
    "gap-4",
    "flex",
    "flex-col",
    "bg-mist-100",
    "dark:bg-mist-900",
    "p-4",
    "shadow-[inset_0_2px_4px_rgba(0,0,0,0.3)]",
  );
  sidebar.id = "sidebar";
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
  username.classList.add("font-semibold");
  userInfo.append(avatarImage, username);
  sidebar.append(userInfo);
  const nav = document.createElement("nav");
  nav.classList.add("flex", "flex-col", "gap-4");
  if (!loggedIn) {
    const endSessionBTN = document.createElement("button");
    endSessionBTN.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon icon-tabler icons-tabler-outline icon-tabler-door-exit">
	<path stroke="none" d="M0 0h24v24H0z" fill="none" />
	<path d="M13 12v.01" />
	<path d="M3 21h18" />
	<path d="M5 21v-16a2 2 0 0 1 2 -2h7.5m2.5 10.5v7.5" />
	<path d="M14 7h7m-3 -3l3 3l-3 3" />
</svg> End session`;
    endSessionBTN.addEventListener("click", () => {
      endGuestSession();
      window.location.href = `${import.meta.env.BASE_URL}pages/login.html`;
    });
    endSessionBTN.classList.add(
      "btn",
      "flex",
      "flex-row",
      "items-center",
      "gap-2",
    );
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
    viewProfileBTN.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon icon-tabler icons-tabler-outline icon-tabler-user">
	<path stroke="none" d="M0 0h24v24H0z" fill="none" />
	<path d="M8 7a4 4 0 1 0 8 0a4 4 0 0 0 -8 0" />
	<path d="M6 21v-2a4 4 0 0 1 4 -4h4a4 4 0 0 1 4 4v2" />
</svg> View profile`;
    logoutBTN.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon icon-tabler icons-tabler-outline icon-tabler-logout">
	<path stroke="none" d="M0 0h24v24H0z" fill="none" />
	<path d="M14 8v-2a2 2 0 0 0 -2 -2h-7a2 2 0 0 0 -2 2v12a2 2 0 0 0 2 2h7a2 2 0 0 0 2 -2v-2" />
	<path d="M9 12h12l-3 -3" />
	<path d="M18 15l3 -3" />
</svg> Logout`;
    viewProfileBTN.classList.add(
      "btn",
      "flex",
      "flex-row",
      "items-center",
      "gap-2",
    );
    logoutBTN.classList.add("btn", "flex", "flex-row", "items-center", "gap-2");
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
    "justify-between",
    "relative",
  );
  const homepageLink = document.createElement("a");
  homepageLink.href = import.meta.env.BASE_URL;
  homepageLink.setAttribute("aria-label", "bidbot homepage");
  const logoPath = (dark: boolean) =>
    `${import.meta.env.BASE_URL}logo/${dark ? "logolight.svg" : "logodark.svg"}`;
  const logo = document.createElement("img");
  logo.alt = "bidbot logo";
  logo.classList.add("h-8", "lg:h-10");
  logo.src = logoPath(isDark());
  logo.addEventListener("click", () => {
    window.location.href = `${import.meta.env.BASE_URL}`;
  });
  homepageLink.append(logo);

  const themeModeToggle = document.createElement("button");
  themeModeToggle.classList.add("flex", "flex-row", "items-center");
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
  toggle.classList.add("justify-end-safe");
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
  overlay.addEventListener("click", () => setOpen(false));

  const closeBTN = document.createElement("button");
  closeBTN.textContent = "✕";
  closeBTN.setAttribute("aria-label", "Close menu");
  closeBTN.classList.add("self-start", "font-bold", "font-3xl");
  closeBTN.addEventListener("click", () => {
    setOpen(false);
    toggle.focus();
  });
  sidebar.prepend(closeBTN);
  document.body.append(overlay);

  const setOpen = (isOpen: boolean) => {
    sidebar.classList.toggle("open", isOpen);
    toggle.setAttribute("aria-expanded", String(isOpen));
    toggle.setAttribute("aria-label", "Open menu");
    toggle.classList.add("text-xl");

    overlay.classList.toggle("opacity-100", isOpen);
    overlay.classList.toggle("opacity-0", !isOpen);
    overlay.classList.toggle("pointer-events-none", !isOpen);
  };
  setOpen(false);

  toggle.addEventListener("click", () => {
    setOpen(!sidebar.classList.contains("open"));
    closeBTN.focus();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && sidebar.classList.contains("open")) {
      setOpen(false);
      toggle.focus();
    }
  });
  header.append(toggle, homepageLink, themeModeToggle);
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
