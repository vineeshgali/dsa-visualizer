import React from 'react';
import styles from './TreeVisualizer.module.css';

export interface TreeNodeData {
  state: string;
  description: string;
  children?: TreeNodeData[];
}

interface TreeVisualizerProps {
  data: TreeNodeData | null;
}

export default function TreeVisualizer({ data }: TreeVisualizerProps) {
  if (!data) return null;

  const renderNode = (node: TreeNodeData, index: number) => {
    return (
      <li key={`${node.state}-${index}`}>
        <div className={styles.node}>
          <div className={styles.state}>{node.state}</div>
          <div className={styles.description}>{node.description}</div>
        </div>
        {node.children && node.children.length > 0 && (
          <ul>
            {node.children.map((child, i) => renderNode(child, i))}
          </ul>
        )}
      </li>
    );
  };

  return (
    <div className={styles.treeWrapper}>
      <div className={styles.tree}>
        <ul>
          {renderNode(data, 0)}
        </ul>
      </div>
    </div>
  );
}
