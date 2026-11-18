"use client";

import { useState, useMemo, useEffect, useCallback } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { Sidebar } from "@/features/dashboard/components/Sidebar";
import { Header } from "@/features/dashboard/components/Header";
import { OverviewTab } from "@/features/dashboard/components/OverviewTab";
import { GuestsTab } from "@/features/dashboard/components/GuestsTab";
import { SeatingTab } from "@/features/dashboard/components/SeatingTab";
import { CreateProjectModal } from "@/features/dashboard/components/CreateProjectModal";
import { MobileBottomNav } from "@/features/dashboard/components/MobileBottomNav";
import { ToastContainer } from "@/features/dashboard/components/Toast";
import { calculateDaysRemaining } from "@/shared/utils/date";
import { exportGuestsToCsv } from "@/shared/utils/csv";
import { copyToClipboard } from "@/shared/utils/clipboard";
import {
  DashboardTab,
  Guest,
  ToastMessage,
  AttendanceStatus,
  WeddingProject,
  InvitationConfig,
  DASHBOARD_TABS,
} from "@/features/dashboard/types";
import { ROUTES } from "@/constants/routes";
import Link from "next/link";
import { ArrowLeft, FolderHeart } from "lucide-react";
import { useI18n } from "@/shared/i18n/I18nContext";
import { AuthGuard } from "@/shared/components/AuthGuard";
import { useAuth } from "@/shared/context/AuthContext";
import {
  getProjectsAction,
  getProjectByIdAction,
  createProjectAction,
  updateProjectConfigAction,
  updateProjectGuestsAction,
} from "@/actions/projects";
import Loading from "@/shared/components/Loading";
import { mapDbProjectToFrontend, type DbProject } from "@/lib/db/projects";
import EditorTab from "@/features/dashboard/components/tab/EditorTab";

export const VALID_TABS = Object.values(DASHBOARD_TABS);

