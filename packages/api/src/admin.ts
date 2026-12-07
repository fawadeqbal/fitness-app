import { z } from 'zod';

const count = z.coerce.number().int().min(0);
const timestamp = z.string().transform((value, ctx) => {
  const ms = Date.parse(value);
  if (Number.isNaN(ms)) {
    ctx.addIssue({ code: 'custom', message: 'timestamp' });
    return z.NEVER;
  }
  return ms;
});

/** Result of `admin_dashboard_stats(as_of, days)`. */
export const dashboardStatsSchema = z.object({
  total_users: count,
  new_users_7d: count,
  active_users_7d: count,
  workouts_7d: count,
  sets_7d: count,
  suspended_users: count,
  published_exercises: count,
  live_challenges: count,
  daily: z.array(
    z.object({ day: z.iso.date(), workouts: count, active_users: count, new_users: count }),
  ),
});

export interface DailyActivity {
  readonly day: string;
  readonly workouts: number;
  readonly activeUsers: number;
  readonly newUsers: number;
}

export interface DashboardStats {
  readonly totalUsers: number;
  readonly newUsers7d: number;
  readonly activeUsers7d: number;
  readonly workouts7d: number;
  readonly sets7d: number;
  readonly suspendedUsers: number;
  readonly publishedExercises: number;
  readonly liveChallenges: number;
  readonly daily: readonly DailyActivity[];
}

export const parseDashboardStats = (input: unknown): DashboardStats => {
  const s = dashboardStatsSchema.parse(input);
  return {
    totalUsers: s.total_users,
    newUsers7d: s.new_users_7d,
    activeUsers7d: s.active_users_7d,
    workouts7d: s.workouts_7d,
    sets7d: s.sets_7d,
    suspendedUsers: s.suspended_users,
    publishedExercises: s.published_exercises,
    liveChallenges: s.live_challenges,
    daily: s.daily.map((d) => ({
      day: d.day,
      workouts: d.workouts,
      activeUsers: d.active_users,
      newUsers: d.new_users,
    })),
  };
};

/** One row of `admin_list_users(search, page_size, page_offset)`. */
export const adminUserRowSchema = z.object({
  id: z.uuid(),
  // Guests (anonymous sign-ins) have no email until they link one.
  email: z.string().nullable(),
  display_name: z.string().nullable(),
  locale: z.string(),
  created_at: timestamp,
  workout_count: count,
  last_workout_at: timestamp.nullable(),
  is_admin: z.boolean(),
  suspended_at: timestamp.nullable(),
  total_count: count,
});

export interface AdminUser {
  readonly id: string;
  /** Null for a guest (anonymous sign-in) who has not linked an email yet. */
  readonly email: string | null;
  readonly displayName: string | null;
  readonly locale: string;
  /** Epoch ms. */
  readonly joinedAt: number;
  readonly workoutCount: number;
  readonly lastWorkoutAt: number | null;
  readonly isAdmin: boolean;
  readonly suspendedAt: number | null;
}

export interface AdminUserPage {
  readonly users: readonly AdminUser[];
  readonly total: number;
}

export const parseAdminUserPage = (input: unknown): AdminUserPage => {
  const rows = z.array(adminUserRowSchema).parse(input);
  return {
    total: rows[0]?.total_count ?? 0,
    users: rows.map((r) => ({
      id: r.id,
      email: r.email,
      displayName: r.display_name,
      locale: r.locale,
      joinedAt: r.created_at,
      workoutCount: r.workout_count,
      lastWorkoutAt: r.last_workout_at,
      isAdmin: r.is_admin,
      suspendedAt: r.suspended_at,
    })),
  };
};

/** `admin_audit_log` row. */
export const auditEntryRowSchema = z.object({
  id: z.coerce.number().int(),
  actor_id: z.uuid().nullable(),
  action: z.string(),
  target_type: z.string(),
  target_id: z.string(),
  created_at: timestamp,
});

export interface AuditEntry {
  readonly id: number;
  readonly actorId: string | null;
  readonly action: string;
  readonly targetType: string;
  readonly targetId: string;
  readonly createdAt: number;
}

export const parseAuditEntries = (input: unknown): readonly AuditEntry[] =>
  z
    .array(auditEntryRowSchema)
    .parse(input)
    .map((r) => ({
      id: r.id,
      actorId: r.actor_id,
      action: r.action,
      targetType: r.target_type,
      targetId: r.target_id,
      createdAt: r.created_at,
    }));
