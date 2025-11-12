import type { Fundraiser, FundraisersResponse, FundraiserResponse } from '../types/fundraiser';

const API_URL = import.meta.env.VITE_API_URL || '';

export const getFundraisers = async (token?: string): Promise<Fundraiser[]> => {
  console.log('Fetching from:', `${API_URL}/api/fundraisers`);
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_URL}/api/fundraisers`, { headers });

  console.log('Response status:', response.status);
  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }
  const data: FundraisersResponse = await response.json();

  console.log('Raw data before mapping:', data.fundraisers);
  console.log('Data received:', data);
  
  return data.fundraisers.map(fundraiser => ({
    ...fundraiser,
    completed: fundraiser.fundraiser_status === 'completed'
  }));
};

export const getFundraiser = async (id: string, token?: string): Promise<Fundraiser> => {
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_URL}/api/fundraisers/${id}`, { headers });
  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }
  const data: FundraiserResponse = await response.json();
  return data.fundraiser;
};

export const createFundraiser = async (fundraiserData: Partial<Fundraiser>, token?: string) => {
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_URL}/api/fundraisers`, {
    method: 'POST',
    headers,
    body: JSON.stringify(fundraiserData),
  });
  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }
  return response.json();
};

export const updateFundraiser = async (
  id: string, 
  updates: Partial<Fundraiser>, 
  token?: string
) => {
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_URL}/api/fundraisers/${id}`, {
    method: 'PATCH',
    headers,
    body: JSON.stringify(updates),
  });
  
  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }
  return response.json();
};

export const deleteFundraiser = async (id: string, token?: string) => {
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_URL}/api/fundraisers/${id}`, {
    method: 'DELETE',
    headers,
  });
  
  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }
  return response.json();
};