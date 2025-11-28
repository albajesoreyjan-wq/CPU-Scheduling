"use client";

import React, { useState } from "react";

const MAX_TIME_UNIT = 500;

const DEFAULT_PROCESS_DATA: Omit<Process, "pid"> = { arrival: "", burst: "" };

const getInitialProcesses = () => [
  { pid: "P1", ...DEFAULT_PROCESS_DATA },
  { pid: "P2", ...DEFAULT_PROCESS_DATA },
  { pid: "P3", ...DEFAULT_PROCESS_DATA },
  { pid: "P4", ...DEFAULT_PROCESS_DATA },
  { pid: "P5", ...DEFAULT_PROCESS_DATA },
];

interface Process {
  pid: string;
  arrival: number | "";
  burst: number | "";
}

interface ProcessResult extends Omit<Process, "arrival" | "burst"> {
  arrival: number;
  burst: number;
  completion: number;
  waiting: number;
  turnaround: number;
  remaining?: number;
}

function fcfs(processes: { pid: string; arrival: number; burst: number }[]) {
  const procs = processes
    .map((p) => ({ ...p }))
    .sort((a, b) => a.arrival - b.arrival || a.pid.localeCompare(b.pid));

  const done: ProcessResult[] = [];
  let time = 0;
  const timeline: (string | "IDLE")[] = [];

  for (const current of procs) {
    let startTime = time;

    if (current.arrival > time) {
      const idleDuration = current.arrival - time;
      for (let i = 0; i < idleDuration; i++) {
        timeline.push("IDLE");
      }
      startTime = current.arrival;
    }

    const completionTime = startTime + current.burst;
    for (let i = 0; i < current.burst; i++) {
      timeline.push(current.pid);
    }

    time = completionTime;

    done.push({
      ...current,
      completion: completionTime,
      turnaround: completionTime - current.arrival,
      waiting: completionTime - current.arrival - current.burst,
    });
  }

  const compressedTimeline = timeline.reduce(
    (acc: (string | "IDLE")[], current) => {
      if (acc.length === 0 || acc[acc.length - 1] !== current) {
        acc.push(current);
      }
      return acc;
    },
    []
  );

  return { timeline: compressedTimeline, results: done };
}

