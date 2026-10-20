import { ProjectProvider } from "@/shared/context/ProjectContext";

export default function DashboardGroupLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <ProjectProvider>
            {children}
        </ProjectProvider>
    );
}