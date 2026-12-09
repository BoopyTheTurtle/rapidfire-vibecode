"use client";

import { useState } from "react";
import { CATEGORIES, CUSTOM_CATEGORY_MAX } from "@/lib/events";

// A category select; choosing "Other" reveals a field to write your own.
export function CategoryPicker() {
  const [choice, setChoice] = useState("");

  return (
    <div className="space-y-2">
      <label className="field">
        <span>Category</span>
        <select
          className="input"
          name="category"
          required
          value={choice}
          onChange={(e) => setChoice(e.target.value)}
        >
          <option value="" disabled>
            Choose a category
          </option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </label>
      {choice === "Other" && (
        <label className="field">
          <span>Your own category</span>
          <input
            className="input"
            type="text"
            name="category_custom"
            maxLength={CUSTOM_CATEGORY_MAX}
            placeholder="e.g. Pub quiz"
            autoFocus
          />
        </label>
      )}
    </div>
  );
}