export default function ProjectDashboardPage() {
  const { t } = useI18n();
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const projectId = params?.id as string;
  const { user } = useAuth();

  const [currentProject, setCurrentProject] = useState<WeddingProject | null>(null);
  const [projects, setProjects] = useState<WeddingProject[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // URL query ?tab=xxx 同步
  const tabParam = searchParams.get("tab") as DashboardTab | null;
  const currentTab: DashboardTab =
    tabParam && VALID_TABS.includes(tabParam)
      ? tabParam
      : DASHBOARD_TABS.OVERVIEW;

  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [isCopied, setIsCopied] = useState(false);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  const handleSelectTab = useCallback(
    (tab: DashboardTab) => {
      const sp = new URLSearchParams(searchParams.toString());
      sp.set("tab", tab);

      const qs = sp.toString();
      const nextUrl = qs
        ? `${ROUTES.DASHBOARD_DETAIL(projectId)}?${qs}`
        : ROUTES.DASHBOARD_DETAIL(projectId);
      router.push(nextUrl);
    },
    [projectId, router, searchParams],
  );

  // 1. 取得當前專案資料
  const fetchCurrentProject = useCallback(async () => {
    if (!projectId) return;
    try {
      const res = await getProjectByIdAction(projectId);
      if (res.success && res.data) {
        setCurrentProject(res.data as WeddingProject);
      } else {
        setCurrentProject(null);
      }
    } catch (err) {
      console.error("取得專案失敗:", err);
      setCurrentProject(null);
    } finally {
      setIsLoading(false);
    }
  }, [projectId]);

  // 2. 取得使用者專案列表（用於 Header 下拉選單切換專案）
  const fetchUserProjects = useCallback(async () => {
    if (!user?.id) return;
    try {
      const fd = new FormData();
      fd.append("user_id", user.id);
      const res = await getProjectsAction(fd);
      if (res.success && res.datas) {
        const mapped = (res.datas as DbProject[]).map((row) =>
          mapDbProjectToFrontend(row, []),
        );
        setProjects(mapped);
      }
    } catch (err) {
      console.error("取得專案列表失敗:", err);
    }
  }, [user?.id]);

  useEffect(() => {
    Promise.resolve().then(() => {
      fetchCurrentProject();
      fetchUserProjects();
    });
  }, [fetchCurrentProject, fetchUserProjects]);

  const addToast = (
    title: string,
    description?: string,
    type: "success" | "info" | "error" = "success",
  ) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
    setToasts((prev) => [...prev, { id, title, description, type }]);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const daysRemaining = useMemo(() => {
    return currentProject
      ? calculateDaysRemaining(currentProject.weddingDate)
      : 0;
  }, [currentProject]);

  if (isLoading) {
    return (
      <div className="min-h-100 flex flex-col items-center justify-start pt-20 text-center p-6 select-none">
        <Loading />
      </div>
    );
  }

  if (!currentProject) {
    return (
      <div className="min-h-screen bg-[#F9F8F6] flex flex-col items-center justify-center p-6 text-center">
        <div className="w-16 h-16 rounded-2xl bg-white border border-[#E8E5DF] flex items-center justify-center mb-4">
          <FolderHeart className="w-8 h-8 text-[#C5A880]" />
        </div>
        <h2 className="font-serif text-xl font-bold text-[#2D3B36] mb-2">
          {t("projectNotFound")}
        </h2>
        <p className="text-xs text-[#8E8A83] mb-6">
          {t("projectNotFoundDesc")}
        </p>
        <Link
          href={ROUTES.DASHBOARD}
          className="px-6 py-2.5 rounded-full bg-[#2D3B36] text-[#FAF9F5] text-xs font-medium flex items-center gap-2"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>{t("backToHub")}</span>
        </Link>
      </div>
    );
  }

  // 1. 複製喜帖專屬連結
  const handleCopyLink = async () => {
    const publicUrl =
      typeof window !== "undefined"
        ? `${window.location.origin}${ROUTES.INVITATION(currentProject.slug)}`
        : `https://vowify.io${ROUTES.INVITATION(currentProject.slug)}`;
    const success = await copyToClipboard(publicUrl);
    if (success) {
      setIsCopied(true);
      addToast(t("copied"), publicUrl, "success");
      setTimeout(() => setIsCopied(false), 2500);
    }
  };

  // 2. 預覽喜帖
  const handlePreview = () => {
    if (typeof window !== "undefined") {
      window.open(`/invite`, "_blank");
    }
    addToast(t("previewInvite"), undefined, "info");
  };

  // 3. 匯出 CSV
  const handleExportCsv = () => {
    exportGuestsToCsv(currentProject.guests, currentProject.title);
    addToast(t("exportSuccess"), t("exportSuccessDesc"), "success");
  };

  // 4. 切換發布狀態
  const handleTogglePublish = async () => {
    const nextState = !currentProject.isPublished;
    const newConfig: InvitationConfig = {
      ...currentProject.invitationConfig,
      isPublished: nextState,
    };
    setCurrentProject((prev) =>
      prev
        ? { ...prev, isPublished: nextState, invitationConfig: newConfig }
        : prev,
    );
    await updateProjectConfigAction(currentProject.id, newConfig);
    addToast(nextState ? t("published") : t("draft"), undefined, "info");
  };

  // 5. 更新專案設定 (EditorTab)
  const handleUpdateConfig = async (newCfg: InvitationConfig) => {
    setCurrentProject((prev) =>
      prev
        ? {
            ...prev,
            title: newCfg.title,
            groomName: newCfg.groomName,
            brideName: newCfg.brideName,
            weddingDate: newCfg.weddingDate,
            weddingVenue: newCfg.weddingVenue,
            coverPhotoUrl: newCfg.coverPhotoUrl,
            isPublished: newCfg.isPublished,
            slug: newCfg.slug,
            invitationConfig: newCfg,
          }
        : prev,
    );
    await updateProjectConfigAction(currentProject.id, newCfg);
  };

  // 6. 新增賓客
  const handleAddGuest = async (
    newGuestData: Omit<Guest, "id" | "createdAt">,
  ) => {
    const newGuest: Guest = {
      ...newGuestData,
      id: `gst-${Date.now()}`,
      createdAt: new Date().toISOString().replace("T", " ").slice(0, 16),
    };
    const nextGuests = [newGuest, ...currentProject.guests];
    setCurrentProject((prev) =>
      prev ? { ...prev, guests: nextGuests } : prev,
    );
    await updateProjectGuestsAction(currentProject.id, [newGuest], []);
    addToast(`${t("guestAdded")}：${newGuest.name}`, undefined, "success");
  };

  // 7. 更新賓客狀態
  const handleUpdateGuestStatus = async (
    guestId: string,
    status: AttendanceStatus,
  ) => {
    const nextGuests = currentProject.guests.map((g) =>
      g.id === guestId ? { ...g, status } : g,
    );
    const updated = nextGuests.find((g) => g.id === guestId);
    setCurrentProject((prev) =>
      prev ? { ...prev, guests: nextGuests } : prev,
    );
    if (updated) {
      await updateProjectGuestsAction(currentProject.id, [updated], []);
    }
    addToast(t("statusUpdated"), undefined, "info");
  };

  // 8. 刪除賓客
  const handleDeleteGuest = async (guestId: string) => {
    const nextGuests = currentProject.guests.filter((g) => g.id !== guestId);
    setCurrentProject((prev) =>
      prev ? { ...prev, guests: nextGuests } : prev,
    );
    await updateProjectGuestsAction(currentProject.id, [], [guestId]);
    addToast(t("guestDeleted"), undefined, "info");
  };

  // 9. 透過彈窗建立專案
  const handleCreateNewProject = async (newP: WeddingProject) => {
    if (!user?.id) return;
    const fd = new FormData();
    fd.append("user_id", user.id);
    fd.append("project_name", newP.title);
    fd.append("slug", newP.slug);
    fd.append("groom_name", newP.groomName);
    fd.append("bride_name", newP.brideName);
    fd.append("wedding_date", newP.weddingDate);
    fd.append("address", newP.weddingVenue);

    const res = await createProjectAction(fd);
    setIsCreateModalOpen(false);
    if (res.success && res.data) {
      router.push(ROUTES.DASHBOARD_DETAIL((res.data as { id: string }).id));
    }
  };

  // Editor tab 佔滿全螢幕，直接 render（EditorTab 自帶 fixed inset-0 z-50）
  if (currentTab === DASHBOARD_TABS.EDITOR) {
    return (
      <AuthGuard>
        <EditorTab
        // config={currentProject.invitationConfig}
        // onUpdateConfig={handleUpdateConfig}
        // onSave={() => addToast(t('editorSaved'), undefined, 'success')}
        // onCopyLink={handleCopyLink}
        onExit={() => handleSelectTab('overview')}
        />
        <ToastContainer toasts={toasts} onDismiss={removeToast} />
      </AuthGuard>
    );
  }

  return (
    <AuthGuard>
      <div className="min-h-screen bg-background text-text flex">
        {/* 側邊欄 Sidebar */}
        <Sidebar
          currentTab={currentTab}
          onSelectTab={handleSelectTab}
          config={currentProject.invitationConfig}
          daysRemaining={daysRemaining}
          onPreviewClick={handlePreview}
          isOpenOnMobile={isMobileSidebarOpen}
          onCloseMobile={() => setIsMobileSidebarOpen(false)}
        />

        {/* 主要內容區域 Main Area */}
        <div className="flex-1 flex flex-col min-w-0">
        
          <Header
            currentTab={currentTab}
            config={currentProject.invitationConfig}
            daysRemaining={daysRemaining}
            projects={projects}
            currentProjectId={currentProject.id}
            onSelectProject={(id) => router.push(ROUTES.DASHBOARD_DETAIL(id))}
            onOpenCreateModal={() => setIsCreateModalOpen(true)}
            onBackToHub={() => router.push(ROUTES.DASHBOARD)}
            onCopyLink={handleCopyLink}
            onPreview={handlePreview}
            onExport={handleExportCsv}
            onTogglePublish={handleTogglePublish}
            isCopied={isCopied}
            onOpenMobileMenu={() => setIsMobileSidebarOpen(true)}
          />

          {/* 各頁籤內容 */}
          <main className="flex-1 p-4 sm:p-6 lg:p-8 pb-24 lg:pb-8 max-w-7xl w-full mx-auto">
            {currentTab === DASHBOARD_TABS.OVERVIEW && (
              <OverviewTab
                config={currentProject.invitationConfig}
                guests={currentProject.guests}
                daysRemaining={daysRemaining}
                onSelectTab={handleSelectTab}
                onCopyLink={handleCopyLink}
                onPreview={handlePreview}
                onExport={handleExportCsv}
              />
            )}

            {currentTab === DASHBOARD_TABS.GUESTS && (
              <GuestsTab
                guests={currentProject.guests}
                onAddGuest={handleAddGuest}
                onUpdateGuestStatus={handleUpdateGuestStatus}
                onDeleteGuest={handleDeleteGuest}
                onExportCsv={handleExportCsv}
              />
            )}

            {currentTab === DASHBOARD_TABS.SEATING && (
              <SeatingTab guests={currentProject.guests} />
            )}
          </main>
        </div>

        {/* 行動端底部導覽列 */}
        <MobileBottomNav
          currentTab={currentTab}
          onSelectTab={handleSelectTab}
        />

        {/* 新增專案彈窗 */}
        <CreateProjectModal
          isOpen={isCreateModalOpen}
          onClose={() => setIsCreateModalOpen(false)}
          onCreate={handleCreateNewProject}
        />

        {/* 全域 Toast 通知容器 */}
        <ToastContainer toasts={toasts} onDismiss={removeToast} />
      </div>
    </AuthGuard>
  );
}
