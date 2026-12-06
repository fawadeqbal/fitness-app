import styles from './bar-chart.module.css';
import { cx } from './cx';

export interface BarDatum {
  key: string;
  label: string;
  value: number;
}

const PERCENT = 100;
/** Above this many bars, narrow screens label every other bar so labels never overlap. */
const DENSE_BARS = 7;

/**
 * Single-series bar chart. The visible summary carries the headline in words, each bar has its
 * value printed on it, and the bars are hidden from screen readers in favour of a data table
 * the screen passes in (`details`).
 */
export function BarChart({
  data,
  summary,
  valueLabel,
}: {
  data: readonly BarDatum[];
  summary: string;
  valueLabel: (value: number) => string;
}) {
  const max = Math.max(1, ...data.map((d) => d.value));
  return (
    <figure className={styles.details}>
      <figcaption className={styles.summary}>{summary}</figcaption>
      <div className={cx(styles.chart, data.length > DENSE_BARS && styles.dense)} aria-hidden>
        {data.map((datum) => (
          <div key={datum.key} className={styles.column}>
            <span className={styles.value}>{valueLabel(datum.value)}</span>
            <span
              className={`${styles.bar} ${datum.value === 0 ? styles.zero : ''}`}
              // Height is data, not styling: the one inline style in the kit.
              style={{ height: `${(datum.value / max) * PERCENT}%` }}
            />
            <span className={styles.label}>{datum.label}</span>
          </div>
        ))}
      </div>
    </figure>
  );
}
