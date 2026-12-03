import { CandyIcon } from "@/components/brand/CandyIcon";
import type { Milestone } from "@/lib/reading/treats";
import styles from "./MilestoneChip.module.css";

/** A quiet note when the reader reaches a Trick or Treat milestone. It fades by itself. */
export function MilestoneChip({ milestone }: { milestone: Milestone | null }) {
  return (
    <div className={styles.slot} aria-live="polite">
      {milestone ? (
        <p key={milestone.name} className={styles.chip}>
          <CandyIcon size={20} />
          <span>
            <strong>{milestone.name}</strong> · {milestone.treats} {milestone.treats === 1 ? "treat" : "treats"}
          </span>
        </p>
      ) : null}
    </div>
  );
}
