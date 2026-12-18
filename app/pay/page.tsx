import { redirect } from "next/navigation";

/** Legacy pay links land on the Fiber send flow. */
export default function PayPage() {
  redirect("/send");
}
