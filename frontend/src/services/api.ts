import type { Fundraiser, FundraisersResponse, FundraiserResponse } from '../types/fundraiser';
import type { Update, UpdatesResponse, UpdateResponse, UpdateImage, UpdateImagesResponse } from '../types/update';
import { addCSRFHeader, createJSONHeadersWithCSRF } from '../utils/csrf';

const API_URL = import.meta.env.VITE_API_URL || '';

export const getFundraisers = async (): Promise<Fundraiser[]> => {
  const response = await fetch(`${API_URL}/api/fundraisers`, {
    credentials: 'include', // 👈 sends JWT cookies
  });

  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }

  const data: FundraisersResponse = await response.json();

  console.log('Raw data before mapping:', data.fundraisers); // DEBUG

  console.log('Data received:', data);
  return data.fundraisers.map(fundraiser => ({
    ...fundraiser,
    completed: fundraiser.fundraiser_status === 'completed',
  }));
};

export const getFundraiser = async (id: string): Promise<Fundraiser> => {
  const response = await fetch(`${API_URL}/api/fundraisers/${id}`, {
    credentials: 'include',
  });

  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }

  const data: FundraiserResponse = await response.json();

  return data.fundraiser;
};

export const createFundraiser = async (fundraiserData: Partial<Fundraiser>) => {
  const response = await fetch(`${API_URL}/api/fundraisers`, {
    method: 'POST',
    headers: createJSONHeadersWithCSRF(),
    credentials: 'include', // 👈 send cookies
    body: JSON.stringify(fundraiserData),
  });

  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }

  return response.json();
};

export const updateFundraiser = async (id: string, updates: Partial<Fundraiser>) => {
  const response = await fetch(`${API_URL}/api/fundraisers/${id}`, {
    method: 'PATCH',
    headers: createJSONHeadersWithCSRF(),
    credentials: 'include',
    body: JSON.stringify(updates),
  });

  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }

  return response.json();
};

export const deleteFundraiser = async (id: string) => {
  const response = await fetch(`${API_URL}/api/fundraisers/${id}`, {
    method: 'DELETE',
    headers: addCSRFHeader(),
    credentials: 'include',
  });

  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }

  return response.json();
};

// ============= UPDATES API =============

export const getAllUpdates = async (): Promise<Update[]> => {
  const response = await fetch(`${API_URL}/api/updates`);
  
  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }
  
  const data: UpdatesResponse = await response.json();
  return data.updates;
};

export const getFundraiserUpdates = async (fundraiserId: string): Promise<Update[]> => {
  const response = await fetch(`${API_URL}/api/fundraisers/${fundraiserId}/updates`);
  
  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }
  
  const data: UpdatesResponse = await response.json();
  return data.updates;
};

export const getUpdate = async (updateId: string): Promise<Update> => {
  const response = await fetch(`${API_URL}/api/updates/${updateId}`);
  
  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }
  
  const data: UpdateResponse = await response.json();
  return data.update;
};

export const createUpdate = async (fundraiserId: string, updateData: { title: string; content: string }): Promise<Update> => {
  const response = await fetch(`${API_URL}/api/fundraisers/${fundraiserId}/updates`, {
    method: 'POST',
    headers: createJSONHeadersWithCSRF(),
    credentials: 'include',
    body: JSON.stringify(updateData),
  });
  
  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }
  
  const data: UpdateResponse = await response.json();
  return data.update;
};

export const updateUpdate = async (updateId: string, updateData: { title?: string; content?: string }): Promise<Update> => {
  const response = await fetch(`${API_URL}/api/updates/${updateId}`, {
    method: 'PUT',
    headers: createJSONHeadersWithCSRF(),
    credentials: 'include',
    body: JSON.stringify(updateData),
  });
  
  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }
  
  const data: UpdateResponse = await response.json();
  return data.update;
};

export const deleteUpdate = async (updateId: string): Promise<void> => {
  const response = await fetch(`${API_URL}/api/updates/${updateId}`, {
    method: 'DELETE',
    headers: addCSRFHeader(),
    credentials: 'include',
  });
  
  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }
};

// ============= UPDATE IMAGES API =============

export const getUpdateImages = async (updateId: string): Promise<UpdateImage[]> => {
  const response = await fetch(`${API_URL}/api/updates/${updateId}/images`);
  
  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }
  
  const data: UpdateImagesResponse = await response.json();
  return data.images;
};

export const addUpdateImage = async (updateId: string, imageData: {
  filename: string;
  file_path: string;
  original_filename?: string;
  file_size?: number;
  mime_type?: string;
  display_order?: number;
}): Promise<UpdateImage> => {
  const response = await fetch(`${API_URL}/api/updates/${updateId}/images`, {
    method: 'POST',
    headers: createJSONHeadersWithCSRF(),
    credentials: 'include',
    body: JSON.stringify(imageData),
  });
  
  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }
  
  const data = await response.json();
  return data.image;
};

export const deleteUpdateImage = async (imageId: string): Promise<void> => {
  const response = await fetch(`${API_URL}/api/images/${imageId}`, {
    method: 'DELETE',
    headers: addCSRFHeader(),
    credentials: 'include',
  });
  
  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }
};

// ============= FUNDRAISER IMAGES API =============

export const uploadFundraiserImages = async (fundraiserId: string, files: File[]) => {
  const formData = new FormData();
  files.forEach((file) => {
    formData.append('images', file);
  });

  const response = await fetch(`${API_URL}/api/fundraisers/${fundraiserId}/images`, {
    method: 'POST',
    headers: addCSRFHeader(), // Add CSRF token for FormData
    credentials: 'include',
    body: formData,
  });

  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }

  return response.json();
};

export const deleteFundraiserImage = async (imageId: string): Promise<void> => {
  const response = await fetch(`${API_URL}/api/fundraiser-images/${imageId}`, {
    method: 'DELETE',
    headers: addCSRFHeader(), // Add CSRF token
    credentials: 'include',
  });

  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }
};

// Public API URL export
export const getPublicFundraisers = async () => {
  try {
    const response = await fetch(`${API_URL}/api/fundraisers/public`);
    if (!response.ok) return [];
    const data = await response.json();
    return data;
  } catch (err) {
    console.error(err);
    return [];
  }
};