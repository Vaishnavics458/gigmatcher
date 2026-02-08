import React from 'react';
import styles from './ErrorBoundary.module.css';

export default function ErrorBoundary() {
  return (
    <div className={styles.container}>
      <h2>ErrorBoundary Component</h2>
    </div>
  );
}
