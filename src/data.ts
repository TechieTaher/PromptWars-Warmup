import { MealPlanResponse, DayPreset } from "./types";

export const DAY_PRESETS: DayPreset[] = [
  {
    id: "busy",
    label: "Busy Workday",
    description: "Packed with meetings. Need fast, simple, 15-minute cooking and low cleanup.",
    icon: "Briefcase"
  },
  {
    id: "weekend",
    label: "Lazy Weekend",
    description: "Slow, relaxed day. Willing to spend more time baking or simmer-cooking comfort food.",
    icon: "Coffee"
  },
  {
    id: "active",
    label: "Active Gym Day",
    description: "Heavy exercise. High protein, clean whole foods, post-workout energy meals.",
    icon: "Dumbbell"
  },
  {
    id: "cozy",
    label: "Cozy Family Day",
    description: "Quality family time. Kid-friendly, easy sharing platters, wholesome flavors.",
    icon: "Heart"
  }
];

export const DEFAULT_MEAL_PLAN: MealPlanResponse = {
  meals: [
    {
      type: "Breakfast",
      name: "10-Minute High-Protein Berry Oatmeal",
      prepTime: "10 mins",
      estimatedCost: 2.25,
      ingredientsNeeded: [
        "1/2 cup Rolled Oats",
        "1 scoop Vanilla Whey/Plant Protein",
        "1/2 cup Mixed Frozen Berries",
        "1 tbsp Chia Seeds",
        "1 cup Almond Milk"
      ],
      cookingSteps: [
        "Measure and combine rolled oats and almond milk in a microwave-safe bowl.",
        "Microwave on high for 2 minutes until oats are soft and have absorbed the liquid.",
        "Let cool for 30 seconds, then stir in the protein powder until fully smooth.",
        "Top with frozen berries (they will thaw from the warm oats) and sprinkle chia seeds."
      ]
    },
    {
      type: "Lunch",
      name: "Crispy Chickpea & Spinach Wrap",
      prepTime: "15 mins",
      estimatedCost: 3.50,
      ingredientsNeeded: [
        "1 can Garbanzo Beans (Chickpeas)",
        "2 large Whole Wheat Tortillas",
        "2 cups Fresh Baby Spinach",
        "2 tbsp Hummus",
        "1 tsp Smoked Paprika & Olive Oil"
      ],
      cookingSteps: [
        "Drain and rinse chickpeas, then pat dry with a clean towel.",
        "Sauté chickpeas in a skillet with olive oil, smoked paprika, salt, and pepper for 8 minutes until slightly crispy.",
        "Spread hummus evenly across each warm whole wheat tortilla.",
        "Layer fresh baby spinach followed by the warm spiced chickpeas, fold tightly, and slice."
      ]
    },
    {
      type: "Dinner",
      name: "One-Pan Garlic Butter Lemon Salmon with Asparagus",
      prepTime: "25 mins",
      estimatedCost: 11.25,
      ingredientsNeeded: [
        "2 Salmon Fillets (approx. 6oz each)",
        "1 bunch Fresh Asparagus",
        "2 tbsp Butter",
        "3 cloves Garlic (minced)",
        "1 Lemon (sliced)"
      ],
      cookingSteps: [
        "Preheat your oven to 400°F (200°C) and line a baking sheet with foil.",
        "Snap off the woody ends of the asparagus and place them alongside the salmon fillets on the sheet.",
        "Melt butter and stir in minced garlic, then drizzle evenly over both salmon and asparagus.",
        "Top with lemon slices, sprinkle with salt and cracked pepper, and bake for 12-15 minutes until salmon flakes easily."
      ]
    }
  ],
  groceryList: [
    { item: "Rolled Oats", category: "Pantry", estimatedPrice: 1.50 },
    { item: "Protein Powder (Single serving pack)", category: "Pantry", estimatedPrice: 2.00 },
    { item: "Frozen Mixed Berries (Small pack)", category: "Produce", estimatedPrice: 2.50 },
    { item: "Almond Milk", category: "Dairy & Eggs", estimatedPrice: 1.80 },
    { item: "Garbanzo Beans (1 can)", category: "Pantry", estimatedPrice: 1.20 },
    { item: "Whole Wheat Tortillas", category: "Bakery", estimatedPrice: 1.90 },
    { item: "Fresh Baby Spinach", category: "Produce", estimatedPrice: 2.00 },
    { item: "Hummus", category: "Deli", estimatedPrice: 2.20 },
    { item: "Salmon Fillets (2-pack)", category: "Meat & Seafood", estimatedPrice: 9.50 },
    { item: "Fresh Asparagus (1 bunch)", category: "Produce", estimatedPrice: 2.40 },
    { item: "Butter", category: "Dairy & Eggs", estimatedPrice: 1.00 },
    { item: "Garlic (1 head)", category: "Produce", estimatedPrice: 0.60 },
    { item: "Lemon", category: "Produce", estimatedPrice: 0.70 }
  ],
  substitutions: [
    {
      original: "Salmon Fillets",
      substitutedWith: "Chicken Breasts or firm Tofu",
      reason: "Reduces dinner cost by ~$6.00 and caters to poultry or vegetarian diets."
    },
    {
      original: "Almond Milk",
      substitutedWith: "Water or Soy Milk",
      reason: "Soy milk adds protein, while water is free and saves $1.80."
    },
    {
      original: "Asparagus",
      substitutedWith: "Frozen Broccoli Florets",
      reason: "Saves $1.50 and offers longer shelf life."
    }
  ],
  budgetFeasibility: {
    status: "Highly Feasible",
    totalCost: 29.30,
    analysis: "This plan is extremely budget-feasible! Spreads costs across fresh items and pantry staples. It feeds 2 people three nutritious meals for under $30, leaving a buffer from your target.",
    savingTips: [
      "Buy oats and chia seeds in bulk to reduce the per-meal breakfast cost to cents.",
      "Save the remaining spinach and garlic to cook a side dish tomorrow.",
      "Salmon skins can be crisped separately in a pan for an extra savory snack."
    ]
  }
};
