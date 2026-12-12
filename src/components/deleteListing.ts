import { del } from "../api/apiClient";
import { ALL_LISTINGS_URL } from "../api/constants";
import { getErrorMessage } from "../error/apiError";
import { toastNotification } from "../messages/toastnotifications";
import { storage } from "../storage/storage";
import { loadingSpinner, removeLoadingSpinner } from "../utils/loadingspinner";

export async function deleteListing(listingId: string): Promise<void> {
  await del(`${ALL_LISTINGS_URL}/${listingId}`);
}

export function buildDeleteListingModal(listingId: string): HTMLElement {
  const modal = document.getElementById(
    "delete-listing-modal",
  ) as HTMLDialogElement;
  const wrapper = document.createElement("div") as HTMLDivElement;
  modal.innerHTML = "";
  modal.classList.add("p-4", "dark:bg-mist-900", "dark:text-mist-300");
  wrapper.classList.add("flex", "flex-col", "gap-4", "text-center");
  const title = document.createElement("p");
  const body = document.createElement("p");
  const buttonsWrapper = document.createElement("div");
  buttonsWrapper.classList.add("justify-center");
  const cancelBTN = document.createElement("button");
  const confirmBTN = document.createElement("button");

  modal.showModal();

  cancelBTN.textContent = "Cancel";
  cancelBTN.classList.add("btn-secondary");
  confirmBTN.textContent = "Confirm";
  confirmBTN.classList.add("btn");
  title.textContent = "Delete listing?";
  title.classList.add("text-2xl", "text-mist-900", "dark:text-mist-100");
  body.textContent = "This is an irreversible action!";
  body.classList.add("text-secondary");
  buttonsWrapper.classList.add("flex", "flex-row", "gap-4");
  buttonsWrapper.append(cancelBTN, confirmBTN);
  wrapper.append(title, body, buttonsWrapper);

  confirmBTN.addEventListener("click", async () => {
    loadingSpinner();
    try {
      await deleteListing(listingId);
      storage.save("listingDeleted", "true");
      removeLoadingSpinner();
      window.location.href = `${import.meta.env.BASE_URL}`;
    } catch (error) {
      toastNotification(getErrorMessage(error), "error");
    }
  });
  cancelBTN.addEventListener("click", () => {
    modal.close();
  });
  modal.append(wrapper);
  return modal;
}
