import { MembersTable } from "@/components/dashboard/members-table";

export default function MembersPage() {
  return (
    <>
      <div className="flex items-center justify-between space-y-2">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Members</h2>
          <p className="text-muted-foreground">
            Manage your workspace members and their roles.
          </p>
        </div>
      </div>
      <MembersTable />
    </>
  );
}
