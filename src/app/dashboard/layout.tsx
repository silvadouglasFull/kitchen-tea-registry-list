import { redirect } from "next/navigation";
import { getAuthenticatedUser } from "@/lib/session";
import { userProfileService } from "@/modules/user-profile/application/services/user-profile-service";
import { DashboardNav } from "./dashboard-nav";

export const dynamic = "force-dynamic";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await getAuthenticatedUser();
  if (!user) redirect("/auth/sign-in");

  const { publicUrl } = await userProfileService.findPublicUrlByUserId(user.id);

  return (
    <div className="flex min-h-full flex-col">
      <DashboardNav user={user} avatarUrl={publicUrl} />
      <main className="flex flex-1 flex-col">{children}</main>
    </div>
  );
}
