import React, {type ReactNode} from 'react';
import clsx from 'clsx';
import styles from './styles.module.css';

// Landing-page diagram under the roadmap: today's harness on the agent runtime,
// and next, the harness as a program built from named primitives on a harness
// runtime. Adapted from the "Next: a programming model and runtime for
// harnesses" slide. Same visual language as the docs diagrams
// (scripts/diagrams): neutral cards, red for rossoctl components, red-outlined
// groups with a small uppercase label.

function Card({title, sub, accent, ext}: {title: string; sub?: string; accent?: boolean; ext?: boolean}): ReactNode {
  return (
    <div className={clsx(styles.card, accent && styles.accent, ext && styles.ext)}>
      <div className={styles.cardTitle}>{title}</div>
      {sub && <div className={styles.cardSub}>{sub}</div>}
    </div>
  );
}

const PRIMITIVES = [
  'Agent loop',
  'Model invocation',
  'Tool invocation',
  'Context management',
  'Sub-agents',
  'User and system integration',
];

export default function RuntimeDiagram(): ReactNode {
  return (
    <figure className={styles.figure}>
      <h3 className={styles.heading}>Next: a programming model and runtime for harnesses</h3>
      <div className={styles.columns}>
        <div className={styles.col}>
          <div className={styles.colLabel}>Today · one harness, one program</div>
          <div className={styles.harness}>
            <Card title="Harness" sub="loop · tools · context · controls" />
          </div>
          <div className={styles.down} aria-hidden="true" />
          <div className={styles.group}>
            <div className={styles.groupLabel}>Agent runtime</div>
            <div className={styles.row2}>
              <Card title="Moca Sandbox" sub="every tool call" accent />
              <Card title="Cortex" sub="every call" accent />
            </div>
          </div>
          <div className={styles.down} aria-hidden="true" />
          <div className={styles.row2}>
            <Card title="Models" ext />
            <Card title="Tools" ext />
          </div>
        </div>

        <div className={styles.across} aria-hidden="true" />

        <div className={clsx(styles.col, styles.colWide)}>
          <div className={styles.colLabel}>Next · the harness as a program</div>
          <div className={clsx(styles.group, styles.groupDashed)}>
            <div className={styles.groupLabel}>
              Your agent · built from named primitives
              <span className={styles.groupLabelRight}>extension points ↓</span>
            </div>
            <div className={styles.row6}>
              {PRIMITIVES.map((p) => (
                <div key={p} className={styles.chip}>
                  {p}
                </div>
              ))}
            </div>
          </div>
          <div className={styles.down} aria-hidden="true" />
          <div className={styles.group}>
            <div className={styles.groupLabel}>Harness runtime · towards an agent operating system</div>
            <div className={styles.row3}>
              <Card title="Scalable primitive implementations" sub="Moca Sandbox · Cortex" accent />
              <Card title="Shared services" sub="session state · policy · visibility" />
              <Card title="Cross-platform optimization" sub="models ↔ sandbox hints" />
            </div>
          </div>
          <div className={styles.down} aria-hidden="true" />
          <div className={styles.row2}>
            <Card title="Models" ext />
            <Card title="Tools" ext />
          </div>
        </div>
      </div>
      <figcaption className={styles.caption}>
        Harnesses expose their core primitives through extension points. The runtime implements
        them at scale.
      </figcaption>
    </figure>
  );
}
