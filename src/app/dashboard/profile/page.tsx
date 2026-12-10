import type { Metadata } from "next";
import { requireOrganization } from "@/lib/auth";
import { PageHeader } from "@/components/dashboard/parts";
import { ProfileForm } from "@/components/dashboard/profile-form";

export const metadata: Metadata = { title: "Organization profile" };
export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const { organization } = await requireOrganization();
  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader
        title="Organization profile"
        description="Manage how your organization appears to participants."
      />
      <ProfileForm
        organization={{
          name: organization.name,
          email: organization.email,
          phone: organization.phone,
          logoUrl: organization.logoUrl,
          description: organization.description,
        }}
      />
    </div>
  );
}
