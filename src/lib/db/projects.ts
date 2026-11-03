import { supabase, DB_TABLES } from '@/lib/supabase';
import type { WeddingProject, Guest, InvitationConfig } from '@/features/dashboard/types';

// ─── DB row 型別 (符合實際 Supabase 02_vowify_projects schema) ───────────────

export interface DbProject {
  id: string;
  user_id: string | null;
  project_name: string | null;
  groom_name: string | null;
  bride_name: string | null;
  wedding_date: string | null;
  address: string | null;
  slug: string | null;
  created_at: string;
  update_at?: string | null;
}

export interface DbGuest {
  id: string;
  project_id: string;
  name: string;
  phone: string;
  email: string | null;
  status?: 'attending' | 'declined' | 'pending';
  attendee_count?: number;
  attendees_count?: number;
  is_vegetarian?: boolean;
  vegetarian_count?: number;
  need_baby_chair?: boolean;
  baby_chair_count?: number;
  relation?: 'groom' | 'bride' | 'mutual' | 'family';
  table_number?: string | null;
  message?: string | null;
  created_at: string;
}

// ─── mapper: DB row → Frontend type ─────────────────────────────────────────

export function mapDbProjectToFrontend(row: DbProject, guests: Guest[] = []): WeddingProject {
  const config = buildDefaultConfig(row);
  return {
    id: row.id,
    title: row.project_name || `${row.groom_name || ''} & ${row.bride_name || ''} 婚禮`,
    groomName: row.groom_name || '',
    brideName: row.bride_name || '',
    weddingDate: row.wedding_date ? row.wedding_date.slice(0, 10) : '',
    weddingVenue: row.address || '',
    coverPhotoUrl: config.coverPhotoUrl,
    isPublished: config.isPublished,
    slug: row.slug || row.id,
    invitationConfig: {
      ...config,
      id: row.id,
      title: row.project_name || '',
      slug: row.slug || row.id,
      groomName: row.groom_name || '',
      brideName: row.bride_name || '',
      weddingDate: row.wedding_date ? row.wedding_date.slice(0, 10) : '',
      address: row.address || '',
      weddingVenue: row.address || '',
    },
    guests,
    createdAt: row.created_at || new Date().toISOString(),
  };
}

function buildDefaultConfig(row: DbProject): InvitationConfig {
  const formattedDate = row.wedding_date ? row.wedding_date.slice(0, 10) : '';
  return {
    id: row.id,
    title: row.project_name || '',
    slug: row.slug || row.id,
    isPublished: true,
    groomName: row.groom_name || '',
    brideName: row.bride_name || '',
    weddingDate: formattedDate,
    weddingTime: '12:00',
    weddingVenue: row.address || '',
    banquetHall: '',
    address: row.address || '',
    googleMapUrl: '',
    coverPhotoUrl: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&q=85&w=1200',
    coverQuote: '「在浩瀚宇宙中，我們於此相遇、許下永恆諾言。」',
    themeStyle: 'champagne',
    storyTitle: 'Our Love Story',
    storyDescription: '',
    milestones: [],
    gallery: [],
    musicUrl: '',
    musicTitle: '',
    musicAutoPlay: false,
    rsvpDeadline: '',
    rsvpNotice: '',
    allowPlusOne: true,
    allowBabyChair: true,
  };
}

export function mapDbGuestToFrontend(row: DbGuest): Guest {
  return {
    id: row.id,
    name: row.name,
    phone: row.phone,
    email: row.email ?? undefined,
    status: row.status ?? 'pending',
    attendeesCount: row.attendees_count ?? row.attendee_count ?? 1,
    isVegetarian: row.is_vegetarian ?? false,
    vegetarianCount: row.vegetarian_count ?? 0,
    needBabyChair: row.need_baby_chair ?? false,
    babyChairCount: row.baby_chair_count ?? 0,
    relation: row.relation ?? 'mutual',
    tableNumber: row.table_number ?? undefined,
    message: row.message ?? undefined,
    createdAt: row.created_at,
  };
}

// ─── Projects CRUD (串接 02_vowify_projects) ───────────────────────────────────

