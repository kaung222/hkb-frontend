import { useQuery } from "@tanstack/react-query";
import api from "../api";
import { Service, ServiceChangeHistory } from "@/types/service";
import { useState } from "react";
import { parseAsString, useQueryState } from "nuqs";
import {
  addDays,
  addMonths,
  endOfDay,
  endOfMonth,
  format,
  startOfDay,
  startOfMonth,
  subDays,
} from "date-fns";
import { useGerBraches } from "../branch/branch.query";
import { useCurrentUser } from "../user/current-user";
import { useParams } from "react-router-dom";
interface GetServiceProps {
  queryKey: any;
  filterDate: any;
}

export const useGetServiceQuery = () => {
  const { data: shops } = useGerBraches();
  const { data: user } = useCurrentUser();
  const [date, setDate] = useQueryState(
    "date",
    parseAsString.withDefault(format(new Date(), "yyyy-MM-dd")),
  );

  const [branch, setBranch] = useQueryState(
    "branch",
    parseAsString.withDefault("1"),
  );
  const [month, setMonth] = useQueryState(
    "month",
    parseAsString.withDefault("01"),
  );

  const [year, setYear] = useQueryState(
    "year",
    parseAsString.withDefault(new Date().getFullYear().toString()),
  );
  const selectedYear = parseInt(year);
  const [filterMode, setFilterMode] = useQueryState(
    "filterMode",
    parseAsString.withDefault("day"),
  );

  const [queryMode, setQueryMode] = useQueryState(
    "queryMode",
    parseAsString.withDefault("createdDate"),
  );

  const startDate = startOfMonth(new Date(selectedYear, parseInt(month) - 1));
  const endDate = startOfMonth(new Date(selectedYear, parseInt(month)));
  // const { startDate, endDate } = dateFilter(date);
  const branchId =
    user?.role === "admin"
      ? shops?.find((shop) => shop.branchNumber.toString() === branch)?.id
      : user?.branchId;
  const endPoint =
    queryMode === "createdDate"
      ? "/services/by/created-date"
      : "/services/by/retrived-date";

  return useQuery<Service[]>({
    queryKey: [
      "GetServices",
      startDate,
      endDate,
      date,
      filterMode,
      branch,
      branchId,
      queryMode,
    ],
    queryFn: async () => {
      return await api
        .get(endPoint, {
          params: {
            startDate:
              filterMode === "day" ? date : format(startDate, "yyyy-MM-dd"),
            endDate:
              filterMode === "day"
                ? format(addDays(new Date(date), 1), "yyyy-MM-dd")
                : format(endDate, "yyyy-MM-dd"),
            branchId,
          },
        })
        .then((res) => res.data);
    },
    staleTime: 1000 * 60 * 5,
  });
};

export const useGetSingleService = () => {
  const { id } = useParams();
  return useQuery<Service>({
    queryKey: ["GetService"],
    queryFn: async () => {
      return api.get(`/services/${id}`).then((res) => res.data);
    },
  });
};

export const useGetCustomerServiceHistory = (
  customerId?: number | null,
  enabled = true,
) => {
  return useQuery<Service[]>({
    queryKey: ["GetCustomerServiceHistory", customerId],
    queryFn: async () => {
      return api.get(`/services/${customerId}/history`).then((res) => res.data);
    },
    enabled: enabled && !!customerId,
    staleTime: 1000 * 60 * 5,
  });
};

export const useGetServiceAuditHistory = (
  serviceId: number,
  enabled = true,
) => {
  return useQuery<ServiceChangeHistory[]>({
    queryKey: ["GetServiceAuditHistory", serviceId],
    queryFn: async () => {
      return api
        .get(`/services/${serviceId}/audit-history`)
        .then((res) => res.data);
    },
    enabled: enabled && !!serviceId,
    staleTime: 0,
  });
};

export const useGetUnretrivedServices = () => {
  const { data: user } = useCurrentUser();
  const { data: shops } = useGerBraches();
  const [date, setDate] = useQueryState(
    "date",
    parseAsString.withDefault(format(new Date(), "yyyy-MM-dd")),
  );
  const [year, setYear] = useQueryState(
    "year",
    parseAsString.withDefault(new Date().getFullYear().toString()),
  );
  const selectedYear = parseInt(year);

  const [branch, setBranch] = useQueryState(
    "branch",
    parseAsString.withDefault("1"),
  );
  const [month, setMonth] = useQueryState(
    "month",
    parseAsString.withDefault("01"),
  );

  const [filterMode, setFilterMode] = useQueryState(
    "filterMode",
    parseAsString.withDefault("day"),
  );

  const [queryMode, setQueryMode] = useQueryState(
    "queryMode",
    parseAsString.withDefault("createdDate"),
  );

  const startDate = startOfMonth(new Date(selectedYear, parseInt(month) - 1));
  const endDate = startOfMonth(new Date(selectedYear, parseInt(month)));

  // const { startDate, endDate } = dateFilter(date);
  const branchId =
    user?.role === "admin"
      ? shops?.find((shop) => shop.branchNumber.toString() === branch)?.id
      : user?.branchId;
  return useQuery<Service[]>({
    queryKey: ["GetUnretrivedServices", branchId, date, endDate, startDate],
    queryFn: async () => {
      return api
        .get(`/services/by/unretrived`, {
          params: {
            startDate:
              filterMode === "day" ? date : format(startDate, "yyyy-MM-dd"),
            endDate:
              filterMode === "day"
                ? format(addDays(new Date(date), 1), "yyyy-MM-dd")
                : format(endDate, "yyyy-MM-dd"),
            branchId,
          },
        })
        .then((res) => res.data);
    },
    staleTime: 60000,
  });
};