export default function FCFSSimulator() {
  const [processes, setProcesses] = useState<Process[]>(getInitialProcesses());
  const [results, setResults] = useState<ProcessResult[] | null>(null);
  const [timeline, setTimeline] = useState<(string | "IDLE")[] | null>(null);
  const [error, setError] = useState("");

  const updateField = (i: number, field: keyof Process, value: string) => {
    const updated = [...processes];
    setError("");

    if (field !== "pid") {
      if (!/^\d*$/.test(value)) return;
      updated[i][field] = value === "" ? "" : parseInt(value);
    }

    setProcesses(updated);
  };

  const addProcess = () => {
    setProcesses([
      ...processes,
      { pid: `P${processes.length + 1}`, arrival: "", burst: "" },
    ]);
    setResults(null);
    setTimeline(null);
  };

  const removeProcess = (i: number) => {
    const updated = processes.filter((_, idx) => idx !== i);
    const renumbered = updated.map((p, index) => ({
      ...p,
      pid: `P${index + 1}`,
    }));
    setProcesses(renumbered);
  };

  const resetProcesses = () => {
    setProcesses(getInitialProcesses());
    setResults(null);
    setTimeline(null);
  };

  const simulate = () => {
    const validProcesses: { pid: string; arrival: number; burst: number }[] =
      [];

    for (const p of processes) {
      if (p.arrival === "" || p.burst === "") continue;
      validProcesses.push({
        pid: p.pid,
        arrival: Number(p.arrival),
        burst: Number(p.burst),
      });
    }

    if (validProcesses.length === 0) {
      return setError("Please define at least one process.");
    }

    const out = fcfs(validProcesses);
    setResults(out.results);
    setTimeline(out.timeline);
  };

  let avgW = 0,
    avgT = 0;

  if (results?.length) {
    avgW = results.reduce((a, b) => a + b.waiting, 0) / results.length;
    avgT = results.reduce((a, b) => a + b.turnaround, 0) / results.length;
  }

  return (
    <main className="min-h-screen bg-gray-900 font-mono p-4 sm:p-6 text-white">
      {/* Title */}
      <div className="text-center mb-6">
        <h1 className="text-xl sm:text-3xl font-extrabold">
          FCFS Scheduling Simulator
        </h1>
      </div>

      {/* Input Section */}
      <section className="mb-6 p-4 sm:p-6 border border-gray-700 bg-gray-800 shadow rounded-lg">
        <h2 className="text-lg sm:text-xl font-bold mb-4 text-white">
          Input Parameters
        </h2>

        {/* Error Box */}
        {error && (
          <div className="p-3 bg-red-800 border border-red-600 rounded mb-4 text-red-300 text-sm">
            {error}
          </div>
        )}

        {/* Process Table */}
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm border border-gray-600 rounded">
            <thead className="bg-gray-700 text-white">
              <tr>
                <th className="p-2 border border-gray-600">PID</th>
                <th className="p-2 border border-gray-600">Arrival</th>
                <th className="p-2 border border-gray-600">Burst</th>
                <th className="p-2 border border-gray-600">Action</th>
              </tr>
            </thead>
            <tbody>
              {processes.map((p, i) => (
                <tr key={i} className="text-center bg-gray-800">
                  <td className="p-2 border border-gray-600">{p.pid}</td>
                  <td className="p-2 border border-gray-600">
                    <input
                      className="w-full border rounded p-1 text-center bg-gray-700 text-white"
                      type="text"
                      value={p.arrival}
                      onChange={(e) =>
                        updateField(i, "arrival", e.target.value)
                      }
                    />
                  </td>
                  <td className="p-2 border border-gray-600">
                    <input
                      className="w-full border rounded p-1 text-center bg-gray-700 text-white"
                      type="text"
                      value={p.burst}
                      onChange={(e) => updateField(i, "burst", e.target.value)}
                    />
                  </td>
                  <td className="p-2 border border-gray-600">
                    <button
                      onClick={() => removeProcess(i)}
                      className="px-3 py-1 text-white bg-red-600 hover:bg-red-700 rounded text-xs"
                    >
                      Remove
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Buttons */}
        <div className="mt-4 flex flex-col sm:flex-row gap-3 sm:gap-4">
          <button
            onClick={simulate}
            className="w-full sm:w-auto px-4 py-2 bg-green-600 hover:bg-green-700 rounded text-white"
          >
            Simulate
          </button>
          <button
            onClick={addProcess}
            className="w-full sm:w-auto px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded text-white"
          >
            + Add Process
          </button>
          <button
            onClick={resetProcesses}
            className="w-full sm:w-auto px-4 py-2 bg-gray-600 hover:bg-gray-700 rounded text-white"
          >
            Reset
          </button>
        </div>
      </section>

      {/* Results */}
      {results && (
        <section className="p-4 sm:p-6 border border-gray-700 bg-gray-800 shadow rounded-lg">
          <h2 className="text-lg sm:text-xl font-bold mb-4 text-white">
            Simulation Output
          </h2>

          {/* Gantt Chart */}
          {timeline && (
            <div className="mb-4">
              <h3 className="font-semibold mb-1 text-white">Gantt Chart</h3>
              <div className="overflow-x-auto p-2 bg-black text-green-400 rounded text-xs whitespace-nowrap">
                {timeline.join(" → ")}
              </div>
            </div>
          )}

          {/* Metrics Table */}
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm border border-gray-600 rounded">
              <thead className="bg-gray-700 text-white">
                <tr>
                  <th className="p-2 border border-gray-600">PID</th>
                  <th className="p-2 border border-gray-600">Arrival</th>
                  <th className="p-2 border border-gray-600">Burst</th>
                  <th className="p-2 border border-gray-600">Completion</th>
                  <th className="p-2 border border-gray-600 bg-green-700">
                    Turnaround
                  </th>
                  <th className="p-2 border border-gray-600 bg-yellow-700">
                    Waiting
                  </th>
                </tr>
              </thead>
              <tbody>
                {results.map((p) => (
                  <tr key={p.pid} className="text-center bg-gray-800">
                    <td className="p-2 border border-gray-600">{p.pid}</td>
                    <td className="p-2 border border-gray-600">{p.arrival}</td>
                    <td className="p-2 border border-gray-600">{p.burst}</td>
                    <td className="p-2 border border-gray-600">{p.completion}</td>
                    <td className="p-2 border border-gray-600 bg-green-700">
                      {p.turnaround}
                    </td>
                    <td className="p-2 border border-gray-600 bg-yellow-700">
                      {p.waiting}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Averages */}
          <div className="mt-4 text-center text-sm sm:text-base font-bold text-white">
            <p>Avg Waiting Time: {avgW.toFixed(2)}</p>
            <p>Avg Turnaround Time: {avgT.toFixed(2)}</p>
          </div>
        </section>
      )}

      {/* Footer */}
      <footer className="text-center text-xs mt-8 text-gray-400">
        © {new Date().getFullYear()} FCFS Simulator — Dark Mode
      </footer>
    </main>
  );
}
