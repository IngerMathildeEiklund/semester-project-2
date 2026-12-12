import { put } from "../api/apiClient";
import type {
  UpdateListing,
  ListingResponse,
  Listing,
  UpdateListingFormElements,
  FieldError,
} from "../utils/types";
import { ALL_LISTINGS_URL } from "../api/constants";
import {
  getIdByParams,
  validateImageFields,
  showFieldErrors,
  clearFieldErrorsSeveralImages,
} from "../utils/helpers";
import { fetchOneListing, reRenderOneListing } from "../listing";
import { toastNotification } from "../messages/toastnotifications";
import { getErrorMessage } from "../error/apiError";
import { setupImageFields, collectListingMedia } from "../utils/imageFields";
import { loadingSpinner, removeLoadingSpinner } from "../utils/loadingspinner";

export async function editListing(
  listingId: string,
  content: UpdateListing,
): Promise<ListingResponse> {
  const response = await put<ListingResponse>(
    `${ALL_LISTINGS_URL}/${listingId}`,
    content,
  );

  if (!response) {
    throw new Error(`Failed to update listing, please try again later`);
  }
  return response;
}

export function escapeHTML(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

export async function editListingFormPopUp() {
  const listingId = getIdByParams();
  let listing: Listing;
  try {
    if (!listingId) {
      throw new Error("Could not find listing with such ID");
    }
    const response = await fetchOneListing(listingId);
    if (!response) {
      throw new Error("Could not find listing");
    }
    listing = response;
  } catch (error) {
    toastNotification(getErrorMessage(error), "error");
    return;
  }

  const modal = document.getElementById(
    "update-listing-modal",
  ) as HTMLDialogElement;

  modal.innerHTML = buildEditListingForm(listing);

  const editlistingForm = modal.querySelector(
    "#update-listing-form",
  ) as HTMLFormElement;
  const cancelBTN = modal.querySelector("#cancel-btn") as HTMLButtonElement;
  const addImageBTN = modal.querySelector(
    "#add-image-btn",
  ) as HTMLButtonElement;
  const imagesContainer = modal.querySelector(
    "#images-container",
  ) as HTMLDivElement;
  const submitBTN = modal.querySelector(
    "#save-changes-btn",
  ) as HTMLButtonElement;
  const statusText = modal.querySelector("#status") as HTMLParagraphElement;

  setupImageFields(addImageBTN, imagesContainer, listing.media);

  editlistingForm?.addEventListener("submit", async (event) => {
    event.preventDefault();
    clearFieldErrorsSeveralImages(editlistingForm);
    const elements = editlistingForm.elements as UpdateListingFormElements;

    const resetSubmit = () => {
      submitBTN.disabled = false;
      submitBTN.removeAttribute("aria-disabled");
      submitBTN.textContent = "Save changes";
      statusText.textContent = "";
    };
    submitBTN.disabled = true;
    submitBTN.setAttribute("aria-disabled", "true");

    const updatedFormData: UpdateListing = {
      title: elements.title.value.trim(),
      description: elements.description.value.trim(),
      tags: elements.tags?.value
        .split(",")
        .map((tag) => tag.trim())
        .filter((tag) => tag.length > 0),
      media: collectListingMedia(imagesContainer),
    };
    const errors: FieldError[] = [];

    if (!updatedFormData.title) {
      errors.push({
        inputId: "listing-title",
        errorId: "title-error",
        message: "Listing must contain a title",
      });
    }
    if (updatedFormData.media && updatedFormData.media.length > 0) {
      statusText.textContent = "Validating images...";
      submitBTN.textContent = "Validating images...";
    }
    errors.push(...(await validateImageFields(imagesContainer)));

    if (errors.length > 0) {
      resetSubmit();
      showFieldErrors(errors);
      return;
    }
    submitBTN.disabled = true;
    submitBTN.setAttribute("aria-busy", "true");
    loadingSpinner();
    try {
      await editListing(listing.id, updatedFormData);
      removeLoadingSpinner();
      submitBTN.textContent = "Saving changes...";
      reRenderOneListing();
      toastNotification("Listing successfully updated", "success");
      modal.close();
    } catch (error) {
      removeLoadingSpinner();
      toastNotification(getErrorMessage(error), "error");
    } finally {
      resetSubmit();
    }
  });

  cancelBTN?.addEventListener("click", () => {
    modal.close();
  });
  modal.showModal();
}

function buildEditListingForm(listing: Listing) {
  return `
    
        <form id="update-listing-form" class="flex flex-col gap-4 p-4 rounded-md dark:bg-mist-900 dark:text-mist-300" novalidate>
        <p class="text-2xl mb-4">Update listing</p>
        <label for="listing-title">Title</label>
        <p id="title-hint" class="text-sm">Add a descriptive title up to 160 characters </p>
        <input class="input" id="listing-title" aria-describedby="title-error title-hint" name="title" type="text" value="${escapeHTML(listing.title)}" maxlength="160" required>
        <p id="title-error" class="text-red-800 text-sm dark:text-red-400" aria-live="polite"></p>

        <label for="listing-description"> Description </label>
        <p id="description-hint" class="text-sm"> Add a description about what you're selling up to 260 characters </p>
        <textarea class="input" id="listing-description" maxlength="260" aria-describedby="description-hint description-error" name="description">${escapeHTML(listing.description ?? "")}</textarea>
        <p id="description-error" class="text-red-800 text-sm dark:text-red-400" aria-live="polite"></p>

        <label for="listing-tags">Tags</label>
        <p id="tags-hint" class="text-sm">Add tags separated with commas, eg "train, collectible" </p>
        <input class="input" id="listing-tags" aria-describedby="tags-hint tags-error" name="tags" type="text" value="${escapeHTML(listing.tags?.join(", ") ?? "")}" maxlength="24">
        <p id="tags-error" class="text-red-800 text-sm dark:text-red-400" aria-live="polite"></p>
        
        <p id="avatar-banner-url-hint" class="text-blue-950 bg-blue-100 border-blue-950 border rounded-2xl p-4 mb-2 mt-2"><b>Hint! </b>Get an accessible image url and banner url by right clicking an image and selecting "copy image address" </p>
        <div id="images-container" class="flex flex-col"></div>
        <p id="image-status" class="sr-only" role="status"></p>
        <button class="btn-secondary" id="add-image-btn" type="button">Add image</button>
        <p id="status" role="status" aria-live="polite" class="text-sm"></p>
        <div class="flex flex-row gap-4 items-center justify-center mt-8">
            <button id="cancel-btn" class="btn-secondary" type="button"> Cancel </button>
        <button id="save-changes-btn" class="btn" type="submit"> Save changes </button>
    </div>
    </form>
    `;
}
