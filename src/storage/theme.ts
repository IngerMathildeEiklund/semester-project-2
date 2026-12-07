import { storage } from "./storage";

const STORAGE_KEY = 'theme';

export function initTheme(): void {
    const saved = storage.load<string>('theme');
    const dark = saved ? saved === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches;
    document.documentElement.classList.toggle('dark', dark);
}

export function isDark(): boolean {
    return document.documentElement.classList.contains('dark');
}

export function toggleTheme(): void {
    const dark = !isDark();
    document.documentElement.classList.toggle('dark', dark);
    storage.save(STORAGE_KEY, dark ? 'dark' : 'light');
}

const sun = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon icon-tabler icons-tabler-outline icon-tabler-sun-high">
	<path stroke="none" d="M0 0h24v24H0z" fill="none" />
	<path d="M14.828 14.828a4 4 0 1 0 -5.656 -5.656a4 4 0 0 0 5.656 5.656" />
	<path d="M6.343 17.657l-1.414 1.414" />
	<path d="M6.343 6.343l-1.414 -1.414" />
	<path d="M17.657 6.343l1.414 -1.414" />
	<path d="M17.657 17.657l1.414 1.414" />
	<path d="M4 12h-2" />
	<path d="M12 4v-2" />
	<path d="M20 12h2" />
	<path d="M12 20v2" />
</svg>`;

const moon = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon icon-tabler icons-tabler-outline icon-tabler-moon-stars">
	<path stroke="none" d="M0 0h24v24H0z" fill="none" />
	<path d="M12 3c.132 0 .263 0 .393 0a7.5 7.5 0 0 0 7.92 12.446a9 9 0 1 1 -8.313 -12.454l0 .008" />
	<path d="M17 4a2 2 0 0 0 2 2a2 2 0 0 0 -2 2a2 2 0 0 0 -2 -2a2 2 0 0 0 2 -2" />
	<path d="M19 11h2m-1 -1v2" />
</svg>`;


export function renderThemeIcon(button: HTMLButtonElement): void {
    const dark = isDark();
    button.innerHTML = dark ? moon : sun;
    button.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
}

