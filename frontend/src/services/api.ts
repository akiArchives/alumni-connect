import type { Fundraiser, FundraisersResponse, FundraiserResponse } from '../types/fundraiser';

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