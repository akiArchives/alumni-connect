import type { Fundraiser, FundraisersResponse, FundraiserResponse, Donation as PublicDonation } from '../types/fundraiser';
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

export const getMyFundraisers = async (): Promise<Fundraiser[]> => {
  const response = await fetch(`${API_URL}/api/my-fundraisers`, {
    credentials: 'include', // 👈 sends JWT cookies
  });

  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }

  const data: FundraisersResponse = await response.json();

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

export const getFundraiserDonations = async (id: string): Promise<PublicDonation[]> => {
  const response = await fetch(`${API_URL}/api/fundraisers/${id}/donations`, {
    credentials: 'include',
  });

  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }

  const data = await response.json();
  return data.donations;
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
  console.log('Fetched updates with images:', data.updates);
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

export const uploadUpdateImages = async (updateId: string, files: File[]) => {
  const formData = new FormData();
  files.forEach((file) => {
    formData.append('images', file);
  });

  const response = await fetch(`${API_URL}/api/updates/${updateId}/images`, {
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

export const uploadFundraiserIcon = async (fundraiserId: string, file: File) => {
  const formData = new FormData();
  formData.append('icon', file);

  const response = await fetch(`${API_URL}/api/fundraisers/${fundraiserId}/icon`, {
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

// ============= ADMIN API =============

export interface UserAccount {
  userid: string;
  first_name: string;
  last_name: string;
  email: string;
  id_num: string;
  year_grad: number;
  verified: boolean;
  admin: boolean;
  date_created: string;
  fundraiser_count: number;
}

export interface Donation {
  donor_id: string;
  first_name: string;
  last_name: string;
  email: string;
  organization: string;
  donated_amount: number;
  hide_name: boolean;
  hide_donation_amount: boolean;
  message: string;
  donation_status: boolean;
  donated_at: string;
  fundraiser_id: string;
  fundraiser_title: string;
}

export interface AdminStats {
  verified_users: number;
  unverified_users: number;
  ongoing_fundraisers: number;
  completed_fundraisers: number;
  pending_fundraisers: number;
}

export interface GraphDataPoint {
  month: string;
  sort_key: string;
  completed?: number;
  pending?: number;
  verified?: number;
  unverified?: number;
}

export const getAllUsers = async (): Promise<UserAccount[]> => {
  const response = await fetch(`${API_URL}/api/admin/users`, {
    credentials: 'include',
  });

  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }

  const data = await response.json();
  return data.users;
};

export const getUser = async (user_id: string) => {
  const response = await fetch(`${API_URL}/api/admin/users/${user_id}`, {
    credentials: 'include',
  });

  const data = await response.json()

  if (data.success) {
    return {name: data.name, status: data.status, email: data.email, id_num: data.id_num, year_grad: data.year_grad}
  }
  else {
    throw new Error(data.error)
  }
}

export const verifyUser = async (userId: string, verified: boolean): Promise<void> => {
  const response = await fetch(`${API_URL}/api/admin/users/${userId}/verify`, {
    method: 'PATCH',
    headers: createJSONHeadersWithCSRF(),
    credentials: 'include',
    body: JSON.stringify({ verified }),
  });

  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }
};

export const verificationMessage = async (user_id: string, unverifyReason?: string) => {
  const response = await fetch(`/api/admin/users/${user_id}/message`, {
    method: 'POST',
    headers: createJSONHeadersWithCSRF(),
    credentials: 'include',
    body: JSON.stringify({ unverifyReason }),
  })
  const res = await response.json()
  console.log(res)
  if (res.success) {
    console.log("Email successfully sent!")
  } else {
    throw new Error(`HTTP error! status: ${response.status}`);
  }
}

export const getAllFundraisers = async (): Promise<Fundraiser[]> => {
  const response = await fetch(`${API_URL}/api/admin/fundraisers`, {
    credentials: 'include',
  });

  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }

  const data = await response.json();
  return data.fundraisers;
};

export const approveFundraiser = async (fundraiserId: string, approvalStatus: 'approved' | 'unapproved'): Promise<void> => {
  const response = await fetch(`${API_URL}/api/admin/fundraisers/${fundraiserId}/approve`, {
    method: 'PATCH',
    headers: createJSONHeadersWithCSRF(),
    credentials: 'include',
    body: JSON.stringify({ approval_status: approvalStatus }),
  });

  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }
};

export const getAllDonations = async (): Promise<Donation[]> => {
  const response = await fetch(`${API_URL}/api/admin/donations`, {
    credentials: 'include',
  });

  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }

  const data = await response.json();
  return data.donations;
};

export const getAdminStats = async (): Promise<AdminStats> => {
  const response = await fetch(`${API_URL}/api/admin/stats`, {
    credentials: 'include',
  });

  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }

  const data = await response.json();
  return data.stats;
};

export const getFundraisersGraphData = async (): Promise<GraphDataPoint[]> => {
  const response = await fetch(`${API_URL}/api/admin/graphs/fundraisers`, {
    credentials: 'include',
  });

  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }

  const data = await response.json();
  return data.data;
};

export const getUsersGraphData = async (): Promise<GraphDataPoint[]> => {
  const response = await fetch(`${API_URL}/api/admin/graphs/users`, {
    credentials: 'include',
  });

  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }

  const data = await response.json();
  return data.data;
};

// ==================== Donation API ====================

export interface CreateDonationRequest {
  donor: {
    firstName: string;
    lastName: string;
    email: string;
    organization?: string;
  };
  donation: {
    amount: number;
    message?: string;
    isAnonymous: boolean;
    hideAmount: boolean;
  };
  fundraiserId: string;
}

export interface CreateDonationResponse {
  success: boolean;
  donation_id: string;
  checkout_url: string;
  checkout_id: string;
  message: string;
}

export const createDonation = async (
  donationData: CreateDonationRequest
): Promise<CreateDonationResponse> => {
  const response = await fetch(`${API_URL}/api/donations/create`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    credentials: 'include',
    body: JSON.stringify(donationData),
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
  }

  return await response.json();
};