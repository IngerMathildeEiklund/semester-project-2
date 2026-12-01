import type { UserProfile } from "./types";
import { GUEST_PROFILE } from "./types";
import { storage } from "../storage/storage";
import type { FieldError } from "../utils/types";
import type { FieldReference } from "../utils/types";

export function getIdByParams(): string | undefined {
  const urlParams = new URLSearchParams(window.location.search);
  const id = urlParams.get("id");
  if (!id) return;
  return id;
}

export function getNameByParams(): string | undefined {
  const urlParams = new URLSearchParams(window.location.search);
  const name = urlParams.get('name');
  if (!name) return;
  return name;
}

export function transformDate(date: string): string {
  const d = new Date(date);
  return d.toLocaleDateString("en-GB", {
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "Europe/Oslo",
    year: "numeric"
  });
}

export function getLoggedInUser(): UserProfile | null {
  return storage.load<UserProfile>("profile") ?? GUEST_PROFILE;
}

export function continueAsGuest(): void {
  storage.save("profile", GUEST_PROFILE);
  storage.remove("accessToken");
}

export function isLoggedIn(): boolean {
  return !!storage.load<string>("accessToken");
}

// ERROR HELPERS ///  


export function clearFieldErrors(fields: FieldReference[]): void {
  for (const { inputId, errorId } of fields) {
    document.getElementById(inputId)?.setAttribute("aria-invalid", "false");
    const errorEl = document.getElementById(errorId);
    if (errorEl) errorEl.textContent = "";
  }
}

export function showFieldErrors(errors: FieldError[]) {
  for (const { inputId, errorId, message } of errors) {
    document.getElementById(inputId)?.setAttribute("aria-invalid", "true");
    const errorEl = document.getElementById(errorId);
    if (errorEl && !errorEl.textContent) errorEl.textContent = message;
  }
  const firstError = document.getElementById(
    errors[0].inputId,
  ) as HTMLInputElement | null;
  firstError?.focus();
}

export const isValidImage = (value: string) =>
  new Promise<boolean>((resolve) => {
    try {
      const { protocol } = new URL(value);
      if (protocol !== "https:" && protocol !== "http:") return resolve(false);
    } catch {
      return resolve(false);
    }
    const img = new Image();
    const timer = setTimeout(() => resolve(false), 8000);
    img.onload = () => {
      clearTimeout(timer);
      resolve(true);
    };
    img.onerror = () => {
      clearTimeout(timer);
      resolve(false);
    };
    img.src = value;
  });

  /// several fields that need validation // 

  export async function validateImageFields(
  container: HTMLElement,
): Promise<FieldError[]> {
  const fields = Array.from(
    container.querySelectorAll<HTMLFieldSetElement>("[data-image-index]"),
  );

  const results = await Promise.all(
    fields.map(async (field) => {
      const urlInput = field.querySelector<HTMLInputElement>(
        'input[name="imageUrl"]',
      )!;
      const altInput = field.querySelector<HTMLInputElement>(
        'input[name="imageAlt"]',
      )!;
      const url = urlInput.value.trim();
      const alt = altInput.value.trim();
      const errors: FieldError[] = [];

      if (url) {
        if (!(await isValidImage(url))) {
          errors.push({
            inputId: urlInput.id,
            errorId: `${urlInput.id}-error`,
            message:
              'Url is not a valid image, use "copy image address" to get correct format',
          });
        }
        if (!alt) {
          errors.push({
            inputId: altInput.id,
            errorId: `${altInput.id}-error`,
            message: "Please describe your image",
          });
        }
      } else if (alt) {
        errors.push({
          inputId: urlInput.id,
          errorId: `${urlInput.id}-error`,
          message: "You have provided an image description but no image URL",
        });
      }
      return errors;
    }),
  );
  return results.flat();
}

export function clearFieldErrorsSeveralImages(root: ParentNode = document): void {
  root.querySelectorAll<HTMLElement>('[id$="-error"]').forEach((el) => {
    el.textContent = "";
  });
  root.querySelectorAll<HTMLElement>('[aria-invalid="true"]').forEach((el) => {
    el.setAttribute("aria-invalid", "false");
  });
}