import React, {type ReactNode} from 'react';
import Layout from '@theme/Layout';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import ProjectCards, {type ProjectCard} from '@site/src/components/ProjectCards';
import Roadmap from '@site/src/components/Roadmap';
import RuntimeDiagram from '@site/src/components/RuntimeDiagram';
import styles from './index.module.css';

// The site's landing page: what rossoctl is, its two core projects, and where
// the work is headed.

const PROJECTS: ProjectCard[] = [
  {
    name: 'Moca Sandbox',
    repo: 'rossoctl/moca',
    docs: '/moca/',
    tagline: 'Let your coding agent work without giving it your machine.',
    description:
      'Your agent stays on your laptop. Every command it runs goes to a fresh, isolated microVM on a service your team hosts.',
    points: [
      'Works with Claude Code, OpenCode, Codex, IBM Bob and Pi.',
      'The microVM holds none of your secrets and reaches only the hosts you allow.',
      "You get the agent's work back as a patch, and decide what to apply.",
    ],
  },
  {
    name: 'Cortex',
    repo: 'rossoctl/cortex',
    docs: '/cortex/',
    tagline: 'See and control every call your agents make.',
    description:
      "Cortex sits in the agent's request path and sees every model call and tool call, with no change to the agent.",
    points: [
      'Shows what each session did, how long it took and what it cost, live.',
      'Sends smaller requests, so agents spend fewer tokens.',
      'Applies policy to what agents can do, on a laptop or in a cluster.',
    ],
  },
];

export default function Home(): ReactNode {
  // Link a card to its docs only when this build has them (docusaurus.config.ts
  // customFields); otherwise ProjectCards links it to GitHub.
  const {customFields} = useDocusaurusContext().siteConfig;
  const hasDocs: Record<string, unknown> = {
    '/moca/': customFields?.mocaDocs,
    '/cortex/': customFields?.cortexDocs,
  };
  const projects = PROJECTS.map((p) => ({...p, docs: p.docs && hasDocs[p.docs] ? p.docs : undefined}));
  return (
    <Layout
      title="Scalable, secure primitives for agent systems"
      description="rossoctl is an open source set of scalable, secure primitives for building agent systems.">
      <main className={styles.page}>
        <header className={styles.hero}>
          <h1 className={styles.title}>Scalable, secure primitives for agent systems</h1>
          <p className={styles.lead}>
            rossoctl is an open source set of scalable, secure primitives for building agent
            systems: isolated execution for every command an agent runs, and visibility, cost and
            security control on every call. The
            primitives work under the agents teams already use, such as Claude Code, Codex,
            OpenCode and Pi, and scale from one developer&apos;s laptop to a whole organization.
          </p>
        </header>

        <section className={styles.section} id="core-projects">
          <h2>Core projects</h2>
          <ProjectCards items={projects} />
        </section>

        <section className={styles.section} id="roadmap">
          <h2>Where we&apos;re headed</h2>
          <p className={styles.sectionLead}>
            Agent systems are moving from a few monolithic harnesses to decentralized
            architectures, where the harness, its state and its execution are separate services
            built from shared primitives.
          </p>
          <Roadmap />
          <RuntimeDiagram />
        </section>
      </main>
    </Layout>
  );
}
