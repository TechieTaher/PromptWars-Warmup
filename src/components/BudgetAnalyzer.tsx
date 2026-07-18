import { Wallet, CheckCircle, AlertTriangle, HelpCircle } from "lucide-react";
import { motion } from "motion/react";
import { BudgetFeasibility } from "../types";

interface BudgetAnalyzerProps {
  feasibility: BudgetFeasibility;
  targetBudget: number;
  householdSize: number;
}

export default function BudgetAnalyzer({ feasibility, targetBudget, householdSize }: BudgetAnalyzerProps) {
  // Safe calculation of utilization percentage
  const totalCost = feasibility.totalCost;
  const utilizationPercent = targetBudget > 0 
    ? Math.min(Math.round((totalCost / targetBudget) * 100), 100) 
    : 0;

  const isOverBudget = totalCost > targetBudget;

  const getStatusConfig = () => {
    const statusLower = (feasibility.status || "").toLowerCase();
    if (isOverBudget || statusLower.includes("over")) {
      return {
        color: "text-rose-700 bg-rose-50 border-rose-200",
        icon: <AlertTriangle className="w-4 h-4 text-rose-600" />,
        label: "Over Target Budget",
        barColor: "bg-rose-500",
      };
    } else if (statusLower.includes("highly feasible") || statusLower.includes("excellent")) {
      return {
        color: "text-emerald-700 bg-emerald-50 border-emerald-200",
        icon: <CheckCircle className="w-4 h-4 text-emerald-600" />,
        label: "Highly Feasible & Smart",
        barColor: "bg-emerald-500",
      };
    } else {
      return {
        color: "text-amber-700 bg-amber-50 border-amber-200",
        icon: <HelpCircle className="w-4 h-4 text-amber-600" />,
        label: "Within Budget Limit",
        barColor: "bg-amber-500",
      };
    }
  };

  const statusConfig = getStatusConfig();

  return (
    <div id="budget-analyzer-card" className="bg-white rounded-2xl border border-gray-100 shadow-xs p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-rose-50 rounded-xl text-rose-600">
            <Wallet className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-display font-bold text-gray-900 text-lg leading-tight">
              Budget Feasibility Logic
            </h3>
            <p className="text-xs text-gray-500 font-medium">
              Dynamic cost optimization for {householdSize} person(s)
            </p>
          </div>
        </div>

        {/* Status Badge */}
        <span className={`px-3 py-1 rounded-full text-xs font-bold border flex items-center gap-1.5 ${statusConfig.color}`}>
          {statusConfig.icon}
          {statusConfig.label}
        </span>
      </div>

      {/* Stats and Dial */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
        {/* Left Column: Direct Figures */}
        <div className="space-y-4 md:col-span-1">
          <div className="p-4 bg-gray-50 rounded-xl border border-gray-100 flex justify-between items-center">
            <div>
              <div className="text-[10px] uppercase font-bold text-gray-400">Total Grocery Cost</div>
              <div className="text-2xl font-mono font-extrabold text-gray-900 mt-0.5">
                ${totalCost.toFixed(2)}
              </div>
            </div>
            <div className="text-right">
              <div className="text-[10px] uppercase font-bold text-gray-400">Target Cap</div>
              <div className="text-sm font-mono font-bold text-gray-500 mt-1">
                ${targetBudget.toFixed(2)}
              </div>
            </div>
          </div>

          <div className="p-4 bg-gray-50 rounded-xl border border-gray-100">
            <div className="text-[10px] uppercase font-bold text-gray-400">Cost Per Person</div>
            <div className="text-lg font-mono font-bold text-emerald-700 mt-0.5">
              ${(totalCost / householdSize).toFixed(2)}
            </div>
            <div className="text-[10px] text-gray-500 font-semibold mt-1">
              For 3 whole meals (Breakfast, Lunch & Dinner)
            </div>
          </div>
        </div>

        {/* Center Column: Budget Dial / Bar */}
        <div className="space-y-3 md:col-span-2">
          <div className="flex justify-between text-xs font-bold text-gray-600">
            <span>Budget Cap Utilization</span>
            <span className={isOverBudget ? "text-rose-600" : "text-emerald-600"}>
              {utilizationPercent}% of target spent
            </span>
          </div>
          <div className="w-full h-4 bg-gray-100 rounded-full overflow-hidden border border-gray-200/50 relative">
            <motion.div
              className={`h-full ${statusConfig.barColor} rounded-full`}
              initial={{ width: 0 }}
              animate={{ width: `${utilizationPercent}%` }}
              transition={{ duration: 0.4, ease: "easeOut" }}
            />
            {/* 100% threshold marker */}
            <div className="absolute top-0 right-0 bottom-0 w-0.5 bg-red-400/40" />
          </div>

          {/* Analysis text */}
          <p className="text-sm text-gray-600 leading-relaxed font-medium bg-gray-50/50 p-4 rounded-xl border border-gray-100">
            {feasibility.analysis}
          </p>
        </div>
      </div>

      {/* Savings & Food Optimization Tips */}
      <div className="space-y-3 pt-2 border-t border-gray-100">
        <h4 className="font-display font-semibold text-xs text-gray-400 tracking-wider uppercase">
          Culinary Leftover & Savings Tips
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {feasibility.savingTips.map((tip, idx) => (
            <div 
              key={idx} 
              className="p-3 bg-emerald-50/20 border border-emerald-100/30 rounded-xl text-xs text-gray-700 font-medium leading-relaxed"
            >
              <div className="text-emerald-700 font-bold mb-1">Tip #{idx + 1}</div>
              {tip}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
