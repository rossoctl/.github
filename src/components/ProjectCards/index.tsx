import React, {type ReactNode} from 'react';
import Link from '@docusaurus/Link';
import styles from './styles.module.css';

// Project cards for the landing page. Each card names a project, says in a line
// what it is, lists what it gives you, and ends with two calls to action: the
// project's docs on this site, and its GitHub repository.

export type ProjectCard = {
  name: string;
  // GitHub repository path, e.g. 'rossoctl/moca'.
  repo: string;
  // Site path of the project's docs, e.g. '/moca/'.
  docs: string;
  tagline: string;
  description: string;
  points?: string[];
};

export default function ProjectCards({items}: {items: ProjectCard[]}): ReactNode {
  return (
    <div className={styles.grid}>
      {items.map((item) => {
        const repoUrl = `https://github.com/${item.repo}`;
        return (
          <div className={styles.card} key={item.repo}>
            <h3 className={styles.name}>
              <Link to={item.docs}>{item.name}</Link>
            </h3>
            <p className={styles.tagline}>{item.tagline}</p>
            <p className={styles.desc}>{item.description}</p>
            {item.points && (
              <ul className={styles.points}>
                {item.points.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            )}
            <div className={styles.links}>
              <Link className="button button--primary" to={item.docs}>
                Get started
              </Link>
              <Link
                className="button button--outline button--primary"
                href={repoUrl}
                target="_blank"
                rel="noopener noreferrer">
                GitHub
              </Link>
            </div>
          </div>
        );
      })}
    </div>
  );
}
