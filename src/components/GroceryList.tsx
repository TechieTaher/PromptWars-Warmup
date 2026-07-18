import React, { useState, useEffect } from "react";
import { Check, ShoppingBag, Eye, EyeOff, RotateCcw } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { GroceryItem } from "../types";

interface GroceryListProps {
  items: { item: string; category: string; estimatedPrice: number }[];
}

export default function GroceryList({ items }: GroceryListProps) {
  const [groceryState, setGroceryState] = useState<GroceryItem[]>([]);
  const [hideCompleted, setHideCompleted] = useState(false);

  // Synchronize state when backend returns new grocery list
  useEffect(() => {
    const initialized = items.map((g, index) => ({
      id: `${g.item}-${index}`,
      item: g.item,
      category: g.category || "Other",
      estimatedPrice: g.estimatedPrice,
      completed: false,
    }));
    setGroceryState(initialized);
  }, [items]);

  const toggleItem = (id: string) => {
    setGroceryState((prev) =>
      prev.map((g) => (g.id === id ? { ...g, completed: !g.completed } : g))
    );
  };

  const resetChecked = () => {
    setGroceryState((prev) => prev.map((g) => ({ ...g, completed: false })));
  };

  // Group items by category
  const groupedCategories = groceryState.reduce((acc, curr) => {
    const cat = curr.category;
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(curr);
    return acc;
  }, {} as Record<string, GroceryItem[]>);

  const totalCount = groceryState.length;
  const completedCount = groceryState.filter((g) => g.completed).length;
  const progressPercent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  return (
    <div id="grocery-list-card" className="bg-white rounded-2xl border border-gray-100 shadow-xs p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-emerald-50 rounded-xl text-emerald-600">
            <ShoppingBag className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-display font-bold text-gray-900 text-lg leading-tight">
              Smart Grocery Checklist
            </h3>
            <p className="text-xs text-gray-500 font-medium">
              Checked items are estimated as part of your available supplies
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2 self-start sm:self-auto text-xs font-semibold">
          <button
            onClick={() => setHideCompleted(!hideCompleted)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors"
          >
            {hideCompleted ? (
              <>
                <Eye className="w-3.5 h-3.5" />
                Show Checked
              </>
            ) : (
              <>
                <EyeOff className="w-3.5 h-3.5" />
                Hide Checked
              </>
            )}
          </button>
          {completedCount > 0 && (
            <button
              onClick={resetChecked}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-red-100 text-red-600 hover:bg-red-50 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Progress Bar */}
      {totalCount > 0 && (
        <div className="bg-gray-50 p-4 rounded-xl border border-gray-100 space-y-1.5">
          <div className="flex justify-between text-xs font-semibold text-gray-600">
            <span>Ingredients Sourced</span>
            <span>{completedCount} of {totalCount} ({progressPercent}%)</span>
          </div>
          <div className="w-full h-2 bg-gray-200/70 rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-emerald-500 rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${progressPercent}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>
        </div>
      )}

      {/* Grid of Categories */}
      {totalCount === 0 ? (
        <div className="text-center py-10 text-gray-400">
          No groceries required for this plan.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {(Object.entries(groupedCategories) as [string, GroceryItem[]][]).map(([categoryName, itemsList]) => {
            // Filter items if hideCompleted is true
            const visibleItems = hideCompleted ? itemsList.filter((g) => !g.completed) : itemsList;

            if (visibleItems.length === 0) return null;

            return (
              <div key={categoryName} className="space-y-3">
                <h4 className="font-display font-semibold text-xs text-gray-400 tracking-wider uppercase">
                  {categoryName}
                </h4>
                <div className="space-y-1.5">
                  <AnimatePresence initial={false}>
                    {visibleItems.map((g) => (
                      <motion.div
                        key={g.id}
                        initial={{ opacity: 0, y: 5 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, height: 0 }}
                        className={`group flex items-center justify-between p-2.5 rounded-lg border text-sm transition-all cursor-pointer ${
                          g.completed
                            ? "bg-gray-50/70 border-gray-100 text-gray-400"
                            : "bg-white border-gray-100 text-gray-700 hover:border-gray-200"
                        }`}
                        onClick={() => toggleItem(g.id)}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 transition-colors ${
                            g.completed
                              ? "bg-emerald-500 border-emerald-500 text-white"
                              : "border-gray-300 group-hover:border-emerald-500 bg-white"
                          }`}>
                            {g.completed && <Check className="w-3 h-3 stroke-[3]" />}
                          </div>
                          <span className={`truncate ${g.completed ? "line-through text-gray-400 font-normal" : "font-medium text-gray-700"}`}>
                            {g.item}
                          </span>
                        </div>
                        <span className={`text-xs font-mono font-semibold shrink-0 px-1.5 py-0.5 rounded ${
                          g.completed 
                            ? "bg-gray-100 text-gray-400" 
                            : "bg-emerald-50 text-emerald-700"
                        }`}>
                          ${g.estimatedPrice.toFixed(2)}
                        </span>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
