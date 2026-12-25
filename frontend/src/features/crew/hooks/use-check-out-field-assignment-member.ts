import { useMutation, useQueryClient } from "@tanstack/react-query";
import { fieldAssignmentApi } from "../services/field-assignment-api";
import { fieldAssignmentKeys } from "./use-field-assignments";

interface CheckOutVariables {
  assignmentId: string;
  memberId: string;
}

export function useCheckOutFieldAssignmentMember() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ assignmentId, memberId }: CheckOutVariables) =>
      fieldAssignmentApi.checkOutMember(assignmentId, memberId),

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
