import React, { useState, useEffect } from "react";
import { Clock, DollarSign, Check, ChevronDown, ChevronUp } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Meal } from "../types";

interface MealPlanCardProps {
  meal: Meal;
  householdSize: number;
}

const MealPlanCard: React.FC<MealPlanCardProps> = ({ meal, householdSize }) => {
  const [isOpen, setIsOpen] = useState(true);
  const [completedSteps, setCompletedSteps] = useState<boolean[]>([]);

  // Initialize completed steps when meal changes
  useEffect(() => {
    setCompletedSteps(new Array(meal.cookingSteps.length).fill(false));
  }, [meal]);

  const toggleStep = (index: number) => {
    const updated = [...completedSteps];
    updated[index] = !updated[index];
    setCompletedSteps(updated);
  };

  const completedCount = completedSteps.filter(Boolean).length;
  const progressPercent = meal.cookingSteps.length > 0 
    ? Math.round((completedCount / meal.cookingSteps.length) * 100) 
    : 0;

  // Meal badge colors
  const getBadgeColor = () => {
    switch (meal.type) {
      case "Breakfast":
        return "bg-amber-100 text-amber-800 border-amber-200";
      case "Lunch":
        return "bg-sky-100 text-sky-800 border-sky-200";
      case "Dinner":
        return "bg-emerald-100 text-emerald-800 border-emerald-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  return (
    <div id={`meal-card-${meal.type.toLowerCase()}`} className="bg-white rounded-2xl border border-gray-100 shadow-xs overflow-hidden transition-all duration-300 hover:shadow-md">
      {/* Card Header */}
      <div 
        className="p-5 flex items-center justify-between cursor-pointer select-none border-b border-gray-50 bg-gray-50/50 hover:bg-gray-50"
        onClick={() => setIsOpen(!isOpen)}
      >
        <div className="flex items-center gap-3">
          <span className={`px-2.5 py-1 text-xs font-semibold rounded-full border ${getBadgeColor()}`}>
            {meal.type}
          </span>
          <div>
            <h3 className="font-display font-semibold text-gray-900 text-base sm:text-lg leading-tight">
              {meal.name}
            </h3>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-1 text-xs text-gray-500 font-medium">
              <span className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-gray-400" />
                {meal.prepTime}
              </span>
              <span className="flex items-center gap-1">
                <DollarSign className="w-3.5 h-3.5 text-gray-400 -mr-0.5" />
                {(meal.estimatedCost * (householdSize > 1 ? householdSize : 1)).toFixed(2)}
                <span className="text-[10px] text-gray-400">({meal.estimatedCost.toFixed(2)} ea)</span>
              </span>
              {completedCount > 0 && (
                <span className="text-emerald-600 font-semibold">
                  {completedCount}/{meal.cookingSteps.length} steps cooked
                </span>
              )}
            </div>
          </div>
        </div>
        <div className="text-gray-400 hover:text-gray-600">
          {isOpen ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
        </div>
      </div>

      {/* Card Body */}
      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: "easeInOut" }}
          >
            <div className="p-5 border-t border-gray-50 space-y-6">
              {/* Progress bar */}
              {meal.cookingSteps.length > 0 && (
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs font-semibold text-gray-500">
                    <span>Cooking Progress</span>
                    <span>{progressPercent}%</span>
                  </div>
                  <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                    <motion.div 
                      className="h-full bg-emerald-500 rounded-full"
                      initial={{ width: 0 }}
                      animate={{ width: `${progressPercent}%` }}
                      transition={{ duration: 0.3 }}
                    />
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
                {/* Ingredients Column */}
                <div className="md:col-span-2 space-y-3">
                  <h4 className="font-display font-semibold text-xs text-gray-400 tracking-wider uppercase">
                    Ingredients
                  </h4>
                  <ul className="space-y-2 bg-gray-50/40 p-4 rounded-xl border border-gray-100">
                    {meal.ingredientsNeeded.map((ingredient, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-gray-700 font-medium">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 shrink-0" />
                        <span>{ingredient}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Cooking To-Do Steps Column */}
                <div className="md:col-span-3 space-y-3">
                  <h4 className="font-display font-semibold text-xs text-gray-400 tracking-wider uppercase">
                    Cooking To-Do List (Steps)
                  </h4>
                  <div className="space-y-2">
                    {meal.cookingSteps.map((step, idx) => (
                      <div 
                        key={idx}
                        className={`group flex items-start gap-3 p-3 rounded-xl border transition-all duration-200 cursor-pointer ${
                          completedSteps[idx] 
                            ? "bg-emerald-50/30 border-emerald-100 text-gray-400" 
                            : "bg-white border-gray-100 text-gray-700 hover:border-gray-200 hover:bg-gray-50/20"
                        }`}
                        onClick={() => toggleStep(idx)}
                      >
                        <div className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                          completedSteps[idx] 
                            ? "bg-emerald-500 border-emerald-500 text-white" 
                            : "border-gray-300 group-hover:border-emerald-500 bg-white"
                        }`}>
                          {completedSteps[idx] && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                        </div>
                        <span className={`text-sm leading-relaxed ${completedSteps[idx] ? "line-through text-gray-400 font-normal" : "font-medium"}`}>
                          {step}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default MealPlanCard;
