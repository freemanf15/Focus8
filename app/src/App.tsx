import { useRef, useState } from "react";
import type { Outcome } from "./domain";
import { archiveConcern, saveConcern, updateConcern, urgency } from "./domain";
import { changeCutoff, dateFromKey, reconcileDays } from "./duty-days";
import { sampleSuggestions } from "./recommendations";
import { useSavedState } from "./use-saved-state";
import { ConcernEditor } from "./ConcernEditor";
import { HistoryView } from "./HistoryView";
import { Wheel } from "./Wheel";
import { PwaStatus } from "./PwaStatus";
import "./App.css";

export default function App() {
  const { state, commit, issue, message, reset, downloadBackup } =
    useSavedState();
  const [selected, setSelected] = useState<number | null>(null);
  const [dirty, setDirty] = useState(false);
  const [historyDate, setHistoryDate] = useState<string | null>(null);
  const [cutoffDraft, setCutoffDraft] = useState(
    () =>
      `${String(Math.floor(state.cutoffMinutes / 60)).padStart(2, "0")}:${String(state.cutoffMinutes % 60).padStart(2, "0")}`,
  );
  const overviewRef = useRef<HTMLHeadingElement>(null);
  const board = state.current.board;
  const count = board.filter(Boolean).length;
  const actionCount = board.filter((concern) => concern?.chosenAction).length;
  function canLeave() {
    return (
      !dirty ||
      window.confirm(
        "Leave without saving these edits? Your saved concern and action will stay unchanged.",
      )
    );
  }
  function select(slot: number) {
    if (selected === slot) {
      document.getElementById("concern")?.focus();
      return;
    }
    if (!canLeave()) return;
    const current = reconcileDays(state);
    if (current !== state)
      commit(
        current,
        "A new duty day started. Your previous board is in history.",
      );
    setDirty(false);
    setHistoryDate(null);
    setSelected(slot);
  }
  function overview() {
    if (!canLeave()) return;
    setSelected(null);
    setDirty(false);
    requestAnimationFrame(() => overviewRef.current?.focus());
  }
  function history(date = state.current.date) {
    if (!canLeave()) return;
    setSelected(null);
    setDirty(false);
    setHistoryDate(date);
    requestAnimationFrame(() =>
      document.getElementById("history-title")?.focus(),
    );
  }
  function save(text: string, score: number, outcome: Outcome, note: string) {
    if (selected === null) return;
    const current = reconcileDays(state);
    if (current !== state) {
      commit(
        current,
        "A new duty day started. Review this entry and tap Save again to apply your edits to today.",
      );
      return;
    }
    let next = {
      ...current,
      current: {
        ...current.current,
        board: saveConcern(current.current.board, selected, text, score),
      },
    };
    next = updateConcern(next, selected, { outcome, note });
    commit(
      next,
      `Concern ${selected + 1} saved. Tap Suggest to choose your next action.`,
    );
  }
  function suggest(general = false) {
    if (selected === null || dirty) return;
    const current = reconcileDays(state);
    if (current !== state) {
      commit(
        current,
        "A new duty day started. Review this entry before requesting suggestions.",
      );
      return;
    }
    const concern = board[selected];
    if (!concern) return;
    const suggestions = sampleSuggestions(
      concern.text,
      concern.suggestions,
      general,
    );
    commit(
      updateConcern(state, selected, {
        suggestions,
        suggestionsFor: concern.text,
      }),
      "Two suggestions ready. Tap the one you want to use.",
    );
  }
  function choose(action: string) {
    if (selected === null) return false;
    const current = reconcileDays(state);
    if (current !== state) {
      commit(
        current,
        "A new duty day started. Review this entry before choosing an action.",
      );
      return false;
    }
    const next = updateConcern(state, selected, { chosenAction: action });
    const complete = next.current.board.every(
      (concern) => concern?.chosenAction,
    );
    commit(
      next,
      complete
        ? "Your board is ready: eight concerns and eight chosen actions."
        : `Action chosen for concern ${selected + 1}.`,
    );
    if (complete) {
      setDirty(false);
      setSelected(null);
      requestAnimationFrame(() => overviewRef.current?.focus());
    }
    return true;
  }
  function archive() {
    const current = reconcileDays(state);
    if (current !== state) {
      commit(
        current,
        "A new duty day started. Review this entry before archiving.",
      );
      return;
    }
    if (
      selected === null ||
      !window.confirm(
        "Archive this saved concern and free its block? Its action, outcome, and history will stay in 30-day history. Unsaved edits will not be included.",
      )
    )
      return;
    commit(
      archiveConcern(state, selected),
      `Concern ${selected + 1} archived. Its block is available.`,
    );
    setSelected(null);
    setDirty(false);
  }
  function nextBlock() {
    const slot = board.findIndex(
      (concern, index) => !concern && index !== selected,
    );
    if (slot < 0) overview();
    else select(slot);
  }
  return (
    <>
      <a className="skip" href="#main">
        Skip to daily board
      </a>
      <header className="site-header">
        <a
          className="brand"
          href={import.meta.env.BASE_URL}
          aria-label="focus8 home"
        >
          focus<span>8</span>
          <span className="brand-dot" />
        </a>
        <span className="prototype">SAVE · SUGGEST · CHOOSE</span>
      </header>
      <main id="main">
        {historyDate ? (
          <HistoryView
            key={historyDate}
            state={state}
            initialDate={historyDate}
            onBack={() => {
              setHistoryDate(null);
              requestAnimationFrame(() =>
                document.getElementById("board-title")?.focus(),
              );
            }}
          />
        ) : (
          <>
            <div className="page-heading">
              <div>
                <p className="eyebrow">A LITTLE SPACE TO THINK</p>
                <h1>What’s on your mind?</h1>
                <p>Choose a block. Save your concern. Choose a next step.</p>
              </div>
              <div className="date-label">
                YOUR DUTY-DAY BOARD
                <span>
                  {new Intl.DateTimeFormat(undefined, {
                    weekday: "long",
                    month: "short",
                    day: "numeric",
                  }).format(dateFromKey(state.current.date))}
                </span>
              </div>
            </div>
            {issue && (
              <div className="storage-warning" role="alert">
                <strong>
                  {issue === "unreadable"
                    ? "Saved data could not be read."
                    : "Changes are not being saved on this device."}
                </strong>
                <p>
                  {issue === "unreadable"
                    ? "Your previous data has been left untouched. New edits stay in this session until you recover or reset it. Download a backup before choosing Delete all my data below."
                    : "Keep this page open and try saving again before closing or reloading."}
                </p>
                {issue === "unreadable" && (
                  <button
                    className="secondary"
                    type="button"
                    onClick={downloadBackup}
                  >
                    Download saved-data backup
                  </button>
                )}
              </div>
            )}
            <div className="workspace">
              <section className="board-panel" aria-labelledby="board-title">
                <div className="section-heading">
                  <h2 id="board-title" tabIndex={-1}>
                    Your daily board
                  </h2>
                  <span>{count} / 8 occupied</span>
                </div>
                <Wheel board={board} selected={selected} onSelect={select} />
                <p className="board-caption">
                  Choose a numbered block to add or revisit a concern.
                </p>
                <ol
                  className="concern-list"
                  aria-label="Concern list, equivalent to the wheel"
                >
                  {board.map((concern, i) => (
                    <li key={i}>
                      <button
                        className={selected === i ? "slot active" : "slot"}
                        aria-pressed={selected === i}
                        onClick={() => select(i)}
                      >
                        <span className="slot-number">{i + 1}</span>
                        <span className="slot-copy">
                          {concern ? (
                            <>
                              <strong>{concern.text}</strong>
                              <small className={`outcome-${concern.outcome}`}>
                                Outcome: {concern.outcome} ·{" "}
                                {concern.chosenAction
                                  ? "Action chosen"
                                  : "Choose an action"}
                              </small>
                            </>
                          ) : (
                            <span className="empty-slot">Add a concern</span>
                          )}
                        </span>
                        {concern ? (
                          <span className={`score score-${concern.score}`}>
                            Urgency {concern.score}
                            <small>{urgency(concern.score)}</small>
                          </span>
                        ) : (
                          <span aria-hidden="true">+</span>
                        )}
                      </button>
                    </li>
                  ))}
                </ol>
                <p className="capacity">
                  {count === 8
                    ? "All eight positions are filled. Archive a concern from its editor to make room without losing history."
                    : `${8 - count} open ${count === 7 ? "block" : "blocks"}. Start wherever you like.`}
                </p>
                <p className="action-progress">
                  {actionCount} / {count} concerns have a chosen action.
                </p>
              </section>
              {selected === null ? (
                <aside className="detail-panel">
                  <p className="eyebrow">ONE CONCERN AT A TIME</p>
                  <h2>From concern to next step.</h2>
                  <div className="intro">
                    <p>
                      Pick one of the eight numbered blocks. Write what’s on
                      your mind, set its urgency, and tap Save. Then tap Suggest
                      and choose one of the two actions.
                    </p>
                    <button
                      className="primary"
                      onClick={() =>
                        select(
                          Math.max(
                            0,
                            board.findIndex((c) => !c),
                          ),
                        )
                      }
                    >
                      {count === 0
                        ? "Add your first concern"
                        : count === 8
                          ? "Revisit concern 1"
                          : "Add the next concern"}{" "}
                      <span aria-hidden="true">↗</span>
                    </button>
                    <div className="quiet-note">
                      <span aria-hidden="true">↳</span>
                      <p>
                        Your overview pairs every concern with the action you
                        choose.
                      </p>
                    </div>
                  </div>
                </aside>
              ) : (
                <ConcernEditor
                  key={selected}
                  slot={selected}
                  concern={board[selected]}
                  onSave={save}
                  onSuggest={suggest}
                  onChoose={choose}
                  onArchive={archive}
                  onNext={nextBlock}
                  onOverview={overview}
                  onHistory={history}
                  onDirty={setDirty}
                  message={message}
                />
              )}
            </div>
            <section className="quick-reference" aria-labelledby="quick-title">
              <div>
                <p className="eyebrow">CONCERNS & CHOSEN ACTIONS</p>
                <h2 id="quick-title" ref={overviewRef} tabIndex={-1}>
                  Your overview
                </h2>
                <p className="overview-progress">
                  {count === 8 && actionCount === 8
                    ? "Your board is ready."
                    : `${count} concerns saved · ${actionCount} actions chosen`}
                </p>
              </div>
              <ol>
                {board.map((concern, i) => (
                  <li key={i}>
                    <button onClick={() => select(i)}>
                      <span className="overview-number">{i + 1}</span>
                      <span className="overview-copy">
                        <span className="overview-concern">
                          <strong>{concern?.text || "Open block"}</strong>
                          {concern && <span>Urgency {concern.score}/10</span>}
                        </span>
                        {concern && (
                          <span className="overview-action">
                            <span className="action-label">Chosen action</span>
                            {concern.chosenAction || "No action selected yet"}
                          </span>
                        )}
                      </span>
                    </button>
                  </li>
                ))}
              </ol>
            </section>
          </>
        )}
        <p className="save-status" role="status">
          {message}
        </p>
        <section className="device-panel" aria-labelledby="device-title">
          <h2 id="device-title">On this device</h2>
          <PwaStatus />
          <details>
            <summary>Storage and field-test details</summary>
            <p>
              Your saved concerns, suggestions, actions, and history stay in
              this browser on this device. They are not sent to GitHub or an AI
              provider. Clearing browser data removes them.
            </p>
            <p>
              At cutoff, unfinished concerns scored 6–10 continue on the next
              duty-day board. Earlier entries stay in history. Manually archived
              concerns do not carry forward.
            </p>
            <form
              className="cutoff-form"
              onSubmit={(event) => {
                event.preventDefault();
                const [h, m] = cutoffDraft.split(":").map(Number);
                commit(
                  changeCutoff(reconcileDays(state), h * 60 + m),
                  "Cutoff saved. The active duty-day boundary stays unchanged.",
                );
              }}
            >
              <label htmlFor="cutoff">Daily cutoff (local time)</label>
              <input
                type="time"
                id="cutoff"
                required
                value={cutoffDraft}
                onChange={(e) => setCutoffDraft(e.target.value)}
              />
              <button className="secondary" type="submit">
                Save cutoff
              </button>
              <p>
                Next boundary:{" "}
                {new Date(state.current.nextBoundary).toLocaleString()}. Cutoff
                changes apply after that boundary.
              </p>
            </form>
            <button
              className="secondary danger"
              type="button"
              onClick={() => {
                if (reset()) {
                  setSelected(null);
                  setHistoryDate(null);
                  setDirty(false);
                  setCutoffDraft("00:00");
                }
              }}
            >
              Delete all my data
            </button>
          </details>
        </section>
      </main>
      <footer>
        <span>One concern. One clear next step.</span>
        <span>Focus 8 · Saved on this device</span>
        <a
          className="history-link"
          href="#history"
          onClick={(event) => {
            event.preventDefault();
            history();
          }}
        >
          Archive / 30-day history
        </a>
      </footer>
    </>
  );
}
