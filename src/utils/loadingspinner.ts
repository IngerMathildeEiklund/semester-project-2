export function loadingSpinner(): void {
  const backdropBlur = document.createElement("div");
  backdropBlur.id = "loading-spinner";
  backdropBlur.classList.add(
    "fixed",
    "inset-0",
    "z-9999",
    "flex",
    "items-center",
    "justify-center",
    "bg-black/20",
    "backdrop-blur-xs",
  );
  backdropBlur.setAttribute("role", "status");
  backdropBlur.setAttribute("aria-live", "polite");
  backdropBlur.setAttribute("aria-label", "Loading");

  const spinner = document.createElement("div");
  spinner.classList.add("spinner");

  backdropBlur.append(spinner);
  document.body.append(backdropBlur);
}

export function removeLoadingSpinner(): void {
  const backdropBlur = document.getElementById("loading-spinner");
  if (backdropBlur) {
    backdropBlur.remove();
  }
}
