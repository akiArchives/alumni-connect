import type {Fundraiser} from '../types/fundraiser';


export const calculateProgress = (fundraiser: Fundraiser): number => {
  if (fundraiser.goal_money) {
    return Math.min((fundraiser.money_raised / fundraiser.goal_money) * 100, 100);
  }

  if (fundraiser.goal_date) {
    const now = new Date();
    const start = new Date(fundraiser.time_created);
    const end = new Date(fundraiser.goal_date);
    const totalDuration = end.getTime() - start.getTime();
    const elapsed = now.getTime() - start.getTime();
    const progress = (elapsed / totalDuration) * 100;
    return Math.min(Math.max(progress, 0), 100);
  }
  
  return 0;
};

export const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const month = String(date.getMonth() + 1).padStart(2, '0'); 
    const day = String(date.getDate()).padStart(2, '0');
    const year = date.getFullYear();
    return `${month}/${day}/${year}`;
  };

export const formatMoney = (amount: number) => {
    return new Intl.NumberFormat("en-PH", {
      style: "currency",
      currency: "PHP",
    }).format(amount);
  };

export const getRemainingDays = (fundraiser: Fundraiser): number | null => {
  if (!fundraiser.goal_date) return null;
  
  const now = new Date();
  const end = new Date(fundraiser.goal_date);
  const diff = end.getTime() - now.getTime();
  const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
  
  return Math.max(days, 0);
};
