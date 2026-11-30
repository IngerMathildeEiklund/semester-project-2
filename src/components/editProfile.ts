import { put, get } from "../api/apiClient";
import { ALL_PROFILES_URL } from "../profile";
import type { OneProfile, UpdateProfile, UpdateProfileResponse, UserProfile, UpdateProfileFormElements, OneProfileResponse } from "../utils/types";
import { escapeHTML } from "./updateListingModal";
import { toastNotification } from "../messages/toastnotifications";
import { getErrorMessage } from "../error/apiError";
import { getLoggedInUser } from "../utils/helpers";
import { reRenderProfilePage } from "../profile";
import { isValidImage } from "../register";
import type { FieldError } from "../register";


export async function updateProfile(name: string, content: UpdateProfile): Promise<UpdateProfileResponse> {
const response = await put<UpdateProfileResponse>(`${ALL_PROFILES_URL}/${name}`, content);
if (!response?.data) {
    throw new Error('Could not update profile');
}
return response;
}
function clearFieldErrors() {
  for (const { inputId, errorId } of FIELDS) {
    document.getElementById(inputId)?.setAttribute("aria-invalid", "false");
    const errorEl = document.getElementById(errorId);
    if (errorEl) errorEl.textContent = "";
  }
}

function showFieldErrors(errors: FieldError[]) {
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

const FIELDS: { inputId: string, errorId: string}[] = [
    { inputId: 'update-bio', errorId: 'update-bio-error' },
    { inputId: 'update-avatar', errorId: 'update-avatar-error' },
    { inputId: 'update-avatar-alt', errorId: 'update-avatar-alt-error' },
    { inputId: 'update-banner', errorId: 'update-banner-error' },
    { inputId: 'update-banner-alt', errorId: 'update-banner-alt-error' },
]

export async function updateProfileFormModal() {

const user = getLoggedInUser();
if (!user) return;

let response: OneProfileResponse | null = null;
try {
response = await get<OneProfileResponse>(`${ALL_PROFILES_URL}/${encodeURIComponent(user.name)}`);
}catch(error){
    toastNotification(getErrorMessage(error), 'error');
    return;
}
if (!response?.data) {
    toastNotification('Could not find profile', 'error');
    return;
}
const profile: OneProfile = response.data;

const modal = document.getElementById('update-profile-modal') as HTMLDialogElement;
modal.innerHTML = buildUpdateProfileModal(profile);
const updateProfileForm = modal.querySelector('#update-profile-form') as HTMLFormElement;
const submitBTN = modal.querySelector('#update-profile-btn') as HTMLButtonElement;
const cancelBTN = modal.querySelector('#cancel-changes-btn') as HTMLButtonElement;
const statusText = document.getElementById('status') as HTMLParagraphElement;

updateProfileForm?.addEventListener('submit', async (event) => {
    event.preventDefault();

    
    const elements = updateProfileForm.elements as UpdateProfileFormElements;
    const avatarUrl = elements.avatarUrl.value.trim();
    const bannerUrl = elements.bannerUrl.value.trim();
    const avatarAlt = elements.avatarAlt.value.trim();
    const bannerAlt = elements.bannerAlt.value.trim();

    const resetSubmit = () => {
        submitBTN.disabled = false;
        submitBTN.removeAttribute('aria-disabled');
        submitBTN.textContent = 'Save changes';
        statusText.textContent = '';
    }
    submitBTN.disabled = true;
    submitBTN.setAttribute('aria-disabled', 'true');
    clearFieldErrors();

const errors: FieldError[] = [];

    if(avatarUrl || bannerUrl) {
        submitBTN.textContent = 'Validating images...';
        statusText.textContent = 'Validating images...';
    }
        const [avatarOK, bannerOK] = await Promise.all([
        avatarUrl ? isValidImage(avatarUrl) : Promise.resolve(true),
        bannerUrl ? isValidImage(bannerUrl) : Promise.resolve(true),
    ]);
        if (!avatarOK) {
        errors.push({
            inputId: 'update-avatar',
            errorId: 'update-avatar-error',
            message: 'URL is not a valid, use "copy image address for correct format"',
        });
    }
        if (!bannerOK) {
        errors.push({
            inputId: 'update-banner',
            errorId: 'update-banner-error',
            message: 'URL is not a valid, use "copy image address for correct format',
        });
    }
        if (avatarUrl && !avatarAlt) {
        errors.push({
            inputId: 'update-avatar-alt',
            errorId: 'update-avatar-alt-error',
            message: 'Please describe your avatar image',
        })
    }
        if (bannerUrl && !bannerAlt) {
        errors.push({
            inputId: 'update-banner-alt',
            errorId: 'update-banner-alt-error',
            message: 'Please describe your banner image'
        });
    }
    if (!avatarUrl && avatarAlt) {
        errors.push({
            inputId: 'update-avatar',
            errorId: 'update-avatar-error',
            message: 'You provided an avatar image description but no avatar URL was provided'
        });
    }
            if (!bannerUrl && bannerAlt) {
            errors.push({
                inputId: 'update-banner',
                errorId: 'update-banner-error',
                message: 'You provided a banner image description but no banner URL was provided'
            });
        }
                if (errors.length > 0) {
            resetSubmit();
            showFieldErrors(errors);
            toastNotification('Please fix the highlighted fields', 'warning');
            return;
        }

    const updatedFormData: UpdateProfile = {
        bio: elements.bio.value.trim(),
        ...(avatarUrl && {
            avatar: { url: avatarUrl, alt: elements.avatarAlt.value.trim() },
        }),
        ...(bannerUrl && {
            banner: { url: bannerUrl, alt: elements.bannerAlt.value.trim() },
        })
    }

        submitBTN.textContent = 'Please wait...';
        statusText.textContent = 'Updating your profile...';

    try {
        await updateProfile(profile.name, updatedFormData);
        toastNotification('Profile successfully updated', 'success');
        modal.close();
        await reRenderProfilePage();
    }catch(error) {
        toastNotification(getErrorMessage(error), 'error');
    }finally{
        resetSubmit();
    }
});
cancelBTN?.addEventListener('click', () => {
    modal.close();
});
modal.showModal();

}


function buildUpdateProfileModal(profile: UserProfile) {
    return `
     <form id="update-profile-form" class="flex flex-col gap-2 p-4">
        <p class="text-2xl mb-4"> Update profile </p>
        <p id="status" role="status" class="sr-only"></p>
        <label for="update-bio">Bio</label>
        <p id="update-bio-hint" class="text-sm"> Maximum characters 160</p>
        <textarea class="input" type="text" name="bio" id="update-bio">${escapeHTML(profile.bio ?? '')}</textarea>  
        <p id="update-bio-error" class="text-sm text-red-800"></p>
        <p id="avatar-banner-url-hint" class="text-blue-950 bg-blue-100 border-blue-960 border rounded-2xl p-4 mb-2 mt-2"><b>Hint! </b>Get an accessible image url and banner url by right clicking an image and selecting "copy image address" </p>
        
        <label for="update-avatar">Avatar image</label>
        <p id="update-avatar-hint" class="text-sm">Use an accessible url</p>
        
        <input class="input" type="url" name="avatarUrl" id="update-avatar" value="${escapeHTML(profile.avatar?.url ?? '')}">
        <p id="update-avatar-error" class="text-sm text-red-800"></p>
        
        <label for="update-avatar-alt">Describe your avatar image</label>
        <p id="update-avatar-alt-hint" class="text-sm">Maximum characters 120</p>
        <input class="input" type="text" name="avatarAlt" id="update-avatar-alt" value="${escapeHTML(profile.avatar?.alt ?? '')}">
        
        <p id="update-avatar-alt-error" class="text-sm text-red-800"></p>
        
        <label for="update-banner">Banner image </label>
        <p id="update-banner-hint" class="text-sm">Use an accessible url</p>
        <input class="input" type="url" name="bannerUrl" id="update-banner" value="${escapeHTML(profile.banner?.url ?? '')}">
        <p id="update-banner-error" class="text-sm text-red-800"></p>
        
        <label for="update-banner-alt">Describe your banner image</label>
        <p  id="update-banner-alt-hint" class="text-sm">Maximum characters 120</p>
        <input class="input" type="text" name="bannerAlt" id="update-banner-alt" value="${escapeHTML(profile.banner?.alt ?? '')}">
        
        <p id="update-banner-alt-error" class="text-sm text-red-800"></p>
        
        <div class="flex flex-row items-center justify-center gap-4"> 
        <button id="cancel-changes-btn" type="button" class="btn"> Cancel</button>
        <button id="update-profile-btn" type="submit" class="btn"> Save changes </button>
    </div>
    </form>
    `
}