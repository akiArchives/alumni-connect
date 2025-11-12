import type { Fundraiser, FundraisersResponse, FundraiserResponse } from '../types/fundraiser';

const API_URL = import.meta.env.VITE_API_URL || '';

export const getFundraisers = async (): Promise<Fundraiser[]> => {
  const response = await fetch(`${API_URL}/api/fundraisers`, {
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

export const createFundraiser = async (fundraiserData: Partial<Fundraiser>) => {
  const response = await fetch(`${API_URL}/api/fundraisers`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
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
    headers: { 'Content-Type': 'application/json' },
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
    credentials: 'include',
  });

  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }

  return response.json();
};
