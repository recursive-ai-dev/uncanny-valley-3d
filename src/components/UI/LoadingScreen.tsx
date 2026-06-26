import { useEffect, useState } from "react";

interface LoadingScreenProps {
  progress: number;
  status: string;
}

export function LoadingScreen({ progress, status }: LoadingScreenProps) {
  const [show, setShow] = useState(false);

  // Fade in animation
  useEffect(() => {
    const timer = setTimeout(() => setShow(true), 100);
    return () => clearTimeout(timer);
  }, []);

  const percentage = Math.round(progress * 100);

  return (
    <div className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#141913] transition-opacity duration-500 ${show ? "opacity-100" : "opacity-0"}`}>
      <div className="text-center">
        <div className="mb-8">
          <h2 className="text-3xl font-semibold text-stone-100 tracking-[-0.04em]">
            Overgrowth at Marrowby
          </h2>
          <p className="mt-2 text-stone-300/70 text-sm">
            Loading the field...
          </p>
        </div>

        {/* Progress bar */}
        <div className="w-64 h-2 bg-black/40 rounded-full overflow-hidden border border-stone-700/50">
          <div 
            className="h-full bg-stone-100/80 rounded-full transition-all duration-300 ease-out"
            style={{ width: `${percentage}%` }}
          />
        </div>

        {/* Percentage */}
        <div className="mt-4 text-stone-200/80 text-sm tracking-[0.2em]">
          {percentage}%
        </div>

        {/* Status text */}
        <div className="mt-4 text-stone-300/60 text-xs tracking-[0.15em] uppercase">
          {status}
        </div>

        {/* Loading dots animation */}
        <div className="mt-6 flex space-x-1">
          <div className="w-1 h-1 bg-stone-400/60 rounded-full animate-[bounce_1.4s_infinite_ease-in-out_0.0s]" />
          <div className="w-1 h-1 bg-stone-400/60 rounded-full animate-[bounce_1.4s_infinite_ease-in-out_0.2s]" />
          <div className="w-1 h-1 bg-stone-400/60 rounded-full animate-[bounce_1.4s_infinite_ease-in-out_0.4s]" />
        </div>
      </div>
    </div>
  );
}

export default LoadingScreen;
