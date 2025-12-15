
export interface FundraiserImage {
  image_id: string;
  fundraiser_id: string;
  filename: string;
  file_path: string;
  original_filename: string;
  file_size: number | null;
  mime_type: string;
  display_order: number;
  uploaded_at: string;
}

export interface Donation {
  name: string;
  amount: number;
  label: string;
  donated_at?: string;
  created_at?: string;
  message?: string;
  is_anonymous?: boolean;
  hide_amount?: boolean;
}

export interface Fundraiser {
  fundraiser_id: string;
  organizer_id: string;
  title: string;
  organizer_name: string | null;
  goal_money: number | null;
  goal_date: string | null;
  money_raised: number;
  fundraiser_status: 'active' | 'completed';
  approval_status: 'approved' | 'unapproved';
  description: string;
  image: string | null;
  time_created: string;
  album_images?: FundraiserImage[];
  organizer_email?: string;
  organizer_account_created?: string;
  organizer_year_grad?: number;
  organizer_fundraisers_created?: number;
  organizer_fundraisers_completed?: number;
  donator_count?: number;
  anonymous_donations_count?: number;
  anonymous_donations_amount?: number;
  top_donation?: Donation;
  first_donation?: Donation;
  recent_donation?: Donation;

  completed?: boolean;
  formattedGoal?: string;
  daysRemaining?: number;
}

export interface FundraisersResponse {
  fundraisers: Fundraiser[];
  count: number;
  status: string;
}

export interface FundraiserResponse {
  fundraiser: Fundraiser;
  status: string;
}