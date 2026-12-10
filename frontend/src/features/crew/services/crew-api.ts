import { apiRequest } from "@/lib/api/api-client";
import type {
  CreateEmployeeRequest,
  Employee,
  EmployeeQuery,
  UpdateEmployeeRequest,
} from "../types/employee";

const BASE_URL = "/api/crew/employees";

export const crewApi = {
  // Get employee list
  async getEmployees(
    params: EmployeeQuery = {}
  ): Promise<Employee[]> {
    const query = new URLSearchParams();

    if (params.search?.trim()) {
      query.append("search", params.search.trim());
    }

    if (params.department?.trim()) {
      query.append("department", params.department.trim());
    }

    if (params.position?.trim()) {
      query.append("position", params.position.trim());
    }

    if (params.isActive !== undefined) {
      query.append("isActive", String(params.isActive));
    }

    const queryString = query.toString();

    const endpoint = queryString
      ? `${BASE_URL}?${queryString}`
      : BASE_URL;

    return apiRequest<Employee[]>(endpoint);
  },

  // Get employee detail by ID
  async getEmployeeById(id: string): Promise<Employee> {
    return apiRequest<Employee>(`${BASE_URL}/${id}`);
  },

  // Create employee
  async createEmployee(
    payload: CreateEmployeeRequest
  ): Promise<Employee> {
    return apiRequest<Employee>(BASE_URL, {
      method: "POST",
      body: payload,
    });
  },

  // Update employee
  async updateEmployee(
    id: string,
    payload: UpdateEmployeeRequest
  ): Promise<Employee> {
    return apiRequest<Employee>(`${BASE_URL}/${id}`, {
      method: "PUT",
      body: payload,
    });
  },
};
