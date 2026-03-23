import { User } from 'firebase/auth';

export interface MealAnalysis {
  mealName: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber?: number;
  sugar?: number;
  sodium?: number;
  vitaminA?: string;
  vitaminC?: string;
  iron?: string;
  calcium?: string;
  description: string;
  healthTip: string;
  vitamins?: string[];
  minerals?: string[];
  tipFeedback?: 'helpful' | 'not_helpful';
  isFavorite?: boolean;
}

export interface AppState {
  view: 'landing' | 'home' | 'camera' | 'analyzing' | 'result' | 'terms' | 'privacy' | 'contact';
  image: string | null;
  analysis: MealAnalysis | null;
  error: string | null;
  dailyGoal: number;
  totalCaloriesToday: number;
  user: User | null;
  isAuthReady: boolean;
  tipPreferences?: {
    helpful?: string[];
    notHelpful?: string[];
    favorites?: string[];
  };
  customTips?: string[];
}
