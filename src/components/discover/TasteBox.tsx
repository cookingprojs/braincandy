"use client";

import { useId, useState } from "react";
import { MAX_TASTE, saveTaste, useTaste } from "@/lib/recommend/taste-store";
import styles from "./TasteBox.module.css";

const IDEAS = ["Ghost stories", "Detectives", "Something funny", "Adventure at sea", "Fairy tales", "Love stories"];

/**
 * "What would you like on your feed?", in the Library: the reader writes what they enjoy,
 * in their own words, and the home feed puts books that fit first. It is kept on this device only. Ideas fill the
 * box with a tap.
 */
export function TasteBox({ compact = false }: { compact?: boolean }) {
  const id = useId();
  const saved = useTaste();
  const [text, setText] = useState<string | null>(null);
  const value = text ?? saved;
  const [done, setDone] = useState(false);
  const submit = (next: string) => {
    saveTaste(next);
    setText(null);
    setDone(true);
  };
  return (
    <form
      className={`${styles.box} ${compact ? styles.compact : ""}`}
      onSubmit={(e) => {
        e.preventDefault();
        submit(value);
      }}
    >
      <label className={styles.label} htmlFor={id}>
        What would you like on your feed?
      </label>
      <textarea
        id={id}
        className={styles.input}
        value={value}
        maxLength={MAX_TASTE}
        rows={2}
        placeholder="Ghost stories, clever detectives, something funny…"
        onChange={(e) => {
          setText(e.target.value);
          setDone(false);
        }}
      />
      <div className={styles.ideas}>
        {IDEAS.map((idea) => (
          <button
            key={idea}
            type="button"
            className={styles.idea}
            onClick={() => {
              setText(value ? `${value.replace(/[,\s]+$/, "")}, ${idea.toLowerCase()}` : idea);
              setDone(false);
            }}
          >
            {idea}
          </button>
        ))}
      </div>
      <div className={styles.row}>
        <button type="submit" className={styles.save}>
          {saved ? "Update my feed" : "Save"}
        </button>
        {saved ? (
          <button type="button" className={styles.clear} onClick={() => submit("")}>
            Clear
          </button>
        ) : null}
        {done ? (
          <span className={styles.status} role="status">
            {saved ? "Your feed now starts with books that fit." : "Your feed shows every book."}
          </span>
        ) : null}
      </div>
    </form>
  );
}
