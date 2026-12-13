import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import type { Concern, Outcome } from "./domain";
import { urgency } from "./domain";

type Props = {
  slot: number;
  concern: Concern | null;
  onSave: (text: string, score: number, outcome: Outcome, note: string) => void;
  onSuggest: (general?: boolean) => void;
  onChoose: (action: string) => boolean;
  onArchive: () => void;
  onNext: () => void;
  onOverview: () => void;
  onHistory: (date: string) => void;
  onDirty: (dirty: boolean) => void;
  message: string;
};
export function ConcernEditor({
  slot,
  concern,
  onSave,
  onSuggest,
  onChoose,
  onArchive,
  onNext,
  onOverview,
  onHistory,
  onDirty,
  message,
}: Props) {
  const [text, setText] = useState(concern?.text ?? "");
  const [score, setScore] = useState(concern?.score ?? 4);
  const [outcome, setOutcome] = useState<Outcome>(
    concern?.outcome ?? "unanswered",
  );
  const [note, setNote] = useState(concern?.note ?? "");
  const [custom, setCustom] = useState("");
  const [error, setError] = useState("");
  const [previousConcern, setPreviousConcern] = useState(concern);
  if (previousConcern !== concern) {
    setPreviousConcern(concern);
    if (previousConcern && previousConcern.entryId !== concern?.entryId) {
      // Start the new daily entry with its new outcome; preserve unsaved drafts.
      if (text === previousConcern.text) setText(concern?.text ?? "");
      if (score === previousConcern.score) setScore(concern?.score ?? 4);
      if (outcome === previousConcern.outcome)
        setOutcome(concern?.outcome ?? "unanswered");
      if (note === previousConcern.note) setNote(concern?.note ?? "");
    }
  }
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const formDirty =
    text !== (concern?.text ?? "") ||
    score !== (concern?.score ?? 4) ||
    outcome !== (concern?.outcome ?? "unanswered") ||
    note !== (concern?.note ?? "");
  const dirty = formDirty || !!custom.trim();
  useEffect(() => {
    onDirty(dirty);
  }, [dirty, onDirty]);
  useEffect(() => {
    inputRef.current?.closest("aside")?.scrollIntoView({ block: "start" });
    inputRef.current?.focus({ preventScroll: true });
  }, []);
  function save(event: FormEvent) {
    event.preventDefault();
    try {
      onSave(text, score, outcome, note);
      setText(text.trim());
      setError("");
    } catch (cause) {
      setError((cause as Error).message);
    }
  }
  return (
    <aside className="detail-panel" aria-labelledby="detail-title">
      <div className="editor-topline">
        <p className="eyebrow">BLOCK {slot + 1} OF 8</p>
        <button className="text-button" type="button" onClick={onOverview}>
          Back to board
        </button>
      </div>
      <h2 id="detail-title">
        {concern ? "Your concern. Your next step." : "Add a concern."}
      </h2>
      <p className="editor-steps">
        1 Save your concern <span aria-hidden="true">→</span> 2 Suggest{" "}
        <span aria-hidden="true">→</span> 3 Choose an action
      </p>
      <form onSubmit={save}>
        <label htmlFor="concern">What needs your attention?</label>
        <textarea
          id="concern"
          ref={inputRef}
          required
          rows={4}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="A conversation, a decision, something you’re carrying…"
        />
        <div className="score-heading">
          <label htmlFor="urgency">Urgency</label>
          <output htmlFor="urgency">
            {score}
            <span> / 10</span>
          </output>
        </div>
        <input
          id="urgency"
          type="range"
          min="1"
          max="10"
          step="1"
          value={score}
          onChange={(e) => setScore(Number(e.target.value))}
          aria-describedby="urgency-description"
        />
        <div className="range-labels">
          <span>1 · Low</span>
          <span>10 · Highest</span>
        </div>
        <p
          id="urgency-description"
          className={`urgency-description score-${score}`}
        >
          {urgency(score)}
          <small>Your urgency rating is separate from the outcome.</small>
        </p>
        <details className="outcome-editor">
          <summary>Review outcome: {outcome}</summary>
          <label htmlFor="outcome">Outcome</label>
          <select
            id="outcome"
            value={outcome}
            onChange={(e) => setOutcome(e.target.value as Outcome)}
          >
            <option value="unanswered">Unanswered — not reviewed yet</option>
            <option value="moot">Moot — no longer applies</option>
            <option value="unresolved">
              Unresolved — an action did not resolve it
            </option>
            <option value="solved">Solved — resolved</option>
          </select>
          <label htmlFor="outcome-note">Outcome note (optional)</label>
          <textarea
            id="outcome-note"
            rows={2}
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
        </details>
        {error && <p role="alert">{error}</p>}
        <div className="editor-actions">
          <button className="primary" type="submit">
            Save <span aria-hidden="true">↗</span>
          </button>
          <button
            className="secondary suggest-button"
            type="button"
            disabled={!concern || formDirty}
            onClick={() => onSuggest()}
          >
            Suggest
          </button>
        </div>
        <p className="session-note">
          {!concern || formDirty
            ? "Save your concern and urgency, then tap Suggest for two options."
            : "Saved. Tap Suggest, then choose the action you want to take."}
        </p>
        <p className="editor-feedback" role="status">
          {message}
        </p>
      </form>
      {concern && (
        <section
          className="suggestion-panel"
          aria-labelledby="suggestion-title"
        >
          <h3 id="suggestion-title">Choose your next action</h3>
          <p className="session-note">
            Built-in suggestions. Available offline. You make the choice.
          </p>
          {!!concern.suggestions.length &&
            concern.suggestionsFor !== concern.text && (
              <p className="session-note">
                These options are for earlier wording. Tap Suggest to get fresh
                options.
              </p>
            )}
          <div className="suggestion-options">
            {concern.suggestions.map((suggestion) => (
              <button
                key={suggestion.id}
                type="button"
                className="suggestion-option"
                disabled={formDirty}
                aria-pressed={concern.chosenAction === suggestion.text}
                onClick={() => onChoose(suggestion.text)}
              >
                <span>{suggestion.text}</span>
                <small>
                  {concern.chosenAction === suggestion.text
                    ? "✓ Chosen action"
                    : "Choose this action"}
                </small>
              </button>
            ))}
          </div>
          {!!concern.suggestions.length && (
            <div className="alternative-actions">
              <button
                type="button"
                className="text-button"
                disabled={formDirty}
                onClick={() => onSuggest()}
              >
                Show other suggestions
              </button>
              <button
                type="button"
                className="text-button"
                disabled={formDirty}
                onClick={() => onSuggest(true)}
              >
                General suggestions
              </button>
            </div>
          )}
          {concern.chosenAction && (
            <p className="chosen-action">
              <strong>Your chosen action</strong>
              {concern.chosenAction}
            </p>
          )}
          <form
            className="custom-action"
            onSubmit={(e) => {
              e.preventDefault();
              if (custom.trim() && onChoose(custom.trim())) {
                setCustom("");
              }
            }}
          >
            <label htmlFor="custom-action">Or write your own action</label>
            <textarea
              id="custom-action"
              rows={2}
              value={custom}
              onChange={(e) => setCustom(e.target.value)}
            />
            <button
              className="secondary"
              type="submit"
              disabled={
                !custom.trim() ||
                text !== concern.text ||
                score !== concern.score ||
                outcome !== concern.outcome ||
                note !== concern.note
              }
            >
              Use my action
            </button>
          </form>
          {concern.previous && (
            <p className="prior-entry">
              Previous outcome: {concern.previous.outcome}
              {concern.previous.note && ` — ${concern.previous.note}`}{" "}
              <button
                type="button"
                className="text-button"
                onClick={() => onHistory(concern.previous!.date)}
              >
                View {concern.previous.date}
              </button>
            </p>
          )}
          <div className="editor-navigation">
            <button className="secondary" type="button" onClick={onNext}>
              Next empty block
            </button>
            <button className="text-button" type="button" onClick={onOverview}>
              View overview
            </button>
          </div>
          <button
            type="button"
            className="text-button archive-concern"
            onClick={onArchive}
          >
            Archive this concern
          </button>
        </section>
      )}
    </aside>
  );
}
