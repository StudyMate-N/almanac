type RailControlsProps = {
  label: string;
  previous: string;
  next: string;
  strip: string;
  paused: boolean;
  onNavigate: (direction: -1 | 1) => void;
  onToggle: () => void;
};

export function RailControls({ label, previous, next, strip, paused, onNavigate, onToggle }: RailControlsProps) {
  return (
    <div className="sch-rail-controls" role="group" aria-label={label}>
      <button type="button" aria-label={previous} onClick={() => onNavigate(-1)}>
        <span className="sch-rail-chevron sch-rail-chevron-prev" aria-hidden="true" />
      </button>
      <button type="button" className="sch-rail-toggle" aria-label={`${paused ? "Play" : "Pause"} ${strip}`} onClick={onToggle}>
        <span className={paused ? "sch-rail-play" : "sch-rail-pause"} aria-hidden="true" />
      </button>
      <button type="button" aria-label={next} onClick={() => onNavigate(1)}>
        <span className="sch-rail-chevron" aria-hidden="true" />
      </button>
    </div>
  );
}
