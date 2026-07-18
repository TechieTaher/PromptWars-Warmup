export interface Meal {
  type: 'Breakfast' | 'Lunch' | 'Dinner';
  name: string;
  prepTime: string;
  estimatedCost: number;
  ingredientsNeeded: string[];
  cookingSteps: string[];
}

export interface GroceryItem {
  id: string;
  item: string;
  category: string;
  estimatedPrice: number;
  completed: boolean;
}

export interface Substitution {
  original: string;
  substitutedWith: string;
  reason: string;
}

export interface BudgetFeasibility {
  status: 'Highly Feasible' | 'Within Budget Limit' | 'Over Budget Limit' | string;
  totalCost: number;
  analysis: string;
  savingTips: string[];
}

export interface MealPlanResponse {
  meals: Meal[];
  groceryList: {
    item: string;
    category: string;
    estimatedPrice: number;
  }[];
  substitutions: Substitution[];
  budgetFeasibility: BudgetFeasibility;
}

export interface DayPreset {
  id: string;
  label: string;
  description: string;
  icon: string;
}

export interface SuggestedRecipe {
  title: string;
  prepTime: string;
  estimatedCost: number;
  ingredientsList: string[];
  steps: string[];
  substitutionTip: string;
}

export interface ChatMessage {
  id: string;
  sender: "user" | "chef";
  text: string;
  timestamp: string;
  recipe?: SuggestedRecipe;
}

