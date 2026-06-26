export interface FridgeItem {
  id: string;
  name: string;
  quantity: string;
  expiryDays: number; // days remaining
  addedAt: string;
  category: string;
}

export interface PointLog {
  id: string;
  action: string;
  points: number;
  date: string;
  itemName: string;
}

export interface RecipeStep {
  instruction: string;
  ingredients: string[];
}

export interface Recipe {
  title: string;
  cookTime: string;
  difficulty: string; // Mudah, Menengah, Mahir
  matchPct: number;
  steps: RecipeStep[];
  advice: string;
  ingredientsNeeded?: string[];
  seasoningsNeeded?: string[];
}

export interface MarketItem {
  id: string;
  name: string;
  category: string;
  originalPrice: number;
  discountPrice: number;
  vendor: string;
  isSold: boolean;
  image: string;
  distance: string;
  expiryInfo: string;
  stock: number;
}

export interface LeaderboardEntry {
  rank: number;
  name: string;
  points: number;
  savesCount: number;
  isCurrentUser?: boolean;
}

export interface AppUser {
  id: string;
  username: string;
  phone: string;
  address: string;
  points: number;
  savesCount: number;
  joinedAt: string;
  role?: "user" | "owner" | "mitra";
  gifts?: any[];
  password?: string;
  voraPayBalance?: number;
  profileImage?: string;
  savedFridgeItems?: FridgeItem[];
  savedPointLogs?: PointLog[];
  savedRescuedItemsList?: any[];
  savedVoraPayTxs?: any[];
  isMemberPro?: boolean;
}

export interface UserActivityLog {
  id: string;
  username: string;
  feature: string;
  description: string;
  timestamp: string;
  cookedPhoto?: string;
}

