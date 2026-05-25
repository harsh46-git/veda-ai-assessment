import { AppShell } from "@/components/layout/AppShell";
import { CreateAssignmentForm } from "@/components/form/CreateAssignmentForm";

export default function NewAssignmentPage() {
  return (
    <AppShell title="Create Assignment">
      <CreateAssignmentForm />
    </AppShell>
  );
}
