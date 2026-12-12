import { post } from "./api/apiClient";
import { toastNotification } from "./messages/toastnotifications";
import type {
  CreateNewListingFormElements,
  CreateListing,
  CreateListingResponse,
  Media,
  FieldError,
} from "./utils/types";
import { ALL_LISTINGS_URL } from "./api/constants";
import { getErrorMessage } from "./error/apiError";
import { collectListingMedia, setupImageFields } from "./utils/imageFields";
import {
  showFieldErrors,
  clearFieldErrorsSeveralImages,
  validateImageFields,
} from "./utils/helpers";
import { init } from "./components/sidebar";
import { loadingSpinner, removeLoadingSpinner } from "./utils/loadingspinner";

init();

async function createNewListing(
  title: string,
  endsAt: string,
  description?: string,
  tags?: string[],
  media?: Media[],
): Promise<CreateListingResponse> {
  const listingBody: CreateListing = {
    title,
    description,
    tags,
    media,
    endsAt,
  };
  const response = await post<CreateListingResponse>(
    ALL_LISTINGS_URL,
    listingBody,
  );

  if (!response) {
    throw new Error(
      `Failed to create listing, please try again later, response ${JSON.stringify(response)}`,
    );
  }
  return response;
}

const createListingForm = document.getElementById(
  "create-listing-form",
) as HTMLFormElement;
const imagesContainer = document.getElementById(
  "images-container",
) as HTMLDivElement;
const successDiv = document.getElementById(
  "successful-listing",
) as HTMLDivElement;
const successLink = successDiv.querySelector("a") as HTMLAnchorElement;

const submitFormBTN = document.getElementById(
  "create-listing-btn",
) as HTMLButtonElement;
const addImageBTN = document.getElementById(
  "add-image-btn",
) as HTMLButtonElement;
const statusText = document.getElementById("status") as HTMLParagraphElement;

setupImageFields(addImageBTN, imagesContainer);

createListingForm?.addEventListener("submit", async (event) => {
  event.preventDefault();
  clearFieldErrorsSeveralImages(createListingForm);

  const elements = createListingForm.elements as CreateNewListingFormElements;

  const resetSubmit = () => {
    submitFormBTN.disabled = false;
    submitFormBTN.removeAttribute("aria-disabled");
    submitFormBTN.textContent = "Save changes";
    statusText.textContent = "";
  };

  const formData: CreateListing = {
    title: elements.title.value.trim(),
    description: elements.description.value.trim(),
    tags: elements.tags.value
      .split(",")
      .map((tag) => tag.trim())
      .filter((tag) => tag.length > 0),
    media: collectListingMedia(imagesContainer),
    endsAt: elements.endsAt.value
      ? new Date(elements.endsAt.value).toISOString()
      : "",
  };

  const errors: FieldError[] = [];

  if (!formData.title) {
    errors.push({
      inputId: "listing-title",
      errorId: "title-error",
      message: "Listing must contain a title",
    });
  }
  if (!formData.endsAt) {
    errors.push({
      inputId: "listing-endtime",
      errorId: "endtime-error",
      message: "Listing must have a set expiration date",
    });
  }
  if (formData.media && formData.media.length > 0) {
    statusText.textContent = "Validating images...";
    submitFormBTN.textContent = "Validating images...";
  }
  errors.push(...(await validateImageFields(imagesContainer)));

  if (errors.length > 0) {
    resetSubmit();
    showFieldErrors(errors);
    toastNotification("Please fix the highlighted fields", "error");
    return;
  }
  submitFormBTN.disabled = true;
  createListingForm.setAttribute("aria-busy", "true");
  loadingSpinner();
  try {
    const response = await createNewListing(
      formData.title,
      formData.endsAt,
      formData.description,
      formData.tags,
      formData.media,
    );
    removeLoadingSpinner();
    submitFormBTN.textContent = "Creating listing...";
    successDiv.classList.remove("hidden");
    createListingForm.reset();
    imagesContainer.replaceChildren();
    successLink.href = `${import.meta.env.BASE_URL}pages/listing.html?id=${response.data.id}`;
    successDiv.focus();
  } catch (error) {
    removeLoadingSpinner();
    toastNotification(getErrorMessage(error), "error");
  } finally {
    resetSubmit();
    scrollTo({ top: 0 });
  }
});
