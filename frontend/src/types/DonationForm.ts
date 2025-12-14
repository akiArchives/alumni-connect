export interface DonationFormData {
    firstName: string;
    lastName: string;
    email: string;
    organization: string;
    message: string;
    amount: number;
    paymentMethod: string
    isAnonymous: boolean;
    hideAmount: boolean;
}