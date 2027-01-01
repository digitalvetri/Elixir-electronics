"use client";

import { useState } from "react";

/** Steps side by side; the open one widens and shows its detail. */
export function Rooms({ steps }: { steps: [string, string][] }) {
  const [open, setOpen] = useState(0);
  return (
    <ol className="rooms">
      {steps.map(([title, text], i) => (
        <li key={title} className={`room ${i === open ? "on" : ""}`} onMouseEnter={() => setOpen(i)}>
          <button type="button" aria-expanded={i === open} aria-label={`Step ${i + 1}: ${title}`} onClick={() => setOpen(i)} onFocus={() => setOpen(i)} />
          <div className="room-in">
            <span className="room-num">Step {i + 1}</span>
            <h3>{title}</h3>
            <p>{text}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
