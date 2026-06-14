import { ConstructionPhase } from './enums';
import { RenovationProject } from './project';

export interface ConstructionNode {
  id: string;
  projectId: string;
  project?: RenovationProject;
  name: ConstructionPhase;
  plannedStartDate: string;
  plannedEndDate: string;
  actualStartDate?: string;
  actualEndDate?: string;
  status: string;
  acceptanceStatus: string;
  acceptancePhotoUrls: string[];
  acceptanceNote: string;
}

export interface ConstructionNodeChange {
  id: string;
  nodeId: string;
  oldPlannedStartDate: string;
  oldPlannedEndDate: string;
  newPlannedStartDate: string;
  newPlannedEndDate: string;
  changeReason: string;
  operatorId: string;
  operatorName: string;
  createdAt: string;
}
