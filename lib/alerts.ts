"use client";
import useSWR from "swr";
import { fetcher } from "./api-types";
import type { Alert } from "./alert-service";
export function useAlertData() { return useSWR<{ alerts: Omit<Alert, "owner">[]; scheduled: boolean }>("/api/alerts", fetcher, { refreshInterval: 10000 }); }
export function useAlerts() { return useAlertData().data?.alerts ?? []; }
