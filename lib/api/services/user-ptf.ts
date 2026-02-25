import config from '@/lib/config';
import { apiClient } from '@/lib/api/client';

// Minimal types for user-ptf payloads (extend as needed)
export interface InsertUserPtfPayload {
  Account?: string | null;
  ApplicationId?: string | null;
  RicosId: string; // the display name / chosen name to save
  Label?: string;
  Rank?: number;
  // any other fields from backend contract can be added here
}

export interface UpdateUserPtfPayload {
  Account?: string | null;
  ApplicationId?: string | null;
  Id?: number | null;
  RicosId: string; // identifier stored when inserting
  Label?: string;
  Rank?: number;
}

export interface DeleteUserPtfPayload {
  Account?: string | null;
  ApplicationId?: string | null;
  RicosId: string; // identifier to delete
}

export interface GetUserPtfPayload {
  Account?: string | null;
  ApplicationId?: string | null;
}

export async function insertEDUserPtf(payload: InsertUserPtfPayload) {
  return apiClient.post(config.endpoints.InsertED_User_Ptf, payload);
}

export async function updateEDUserPtf(payload: UpdateUserPtfPayload) {
  return apiClient.post(config.endpoints.UpdateED_User_Ptf, payload);
}

export async function deleteEDUserPtf(payload: DeleteUserPtfPayload) {
  return apiClient.post(config.endpoints.DeleteED_User_Ptf, payload);
}

export async function getEDUserPtf(payload?: GetUserPtfPayload) {
  // The backend exposes GetED_User_Ptf as a GET endpoint. Pass query params if provided.
  // Convert payload keys to simple string params (filtering null/undefined).
  const params: Record<string, string | number | boolean> | undefined = payload
    ? Object.entries(payload).reduce((acc: Record<string, any>, [k, v]) => {
        if (v !== undefined && v !== null) acc[k] = v as any;
        return acc;
      }, {})
    : undefined;

  return apiClient.get(config.endpoints.GetED_User_Ptf, params);
}

export default {
  insertEDUserPtf,
  updateEDUserPtf,
  deleteEDUserPtf,
  getEDUserPtf,
};
