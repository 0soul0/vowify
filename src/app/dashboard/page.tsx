/* eslint-disable react-hooks/rules-of-hooks */
"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  FolderHeart,
  Plus,
  Heart,
  Calendar,
  MapPin,
  Trash2,
  ArrowRight,
  X,
  Sparkles,
} from "lucide-react";
import { useAuth } from "@/shared/context/AuthContext";
import { useI18n, LanguageSwitcher } from "@/shared/i18n/I18nContext";
import { UserMenu } from "@/shared/components/UserMenu";
import { Portal } from "@/shared/components/Portal";
import { ROUTES } from "@/constants/routes";
import {
  getProjectsAction,
  createProjectAction,
  deleteProjectAction,
} from "@/actions/projects";
import type { VowifyProject } from "@/shared/type";
import Loading from "@/shared/components/Loading";
import { DeleteConfirmModal } from "@/shared/components/DeleteConfirmModal";
import { CreateProjectSchema } from "@/shared/schemas/projectSchema";
import { formDataToObject, getErrorMsg } from "@/shared/utils/formHelper";
import { AuthErrorAlert } from "@/features/auth";
import VintageGalleryMagnifier from "@/features/dashboard/components/blocks/components/05-gallery/vintage/VintageGalleryMagnifier";
import VintageGoogleMap from "@/features/dashboard/components/blocks/components/03-where-and-when/google-map/GoogleMap";
import { title } from "process";
import AgedRelicMap from "@/features/dashboard/components/blocks/components/03-where-and-when/google-map/GoogleMap";
import PolaroidBoardMap from "@/features/dashboard/components/blocks/components/03-where-and-when/google-map/GoogleMap";
import { VintageScheduleModule } from "@/features/dashboard/components/blocks/components/04-timeline/schedule/VintageScheduleModule";
import VintageWeddingFrame from "@/features/dashboard/components/blocks/components/01-hero-section/vintage/VintageWeddingHero";
import { RsvpCardModule } from "@/features/dashboard/components/blocks/components/06-rsvp/wax-seal/RsvpCardModule";
import TypewriterInvitation from "@/features/dashboard/components/blocks/components/00-invitation/typewriter/TypewriterInvitation";

