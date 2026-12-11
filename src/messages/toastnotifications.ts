type MessageType = "success" | "warning" | "error" | "info";

export function toastNotification(message: string, type: MessageType): void {
  const toastContainer = document.getElementById("toast-container");
  toastContainer?.classList.add("toast-container", "cursor-pointer");
  if (!toastContainer) return;

  const toastElement = document.createElement("div");
  toastElement.setAttribute("role", type === "error" ? "alert" : "status");
  toastElement.classList.add("toast", type);
  toastElement.textContent = message;
  toastElement.classList.add("word-break");

  const closeBtn = document.createElement("button");
  closeBtn.type = "button";
  closeBtn.textContent = "✕";
  closeBtn.setAttribute("aria-label", "Dismiss notification");
  closeBtn.addEventListener("click", () => toastElement.remove());
  toastElement.append(closeBtn);
  toastContainer.appendChild(toastElement);

  const timeoutID = setTimeout(() => {
    toastElement.remove();
  }, 5000);

  toastElement.addEventListener("click", () => {
    clearTimeout(timeoutID);
    toastElement.remove();
  });

  toastElement.addEventListener("mouseenter", () => {
    clearTimeout(timeoutID);
  });

  toastElement.addEventListener("focusin", () => {
    clearTimeout(timeoutID);
  });
}
