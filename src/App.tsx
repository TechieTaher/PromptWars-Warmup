import React, { useState, useRef, useEffect, KeyboardEvent } from "react";
import { 
  ChefHat, 
  Sparkles, 
  Plus, 
  Trash2, 
  Send, 
  Brain, 
  HelpCircle, 
  Utensils, 
  Clock, 
  DollarSign, 
  ArrowRight, 
  Calendar, 
  CheckCircle2, 
  Info, 
  AlertCircle,
  PlusCircle,
  ChevronRight,
  BookOpen,
  Shuffle
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { 
  MealPlanResponse, 
  ChatMessage, 
  SuggestedRecipe, 
  DayPreset 
} from "./types";
import { DAY_PRESETS, DEFAULT_MEAL_PLAN } from "./data";
import MealPlanCard from "./components/MealPlanCard";
import GroceryList from "./components/GroceryList";
import SubstitutionsList from "./components/SubstitutionsList";
import BudgetAnalyzer from "./components/BudgetAnalyzer";

export default function App() {
  // Global States
  const [activeTab, setActiveTab] = useState<"planner" | "recipe">("planner");
  
  // Pantry / Fridge state
  const [pantry, setPantry] = useState<string[]>([
    "Salmon", "Fresh Spinach", "Garlic", "Lemons", "Eggs", "Butter"
  ]);
  const [pantryInput, setPantryInput] = useState("");

  // Day Planner Inputs state
  const [daySchedule, setDaySchedule] = useState("Busy day packed with work and meetings. Need quick meals.");
  const [dietary, setDietary] = useState("None");
  const [budgetCap, setBudgetCap] = useState(30);
  const [householdSize, setHouseholdSize] = useState(2);
  const [generatingPlan, setGeneratingPlan] = useState(false);
  const [generatedPlan, setGeneratedPlan] = useState<MealPlanResponse | null>(DEFAULT_MEAL_PLAN);

  // Chatbot state
  const [chatInput, setChatInput] = useState("");
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      sender: "chef",
      text: "Bonjour! I am your AI Head Chef. 🍳\nTell me what ingredients you have in your kitchen or fridge, and I'll add them to your pantry inventory on the left. Then ask me to 'Suggest a recipe' to whip up a custom meal!",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [sendingChat, setSendingChat] = useState(false);

  // Suggested Recipe State (from pantry / chat)
  const [suggestedRecipe, setSuggestedRecipe] = useState<SuggestedRecipe | null>(null);
  const [completedRecipeSteps, setCompletedRecipeSteps] = useState<boolean[]>([]);

  const chatEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll chat to bottom
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages]);

  // Synchronize completed steps checklist when a new recipe is suggested
  useEffect(() => {
    if (suggestedRecipe) {
      setCompletedRecipeSteps(new Array(suggestedRecipe.steps.length).fill(false));
    }
  }, [suggestedRecipe]);

  // Quick preset clicks
  const selectPreset = (preset: DayPreset) => {
    setDaySchedule(preset.description);
  };

  // Pantry action handlers
  const handleAddPantryItem = (item: string) => {
    const trimmed = item.trim();
    if (trimmed && !pantry.some(p => p.toLowerCase() === trimmed.toLowerCase())) {
      setPantry(prev => [...prev, trimmed]);
    }
    setPantryInput("");
  };

  const handleRemovePantryItem = (itemToRemove: string) => {
    setPantry(prev => prev.filter(item => item !== itemToRemove));
  };

  const handleKeyPressPantry = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleAddPantryItem(pantryInput);
    }
  };

  // Preset items to easily add to pantry
  const QUICK_ADD_ITEMS = ["Chicken", "Rice", "Pasta", "Onions", "Tomatoes", "Milk", "Cheese", "Olive Oil", "Flour"];

  // API Call: Generate Day Meal Plan
  const handleGenerateDayPlan = async () => {
    setGeneratingPlan(true);
    try {
      const response = await fetch("/api/plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          dayDescription: daySchedule,
          dietaryPreference: dietary === "None" ? "" : dietary,
          budget: budgetCap,
          householdSize: householdSize
        })
      });

      if (!response.ok) {
        throw new Error("Failed to generate meal plan from server.");
      }

      const data = await response.json();
      setGeneratedPlan(data);
      // Automatically scroll to planning output
      const element = document.getElementById("meal-planner-outputs");
      if (element) {
        element.scrollIntoView({ behavior: "smooth" });
      }
    } catch (error) {
      console.error(error);
      alert("Oops! Could not generate the meal plan. Please check your connection or try again.");
    } finally {
      setGeneratingPlan(false);
    }
  };

  // API Call: Chat Pantry / Recipe Builder
  const handleSendChatMessage = async (customMessage?: string) => {
    const messageText = customMessage || chatInput;
    if (!messageText.trim()) return;

    // Add user message to chat list
    const userMsgId = `user-${Date.now()}`;
    const userMessageObj: ChatMessage = {
      id: userMsgId,
      sender: "user",
      text: messageText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setChatMessages(prev => [...prev, userMessageObj]);
    if (!customMessage) setChatInput("");
    setSendingChat(true);

    try {
      const response = await fetch("/api/chat-pantry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userMessage: messageText,
          currentIngredients: pantry
        })
      });

      if (!response.ok) {
        throw new Error("Chat assistant failed to respond.");
      }

      const data = await response.json();

      // Update pantry inventory based on AI analysis
      if (data.ingredientsToAdd && data.ingredientsToAdd.length > 0) {
        setPantry(prev => {
          const updated = [...prev];
          data.ingredientsToAdd.forEach((item: string) => {
            const trimmed = item.trim();
            if (trimmed && !updated.some(u => u.toLowerCase() === trimmed.toLowerCase())) {
              updated.push(trimmed);
            }
          });
          return updated;
        });
      }

      if (data.ingredientsToRemove && data.ingredientsToRemove.length > 0) {
        setPantry(prev => 
          prev.filter(item => !data.ingredientsToRemove.some((r: string) => r.toLowerCase() === item.toLowerCase()))
        );
      }

      // Add Chef's response to chat list
      const chefMsgId = `chef-${Date.now()}`;
      const chefMessageObj: ChatMessage = {
        id: chefMsgId,
        sender: "chef",
        text: data.reply,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        recipe: data.suggestedRecipe || undefined
      };

      setChatMessages(prev => [...prev, chefMessageObj]);

      // If a recipe is suggested, set it and switch tab to view it
      if (data.suggestedRecipe) {
        setSuggestedRecipe(data.suggestedRecipe);
        setActiveTab("recipe");
      }
    } catch (error) {
      console.error(error);
      setChatMessages(prev => [...prev, {
        id: `err-${Date.now()}`,
        sender: "chef",
        text: "I apologize, but my culinary servers ran into a small error. Let me try that again!",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }]);
    } finally {
      setSendingChat(false);
    }
  };

  // Helper: Request Recipe from Pantry directly
  const handleGenerateRecipeFromPantry = () => {
    if (pantry.length === 0) {
      alert("Please add some items to your pantry list first!");
      return;
    }
    const message = `Please suggest a delicious recipe that focuses heavily on my current pantry items: ${pantry.join(", ")}`;
    handleSendChatMessage(message);
  };

  return (
    <div className="min-h-screen bg-gray-50/50 font-sans text-gray-800 antialiased selection:bg-emerald-100">
      {/* Top Beautiful Navigation Header */}
      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-gray-100/80 px-4 sm:px-8 py-4">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          
          {/* Logo Brand */}
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-emerald-500 rounded-xl text-white shadow-xs shadow-emerald-500/20">
              <ChefHat className="w-6 h-6 stroke-[2]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-display font-black text-gray-900 text-xl tracking-tight">
                  Kitchen AI
                </span>
                <span className="bg-emerald-50 text-emerald-700 text-[10px] font-bold px-2 py-0.5 rounded-full border border-emerald-100 uppercase tracking-wider">
                  Chef Companion
                </span>
              </div>
              <p className="text-xs text-gray-500 font-medium">
                Pantry Inventory, Dynamic Meal Planner & AI Recipe Crafting
              </p>
            </div>
          </div>

          {/* Active Engine Telemetry Line */}
          <div className="flex items-center gap-2 bg-gray-50 border border-gray-100 px-3 py-1.5 rounded-full text-xs font-semibold text-gray-600">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>AI Cooking Engine Active</span>
          </div>

        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-8 py-8">
        
        {/* Interactive Main Split Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* ==================== LEFT COLUMN: SMART PANTRY & CHAT (Lg: 5/12) ==================== */}
          <div className="lg:col-span-5 space-y-6">
            
            {/* Panel: My Pantry Cabinet */}
            <div id="pantry-panel" className="bg-white rounded-2xl border border-gray-100 shadow-xs p-6 space-y-5">
              
              {/* Header */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 bg-emerald-50 rounded-lg text-emerald-600">
                    <Brain className="w-4.5 h-4.5" />
                  </div>
                  <div>
                    <h3 className="font-display font-bold text-gray-900 text-base leading-tight">
                      My Fridge & Pantry
                    </h3>
                    <p className="text-xs text-gray-400 font-medium">Click ingredients to remove</p>
                  </div>
                </div>

                <span className="px-2.5 py-1 bg-gray-100 text-gray-600 text-xs font-bold rounded-full">
                  {pantry.length} items
                </span>
              </div>

              {/* Tag Cabinet Area */}
              <div className="min-h-24 p-3.5 bg-gray-50/50 border border-gray-100 rounded-xl flex flex-wrap gap-2 items-start content-start">
                {pantry.length === 0 ? (
                  <div className="text-center w-full py-6 text-gray-400 text-xs font-medium space-y-1.5">
                    <p>Your pantry is empty!</p>
                    <p className="text-[10px]">Add ingredients below or tell the chatbot</p>
                  </div>
                ) : (
                  <AnimatePresence>
                    {pantry.map((item) => (
                      <motion.button
                        key={item}
                        initial={{ scale: 0.8, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.8, opacity: 0 }}
                        whileHover={{ scale: 1.05 }}
                        onClick={() => handleRemovePantryItem(item)}
                        className="group flex items-center gap-1.5 px-3 py-1.5 bg-white border border-gray-100 rounded-full text-xs font-semibold text-gray-700 shadow-2xs hover:border-red-200 hover:bg-red-50 hover:text-red-700 transition-all duration-200"
                      >
                        <span>{item}</span>
                        <Trash2 className="w-3 h-3 text-gray-400 group-hover:text-red-500 shrink-0" />
                      </motion.button>
                    ))}
                  </AnimatePresence>
                )}
              </div>

              {/* Form & Preset Row */}
              <div className="space-y-3.5">
                {/* Text Add Input */}
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={pantryInput}
                    onChange={(e) => setPantryInput(e.target.value)}
                    onKeyDown={handleKeyPressPantry}
                    placeholder="Add manual ingredient (e.g., Chicken)..."
                    className="flex-1 px-3.5 py-2 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all font-medium"
                  />
                  <button
                    onClick={() => handleAddPantryItem(pantryInput)}
                    className="p-2 bg-emerald-500 text-white rounded-xl hover:bg-emerald-600 transition-colors shrink-0"
                  >
                    <Plus className="w-5 h-5" />
                  </button>
                </div>

                {/* Quick Add Presets */}
                <div className="space-y-1.5">
                  <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Quick Suggestions</div>
                  <div className="flex flex-wrap gap-1.5">
                    {QUICK_ADD_ITEMS.map((item) => {
                      const exists = pantry.some(p => p.toLowerCase() === item.toLowerCase());
                      return (
                        <button
                          key={item}
                          disabled={exists}
                          onClick={() => handleAddPantryItem(item)}
                          className={`text-[11px] px-2.5 py-1 rounded-lg border font-semibold transition-all ${
                            exists 
                              ? "bg-gray-100 border-gray-100 text-gray-300 cursor-not-allowed" 
                              : "bg-white border-gray-200 text-gray-600 hover:border-emerald-300 hover:text-emerald-700 hover:bg-emerald-50/40"
                          }`}
                        >
                          + {item}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

            </div>

            {/* Panel: Chat Companion Chatbot */}
            <div id="chef-chatbot" className="bg-white rounded-2xl border border-gray-100 shadow-xs p-6 flex flex-col h-[480px]">
              {/* Chatbot Header */}
              <div className="flex items-center gap-3 border-b border-gray-100 pb-4 shrink-0">
                <div className="relative">
                  <div className="p-2.5 bg-emerald-500 text-white rounded-xl">
                    <ChefHat className="w-5 h-5" />
                  </div>
                  <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 border-2 border-white rounded-full" />
                </div>
                <div>
                  <h3 className="font-display font-bold text-gray-900 text-base leading-tight">
                    Chat with Head Chef AI
                  </h3>
                  <p className="text-xs text-gray-400 font-medium">Ask for recipes, advise, or list items</p>
                </div>
              </div>

              {/* Messages Content */}
              <div className="flex-1 overflow-y-auto py-4 space-y-4 pr-1 scrollbar-thin">
                {chatMessages.map((msg) => (
                  <div 
                    key={msg.id} 
                    className={`flex flex-col ${msg.sender === "user" ? "items-end" : "items-start"}`}
                  >
                    <div className={`max-w-[85%] rounded-2xl p-3.5 text-sm leading-relaxed ${
                      msg.sender === "user"
                        ? "bg-gray-800 text-white rounded-br-none"
                        : "bg-emerald-50/50 border border-emerald-100 text-gray-800 rounded-bl-none"
                    }`}>
                      <p className="whitespace-pre-line font-medium">{msg.text}</p>

                      {/* Embed Recipe card in Chef response if available */}
                      {msg.recipe && (
                        <div className="mt-4 bg-white rounded-xl border border-emerald-100 p-3 space-y-2.5 shadow-sm text-gray-800">
                          <div className="flex items-center gap-1 text-[10px] text-emerald-700 uppercase tracking-wider font-extrabold font-display">
                            <Sparkles className="w-3 h-3" />
                            Gourmet recipe unlocked!
                          </div>
                          <div className="font-display font-bold text-gray-900 leading-tight">
                            {msg.recipe.title}
                          </div>
                          <div className="flex items-center gap-3 text-[11px] text-gray-500 font-semibold">
                            <span className="flex items-center gap-0.5">
                              <Clock className="w-3 h-3" /> {msg.recipe.prepTime}
                            </span>
                            <span className="flex items-center gap-0.5">
                              <DollarSign className="w-3 h-3" /> ${msg.recipe.estimatedCost.toFixed(2)}
                            </span>
                          </div>
                          <button
                            onClick={() => {
                              if (msg.recipe) {
                                setSuggestedRecipe(msg.recipe);
                                setActiveTab("recipe");
                              }
                            }}
                            className="w-full py-1.5 text-center bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg text-xs font-bold transition-colors flex items-center justify-center gap-1"
                          >
                            <span>Open Step-by-Step Cooking Guide</span>
                            <ChevronRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </div>
                    <span className="text-[10px] text-gray-400 mt-1 font-semibold px-1">
                      {msg.timestamp}
                    </span>
                  </div>
                ))}
                
                {sendingChat && (
                  <div className="flex items-center gap-2 text-xs text-gray-400 font-semibold italic bg-gray-50 p-3 rounded-xl border border-gray-100 max-w-[70%]">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-bounce" />
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-bounce delay-75" />
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-bounce delay-150" />
                    <span>Chef is writing down recipes...</span>
                  </div>
                )}
                <div ref={chatEndRef} />
              </div>

              {/* Quick Chat suggestions */}
              <div className="shrink-0 flex gap-1.5 overflow-x-auto py-2 border-t border-gray-100 no-scrollbar">
                <button 
                  onClick={() => handleSendChatMessage("What gourmet dinner can I make with my ingredients?")}
                  className="shrink-0 text-[11px] px-2.5 py-1 rounded-full border border-gray-200 text-gray-600 hover:border-emerald-300 hover:bg-emerald-50/30 font-semibold"
                >
                  💡 Dinner recipe?
                </button>
                <button 
                  onClick={() => handleSendChatMessage("Give me a quick 10-minute breakfast idea using Eggs")}
                  className="shrink-0 text-[11px] px-2.5 py-1 rounded-full border border-gray-200 text-gray-600 hover:border-emerald-300 hover:bg-emerald-50/30 font-semibold"
                >
                  🍳 10-min breakfast
                </button>
                <button 
                  onClick={() => handleSendChatMessage("I just bought some Chicken and Rice, add them")}
                  className="shrink-0 text-[11px] px-2.5 py-1 rounded-full border border-gray-200 text-gray-600 hover:border-emerald-300 hover:bg-emerald-50/30 font-semibold"
                >
                  🛒 Add ingredients via text
                </button>
              </div>

              {/* Chat Send Form */}
              <div className="shrink-0 flex gap-2 pt-2 border-t border-gray-100">
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSendChatMessage()}
                  placeholder="Tell Chef 'Suggest a meal using spinach'..."
                  className="flex-1 px-3.5 py-2 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all font-medium"
                />
                <button
                  onClick={() => handleSendChatMessage()}
                  disabled={!chatInput.trim() || sendingChat}
                  className="p-2.5 bg-emerald-500 text-white rounded-xl hover:bg-emerald-600 transition-colors disabled:bg-gray-100 disabled:text-gray-300 shrink-0"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>

            </div>

          </div>

          {/* ==================== RIGHT COLUMN: DYNAMIC STAGE (Lg: 7/12) ==================== */}
          <div className="lg:col-span-7 space-y-6">
            
            {/* Elegant Tab Headers */}
            <div className="bg-white p-1.5 rounded-2xl border border-gray-100 shadow-2xs flex gap-1">
              <button
                onClick={() => setActiveTab("planner")}
                className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-bold transition-all ${
                  activeTab === "planner"
                    ? "bg-emerald-500 text-white shadow-xs"
                    : "text-gray-500 hover:text-gray-800 hover:bg-gray-50"
                }`}
              >
                <Calendar className="w-4 h-4" />
                <span>Daily 3-Meal Planner</span>
              </button>
              <button
                onClick={() => setActiveTab("recipe")}
                className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-bold transition-all ${
                  activeTab === "recipe"
                    ? "bg-emerald-500 text-white shadow-xs"
                    : "text-gray-500 hover:text-gray-800 hover:bg-gray-50"
                }`}
              >
                <BookOpen className="w-4 h-4" />
                <span>Smart Recipe Builder</span>
              </button>
            </div>

            {/* TAB 1 CONTENT: DUAL MEAL PLANNER & COOKING TO-DO */}
            {activeTab === "planner" && (
              <div className="space-y-6">
                
                {/* Form: Planning Inputs */}
                <div className="bg-white rounded-2xl border border-gray-100 shadow-xs p-6 space-y-6">
                  
                  <div className="flex items-center gap-2.5">
                    <div className="p-2.5 bg-emerald-50 text-emerald-600 rounded-xl">
                      <Sparkles className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-display font-bold text-gray-900 text-base leading-tight">
                        Generate Daily Meal Plan & Cooking Checklists
                      </h3>
                      <p className="text-xs text-gray-500 font-medium">AI creates healthy, budget-checked meals based on your day</p>
                    </div>
                  </div>

                  {/* Day presets */}
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block">
                      Choose Schedule Day-Preset (Optional)
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {DAY_PRESETS.map((preset) => (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() => selectPreset(preset)}
                          className="p-2.5 rounded-xl border border-gray-100 bg-gray-50/30 hover:bg-gray-50 text-left transition-all duration-200 hover:border-emerald-200"
                        >
                          <div className="text-xs font-extrabold text-gray-900 flex items-center gap-1.5">
                            <span>{preset.label}</span>
                          </div>
                          <p className="text-[10px] text-gray-400 mt-1 line-clamp-1 font-semibold">{preset.description}</p>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Day description text area */}
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block">
                      Describe your day, schedule, or preferences for today
                    </label>
                    <textarea
                      value={daySchedule}
                      onChange={(e) => setDaySchedule(e.target.value)}
                      rows={2}
                      placeholder="e.g., Busy workday with 6 meetings, need quick 15-minute healthy meals with minimal pans..."
                      className="w-full px-3.5 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all font-medium leading-relaxed"
                    />
                  </div>

                  {/* Settings grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {/* Dietary */}
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                        Dietary Preference
                      </label>
                      <select
                        value={dietary}
                        onChange={(e) => setDietary(e.target.value)}
                        className="w-full px-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all font-semibold text-gray-700"
                      >
                        <option value="None">No Dietary Restrictions</option>
                        <option value="Vegetarian">Vegetarian</option>
                        <option value="Vegan">Vegan</option>
                        <option value="Gluten-Free">Gluten-Free</option>
                        <option value="Keto">Keto / Low Carb</option>
                      </select>
                    </div>

                    {/* Household size */}
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                        Household Size
                      </label>
                      <select
                        value={householdSize}
                        onChange={(e) => setHouseholdSize(Number(e.target.value))}
                        className="w-full px-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all font-semibold text-gray-700"
                      >
                        <option value={1}>1 person</option>
                        <option value={2}>2 people</option>
                        <option value={3}>3 people</option>
                        <option value={4}>4 people</option>
                        <option value={5}>5 people</option>
                      </select>
                    </div>

                    {/* Budget Cap */}
                    <div className="space-y-1.5">
                      <div className="flex justify-between items-center">
                        <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                          Budget Limit
                        </label>
                        <span className="text-xs font-bold text-emerald-600 font-mono">${budgetCap} max</span>
                      </div>
                      <input
                        type="range"
                        min={10}
                        max={100}
                        step={5}
                        value={budgetCap}
                        onChange={(e) => setBudgetCap(Number(e.target.value))}
                        className="w-full h-1.5 bg-gray-100 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                      />
                    </div>
                  </div>

                  {/* Trigger Button */}
                  <button
                    onClick={handleGenerateDayPlan}
                    disabled={generatingPlan || !daySchedule.trim()}
                    className="w-full py-3.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-sm font-bold transition-all flex items-center justify-center gap-2 shadow-sm disabled:bg-gray-100 disabled:text-gray-300"
                  >
                    {generatingPlan ? (
                      <>
                        <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin shrink-0" />
                        <span>Analyzing schedule & drafting kitchen to-do...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-4.5 h-4.5" />
                        <span>Generate 3-Meal Cooking Schedule</span>
                      </>
                    )}
                  </button>

                </div>

                {/* Outputs section */}
                <div id="meal-planner-outputs" className="space-y-6">
                  {generatedPlan && (
                    <>
                      {/* Active Meals list */}
                      <div className="space-y-4">
                        <div className="flex items-center gap-2">
                          <span className="px-2.5 py-1 bg-emerald-500 text-white text-[10px] font-bold uppercase tracking-wider rounded-md">
                            Daily Cooking To-Do
                          </span>
                          <h3 className="font-display font-bold text-gray-900 text-lg leading-tight">
                            Personalized Meal Schedule
                          </h3>
                        </div>
                        <p className="text-xs text-gray-500 font-medium">Click each meal block below to view ingredients and check off your step-by-step cooking to-do steps!</p>

                        <div className="space-y-4">
                          {generatedPlan.meals.map((meal) => (
                            <MealPlanCard 
                              key={meal.type} 
                              meal={meal} 
                              householdSize={householdSize} 
                            />
                          ))}
                        </div>
                      </div>

                      {/* Budget Feasibility */}
                      <BudgetAnalyzer 
                        feasibility={generatedPlan.budgetFeasibility} 
                        targetBudget={budgetCap}
                        householdSize={householdSize}
                      />

                      {/* Grocery List */}
                      <GroceryList items={generatedPlan.groceryList} />

                      {/* Substitutions */}
                      <SubstitutionsList substitutions={generatedPlan.substitutions} />
                    </>
                  )}
                </div>

              </div>
            )}

            {/* TAB 2 CONTENT: SMART RECIPE BUILDER FROM PANTRY */}
            {activeTab === "recipe" && (
              <div className="space-y-6">
                
                {/* Intro banner */}
                <div className="bg-gradient-to-br from-emerald-500 to-teal-600 text-white p-6 rounded-2xl shadow-xs space-y-4 relative overflow-hidden">
                  <div className="absolute right-0 top-0 translate-x-4 -translate-y-4 text-white/5 pointer-events-none">
                    <ChefHat className="w-56 h-56" />
                  </div>

                  <div className="space-y-1 relative">
                    <span className="text-[10px] uppercase font-bold tracking-widest text-emerald-100">Leftover Optimization</span>
                    <h3 className="font-display font-black text-xl sm:text-2xl leading-tight">
                      Pantry-to-Gourmet Maker
                    </h3>
                    <p className="text-xs text-emerald-100 font-semibold leading-relaxed max-w-md">
                      Have miscellaneous ingredients in your fridge? Add them to your Pantry on the left and craft a delicious culinary masterpiece!
                    </p>
                  </div>

                  <div className="pt-2 flex flex-wrap gap-3 relative">
                    <button
                      onClick={handleGenerateRecipeFromPantry}
                      disabled={sendingChat || pantry.length === 0}
                      className="px-4 py-2.5 bg-white text-emerald-800 rounded-xl text-xs font-extrabold shadow-sm hover:bg-emerald-50 transition-colors flex items-center gap-1.5 disabled:opacity-50"
                    >
                      <Brain className="w-4 h-4 text-emerald-600" />
                      <span>Craft Recipe from My Pantry</span>
                    </button>
                    
                    <button
                      onClick={() => handleSendChatMessage("Surprise me with a quick pantry snack!")}
                      disabled={sendingChat}
                      className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 border border-emerald-400 text-white rounded-xl text-xs font-bold transition-all flex items-center gap-1.5"
                    >
                      <Shuffle className="w-4 h-4 text-emerald-200" />
                      <span>Surprise Snack</span>
                    </button>
                  </div>
                </div>

                {/* Main Recipe Output Block */}
                <div className="bg-white rounded-2xl border border-gray-100 shadow-xs overflow-hidden">
                  
                  {suggestedRecipe ? (
                    <div className="divide-y divide-gray-100">
                      
                      {/* Recipe Header */}
                      <div className="p-6 bg-gray-50/50 space-y-4">
                        <div className="flex items-center gap-2">
                          <span className="px-2.5 py-0.5 bg-sky-50 text-sky-800 border border-sky-100 text-[10px] font-bold uppercase tracking-wider rounded-md">
                            Active Customized Recipe
                          </span>
                        </div>

                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                          <div>
                            <h2 className="font-display font-black text-gray-900 text-xl sm:text-2xl leading-tight">
                              {suggestedRecipe.title}
                            </h2>
                            <div className="flex items-center gap-4 mt-2 text-xs text-gray-500 font-semibold">
                              <span className="flex items-center gap-1">
                                <Clock className="w-3.5 h-3.5 text-gray-400" />
                                {suggestedRecipe.prepTime}
                              </span>
                              <span className="flex items-center gap-1">
                                <DollarSign className="w-3.5 h-3.5 text-gray-400 -mr-0.5" />
                                ${suggestedRecipe.estimatedCost.toFixed(2)} estimated cost
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Recipe Ingredients List */}
                      <div className="p-6 space-y-3.5">
                        <h4 className="font-display font-semibold text-xs text-gray-400 tracking-wider uppercase">
                          Ingredients checklist
                        </h4>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          {suggestedRecipe.ingredientsList.map((item, index) => (
                            <div key={index} className="flex items-start gap-2.5 p-2 bg-gray-50/50 border border-gray-100 rounded-lg text-sm font-medium text-gray-700">
                              <span className="w-1.5 h-1.5 rounded-full bg-sky-500 mt-2 shrink-0" />
                              <span>{item}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Recipe Cooking Steps */}
                      <div className="p-6 space-y-3.5">
                        <div className="flex justify-between items-center">
                          <h4 className="font-display font-semibold text-xs text-gray-400 tracking-wider uppercase">
                            Step-by-Step Cooking Guide
                          </h4>
                          <span className="text-xs text-emerald-600 font-semibold">
                            {completedRecipeSteps.filter(Boolean).length} of {suggestedRecipe.steps.length} cooked
                          </span>
                        </div>

                        <div className="space-y-2.5">
                          {suggestedRecipe.steps.map((step, idx) => (
                            <div 
                              key={idx}
                              onClick={() => {
                                const copy = [...completedRecipeSteps];
                                copy[idx] = !copy[idx];
                                setCompletedRecipeSteps(copy);
                              }}
                              className={`group flex items-start gap-3.5 p-3.5 rounded-xl border transition-all duration-200 cursor-pointer ${
                                completedRecipeSteps[idx] 
                                  ? "bg-emerald-50/20 border-emerald-100 text-gray-400" 
                                  : "bg-white border-gray-100 text-gray-700 hover:border-gray-200 hover:bg-gray-50/10"
                              }`}
                            >
                              <div className={`mt-0.5 w-5.5 h-5.5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                                completedRecipeSteps[idx] 
                                  ? "bg-emerald-500 border-emerald-500 text-white" 
                                  : "border-gray-300 group-hover:border-emerald-500 bg-white"
                              }`}>
                                {completedRecipeSteps[idx] && <CheckCircle2 className="w-4 h-4 text-white" />}
                              </div>
                              <div className="space-y-0.5">
                                <div className={`text-[10px] font-bold uppercase tracking-wider ${completedRecipeSteps[idx] ? "text-gray-400" : "text-sky-600"}`}>
                                  Step {idx + 1}
                                </div>
                                <p className={`text-sm leading-relaxed ${completedRecipeSteps[idx] ? "line-through text-gray-400 font-normal" : "font-semibold text-gray-700"}`}>
                                  {step}
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Recipe Substitution Tips */}
                      <div className="p-6 bg-sky-50/20 space-y-3">
                        <h4 className="font-display font-semibold text-xs text-sky-700 tracking-wider uppercase">
                          Chef's Culinary Alternative
                        </h4>
                        <p className="text-xs text-gray-700 leading-relaxed font-semibold bg-white p-4 rounded-xl border border-sky-100">
                          💡 {suggestedRecipe.substitutionTip}
                        </p>
                      </div>

                    </div>
                  ) : (
                    <div className="p-12 text-center text-gray-400 space-y-4">
                      <div className="w-16 h-16 bg-gray-100 text-gray-400 rounded-full flex items-center justify-center mx-auto">
                        <BookOpen className="w-8 h-8 stroke-[1.5]" />
                      </div>
                      <div className="space-y-1">
                        <h3 className="font-display font-bold text-gray-900 text-base">No active recipe yet</h3>
                        <p className="text-xs text-gray-400 font-medium max-w-xs mx-auto">
                          Click "Craft Recipe from My Pantry" above or ask the Head Chef Chatbot to suggest something tasty!
                        </p>
                      </div>
                    </div>
                  )}

                </div>

              </div>
            )}

          </div>

        </div>

      </main>

      {/* Humble aesthetic footer */}
      <footer className="border-t border-gray-100 bg-white py-8 mt-12 text-center text-xs text-gray-400 font-semibold space-y-2">
        <p>Kitchen AI Chef Companion &copy; 2026. Powered by Google Gemini.</p>
        <p className="text-[10px] text-gray-300">All prices and times are intelligent models estimates.</p>
      </footer>
    </div>
  );
}
