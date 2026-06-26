import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { verifySessionToken } from "@/lib/auth";

export default async function Home() {
  const cookieStore = await cookies();
  const session = cookieStore.get("session");

  if (session) {
    try {
      verifySessionToken(session.value);
      redirect("/dashboard");
      return;
    } catch (error) {
      redirect("/login");
      return;
    }
  }

  redirect("/login");
}
