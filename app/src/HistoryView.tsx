import { useState } from "react";
import type { AppState, Day } from "./domain";
import { dateFromKey, recentDates } from "./duty-days";
export function HistoryView({
  state,
  initialDate,
  onBack,
}: {
  state: AppState;
  initialDate: string;
  onBack: () => void;
}) {
  const [selected, setSelected] = useState(initialDate);
  const days = [...state.history, state.current];
  const dates = recentDates();
  const day = days.find((d) => d.date === selected);
  const entries = (record: Day) =>
    [
      ...record.board.flatMap((concern, slot) =>
        concern ? [{ concern, slot, archived: false }] : [],
      ),
      ...record.archived.map((item) => ({ ...item, archived: true })),
    ].sort((a, b) => a.slot - b.slot);
  const format = (date: string) =>
    new Intl.DateTimeFormat(undefined, {
      month: "short",
      day: "numeric",
      weekday: "short",
    }).format(dateFromKey(date));
  return (
    <section className="history-view" aria-labelledby="history-title">
      <div className="history-heading">
        <div>
          <p className="eyebrow">SAVED ON THIS DEVICE</p>
          <h1 id="history-title" tabIndex={-1}>
            30-day history
          </h1>
        </div>
        <button className="secondary" onClick={onBack}>
          Back to today’s board
        </button>
      </div>
      <p>
        Open a date to review its concerns and chosen actions. Historical
        entries are read-only. Days you did not use Focus 8 are left empty.
      </p>
      <div className="history-calendar" role="group" aria-label="Past 30 days">
        {dates.map((date) => {
          const record = days.find((d) => d.date === date);
          const count = record ? entries(record).length : 0;
          return (
            <button
              key={date}
              type="button"
              aria-pressed={selected === date}
              onClick={() => setSelected(date)}
            >
              <span>{format(date)}</span>
              <small>
                {count
                  ? `${count} ${count === 1 ? "entry" : "entries"}`
                  : "No entries"}
              </small>
            </button>
          );
        })}
      </div>
      <div className="history-day">
        <h2>
          {format(selected)}{" "}
          {selected === state.current.date
            ? "· Current board, read-only view"
            : "· Archived board"}
        </h2>
        {!day || !entries(day).length ? (
          <p>No saved entries for this duty day.</p>
        ) : (
          <ol className="history-entries">
            {entries(day).map(({ concern, slot, archived }) => (
              <li key={concern.entryId}>
                <div className="history-entry-title">
                  <strong>
                    {slot + 1}. {concern.text}
                  </strong>
                  <span className={`score score-${concern.score}`}>
                    Urgency {concern.score}/10
                  </span>
                </div>
                <p className="overview-action">
                  <span className="action-label">Chosen action</span>
                  {concern.chosenAction || "No action selected"}
                </p>
                <p className={`history-outcome outcome-${concern.outcome}`}>
                  Outcome: {concern.outcome}
                  {archived && " · Manually archived"}
                </p>
                {concern.note && <p>Note: {concern.note}</p>}
                {concern.previous && (
                  <p className="session-note">
                    Continued from {concern.previous.date} · Prior outcome:{" "}
                    {concern.previous.outcome}
                    {concern.previous.note && ` — ${concern.previous.note}`}
                  </p>
                )}
              </li>
            ))}
          </ol>
        )}
      </div>
    </section>
  );
}
