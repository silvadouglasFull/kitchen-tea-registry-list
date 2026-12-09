import { redirect } from "next/navigation";
import Image from "next/image";
import { getAuthenticatedUser } from "@/lib/session";
import { userProfileService } from "@/modules/user-profile/application/services/user-profile-service";
import { ProfilePhotoForm } from "./profile-photo-form";

export const dynamic = "force-dynamic";
export const metadata = { title: "Profile — Kitchen Tea Registry" };

export default async function ProfilePage() {
  const user = await getAuthenticatedUser();
  if (!user) redirect("/auth/sign-in");

  const { publicUrl } = await userProfileService.findPublicUrlByUserId(user.id);

  return (
    <section className="mx-auto w-full max-w-lg px-4 py-10">
      <h1 className="mb-6 text-xl font-semibold">Profile</h1>

      <div className="mb-6 flex items-center gap-4">
        {publicUrl ? (
          <Image
            src={publicUrl}
            alt={user.name}
            width={72}
            height={72}
            className="rounded-full object-cover"
            unoptimized
          />
        ) : (
          <span className="flex size-18 items-center justify-center rounded-full bg-muted text-xl font-semibold uppercase">
            {user.name.charAt(0)}
          </span>
        )}
        <div>
          <p className="font-medium">{user.name}</p>
          <p className="text-sm text-muted-foreground">{user.email}</p>
        </div>
      </div>

      <div className="rounded-xl border border-border bg-card p-5">
        <h2 className="mb-4 text-sm font-semibold">Profile photo</h2>
        <ProfilePhotoForm hasPhoto={!!publicUrl} />
      </div>
    </section>
  );
}
