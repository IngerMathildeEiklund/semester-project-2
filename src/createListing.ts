import { post } from "./api/apiClient";
import { toastNotification } from "./messages/toastnotifications";
import type {
  CreateNewListingFormElements,
  CreateListing,
  CreateListingResponse,
  Media,
} from "./utils/types";
import { ALL_LISTINGS_URL } from "./index";
import { getErrorMessage } from "./error/apiError";
import { collectListingMedia, setupImageFields } from "./utils/imageFields";
import { isValidImage } from "./register";
import type { FieldError } from "./register";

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

export function clearFieldErrors(root: ParentNode = document): void {
  root.querySelectorAll<HTMLElement>('[id$="-error"]').forEach((el) => {
    el.textContent = "";
  });
  root.querySelectorAll<HTMLElement>('[aria-invalid="true"]').forEach((el) => {
    el.setAttribute("aria-invalid", "false");
  });
}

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

const createListingForm = document.getElementById(
  "create-listing-form",
) as HTMLFormElement;


createListingForm?.addEventListener("submit", async (event) => {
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
setupImageFields(addImageBTN, imagesContainer);

  event.preventDefault();
  clearFieldErrors(createListingForm);

  const elements = createListingForm.elements as CreateNewListingFormElements;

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
  if (formData.description!.length > 260) {
    errors.push({
      inputId: "listing-description",
      errorId: "description-error",
      message: "Description limit is 260 characters",
    });
  }
  if (!formData.endsAt) {
    errors.push({
      inputId: "listing-endtime",
      errorId: "endtime-error",
      message: "Listing must have a set expiration date",
    });
  }
  if (formData.tags!.length > 24) {
    errors.push({
      inputId: "listing-tags",
      errorId: "tags-error",
      message: "Tags limit is 24 characters",
    });
  }
  errors.push(...(await validateImageFields(imagesContainer)));

  if (errors.length > 0) {
    showFieldErrors(errors);
    toastNotification("Please fix the highlighted fields", "error");
    submitFormBTN.disabled = false;
    createListingForm.removeAttribute("aria-busy");
    return;
  }

  submitFormBTN.disabled = true;
  createListingForm.setAttribute("aria-busy", "true");
  try {
    const response = await createNewListing(
      formData.title,
      formData.endsAt,
      formData.description,
      formData.tags,
      formData.media,
    );
    submitFormBTN.textContent = "Creating listing...";
    successDiv.classList.remove("hidden");
    createListingForm.reset();
    imagesContainer.replaceChildren();
    successLink.href = `/pages/listing.html?id=${response.data.id}`;
    successDiv.focus();
  } catch (error) {
    toastNotification(getErrorMessage(error), "error");
  } finally {
    submitFormBTN.disabled = false;
    submitFormBTN.textContent = "Create listing";
    createListingForm.removeAttribute("aria-busy");
  }
});
