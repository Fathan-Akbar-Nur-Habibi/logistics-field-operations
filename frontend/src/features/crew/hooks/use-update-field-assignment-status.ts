import { useMutation, useQueryClient } from "@tanstack/react-query";
import { fieldAssignmentApi } from "../services/field-assignment-api";
import type { UpdateFieldAssignmentStatusRequest } from "../types/field-assignment";
import { fieldAssignmentKeys } from "./use-field-assignments";

interface UpdateStatusVariables {
  assignmentId: string;
  payload: UpdateFieldAssignmentStatusRequest;
}

export function useUpdateFieldAssignmentStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ assignmentId, payload }: UpdateStatusVariables) =>
      fieldAssignmentApi.updateStatus(assignmentId, payload),

    onSuccess: async (_, variables) => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: fieldAssignmentKeys.detail(variables.assignmentId),
        }),
        queryClient.invalidateQueries({
          queryKey: fieldAssignmentKeys.lists(),
        }),
      ]);
    },
  });
}