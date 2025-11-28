"use client";

import { useState } from "react";
import FCFS from "./components/FCFS";

export default function App() {
  const [selectedAlgo, setSelectedAlgo] = useState<"FCFS"  >("FCFS");

  return (
    <main className="min-h-screen bg-gray-900 p-4 flex flex-col items-center text-white">
      {/* Title */}
      <h1 className="text-xl sm:text-2xl font-bold mb-4 text-center">
        CPU Scheduling Simulator
      </h1>

      {/* Responsive Buttons */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6 w-full max-w-xs sm:max-w-none sm:justify-center">
        {["FCFS"].map((algo) => (
          <button
            key={algo}
            onClick={() => setSelectedAlgo(algo as "FCFS" )}
            className={`px-4 py-2 rounded-md border text-sm transition w-full sm:w-auto
              ${
                selectedAlgo === algo
                  ? "bg-white text-black border-white"
                  : "bg-gray-800 border-gray-600 hover:bg-gray-700"
              }`}
          >
            {algo}
          </button>
        ))}
      </div>

      {/* Card Container */}
      <div className="w-full max-w-3xl bg-gray-800 rounded-lg shadow p-4 sm:p-6 border border-gray-700">
        {selectedAlgo === "FCFS" && <FCFS />}
      </div>
    </main>
  );
}
