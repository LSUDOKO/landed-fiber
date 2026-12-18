"use client";
import dynamic from "next/dynamic";

const loading = () => <p className="muted">Loading…</p>;
export const SendFlowClient = dynamic(() => import("./SendFlow").then((m) => m.SendFlow), { ssr: false, loading });
export const ClaimFlowClient = dynamic(() => import("./ClaimFlow").then((m) => m.ClaimFlow), { ssr: false, loading });
export const HistoryClient = dynamic(() => import("./History").then((m) => m.History), { ssr: false, loading });
export const ReceiptClient = dynamic(() => import("./Receipt").then((m) => m.Receipt), { ssr: false, loading });
export const AlertWatcherClient = dynamic(() => import("./AlertWatcher"), { ssr: false });
export const RequestFlowClient = dynamic(() => import("./RequestFlow").then((m) => m.RequestFlow), { ssr: false, loading });
export const PoolFlowClient = dynamic(() => import("./PoolFlow").then((m) => m.PoolFlow), { ssr: false, loading });
export const KeysendTipClient = dynamic(() => import("./KeysendTip").then((m) => m.KeysendTip), { ssr: false, loading });
