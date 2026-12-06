import { siteCopy, type Locale } from '@fitness/i18n';

import { cx } from '@/ui';

import styles from './download.module.css';

/** The three install steps for a sideloaded APK, numbered, on the spotlight or page surface. */
export function InstallSteps({
  locale,
  isOnSpotlight = false,
}: {
  locale: Locale;
  isOnSpotlight?: boolean;
}) {
  const copy = siteCopy[locale].get;
  const steps = [copy.stepOne, copy.stepTwo, copy.stepThree];
  return (
    <ol
      className={cx(styles.steps, isOnSpotlight && styles.stepsSpotlight)}
      aria-label={copy.stepsLabel}
    >
      {steps.map((step, index) => (
        <li key={step} className={styles.step}>
          <span className={styles.stepNumber} aria-hidden="true">
            {index + 1}
          </span>
          <span>{step}</span>
        </li>
      ))}
    </ol>
  );
}
