import { apiRequest } from "@/lib/api/api-client";
import type {
  FieldAssignment,
  FieldAssignmentMember,
  FieldAssignmentQuery,
  CreateFieldAssignmentRequest,
  UpdateFieldAssignmentRequest,
  EmployeeOption,
  AddFieldAssignmentMemberRequest,
  UpdateFieldAssignmentStatusRequest
} from "../types/field-assignment";
 
const BASE_URL = "/api/crew/field-assignments";

export const fieldAssignmentApi = {
  async getFieldAssignments(
    params: FieldAssignmentQuery = {},
  ): Promise<FieldAssignment[]> {
    const query = new URLSearchParams();

    if (params.search) {
      query.append("search", params.search);
    }

    if (params.locationId) {
      query.append("locationId", params.locationId);
    }

    if (params.status) {
      query.append("status", params.status);
    }

    if (params.priority) {
      query.append("priority", params.priority);
    }

    if (params.startDateFrom) {
      query.append("startDateFrom", params.startDateFrom);
    }

    if (params.startDateTo) {
      query.append("startDateTo", params.startDateTo);
    }

    const queryString = query.toString();

    const endpoint = queryString
      ? `${BASE_URL}?${queryString}`
      : BASE_URL;

    return apiRequest<FieldAssignment[]>(endpoint);
  },

  async getFieldAssignmentById(id: string): Promise<FieldAssignment> {
    return apiRequest<FieldAssignment>(`${BASE_URL}/${id}`);
  },

    async createFieldAssignment(payload: CreateFieldAssignmentRequest
    ): Promise<FieldAssignment> {
        return apiRequest<FieldAssignment>(BASE_URL, {
        method: "POST",
        body: payload,
  });
},

async updateFieldAssignment(id: string, payload: UpdateFieldAssignmentRequest
 ): Promise<FieldAssignment> {
   return apiRequest<FieldAssignment>(`${BASE_URL}/${id}`, {
    method: "PUT",
    body: payload,
  });
},


async getEmployees(): Promise<EmployeeOption[]> {
  return apiRequest<EmployeeOption[]>("/api/crew/employees");
},

async addMember(
  assignmentId: string,
  payload: AddFieldAssignmentMemberRequest
): Promise<FieldAssignmentMember> {
  return apiRequest<FieldAssignmentMember>(
    `${BASE_URL}/${assignmentId}/members`,
    {
      method: "POST",
      body: payload,
    }
  );
},

async checkInMember(
  assignmentId: string,
  memberId: string
): Promise<FieldAssignmentMember> {
  return apiRequest<FieldAssignmentMember>(
    `${BASE_URL}/${assignmentId}/members/${memberId}/check-in`,
    {
      method: "POST",
    }
  );
},

async checkOutMember(
  assignmentId: string,
  memberId: string
): Promise<FieldAssignmentMember> {
  return apiRequest<FieldAssignmentMember>(
    `${BASE_URL}/${assignmentId}/members/${memberId}/check-out`,
    {
      method: "POST",
    }
  );
},
async updateStatus(id: string,
  payload: UpdateFieldAssignmentStatusRequest): Promise<FieldAssignment> {
  return apiRequest<FieldAssignment>(
    `${BASE_URL}/${id}/status`,
    {
      method: "PATCH",
      body: payload,
    }
  );
},
};