export async function fetchProjects(userId: string): Promise<WeddingProject[]> {
  try {
    const { data: projectRows, error } = await supabase
      .from(DB_TABLES.PROJECTS)
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Supabase fetchProjects 失敗:', error);
      throw error;
    }

    if (!projectRows || projectRows.length === 0) {
      return [];
    }

    const projectIds = projectRows.map((p: DbProject) => p.id);

    const guestsByProject: Record<string, Guest[]> = {};
    try {
      const { data: guestRows, error: guestError } = await supabase
        .from(DB_TABLES.GUESTS)
        .select('*')
        .in('project_id', projectIds);

      if (!guestError && guestRows) {
        for (const g of (guestRows ?? []) as DbGuest[]) {
          if (!guestsByProject[g.project_id]) guestsByProject[g.project_id] = [];
          guestsByProject[g.project_id].push(mapDbGuestToFrontend(g));
        }
      }
    } catch {
      // 容許 guests 表異常時依然正常返回 projects
    }

    return projectRows.map((row: DbProject) =>
      mapDbProjectToFrontend(row, guestsByProject[row.id] ?? [])
    );
  } catch (err) {
    console.error('fetchProjects error:', err);
    throw err;
  }
}

export async function fetchProjectById(projectId: string): Promise<WeddingProject | null> {
  const { data: projectRow, error } = await supabase
    .from(DB_TABLES.PROJECTS)
    .select('*')
    .eq('id', projectId)
    .single();

  if (error || !projectRow) {
    return null;
  }

  let guests: Guest[] = [];
  try {
    const { data: guestRows } = await supabase
      .from(DB_TABLES.GUESTS)
      .select('*')
      .eq('project_id', projectId);

    if (guestRows) {
      guests = (guestRows as DbGuest[]).map(mapDbGuestToFrontend);
    }
  } catch {
    // 容許 guests 表異常
  }

  return mapDbProjectToFrontend(projectRow as DbProject, guests);
}

export async function createProject(
  userId: string,
  project: WeddingProject
): Promise<WeddingProject> {
  const insertPayload = {
    user_id: userId,
    project_name: project.title,
    groom_name: project.groomName,
    bride_name: project.brideName,
    wedding_date: project.weddingDate ? new Date(project.weddingDate).toISOString() : null,
    slug: project.slug,
    address: project.weddingVenue || project.invitationConfig?.address || null,
  };

  const { data, error } = await supabase
    .from(DB_TABLES.PROJECTS)
    .insert(insertPayload)
    .select()
    .single();

  if (error || !data) {
    console.error('Supabase createProject 失敗:', error);
    throw new Error(error?.message || '建立專案失敗');
  }

  return mapDbProjectToFrontend(data as DbProject, []);
}

export async function updateProject(
  projectId: string,
  config: InvitationConfig
): Promise<void> {
  const updatePayload = {
    project_name: config.title,
    groom_name: config.groomName,
    bride_name: config.brideName,
    wedding_date: config.weddingDate ? new Date(config.weddingDate).toISOString() : null,
    slug: config.slug,
    address: config.weddingVenue || config.address || null,
    update_at: new Date().toISOString(),
  };

  const { error } = await supabase
    .from(DB_TABLES.PROJECTS)
    .update(updatePayload)
    .eq('id', projectId);

  if (error) {
    console.error('Supabase updateProject 失敗:', error);
    throw new Error(error.message);
  }
}

export async function deleteProject(projectId: string): Promise<void> {
  const { error } = await supabase
    .from(DB_TABLES.PROJECTS)
    .delete()
    .eq('id', projectId);

  if (error) {
    console.error('Supabase deleteProject 失敗:', error);
    throw new Error(error.message);
  }
}

// ─── Guests CRUD ─────────────────────────────────────────────────────────────

export async function upsertGuests(projectId: string, guests: Guest[]): Promise<Guest[]> {
  try {
    const payload = guests.map((g) => ({
      id: g.id,
      project_id: projectId,
      name: g.name,
      phone: g.phone,
      email: g.email || null,
      status: g.status,
      attendees_count: g.attendeesCount,
      is_vegetarian: g.isVegetarian,
      vegetarian_count: g.vegetarianCount || 0,
      need_baby_chair: g.needBabyChair,
      baby_chair_count: g.babyChairCount || 0,
      relation: g.relation,
      table_number: g.tableNumber || null,
      message: g.message || null,
    }));

    const { error } = await supabase
      .from(DB_TABLES.GUESTS)
      .upsert(payload);

    if (error) console.warn('Supabase upsertGuests 失敗:', error);
  } catch (err) {
    console.warn('upsertGuests error:', err);
  }
  return guests;
}

export async function deleteGuest(guestId: string): Promise<void> {
  try {
    await supabase
      .from(DB_TABLES.GUESTS)
      .delete()
      .eq('id', guestId);
  } catch (err) {
    console.warn('deleteGuest error:', err);
  }
}
