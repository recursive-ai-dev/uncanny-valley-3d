interface StartScreenProps {
  onStart: () => void;
}

export function StartScreen({ onStart }: StartScreenProps) {
  return (
    <section className="absolute inset-0 flex items-center justify-center bg-[radial-gradient(circle_at_50%_45%,rgba(65,78,48,0.65),rgba(4,6,4,0.96)_62%)] px-6">
      <div className="max-w-3xl text-center">
        <div className="mb-5 text-xs uppercase tracking-[0.6em] text-stone-300/65">
          A first person three.js game
        </div>
        <h1 className="text-5xl font-semibold tracking-[-0.06em] text-stone-100 sm:text-7xl">
          Overgrowth at Marrowby
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-lg leading-8 text-stone-200/80">
          You wake in a large overgrown field. Ahead, a village waits in complete daylight and complete
          silence. The villagers are there. They will look at you. They will not talk.
        </p>
        <button
          className="mt-10 border border-stone-100/50 bg-stone-100 px-7 py-4 text-sm font-semibold uppercase tracking-[0.28em] text-stone-950 transition hover:bg-transparent hover:text-stone-100"
          onClick={onStart}
          type="button"
        >
          Open your eyes
        </button>
        <p className="mt-5 text-sm text-stone-300/60">
          Head toward the roofs. Press E when the village lets you get close.
        </p>
      </div>
    </section>
  );
}