const ProjectItems = ({
  projects,
  isLoading,
  openCreateModal,
  handleDeleteProject,
}: {
  projects: VowifyProject[];
  isLoading: boolean;
  openCreateModal: (b: boolean) => void;
  handleDeleteProject: (id: string) => void;
}) => {
  const { t } = useI18n();
  const router = useRouter();

  if (isLoading) {
    return (
      <div className="min-h-100 flex flex-col items-center justify-start pt-20 text-center p-6 select-none">
        <Loading />
      </div>
    );
  }

  if (projects.length === 0) {
    return (
      <div className="py-20 text-center rounded-3xl bg-white border border-border p-8 shadow-xs max-w-md mx-auto space-y-4">
        <div className="w-16 h-16 rounded-full bg-surface border border-border flex items-center justify-center mx-auto text-text">
          <Heart className="w-8 h-8 text-accent" />
        </div>
        <div className="space-y-1">
          <h3 className="font-serif text-lg font-bold text-text">
            {t("emptyProjects")}
          </h3>
          <p className="text-xs text-muted">{t("emptyProjectsDesc")}</p>
        </div>
        <button
          onClick={() => openCreateModal(true)}
          className="px-6 py-2.5 rounded-full bg-primary text-text-inverse text-xs font-medium shadow-xs"
        >
          {t("newProject")}
        </button>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {projects.map((project) => {
        const formattedDate = project.wedding_date
          ? project.wedding_date.slice(0, 10)
          : "";

        const navigateToDetail = () => {
          router.push(ROUTES.DASHBOARD_DETAIL(project.id));
        };

        return (
          <div
            key={project.id}
            onClick={navigateToDetail}
            className="cursor-pointer transition-all duration-300 rounded-3xl bg-white border border-border overflow-hidden shadow-xs hover:border-accent hover:shadow-[0_12px_30px_rgba(45,59,54,0.06)] flex flex-col justify-between group"
          >
            {/* 卡片封面頂部 */}
            <div className="relative h-44 overflow-hidden bg-stone-100">
              <img
                alt="項目代稱"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 brightness-[0.85]"
                src={
                  project.photos_url ||
                  "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&q=85&w=800"
                }
              />

              <div className="absolute bottom-3.5 inset-x-4 text-white space-y-0.5">
                <span className="text-[14px] uppercase tracking-wider text-accent font-medium">
                  {project.groom_name} & {project.bride_name}
                </span>
                <h3 className="font-serif text-lg font-bold text-text-inverse truncate">
                  {project.project_name}
                </h3>
              </div>
            </div>

            {/* 卡片內文 */}
            <div className="p-5 space-y-4">
              <div className="space-y-1.5 text-xs text-subtle">
                <div className="flex items-center gap-2">
                  <Calendar className="w-3.5 h-3.5 text-accent shrink-0" />
                  <span>{formattedDate || "尚未設定日期"}</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                  <span className="truncate">
                    {project.address || "尚未設定宴客地點"}
                  </span>
                </div>
              </div>

              {/* 操作按鈕 */}
              <div className="pt-2 flex items-center justify-between gap-2 border-t border-border/70">
                <button
                  onClick={() => handleDeleteProject(project.id)}
                  className="p-2 rounded-xl text-stone-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                  title={t("deleteProject")}
                >
                  <Trash2 className="w-4 h-4" />
                </button>

                <button
                  onClick={navigateToDetail}
                  className="cursor-pointer transition-all duration-300 flex-1 py-2.5 rounded-xl bg-primary hover:bg-primary-hover text-text-inverse text-xs font-semibold shadow-xs flex items-center justify-center gap-1.5"
                >
                  <span>{t("enterDashboard")}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-accent" />
                </button>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

const DashboardPage = () => {
  const router = useRouter();
  const { t } = useI18n();
  const { user, isAuthenticated, isLoading: isAuthLoading } = useAuth();

  const [projects, setProjects] = useState<VowifyProject[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [projectId, setProjectId] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const userId = user?.id;

  const loadProjects = useCallback(async () => {
    if (!userId) return;
    try {
      const formData = new FormData();
      formData.append("user_id", userId);
      const res = await getProjectsAction(formData);
      if (res.success && res.datas) {
        setProjects(res.datas as VowifyProject[]);
      }
    } catch (err) {
      console.error("取得專案失敗:", err);
    } finally {
      setIsLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    if (isAuthLoading || !isAuthenticated || !userId) return;
    Promise.resolve().then(() => {
      loadProjects();
    });
  }, [isAuthenticated, isAuthLoading, userId, loadProjects]);

  // 2. 建立專案 (呼叫 createProjectAction)
  const handleCreateProject = async (
    e: React.SyntheticEvent<HTMLFormElement>,
  ) => {
    e.preventDefault();

    if (!userId) {
      return { success: false, error: "請先登入才能建立專案" };
    }

    try {
      const formData = new FormData(e.currentTarget);
      formData.append("user_id", userId);
      const validated = CreateProjectSchema.safeParse(
        formDataToObject(formData),
      );
      if (!validated.success) {
        setErrorMsg(getErrorMsg(validated, t));
        return;
      }

      setIsSubmitting(true);
      const res = await createProjectAction(formData);
      if (res.success && res.data) {
        setIsModalOpen(false);
        router.push(ROUTES.DASHBOARD_DETAIL(res.data.id));
      } else {
        setErrorMsg(res.error || "建立專案失敗");
        return;
      }
    } catch (err) {
      console.error("建立專案錯誤:", err);
      setErrorMsg("建立專案發生錯誤");
    } finally {
      setIsSubmitting(false);
    }
  };

  // 3. 刪除專案 (呼叫 deleteProjectAction)
  const handleDeleteProject = async (projectId: string) => {
    if (!userId) return;

    try {
      const res = await deleteProjectAction(projectId, userId);
      if (res.success) {
        setProjectId("");
        setProjects((prev) => prev.filter((p) => p.id !== projectId));
      } else {
        setErrorMsg(res.error || "刪除專案失敗");
      }
    } catch (err) {
      console.error("刪除專案錯誤:", err);
      setErrorMsg("刪除專案發生錯誤");
    }
  };

  return (
    <div className="min-h-screen bg-bg text-text p-6 lg:p-12 animate-in fade-in duration-300">
      <div className="max-w-6xl mx-auto space-y-10">
        {/* 頂部 Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-border">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-primary flex items-center justify-center text-accent">
                <FolderHeart className="w-4 h-4" />
              </div>
              <h1 className="font-serif text-2xl sm:text-3xl font-bold text-text tracking-tight">
                {t("projectsHub")}
              </h1>
            </div>
            <p className="text-xs sm:text-sm text-muted">
              {t("projectsHubDesc")}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <LanguageSwitcher />
            <UserMenu />

            <button
              onClick={() => setIsModalOpen(true)}
              className="px-5 py-2.5 rounded-full bg-primary hover:bg-primary-hover text-text-inverse text-xs font-semibold shadow-xs flex items-center justify-center gap-2 transition-all hover:scale-102"
            >
              <Plus className="w-4 h-4 text-accent" />
              <span>{t("newProject")}</span>
            </button>
          </div>
        </div>

        <ProjectItems
          projects={projects}
          isLoading={isLoading}
          openCreateModal={setIsModalOpen}
          handleDeleteProject={(projectId) => setProjectId(projectId)}
        />
      </div>

      <DeleteConfirmModal
        isOpen={!!projectId}
        onClose={() => setProjectId("")}
        onConfirm={() => handleDeleteProject(projectId)}
        title="確定刪除專案"
      />

      {/* 建立專案 Modal */}
      {isModalOpen && (
        <Portal>
          <div className="fixed inset-0 z-50 grid place-items-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-200">
            <div className="w-full max-w-lg rounded-3xl bg-white border border-border shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
              <div className="flex items-center justify-between p-6 border-b border-border bg-background">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center text-accent">
                    <Sparkles className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-serif text-lg font-bold text-text">
                      {t("newProject")}
                    </h3>
                    <p className="text-xs text-muted">
                      填寫基本資訊，即可直接建立專案
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => setIsModalOpen(false)}
                  className="p-1.5 rounded-lg text-stone-400 hover:text-stone-700 hover:bg-stone-200/50 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form
                onSubmit={handleCreateProject}
                className="p-6 space-y-4 text-xs"
              >
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-medium text-subtle mb-1">
                      {t("groomNameLabel")} *
                    </label>
                    <input
                      type="text"
                      required
                      name="groom_name"
                      placeholder="例：陳小明"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-field-bg border border-border text-text focus:outline-hidden focus:border-accent focus:bg-white text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-subtle mb-1">
                      {t("brideNameLabel")} *
                    </label>
                    <input
                      type="text"
                      name="bride_name"
                      required
                      placeholder="例：林美美"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-field-bg border border-border text-text focus:outline-hidden focus:border-accent focus:bg-white text-xs"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-subtle mb-1">
                    {t("weddingDateLabel")} *
                  </label>
                  <input
                    type="date"
                    name="wedding_date"
                    required
                    className="w-full px-3.5 py-2.5 rounded-xl bg-field-bg border border-border text-text focus:outline-hidden focus:border-accent focus:bg-white text-xs"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-subtle mb-1">
                    {t("projectTitleLabel")}
                  </label>
                  <input
                    type="text"
                    name="project_name"
                    placeholder="例：台北寒舍艾美婚宴 / 高雄歸寧宴"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-field-bg border border-border text-text focus:outline-hidden focus:border-accent focus:bg-white text-xs"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-subtle mb-1">
                    {t("venueLabel")} (選填)
                  </label>
                  <input
                    type="text"
                    name="address"
                    placeholder="例：台北寒舍艾美酒店 3F 琥珀廳"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-field-bg border border-border text-text focus:outline-hidden focus:border-accent focus:bg-white text-xs"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-subtle mb-1">
                    專屬網址別名 (Slug，選填)
                  </label>
                  <input
                    type="text"
                    name="slug"
                    placeholder="例：ming-and-mei-2027"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-field-bg border border-border text-text focus:outline-hidden focus:border-accent focus:bg-white text-xs"
                  />
                </div>

                <div className="flex items-center justify-end gap-3 pt-4 border-t border-border">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-5 py-2.5 rounded-xl border border-border text-stone-600 hover:bg-backgroundtransition-colors"
                  >
                    {t("cancel")}
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="px-6 py-2.5 rounded-xl bg-primary hover:bg-primary-hover disabled:opacity-50 text-text-inverse font-medium shadow-xs flex items-center gap-1.5 transition-colors"
                  >
                    <span>
                      {isSubmitting ? t("loading") : t("createAndEnter")}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 text-accent" />
                  </button>
                </div>
              </form>
            </div>
          </div>

          {/* Error Message */}
          <AuthErrorAlert message={errorMsg} />
        </Portal>
      )}
    </div>
  );
};

const text = () => {
  const [isOpeningFinished, setIsOpeningFinished] = useState(false);

  const handleOpeningComplete = useCallback(() => {
    setIsOpeningFinished(true);
    console.log("電子喜帖開啟動畫完成，已無縫載入落地頁！");
  }, []);
  // #242039   "radial-gradient(ellipse at 50% 45%, #242039 0%, #11101e 45%, #080711 100%)",
  const getBgStyle = {
    background:
      "radial-gradient(ellipse at 50% 45%, #242039 0%, #11101e 45%, #080711 100%)",
  };

  return (
    <>
      <main className="min-h-screen w-full">
        <TypewriterInvitation />;
        <VintageWeddingFrame
          photoUrl="https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&q=80&w=1200"
          altText="復古婚禮紀念照"
        />
        <VintageScheduleModule
          weddingSlug="lin-chen-2024"
          theme="parchment"
          enableTypewriter={true}
          onRsvpSuccess={(guestName: any) => {
            console.log(`賓客 ${guestName} 已完成回覆`);
          }}
        />
        <PolaroidBoardMap
          query="台北市大同區迪化街一段"
          caption="大稻埕 · 舊日相聚之地"
          subCaption="ARCHIVE · 01"
          zoom={16}
        />
        <VintageGalleryMagnifier
          title="GALLERY"
          magnification={2.1}
          lensSize={260}
        />

       <RsvpCardModule />
      </main>
    </>
  );
};

export default text;
