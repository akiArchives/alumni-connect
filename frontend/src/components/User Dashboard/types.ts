import type { Fundraiser as ApiFundraiser, FundraiserImage } from "../../types/fundraiser";

export interface FundraiserUI {
  approval_status: string;
  id: string;
  title: string;
  status: "Active" | "Completed";
  goal: string;
  raised: string;
  moneyRaised: number;
  donors: number;
  endDate: string;
  description: string;
  goalType: "money" | "date";
  goalMoney: number | null;
  goalDate: string | null;
  image: string | null;
  albumImages: FundraiserImage[];
}

// Mapping function from API to UI
export const mapApiFundraiserToUI = (f: ApiFundraiser): FundraiserUI => ({
  approval_status: String(f.approval_status),
  id: String(f.fundraiser_id),
  title: f.title,
  status: f.fundraiser_status === "active" ? "Active" : "Completed",
  goal: f.goal_money
    ? `PHP ${f.goal_money.toLocaleString()}`
    : f.goal_date || "-",
  raised: `PHP ${Number(f.money_raised || 0).toLocaleString()}`,
  moneyRaised: Number(f.money_raised || 0),
  donors: 0,
  endDate: f.goal_date || "",
  description: f.description,
  goalType: f.goal_money ? "money" : "date",
  goalMoney: f.goal_money,
  goalDate: f.goal_date,
  image: f.image,
  albumImages: f.album_images || [],
});
