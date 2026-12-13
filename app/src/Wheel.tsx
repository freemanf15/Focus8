import type { Board } from "./domain";

const urgencyColors = [
  { score: 6, light: "#a54c1f", dark: "#733514" },
  { score: 7, light: "#a74022", dark: "#762c19" },
  { score: 8, light: "#9d3328", dark: "#6a241f" },
  { score: 9, light: "#8e2730", dark: "#5d1b23" },
  { score: 10, light: "#701d2b", dark: "#3d101a" },
];
export function Wheel({
  board,
  selected,
  onSelect,
}: {
  board: Board;
  selected: number | null;
  onSelect: (slot: number) => void;
}) {
  return (
    <svg
      className="wheel"
      viewBox="0 0 400 400"
      role="group"
      aria-label="Eight concern positions. Use the concern list below to edit."
    >
      <defs>
        {urgencyColors.map(({ score, light, dark }) => (
          <linearGradient
            key={score}
            id={`urgency-${score}`}
            x1="0"
            y1="0"
            x2="1"
            y2="1"
          >
            <stop stopColor={light} />
            <stop offset="1" stopColor={dark} />
          </linearGradient>
        ))}
        <linearGradient id="gunmetal" x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#3a3e44" />
          <stop offset=".38" stopColor="#1e2126" />
          <stop offset="1" stopColor="#101215" />
        </linearGradient>
        <linearGradient id="gunmetal-alt" x1="1" y1="0" x2="0" y2="1">
          <stop stopColor="#34383e" />
          <stop offset=".48" stopColor="#191c21" />
          <stop offset="1" stopColor="#272b30" />
        </linearGradient>
        <linearGradient id="gunmetal-hover" x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#505157" />
          <stop offset=".45" stopColor="#323439" />
          <stop offset="1" stopColor="#242528" />
        </linearGradient>
        <linearGradient id="gold-satin" x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#ad8846" />
          <stop offset=".45" stopColor="#f0d18c" />
          <stop offset="1" stopColor="#b08c4a" />
        </linearGradient>
      </defs>
      {board.map((concern, i) => {
        const start = ((i * 45 - 90) * Math.PI) / 180;
        const end = start + Math.PI / 4;
        const mid = start + Math.PI / 8;
        const point = (radius: number, angle: number) =>
          `${200 + radius * Math.cos(angle)},${200 + radius * Math.sin(angle)}`;
        return (
          <g
            key={i}
            className={`wedge ${selected === i ? "selected" : ""} ${concern ? "occupied" : ""} ${concern && concern.score >= 6 ? `high-urgency urgency-${concern.score}` : ""}`}
            onClick={() => onSelect(i)}
            aria-hidden="true"
          >
            <title>
              {concern
                ? `Concern ${i + 1}: ${concern.text}. Urgency ${concern.score} of 10.`
                : `Position ${i + 1}: empty`}
            </title>
            <path
              d={`M ${point(68, start)} L ${point(190, start)} A 190 190 0 0 1 ${point(190, end)} L ${point(68, end)} A 68 68 0 0 0 ${point(68, start)}`}
            />
            <text
              x={200 + 130 * Math.cos(mid)}
              y={200 + 130 * Math.sin(mid) - 4}
              className="wedge-number"
            >
              {i + 1}
            </text>
            <text
              x={200 + 130 * Math.cos(mid)}
              y={200 + 130 * Math.sin(mid) + 16}
              className="wedge-label"
            >
              {concern ? `${concern.score}/10` : "+ Add"}
            </text>
            {concern && (
              <text
                x={200 + 130 * Math.cos(mid)}
                y={200 + 130 * Math.sin(mid) + 30}
                className="wedge-label"
              >
                {concern.text.length > 12
                  ? `${concern.text.slice(0, 11)}…`
                  : concern.text}
              </text>
            )}
          </g>
        );
      })}
      <text x="200" y="198" className="wheel-center">
        {board.filter(Boolean).length} of 8
      </text>
      <text x="200" y="219" className="wheel-sub">
        on your mind
      </text>
    </svg>
  );
}
