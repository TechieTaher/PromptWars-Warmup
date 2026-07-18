import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

// Ensure the application can boot even if GEMINI_API_KEY is not initially available
// (though it will be injected by the AI Studio environment).
const getGeminiClient = (): GoogleGenAI => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY environment variable is required");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
};

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Route: Generate Meal Plan, Grocery List, Substitutions, and Budget Feasibility
  app.post("/api/plan", async (req, res) => {
    try {
      const { dayDescription, dietaryPreference, budget, householdSize } = req.body;

      if (!dayDescription) {
        return res.status(400).json({ error: "dayDescription is required" });
      }

      const client = getGeminiClient();

      const userPrompt = `
        Create a personalized daily meal plan and cooking to-do list for a user.
        Here is the user's details for today:
        - Their day/schedule: ${dayDescription}
        - Dietary preference: ${dietaryPreference || "None"}
        - Target total daily budget (USD): $${budget || 30}
        - Household size: ${householdSize || 1} person(s)

        Produce a structured meal planning flow containing:
        1. A daily plan with distinct meals (Breakfast, Lunch, Dinner). Each meal must have a name, prep/cook time, estimated cost for the given household size, key ingredients, and precise step-by-step cooking tasks (the cooking to-do list).
        2. A consolidated grocery shopping list divided into standard store categories (e.g., Produce, Meat/Protein, Dairy, Pantry), with estimated prices for each item.
        3. A substitutions section offering 2-3 smart alternative ingredients (e.g., replacing expensive items, allergen-friendly swaps, or common pantry staples).
        4. A comprehensive budget feasibility analysis validating if this plan stays under $${budget || 30} total for ${householdSize || 1} person(s), including direct tips to reduce cost or utilize leftovers.
      `;

      const response = await client.models.generateContent({
        model: "gemini-3.5-flash",
        contents: userPrompt,
        config: {
          systemInstruction: "You are an expert culinary planner, nutritionist, and budget-conscious chef. You specialize in creating highly structured, realistic, delicious meal plans tailored to a person's exact daily schedule and strict budget.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              meals: {
                type: Type.ARRAY,
                description: "Array of exactly 3 meals: Breakfast, Lunch, and Dinner.",
                items: {
                  type: Type.OBJECT,
                  properties: {
                    type: {
                      type: Type.STRING,
                      description: "Meal type: 'Breakfast', 'Lunch', or 'Dinner'."
                    },
                    name: {
                      type: Type.STRING,
                      description: "Appetizing name of the meal."
                    },
                    prepTime: {
                      type: Type.STRING,
                      description: "Total preparation and cooking time (e.g., '15 mins', '30 mins')."
                    },
                    estimatedCost: {
                      type: Type.NUMBER,
                      description: "Estimated cost of this specific meal in USD for the entire household size."
                    },
                    ingredientsNeeded: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                      description: "List of key ingredients needed for this meal."
                    },
                    cookingSteps: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                      description: "Step-by-step cooking steps representing the cooking to-do items."
                    }
                  },
                  required: ["type", "name", "prepTime", "estimatedCost", "ingredientsNeeded", "cookingSteps"]
                }
              },
              groceryList: {
                type: Type.ARRAY,
                description: "Consolidated list of all grocery ingredients needed for the entire day's meals.",
                items: {
                  type: Type.OBJECT,
                  properties: {
                    item: {
                      type: Type.STRING,
                      description: "Name of the ingredient item."
                    },
                    category: {
                      type: Type.STRING,
                      description: "Category (e.g., 'Produce', 'Meat & Seafood', 'Dairy & Eggs', 'Pantry', 'Bakery')."
                    },
                    estimatedPrice: {
                      type: Type.NUMBER,
                      description: "Estimated store price for this item in USD."
                    }
                  },
                  required: ["item", "category", "estimatedPrice"]
                }
              },
              substitutions: {
                type: Type.ARRAY,
                description: "Helpful alternative ingredients suggestions.",
                items: {
                  type: Type.OBJECT,
                  properties: {
                    original: {
                      type: Type.STRING,
                      description: "The ingredient to be replaced."
                    },
                    substitutedWith: {
                      type: Type.STRING,
                      description: "The recommended replacement ingredient."
                    },
                    reason: {
                      type: Type.STRING,
                      description: "Clear benefit (e.g., 'Saves $2.00', 'Dairy-free alternative', 'Common pantry substitute')."
                    }
                  },
                  required: ["original", "substitutedWith", "reason"]
                }
              },
              budgetFeasibility: {
                type: Type.OBJECT,
                properties: {
                  status: {
                    type: Type.STRING,
                    description: "Budget assessment rating: 'Highly Feasible', 'Within Budget Limit', or 'Over Budget Limit'."
                  },
                  totalCost: {
                    type: Type.NUMBER,
                    description: "Sum of all grocery list items in USD."
                  },
                  analysis: {
                    type: Type.STRING,
                    description: "Detailed analysis explaining why it is feasible and how it matches the target budget limit."
                  },
                  savingTips: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: "Actionable tips to lower costs further or leverage leftovers."
                  }
                },
                required: ["status", "totalCost", "analysis", "savingTips"]
              }
            },
            required: ["meals", "groceryList", "substitutions", "budgetFeasibility"]
          }
        }
      });

      const responseText = response.text;
      if (!responseText) {
        throw new Error("Empty response received from Gemini model.");
      }

      const planData = JSON.parse(responseText.trim());
      res.json(planData);
    } catch (error: any) {
      console.error("Error generating cooking plan:", error);
      res.status(500).json({
        error: "Failed to generate cooking plan",
        details: error?.message || String(error)
      });
    }
  });

  // API Route: Smart Chatbot that can manage pantry list and generate recipes
  app.post("/api/chat-pantry", async (req, res) => {
    try {
      const { userMessage, currentIngredients } = req.body;

      if (!userMessage) {
        return res.status(400).json({ error: "userMessage is required" });
      }

      const client = getGeminiClient();

      const prompt = `
        You are an intelligent kitchen assistant and AI Head Chef.
        The user is talking to you in a chat interface. They can add items to their pantry manually or by telling you what they have.
        They can also ask you to suggest a recipe based on their pantry ingredients, or answer general culinary questions.

        Here are their current pantry ingredients: ${JSON.stringify(currentIngredients || [])}
        The user's message is: "${userMessage}"

        Please analyze the message and determine:
        1. If they are explicitly listing ingredients they have or want to add to their pantry (e.g., "I have eggs, bacon, milk", "add chicken to my list", "bought some spinach"), identify those ingredients to be added.
        2. If they want to remove ingredients (e.g., "remove eggs from my pantry", "cooked the salmon"), identify those ingredients to be removed.
        3. A conversational, warm, chef-like reply acknowledging their input or answering their questions.
        4. If they ask for a recipe, or if they mention a set of ingredients and ask "what can I cook with this?" or "make a recipe," produce a fully structured, delicious recipe under 'suggestedRecipe' using as many of their pantry ingredients as possible, plus common kitchen staples (salt, oil, etc.).

        Respond strictly in JSON matching the schema below.
      `;

      const response = await client.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          systemInstruction: "You are an expert chef chatbot. You help users manage their fridge/pantry inventory, answer culinary questions, and design customized recipes based on what they have on hand. You are friendly, concise, encouraging, and highly professional.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              reply: {
                type: Type.STRING,
                description: "Conversational response from the chef. Keep it friendly, clear, and focused on cooking."
              },
              ingredientsToAdd: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "List of new, parsed ingredient names to add to the user's pantry. Empty if none found."
              },
              ingredientsToRemove: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "List of ingredients to remove from the user's pantry. Empty if none found."
              },
              suggestedRecipe: {
                type: Type.OBJECT,
                description: "Optional recipe object if the user asked to cook something, requested a recipe, or if appropriate.",
                properties: {
                  title: {
                    type: Type.STRING,
                    description: "Name of the suggested recipe."
                  },
                  prepTime: {
                    type: Type.STRING,
                    description: "Prep + cook time combined (e.g., '20 mins')."
                  },
                  estimatedCost: {
                    type: Type.NUMBER,
                    description: "Estimated cost of ingredients in USD."
                  },
                  ingredientsList: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: "Detailed list of ingredients with quantities (e.g., '2 large eggs', '1 bunch of spinach')."
                  },
                  steps: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: "Step-by-step instructions for cooking the recipe."
                  },
                  substitutionTip: {
                    type: Type.STRING,
                    description: "A smart substitution tip to make it vegan/gluten-free, or save money."
                  }
                },
                required: ["title", "prepTime", "estimatedCost", "ingredientsList", "steps", "substitutionTip"]
              }
            },
            required: ["reply", "ingredientsToAdd", "ingredientsToRemove"]
          }
        }
      });

      const responseText = response.text;
      if (!responseText) {
        throw new Error("Empty response received from Gemini chatbot.");
      }

      const chatbotData = JSON.parse(responseText.trim());
      res.json(chatbotData);
    } catch (error: any) {
      console.error("Error in chat pantry handler:", error);
      res.status(500).json({
        error: "Failed to process chat message",
        details: error?.message || String(error)
      });
    }
  });

  // Serve static files / Vite dev middleware
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
