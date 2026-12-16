// Pause button, one button per scene with its progress bar, and the line describing the scene on screen.
// `named` keeps the names on small screens too.
// `bars` is a ref holding an array; the film moves those elements directly.
export default function FilmControls({ scenes, active, paused, still, bars, onToggle, onJump, named = false }) {
  return (
    <>
      <div className="mt-4 flex items-stretch gap-2">
        {still ? null : (
          <button
            type="button"
            onClick={onToggle}
            aria-label={paused ? 'Play the demo' : 'Pause the demo'}
            className="flex h-11 w-11 flex-none items-center justify-center rounded-full border border-gray-300 bg-white text-black transition-[transform,border-color] duration-150 hover:border-black active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
          >
            {paused ? (
              <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
                <path d="M3 1.5v11L12.5 7z" fill="currentColor" />
              </svg>
            ) : (
              <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
                <path d="M3 1.5h3v11H3zM8 1.5h3v11H8z" fill="currentColor" />
              </svg>
            )}
          </button>
        )}
        <ol className="grid flex-1 gap-2" style={{ gridTemplateColumns: `repeat(${scenes.length}, minmax(0, 1fr))` }}>
          {scenes.map((scene, i) => (
            <li key={scene.title}>
              <button
                type="button"
                onClick={() => onJump(i)}
                aria-current={active === i ? 'step' : undefined}
                className={`group relative flex h-full min-h-11 w-full flex-col justify-center border-t-2 pt-2 text-left font-mono text-[11px] uppercase leading-tight tracking-widest transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black ${
                  active === i ? 'border-gray-300 text-black' : 'border-gray-300 text-gray-500 hover:text-black'
                }`}
              >
                <span
                  ref={(el) => {
                    bars.current[i] = el;
                  }}
                  aria-hidden="true"
                  className="absolute left-0 right-0 top-[-2px] h-0.5 origin-left bg-black"
                  style={{ transform: 'scaleX(0)' }}
                />
                <span>
                  {String(i + 1).padStart(2, '0')} <span className={named ? 'max-sm:block' : 'max-sm:sr-only'}>{scene.title}</span>
                </span>
              </button>
            </li>
          ))}
        </ol>
      </div>
      <p className="mt-3 min-h-[3em] text-sm leading-relaxed text-gray-600">
        <span className="font-semibold text-black sm:hidden" hidden={named}>{scenes[active].title}. </span>
        {scenes[active].line}
      </p>
    </>
  );
}
