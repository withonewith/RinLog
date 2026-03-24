import { RelationType } from "./post";

export interface GraphNode {
  id: string;
  title: string;
  slug: string;
  connectionCount: number; // 엣지 수 (허브 노드 판별용)
  tags: string[];
}

export interface GraphEdge {
  id: string;
  source: string; // fromPostId
  target: string; // toPostId
  type: RelationType;
  weight: number;
}

export interface GraphData {
  nodes: GraphNode[];
  edges: GraphEdge[];
}
