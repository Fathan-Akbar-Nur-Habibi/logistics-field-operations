import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import { crewApi } from "../services/crew-api";

import type {
  CreateEmployeeRequest,
  EmployeeQuery,
  UpdateEmployeeRequest,
} from "../types/employee";

export const crewKeys = {
  all: ["crew"] as const,

  employees: () => [...crewKeys.all, "employees"] as const,

  employeeList: (params: EmployeeQuery) =>
    [...crewKeys.employees(), "list", params] as const,

  employeeDetail: (id: string) =>
    [...crewKeys.employees(), "detail", id] as const,
};

// Get employee list
export function useEmployees(params: EmployeeQuery = {}) {
  return useQuery({
    queryKey: crewKeys.employeeList(params),
    queryFn: () => crewApi.getEmployees(params),
  });
}

// Get employee detail
export function useEmployee(id: string) {
  return useQuery({
    queryKey: crewKeys.employeeDetail(id),
    queryFn: () => crewApi.getEmployeeById(id),
    enabled: Boolean(id),
  });
}

// Create employee
export function useCreateEmployee() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateEmployeeRequest) =>
      crewApi.createEmployee(payload),

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: crewKeys.employees(),
      });
    },
  });
}

// Update employee
export function useUpdateEmployee() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: UpdateEmployeeRequest;
    }) => crewApi.updateEmployee(id, payload),

    onSuccess: async (updatedEmployee) => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: crewKeys.employees(),
        }),

        queryClient.invalidateQueries({
          queryKey: crewKeys.employeeDetail(updatedEmployee.id),
        }),
      ]);
    },
  });
}
