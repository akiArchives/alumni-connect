export interface FormData {
  // Step 1: Organizer Info
  firstName: string;
  lastName: string;
  organization: string;
  idNumber: string;
  program: string;
  yearGraduated: string;
  email: string;
  contactNo: string;

  // Step 2: Fundraiser Details
  fundraiserTitle: string;
  fundraiserType: 'goal' | 'duration' | '';
  targetAmount: string;
  targetDate: string;
  description: string;

  // Step 3: Media
  fundraiserIcon: File | null;
  imageAlbum: File[];
}

export interface FormErrors {
  [key: string]: string;
}

export interface StepProps {
  formData: FormData;
  errors: FormErrors;
  onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => void;
  onFileChange: (e: React.ChangeEvent<HTMLInputElement>, fieldName: string) => void;
  iconPreview?: string | null;
  albumPreviews?: string[];
}
