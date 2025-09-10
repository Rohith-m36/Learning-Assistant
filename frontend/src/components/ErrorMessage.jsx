import React from "react";
import { AlertCircle, X } from "lucide-react";

export default function ErrorMessage({ message, onClose, className = "" }) {
  if (!message) return null;

  return (
    <div className={`bg-red-50 border border-red-200 rounded-xl p-4 flex items-start gap-3 ${className}`}>
      <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
      <div className="flex-1">
        <p className="text-red-700 text-sm">{message}</p>
      </div>
      {onClose && (
        <button
          onClick={onClose}
          className="text-red-400 hover:text-red-600 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}
