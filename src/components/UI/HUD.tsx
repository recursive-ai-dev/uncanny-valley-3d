import { Progress } from "../../types/game";

interface HUDProps {
  progress: Progress;
  prompt: string | null;
  started: boolean;
  locked: boolean;
  onRestart?: () => void;
  performanceStats?: {
    fps: number;
    frameTime: number;
    collidersChecked: number;
    objectsCulled: number;
    memory: number;
  };
  showPerformance?: boolean;
}

export function HUD({ progress, prompt, started, locked, onRestart, performanceStats, showPerformance }: HUDProps) {
  return (
    <>
      {/* Vignette and gradient overlays */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_38%,rgba(0,0,0,0.42)_100%)]" />
      <div className="pointer-events-none absolute inset-0 animate-[pulse_8s_ease-in-out_infinite] bg-[linear-gradient(180deg,rgba(255,245,211,0.11),transparent_22%,rgba(15,20,14,0.28))]" />

      {/* Crosshair */}
      {started && (
        <div className="pointer-events-none absolute left-1/2 top-1/2 h-5 w-5 -translate-x-1/2 -translate-y-1/2">
          <div className="absolute left-1/2 top-0 h-full w-px -translate-x-1/2 bg-stone-100/70" />
          <div className="absolute left-0 top-1/2 h-px w-full -translate-y-1/2 bg-stone-100/70" />
        </div>
      )}

      {/* Top-left info panel */}
      <section className="pointer-events-none absolute left-5 top-5 max-w-sm space-y-3 sm:left-8 sm:top-8">
        <div className="text-xs uppercase tracking-[0.35em] text-stone-200/70">
          Overgrowth at Marrowby
        </div>
        <div className="text-sm leading-6 text-stone-100/85 drop-shadow">
          Find the village. Ask the silent villagers what happened. Read what they left behind.
        </div>
        <div className="flex flex-wrap gap-2 text-xs text-stone-200/80">
          <span className="bg-black/25 px-2.5 py-1 backdrop-blur-sm">WASD move</span>
          <span className="bg-black/25 px-2.5 py-1 backdrop-blur-sm">Mouse look</span>
          <span className="bg-black/25 px-2.5 py-1 backdrop-blur-sm">E interact</span>
          <span className="bg-black/25 px-2.5 py-1 backdrop-blur-sm">Shift run</span>
        </div>
        {onRestart && (
          <button
            onClick={onRestart}
            className="pointer-events-auto mt-2 text-xs uppercase tracking-[0.2em] text-stone-200/50 underline transition hover:text-stone-100"
          >
            Begin again
          </button>
        )}
      </section>

      {/* Top-right progress tracker */}
      <section className="pointer-events-none absolute right-5 top-5 w-56 text-right text-xs uppercase tracking-[0.22em] text-stone-200/75 sm:right-8 sm:top-8">
        <div>Villagers approached: {progress.villagers}/7</div>
        <div>Sign: {progress.signRead ? "read" : "unread"}</div>
        <div>Well: {progress.wellSeen ? "seen" : "unseen"}</div>
        <div>Door: {progress.doorFound ? "found" : "hidden"}</div>
        
        {/* Performance stats */}
        {showPerformance && performanceStats && (
          <div className="mt-2 bg-black/30 p-2 backdrop-blur-sm">
            <div>FPS: {performanceStats.fps}</div>
            <div>Frame: {performanceStats.frameTime}ms</div>
            <div>Colliders: {performanceStats.collidersChecked}</div>
            <div>Culled: {performanceStats.objectsCulled}</div>
            <div>Memory: {performanceStats.memory}MB</div>
          </div>
        )}
      </section>

      {/* Interaction prompt */}
      {prompt && started && locked && (
        <div className="pointer-events-none absolute bottom-32 left-1/2 -translate-x-1/2 bg-black/45 px-5 py-3 text-sm text-stone-100 shadow-2xl shadow-black/30 backdrop-blur-md">
          {prompt}
        </div>
      )}

    </>
  );
}
