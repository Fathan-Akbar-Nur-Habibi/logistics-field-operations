import { useQuery } from "@tanstack/react-query";
import { fieldAssignmentApi } from "../services/field-assignment-api";
import type { FieldAssignmentQuery } from "../types/field-assignment";

export const fieldAssignmentKeys = {
  all: ["crew", "field-assignments"] as const,

  lists: () => [...fieldAssignmentKeys.all, "list"] as const,

  list: (params: FieldAssignmentQuery) =>
    [...fieldAssignmentKeys.lists(), params] as const,

  details: () => [...fieldAssignmentKeys.all, "detail"] as const,

  detail: (id: string) =>
    [...fieldAssignmentKeys.details(), id] as const,
};

export function useFieldAssignments(
  params: FieldAssignmentQuery = {},
) {
  return useQuery({
    queryKey: fieldAssignmentKeys.list(params),
    queryFn: () => fieldAssignmentApi.getFieldAssignments(params),
  });
}

export function useFieldAssignment(id: string) {
  return useQuery({
    queryKey: fieldAssignmentKeys.detail(id),
    queryFn: () => fieldAssignmentApi.getFieldAssignmentById(id),
    enabled: Boolean(id),
  });
}
