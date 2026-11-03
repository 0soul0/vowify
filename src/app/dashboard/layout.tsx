import { AuthGuard } from "@/shared/components/AuthGuard";
import { ProjectProvider } from "@/shared/context/ProjectContext";

export default function DashboardGroupLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <AuthGuard>{children}</AuthGuard>;
}
