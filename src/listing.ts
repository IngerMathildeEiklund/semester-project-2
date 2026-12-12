import { get } from "./api/apiClient";
import type { OneListingResponse, Listing } from "./utils/types";
import { ALL_LISTINGS_URL } from "./api/constants";
import { createCard } from "./components/card";
import { getIdByParams } from "./utils/helpers";
import { isGuest } from "./storage/session";
import { init } from "./components/sidebar";
import { loadingSpinner, removeLoadingSpinner } from "./utils/loadingspinner";
import { toastNotification } from "./messages/toastnotifications";
import { getErrorMessage } from "./error/apiError";

init();

export async function fetchOneListing(
  listingId: string,
): Promise<Listing | null> {
  const response = await get<OneListingResponse>(
    `${ALL_LISTINGS_URL}/${listingId}?_seller=true&_bids=true`,
  );
  if (!response?.data) {
    throw new Error("Could not fetch one listing");
  }
  return response.data;
}

const oneListingContainer = document.getElementById("one-listing");

function renderOneListing(
  listing: Listing | null,
  container: HTMLElement | null = oneListingContainer,
) {
  if (!container) return;
  container.innerHTML = "";

  if (!listing) {
    const errorMSG = document.createElement("p");
    errorMSG.textContent = " Could not find listing";
    container.appendChild(errorMSG);
    return;
  }
  if (isGuest()) {
    const guestBidDisabledMessage = document.getElementById(
      "bids-disabled-guest",
    ) as HTMLParagraphElement;
    guestBidDisabledMessage.classList.remove("hidden");
  }
  const oneListingElement = createCard(listing, {
    detailed: true,
    bids: listing.bids,
    seller: listing.seller,
  });
  container.appendChild(oneListingElement);
}

async function getOneListing(): Promise<void> {
  const id = getIdByParams();
  if (!id) return;
  loadingSpinner();
  try {
    const response = await fetchOneListing(id);
    renderOneListing(response, oneListingContainer);
    removeLoadingSpinner();
  } catch (error) {
    removeLoadingSpinner();
    toastNotification(getErrorMessage(error), "error");
  }
}

export async function reRenderOneListing(): Promise<void> {
  if (!oneListingContainer) return;
  oneListingContainer.innerHTML = "";
  const id = getIdByParams();
  if (!id) return;
  const response = await fetchOneListing(id);
  renderOneListing(response, oneListingContainer);
}

getOneListing();
