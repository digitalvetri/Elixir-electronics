"use client";

import { useState } from "react";

/** The quote steps side by side, each with its number and text; the one in focus widens. */
export function Rooms({ steps }: { steps: [string, string][] }) {
  const [open, setOpen] = useState(0);
  return (
    <ol className="rooms">
      {steps.map(([title, text], i) => (
        <li key={title} className={`room ${i === open ? "on" : ""}`} onMouseEnter={() => setOpen(i)}>
          <button type="button" aria-expanded={i === open} aria-label={`Step ${i + 1}: ${title}`} onClick={() => setOpen(i)} onFocus={() => setOpen(i)} />
          <div className="room-in">
            <span className="room-num" aria-hidden>
              {i + 1}
            </span>
            <h3>{title}</h3>
            <p>{text}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
