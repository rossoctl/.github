import React, {type ReactNode} from 'react';
import clsx from 'clsx';
import styles from './styles.module.css';

// Landing-page roadmap: how agent architectures are evolving, and what rossoctl
// builds at each step. Adapted from the "Where this is going" slide; it stays
// deliberately high level.

type Stage = {
  when: string;
  title: string;
  body: string;
  // What rossoctl builds at this stage, if anything.
  work?: {title: string; body: string};
  state: 'past' | 'now' | 'next' | 'future';
};

const STAGES: Stage[] = [
  {
    when: '2025',
    title: 'Monolithic harnesses',
    body: 'A few large agent harnesses, each tied to its own proprietary models, running on one machine.',
    work: {
      title: 'Sandboxed execution',
      body: 'Run the harnesses people already use, with every command isolated from the host.',
    },
    state: 'past',
  },
  {
    when: 'Today',
    title: 'Open, customizable harnesses',
    body: 'Many harnesses, multi-model and highly customizable, converging on common standards.',
    state: 'now',
  },
  {
    when: '2027',
    title: 'Decentralized architectures',
    body: 'The harness, its state and its execution run as separate services. The harness becomes a building block of larger programs.',
    work: {
      title: 'Moca Sandbox and Cortex',
      body: 'A fresh, isolated sandbox for every command an agent runs, with control, cost and security on every call.',
    },
    state: 'next',
  },
  {
    when: 'Future',
    title: 'Agent programming models',
    body: 'Agents built from named primitives: the agent loop, model and tool invocation, context, sub-agents.',
    work: {
      title: 'An agent operating system',
      body: 'Scalable primitive implementations, shared services and cross-platform optimization.',
    },
    state: 'future',
  },
];

export default function Roadmap(): ReactNode {
  return (
    <ol className={styles.track}>
      {STAGES.map((s) => (
        <li key={s.title} className={clsx(styles.stage, styles[s.state])}>
          <div className={styles.rail} aria-hidden="true">
            <span className={styles.dot} />
          </div>
          <div className={styles.when}>{s.when}</div>
          <h3 className={styles.title}>{s.title}</h3>
          <p className={styles.body}>{s.body}</p>
          {s.work ? (
            <div className={styles.work}>
              <div className={styles.workLabel}>What we build</div>
              <div className={styles.workTitle}>{s.work.title}</div>
              <div className={styles.workBody}>{s.work.body}</div>
            </div>
          ) : (
            <div className={styles.workSpacer} aria-hidden="true" />
          )}
        </li>
      ))}
    </ol>
  );
}
