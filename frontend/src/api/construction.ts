import { apiPaths } from '../constants/apiPaths';
import { ConstructionNode, ConstructionNodeChange } from '../types';
import { request } from '../utils/request';

export const constructionApi = {
  list: () => request.get<unknown, ConstructionNode[]>(apiPaths.construction),
  inspect: (id: string, acceptanceStatus: string, acceptanceNote: string, photos: string[]) =>
    request.post<unknown, ConstructionNode>(`${apiPaths.construction}/${id}/inspect`, { acceptanceStatus, acceptanceNote, photos }),
  updateDates: (id: string, plannedStartDate: string, plannedEndDate: string, changeReason: string) =>
    request.post<unknown, ConstructionNode>(`${apiPaths.construction}/${id}/update-dates`, { plannedStartDate, plannedEndDate, changeReason }),
  getChanges: (id: string) =>
    request.get<unknown, ConstructionNodeChange[]>(`${apiPaths.construction}/${id}/changes`)
};
