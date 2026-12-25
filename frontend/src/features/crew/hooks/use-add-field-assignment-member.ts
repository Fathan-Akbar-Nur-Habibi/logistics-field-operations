
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { fieldAssignmentApi } from "../services/field-assignment-api";
import type { AddFieldAssignmentMemberRequest } from "../types/field-assignment";
import { fieldAssignmentKeys } from "./use-field-assignments";

interface AddMemberVariables {
  assignmentId: string;
  payload: AddFieldAssignmentMemberRequest;
}

export function useAddFieldAssignmentMember() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ assignmentId, payload }: AddMemberVariables) =>
      fieldAssignmentApi.addMember(assignmentId, payload),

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
