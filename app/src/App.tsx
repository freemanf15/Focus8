import { useRef, useState } from "react";
import type { FormEvent } from "react";
import { emptyBoard, saveConcern, urgency } from "./domain";
import type { Board } from "./domain";
import { deleteBoard, loadBoard, persistBoard } from "./storage";
import { PwaStatus } from "./PwaStatus";
import "./App.css";

function Wheel({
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
            className={`wedge ${selected === i ? "selected" : ""} ${concern ? "occupied" : ""}`}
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

export default function App() {
  const [loaded] = useState(loadBoard);
  const [board, setBoard] = useState(loaded.board);
  const [storageIssue, setStorageIssue] = useState(loaded.issue);
  const [backup, setBackup] = useState(loaded.raw);
  const [selected, setSelected] = useState<number | null>(null);
  const [text, setText] = useState("");
  const [score, setScore] = useState(4);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [today] = useState(() => new Date());
  const editorRef = useRef<HTMLTextAreaElement>(null);
  const count = board.filter(Boolean).length;
  function downloadBackup() {
    if (backup === null) return;
    const url = URL.createObjectURL(
      new Blob([backup], { type: "application/json" }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = "focus8-unreadable-backup.json";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  function clearData() {
    if (
      !window.confirm(
        "Delete all Focus 8 concerns and saved app data from this browser? This cannot be undone.",
      )
    )
      return;
    if (!deleteBoard()) {
      setStorageIssue("unavailable");
      setMessage(
        "Could not delete saved data. Your current board has been kept.",
      );
      return;
    }
    setBoard(emptyBoard());
    setStorageIssue(null);
    setBackup(null);
    setSelected(null);
    setText("");
    setScore(4);
    setError("");
    setMessage("All Focus 8 data deleted from this browser.");
  }
  function select(slot: number) {
    setSelected(slot);
    setText(board[slot]?.text ?? "");
    setScore(board[slot]?.score ?? 4);
    setError("");
    requestAnimationFrame(() => editorRef.current?.focus());
  }
  function submit(event: FormEvent) {
    event.preventDefault();
    if (selected === null) return;
    try {
      const nextBoard = saveConcern(board, selected, text, score);
      setBoard(nextBoard);
      if (storageIssue === "unreadable") {
        setMessage(
          "Concern kept for this session. Recover or reset saved data before saving to this device.",
        );
      } else if (persistBoard(nextBoard)) {
        setStorageIssue(null);
        setMessage(`Concern ${selected + 1} saved on this device.`);
      } else {
        setStorageIssue("unavailable");
        setMessage(
          "Concern kept for this session. Saving to this device failed.",
        );
      }
      setError("");
    } catch (cause) {
      setError((cause as Error).message);
    }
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
        <span className="prototype">FIELD TEST · SAVED ON DEVICE</span>
      </header>
      <main id="main">
        <div className="page-heading">
          <div>
            <p className="eyebrow">A LITTLE SPACE TO THINK</p>
            <h1>What’s on your mind?</h1>
            <p>Name your concerns. Decide what deserves your attention.</p>
          </div>
          <div className="date-label">
            YOUR SAVED BOARD
            <span>
              {new Intl.DateTimeFormat(undefined, {
                weekday: "long",
                month: "short",
                day: "numeric",
              }).format(today)}
            </span>
          </div>
        </div>
        {storageIssue && (
          <div className="storage-warning" role="alert">
            <strong>
              {storageIssue === "unreadable"
                ? "Saved data could not be read."
                : "Changes are not being saved on this device."}
            </strong>
            <p>
              {storageIssue === "unreadable"
                ? "Your previous data has been left untouched. New edits stay in this session until you recover or reset it. Download a backup before choosing Delete all my data below."
                : "You can continue in this session. Keep this page open and try saving again before closing or reloading."}
            </p>
            {storageIssue === "unreadable" && (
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
              <h2 id="board-title">Your daily board</h2>
              <span>{count} / 8 occupied</span>
            </div>
            <Wheel board={board} selected={selected} onSelect={select} />
            <p className="board-caption">
              Eight places. One concern at a time.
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
                          <small>Outcome: unanswered</small>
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
                ? "All eight positions are filled. Select any concern to revisit it."
                : `${8 - count} open ${count === 7 ? "position" : "positions"}. Start wherever you like.`}
            </p>
          </section>
          <aside className="detail-panel" aria-labelledby="detail-title">
            <p className="eyebrow">
              {selected === null
                ? "START SMALL"
                : `POSITION ${selected + 1} OF 8`}
            </p>
            <h2 id="detail-title">
              {selected === null
                ? "Give it a name."
                : board[selected]
                  ? "Revisit this concern."
                  : "Make a little room."}
            </h2>
            {selected === null ? (
              <div className="intro">
                <p>
                  You don’t have to sort everything out at once. Put one
                  specific concern into words, then give it an urgency score.
                </p>
                <button className="primary" onClick={() => select(0)}>
                  Add your first concern <span aria-hidden="true">↗</span>
                </button>
                <div className="quiet-note">
                  <span aria-hidden="true">↳</span>
                  <p>
                    You set the priorities.
                    <br />
                    There is no right order to begin.
                  </p>
                </div>
              </div>
            ) : (
              <form onSubmit={submit}>
                <label htmlFor="concern">What needs your attention?</label>
                <textarea
                  ref={editorRef}
                  id="concern"
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder="A conversation, a decision, something you’re carrying…"
                  required
                  rows={5}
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
                  <small>
                    Your rating of priority, separate from the outcome.
                  </small>
                </p>
                <p className="outcome">
                  <span className="outcome-dot" /> Outcome: unanswered
                </p>
                {error && <p role="alert">{error}</p>}
                <button className="primary" type="submit">
                  {board[selected] ? "Save changes" : "Add to my board"}
                  <span aria-hidden="true">↗</span>
                </button>
                <p className="session-note">
                  Tap Save changes after editing. Saved concerns stay in this
                  browser on this device, including offline. They do not sync to
                  another device.
                </p>
              </form>
            )}
          </aside>
        </div>
        <section className="quick-reference" aria-labelledby="quick-title">
          <div>
            <p className="eyebrow">KEEP THE IMPORTANT THINGS IN VIEW</p>
            <h2 id="quick-title">Quick reference</h2>
          </div>
          {count === 0 ? (
            <p>Your concerns will appear here as you add them.</p>
          ) : (
            <ol>
              {board.map(
                (concern, i) =>
                  concern && (
                    <li key={concern.id}>
                      <button onClick={() => select(i)}>
                        <span>{i + 1}</span>
                        <strong>
                          {concern.text.length > 90
                            ? `${concern.text.slice(0, 90)}…`
                            : concern.text}
                        </strong>
                        <span>Urgency {concern.score}/10</span>
                      </button>
                    </li>
                  ),
              )}
            </ol>
          )}
        </section>
        <p className="save-status" role="status">
          {message}
        </p>
        <section className="device-panel" aria-labelledby="device-title">
          <h2 id="device-title">On this device</h2>
          <PwaStatus />
          <details>
            <summary>Storage and field-test details</summary>
            <p>
              Your saved concerns stay in this browser and are not sent to
              GitHub or an AI provider. Clearing browser data removes them. The
              Wi-Fi preview and the published app have separate storage.
            </p>
            <p>
              This test build keeps one board until you clear it. Suggestions,
              actions, outcome editing, daily rollover, and history are still
              being built.
            </p>
            <button
              type="button"
              className="secondary danger"
              onClick={clearData}
            >
              Delete all my data
            </button>
          </details>
        </section>
      </main>
      <footer>
        <span>One concern. One clear next step.</span>
        <span>Focus 8 · Offline field test</span>
      </footer>
    </>
  );
}
