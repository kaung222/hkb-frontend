import { useMutation, useQueryClient } from "@tanstack/react-query";
import api from "../api";
import { ErrorResponse } from "@/types/response";
import {
  // AddServicePayloadType,
  AddServiceValuesType,
} from "@/components/Service/schema/ServiceSchema";

const queryKey = ["GetServices"];
export const useAddServiceMutation = () => {
  const queryClient = useQueryClient();
  return useMutation<any, ErrorResponse, AddServiceValuesType>({
    mutationFn: async (data: AddServiceValuesType) => {
      return api.post(`services`, data).then((res) => res.data);
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey,
        exact: false,
      });
      await queryClient.invalidateQueries({
        queryKey: ["items"],
        exact: false,
      });
    },
    onSettled: async () => {
      return await queryClient.invalidateQueries({
        queryKey,
      });
    },
  });
};

export const useDeleteService = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id }: { id: number }) => {
      return api.delete(`services/${id}`).then((res) => res.data);
    },
    onSuccess: async () => {
      return await queryClient.invalidateQueries({
        queryKey,
        exact: false,
      });
    },
    onSettled: async () => {
      return await queryClient.invalidateQueries({
        queryKey,
      });
    },
  });
};

export const useUpdateService = (id: number) => {
  const queryClient = useQueryClient();
  return useMutation<any, ErrorResponse, AddServiceValuesType>({
    mutationFn: async (data: AddServiceValuesType) =>
      await api
        .patch(
          `/services/` + id,
          {
            ...data,
            retrieveDate: data?.retrievedDate,
          },
          {
            timeout: 20_000,
          },
        )
        .then((res) => res.data),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey,
        exact: false,
      });
    },
  });
};
