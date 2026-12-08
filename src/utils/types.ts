export type Theme = "light" | "dark";

export type UserProfile = {
  name: string;
  email: string;
  bio?: string | null;
  avatar?: Media;
  banner?: Media;
};
export type LoginFormElements = HTMLFormControlsCollection & {
  email: HTMLInputElement;
  password: HTMLInputElement;
};
export const GUEST_PROFILE: UserProfile = {
  name: "Guest",
  email: "",
  avatar: {
    url: "https://images.unsplash.com/photo-1579547945413-497e1b99dac0?crop=entropy&cs=tinysrgb&fit=crop&fm=jpg&q=80&h=500&w=1500",
    alt: "Guest user avatar image",
  },
  banner: {
    url: "https://images.unsplash.com/photo-1579547945413-497e1b99dac0?crop=entropy&cs=tinysrgb&fit=crop&fm=jpg&q=80&h=500&w=1500",
    alt: "Guest user banner image",
  },
};

export type Media = {
  url: string;
  alt: string;
};

export type Credentials = {
  email: string;
  password: string;
};

export type RegisterData = UserProfile & {
  password: string;
};
export interface RegisterFormElements extends HTMLFormControlsCollection {
  name: HTMLInputElement;
  email: HTMLInputElement;
  password: HTMLInputElement;
  confirmPassword: HTMLInputElement;
  bio: HTMLTextAreaElement;
  avatarUrl: HTMLInputElement;
  avatarAlt: HTMLInputElement;
  bannerUrl: HTMLInputElement;
  bannerAlt: HTMLInputElement;
}
export type AuthResponse = {
  data: {
    accessToken: string;
    name: string;
    email: string;
  };
};

export type RegisterResponse = {
  data: {
    name: string;
    email: string;
    [key: string]: unknown;
  };
};

export type SellerProfile = UserProfile & {
  wins?: string[];
};

export type Bid = {
  id: string;
  amount: string;
  bidder: UserProfile;
  created: string;
};

export type ListingCount = {
  bids: number;
};

export type Listing = {
  id: string;
  title: string;
  description: string | null;
  tags: string[];
  media: Media[];
  created: string;
  updated: string;
  endsAt: string;
  _count?: ListingCount;
  seller?: SellerProfile;
  bids?: Bid[];
};

export type ListingMeta = {
  isFirstPage: boolean;
  isLastPage: boolean;
  currentPage: number;
  previousPage: number | null;
  nextPage: number | null;
  pageCount: number;
  totalCount: number;
};

export type ListingResponse = {
  data: Listing[];
  meta: ListingMeta;
};

export type OneListingResponse = {
  data: Listing;
  meta: Record<string, never>;
};

export type ListingQuery = {
  q?: string;
  tag?: string;
  active?: boolean;
  page?: number;
  limit?: number;
  includeSeller?: boolean;
  includeBids?: boolean;
  sort?: string;
  sortOrder?: string;
};
export type BidWithListing = Bid & { listing?: Listing };

export type BidOnResponse = {
  data: BidWithListing[];
  meta: ListingMeta;
};

export type ListingQueryOneUser = {
  name: string;
  page?: number;
  limit?: number;
  includeSeller?: boolean;
  includeBids?: boolean;
};

export type ListSection = {
  container: HTMLUListElement;
  prev: HTMLButtonElement;
  next: HTMLButtonElement;
  fetchPage: (page: number) => Promise<ListingResponse>;
};

export type BidAmount = {
  amount: number;
};

type ListingWithoutSellerAndBids = Omit<Listing, "seller" | "bids">;

export type BidResponse = {
  data: ListingWithoutSellerAndBids;
};

export type CreateListing = {
  title: string;
  description?: string;
  tags?: string[];
  media?: Media[];
  endsAt: string;
};

export type CreateListingResponse = {
  data: ListingWithoutSellerAndBids;
  meta: object;
};

export interface CreateNewListingFormElements extends HTMLFormControlsCollection {
  title: HTMLInputElement;
  description: HTMLTextAreaElement;
  tags: HTMLInputElement;
  media: HTMLInputElement;
  endsAt: HTMLInputElement;
}

export interface UpdateListingFormElements extends HTMLFormControlsCollection {
  title: HTMLInputElement;
  description: HTMLTextAreaElement;
  tags: HTMLInputElement;
}

export type UpdateListing = {
  title: string;
  description?: string;
  tags?: string[];
  media?: Media[];
};

export type OneProfile = {
  name: string;
  email: string;
  bio?: string;
  avatar: Media;
  banner: Media;
  credits: number;
  _count?: {
    listings: number;
    wins: number;
  };
};

export type OneProfileResponse = {
  data: OneProfile;
  meta: object;
};

export type UpdateProfile = {
  bio?: string;
  avatar?: { url: string; alt: string };
  banner?: { url: string; alt: string };
};

export type UpdateProfileResponse = {
  data: OneProfile;
  meta: Record<string, never>;
};

export interface UpdateProfileFormElements extends HTMLFormControlsCollection {
  bio: HTMLTextAreaElement;
  avatarUrl: HTMLInputElement;
  avatarAlt: HTMLInputElement;
  bannerUrl: HTMLInputElement;
  bannerAlt: HTMLInputElement;
}
export type FieldError = {
  inputId: string;
  errorId: string;
  message: string;
};

export type FieldReference = Pick<FieldError, "inputId" | "errorId">;
