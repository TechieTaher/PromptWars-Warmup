import { HelpCircle, ArrowRightLeft } from "lucide-react";
import { Substitution } from "../types";

interface SubstitutionsListProps {
  substitutions: Substitution[];
}

export default function SubstitutionsList({ substitutions }: SubstitutionsListProps) {
  return (
    <div id="substitutions-card" className="bg-white rounded-2xl border border-gray-100 shadow-xs p-6 space-y-4">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="p-2.5 bg-sky-50 rounded-xl text-sky-600">
          <ArrowRightLeft className="w-5 h-5" />
        </div>
        <div>
          <h3 className="font-display font-bold text-gray-900 text-lg leading-tight">
            Smart Substitutions Corner
          </h3>
          <p className="text-xs text-gray-500 font-medium">
            Intelligent swaps to fit your budget, diet, or pantry leftovers
          </p>
        </div>
      </div>

      {/* List */}
      {substitutions.length === 0 ? (
        <div className="text-center py-6 text-gray-400 text-sm">
          No ingredient substitutions recommended for this plan.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {substitutions.map((sub, idx) => (
            <div 
              key={idx} 
              className="p-4 rounded-xl border border-sky-100/70 bg-gradient-to-br from-white to-sky-50/20 shadow-xs hover:border-sky-200 transition-all duration-200 space-y-2.5"
            >
              <div className="flex justify-between items-start gap-2">
                <span className="text-[10px] uppercase tracking-wider font-extrabold text-sky-600 font-display bg-sky-50 px-2 py-0.5 rounded-md">
                  Alternative Swap
                </span>
                <HelpCircle className="w-3.5 h-3.5 text-sky-400 shrink-0" />
              </div>
              
              <div className="space-y-1">
                <div className="text-xs font-medium text-gray-500">Instead of:</div>
                <div className="text-sm font-bold text-gray-800 line-through decoration-red-300">
                  {sub.original}
                </div>
              </div>

              <div className="space-y-1 pt-1 border-t border-dashed border-sky-100">
                <div className="text-xs font-medium text-gray-500">Use:</div>
                <div className="text-sm font-bold text-emerald-700">
                  {sub.substitutedWith}
                </div>
              </div>

              <p className="text-xs text-gray-600 leading-normal font-medium pt-1">
                {sub.reason}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
