import { useMutation, useQueryClient } from "@tanstack/react-query";
import { fieldAssignmentApi } from "../services/field-assignment-api";
import type { UpdateFieldAssignmentRequest } from "../types/field-assignment";
import { fieldAssignmentKeys } from "./use-field-assignments";

interface UpdateFieldAssignmentVariables {
  id: string;
  payload: UpdateFieldAssignmentRequest;
}

export function useUpdateFieldAssignment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: UpdateFieldAssignmentVariables) =>
      fieldAssignmentApi.updateFieldAssignment(id, payload),

    onSuccess: async (_, variables) => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: fieldAssignmentKeys.lists(),
        }),
        queryClient.invalidateQueries({
          queryKey: fieldAssignmentKeys.detail(variables.id),
        }),
      ]);
    },
  });
}
