import type { Visual } from '../../content/types';
import '../../styles/iso.css';
import { ArrayView } from './ArrayView';
import { ChartView } from './ChartView';
import { CodeView } from './CodeView';
import { CompareView } from './CompareView';
import { FlowView } from './FlowView';
import { IoView } from './IoView';
import { LogsView } from './LogsView';
import { MetricsView } from './MetricsView';
import { TableView } from './TableView';
import { TimelineView } from './TimelineView';
import { TreeView } from './TreeView';

/** Renderiza qualquer visual do palco. */
export function VisualView({ visual }: { visual: Visual }) {
  switch (visual.type) {
    case 'flow':
      return <FlowView v={visual} />;
    case 'code':
      return <CodeView v={visual} />;
    case 'array':
      return <ArrayView v={visual} />;
    case 'chart':
      return <ChartView v={visual} />;
    case 'logs':
      return <LogsView v={visual} />;
    case 'metrics':
      return <MetricsView v={visual} />;
    case 'timeline':
      return <TimelineView v={visual} />;
    case 'table':
      return <TableView v={visual} />;
    case 'tree':
      return <TreeView v={visual} />;
    case 'compare':
      return <CompareView v={visual} />;
    case 'io':
      return <IoView v={visual} />;
  }
}
