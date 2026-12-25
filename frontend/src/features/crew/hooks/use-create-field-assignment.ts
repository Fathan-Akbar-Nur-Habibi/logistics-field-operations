import { useMutation, useQueryClient } from "@tanstack/react-query";
import { fieldAssignmentApi } from "../services/field-assignment-api";
import type { CreateFieldAssignmentRequest } from "../types/field-assignment";
import { fieldAssignmentKeys } from "./use-field-assignments";

export function useCreateFieldAssignment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateFieldAssignmentRequest) =>
      fieldAssignmentApi.createFieldAssignment(payload),

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: fieldAssignmentKeys.lists(),
      });
    },
  });
}
