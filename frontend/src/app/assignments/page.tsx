import { AppShell } from "@/components/layout/AppShell";
import { AssignmentsList } from "@/components/assignments/AssignmentsList";
import { StoreInitializer } from "@/components/layout/StoreInitializer";

export default function AssignmentsPage() {
  return (
    <AppShell title="Assignments">
      <StoreInitializer />
      <AssignmentsList />
    </AppShell>
  );
}
