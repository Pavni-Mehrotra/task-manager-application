import { Loader2 } from "lucide-react";

export default function LoadingSpinner({ className = "" }) {
  return (
    <div
      className={`flex items-center justify-center py-12 text-blue-600 ${className}`}
    >
      <Loader2 className="h-8 w-8 animate-spin" aria-hidden />
      <span className="sr-only">Loading</span>
    </div>
  );
}
