import { endpoint } from "@/lib/api";
export const GET = endpoint(async () => ({ authenticated: true }), false, true);
