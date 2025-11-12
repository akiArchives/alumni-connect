import type { Fundraiser, FundraisersResponse, FundraiserResponse } from '../types/fundraiser';
import type { Update, UpdatesResponse, UpdateResponse, UpdateImage, UpdateImagesResponse } from '../types/update';

const API_URL = import.meta.env.VITE_API_URL || '';

export const getFundraisers = async (): Promise<Fundraiser[]> => {
  console.log('Fetching from:', `${API_URL}/api/fundraisers`);
  const response = await fetch(`${API_URL}/api/fundraisers`);

  console.log('Response status:', response.status);
  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }
  const data: FundraisersResponse = await response.json();

  console.log('Raw data before mapping:', data.fundraisers); // DEBUG

  console.log('Data received:', data);
  return data.fundraisers.map(fundraiser => ({
    ...fundraiser,
    completed: fundraiser.fundraiser_status === 'completed'
  }));
};

export const getFundraiser = async (id: string): Promise<Fundraiser> => {
  const response = await fetch(`${API_URL}/api/fundraisers/${id}`);

  console.log('Response status:', response.status); //debug

  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }
  const data: FundraiserResponse = await response.json();

  console.log('Data received:', data); //debug

  return data.fundraiser;
};

export const createFundraiser = async (fundraiserData: Partial<Fundraiser>) => {
  const response = await fetch(`${API_URL}/api/fundraisers`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(fundraiserData),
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
    headers: {
      'Content-Type': 'application/json',
    },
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
    headers: {
      'Content-Type': 'application/json',
    },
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
    headers: {
      'Content-Type': 'application/json',
    },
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
  });
  
  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }
};