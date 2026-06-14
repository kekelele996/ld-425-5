import { create } from 'zustand';
import { constructionApi } from '../api/construction';
import { ConstructionNode, ConstructionNodeChange } from '../types';

interface ConstructionState {
  nodes: ConstructionNode[];
  changeHistory: ConstructionNodeChange[];
  fetchNodes: () => Promise<void>;
  inspectNode: (id: string, passed: boolean) => Promise<void>;
  updateNodeDates: (id: string, plannedStartDate: string, plannedEndDate: string, changeReason: string) => Promise<void>;
  fetchChangeHistory: (nodeId: string) => Promise<void>;
  clearChangeHistory: () => void;
}

export const useConstructionStore = create<ConstructionState>((set, get) => ({
  nodes: [],
  changeHistory: [],
  async fetchNodes() {
    set({ nodes: await constructionApi.list() });
  },
  async inspectNode(id, passed) {
    await constructionApi.inspect(id, passed ? 'Passed' : 'Failed', passed ? '现场验收通过' : '需整改后复验', []);
    await get().fetchNodes();
  },
  async updateNodeDates(id, plannedStartDate, plannedEndDate, changeReason) {
    await constructionApi.updateDates(id, plannedStartDate, plannedEndDate, changeReason);
    await get().fetchNodes();
  },
  async fetchChangeHistory(nodeId) {
    set({ changeHistory: await constructionApi.getChanges(nodeId) });
  },
  clearChangeHistory() {
    set({ changeHistory: [] });
  }
}));
