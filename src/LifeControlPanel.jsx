import React, { useEffect, useMemo, useState } from "react";

const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
const STORAGE_KEY = "life_control_panel_react_v1";

const identityLines = [
  "I don’t break promises to myself.",
  "Done imperfectly counts. Avoided does not.",
  "Never miss twice.",
  "Small wins compound into a new life.",
];

function scoreColor(score) {
  if (score === 4) return "bg-emerald-400";
  if (score === 3) return "bg-emerald-600";
  if (score === 2) return "bg-amber-500";
  if (score === 1) return "bg-rose-500";
  return "bg-slate-700";
}

export default function LifeControlPanel() {
  const [state, setState] = useState(() => ({
    currentDay: 1,
    days: {}, // { [dayNumber]: { body, sobriety, career, mind, mood, energy, notes } }
    identityIndex: 0,
  }));

  // Load
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object") setState((p) => ({ ...p, ...parsed }));
    } catch {}
  }, []);

  // Save
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {}
  }, [state]);

  const day = clamp(parseInt(state.currentDay || 1, 10), 1, 90);
  const entry = state.days?.[day] || {
    body: false,
    sobriety: false,
    career: false,
    mind: false,
    mood: 3,
    energy: 3,
    notes: "",
  };

  const score =
    (entry.body ? 1 : 0) +
    (entry.sobriety ? 1 : 0) +
    (entry.career ? 1 : 0) +
    (entry.mind ? 1 : 0);

  const pct = Math.round((day / 90) * 100);
  const identity = identityLines[state.identityIndex % identityLines.length];

  const setEntry = (patch) => {
    setState((p) => ({
      ...p,
      days: {
        ...p.days,
        [day]: { ...(p.days?.[day] || entry), ...patch },
      },
    }));
  };

  const completeDay = () => {
    // Lock current day, then advance
    const next = clamp(day + 1, 1, 90);
    setState((p) => ({
      ...p,
      currentDay: next,
      identityIndex: p.identityIndex + 1,
    }));
  };

  const gridCells = useMemo(() => {
    const cells = [];
    for (let i = 1; i <= 90; i++) {
      const e = state.days?.[i];
      const s = e
        ? (e.body ? 1 : 0) + (e.sobriety ? 1 : 0) + (e.career ? 1 : 0) + (e.mind ? 1 : 0)
        : 0;
      cells.push({ i, s });
    }
    return cells;
  }, [state.days]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-950 to-slate-900 text-white p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">90‑Day Life Control Panel (React)</h1>
            <p className="text-white/60 mt-1">Refined view — keep your simple site as the daily driver if that’s what sticks.</p>
          </div>
          <div className="text-right">
            <div className="text-sm text-white/60">Day</div>
            <div className="text-3xl font-bold">
              {day}
              <span className="text-white/40">/90</span>
            </div>
            <div className="text-xs text-white/50">Progress: {pct}%</div>
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
          <div className="text-xs text-white/60">Identity</div>
          <div className="text-xl font-semibold mt-1">“{identity}”</div>
          <div className="text-xs text-white/50 mt-2">Rule: Done imperfectly counts. Avoided does not.</div>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
            <div className="flex items-center justify-between">
              <div className="text-lg font-semibold">Today’s Score</div>
              <div className="px-3 py-1 rounded-xl bg-white/10 border border-white/10">
                Total: <span className="font-semibold">{score}</span>/4
              </div>
            </div>

            <div className="mt-4 space-y-2">
              {[
                { k: "body", label: "Body" },
                { k: "sobriety", label: "Sobriety" },
                { k: "career", label: "Career" },
                { k: "mind", label: "Mind" },
              ].map((x) => (
                <label key={x.k} className="flex items-center justify-between rounded-xl border border-white/10 bg-black/20 px-3 py-2">
                  <span className="text-white/90">{x.label}</span>
                  <input
                    type="checkbox"
                    checked={!!entry[x.k]}
                    onChange={(e) => setEntry({ [x.k]: e.target.checked })}
                    className="h-5 w-5"
                  />
                </label>
              ))}
            </div>

            <div className="mt-4 flex gap-2">
              <button
                className="flex-1 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-semibold py-2"
                onClick={completeDay}
              >
                Complete Day →
              </button>
              <button
                className="rounded-xl bg-white/10 hover:bg-white/15 border border-white/10 px-4 py-2"
                onClick={() => setEntry({ body: true, sobriety: true, career: true, mind: true })}
              >
                4/4
              </button>
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
            <div className="text-lg font-semibold">Mood & Energy</div>

            <div className="mt-4">
              <div className="flex items-center justify-between text-sm text-white/70">
                <span>Energy</span>
                <span className="px-2 py-0.5 rounded bg-white/10 border border-white/10">{entry.energy}/5</span>
              </div>
              <input
                className="w-full mt-2"
                type="range"
                min="1"
                max="5"
                value={entry.energy}
                onChange={(e) => setEntry({ energy: parseInt(e.target.value, 10) })}
              />
            </div>

            <div className="mt-4">
              <div className="flex items-center justify-between text-sm text-white/70">
                <span>Mood</span>
                <span className="px-2 py-0.5 rounded bg-white/10 border border-white/10">{entry.mood}/5</span>
              </div>
              <input
                className="w-full mt-2"
                type="range"
                min="1"
                max="5"
                value={entry.mood}
                onChange={(e) => setEntry({ mood: parseInt(e.target.value, 10) })}
              />
            </div>

            <div className="mt-4 text-xs text-white/55">
              Mood/energy is signal—not judgement.
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
          <div className="flex items-center justify-between">
            <div className="text-lg font-semibold">90‑Day Grid</div>
            <div className="text-sm text-white/60">Green = win day</div>
          </div>

          <div className="mt-3 grid grid-cols-10 sm:grid-cols-12 md:grid-cols-15 gap-2">
            {gridCells.map((c) => (
              <div
                key={c.i}
                title={`Day ${c.i} — ${c.s}/4`}
                className={[
                  "h-7 w-7 rounded-xl border border-white/10",
                  scoreColor(c.s),
                  c.i === day ? "ring-2 ring-yellow-300" : "",
                ].join(" ")}
              />
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
          <div className="text-lg font-semibold">Notes</div>
          <textarea
            value={entry.notes}
            onChange={(e) => setEntry({ notes: e.target.value })}
            className="mt-2 w-full min-h-[120px] rounded-xl bg-black/20 border border-white/10 p-3 text-white"
            placeholder="What mattered, where you hesitated, one adjustment tomorrow…"
          />
        </div>
      </div>
    </div>
  );
}