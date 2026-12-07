// Database types in the shape `supabase gen types typescript --local` produces.
// Regenerate with `pnpm --filter @fitness/api db:types` after every migration; CI's db job
// fails if this file drifts from supabase/migrations.

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  public: {
    Tables: {
      admin_audit_log: {
        Row: {
          action: string;
          actor_id: string | null;
          created_at: string;
          id: number;
          target_id: string;
          target_type: string;
        };
        Insert: {
          action: string;
          actor_id?: string | null;
          created_at?: string;
          id?: never;
          target_id: string;
          target_type: string;
        };
        Update: {
          action?: string;
          actor_id?: string | null;
          created_at?: string;
          id?: never;
          target_id?: string;
          target_type?: string;
        };
        Relationships: [];
      };
      challenge_joins: {
        Row: {
          challenge_id: string;
          created_at: string;
          id: string;
          joined_at: string;
          updated_at: string;
          user_id: string;
        };
        Insert: {
          challenge_id: string;
          created_at?: string;
          id: string;
          joined_at: string;
          updated_at?: string;
          user_id?: string;
        };
        Update: {
          challenge_id?: string;
          created_at?: string;
          id?: string;
          joined_at?: string;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      challenges: {
        Row: {
          created_at: string;
          description_en: string;
          description_ur: string;
          ends_on: string;
          id: string;
          is_published: boolean;
          metric: string;
          starts_on: string;
          target: number;
          title_en: string;
          title_ur: string;
          updated_at: string;
        };
        Insert: {
          created_at?: string;
          description_en?: string;
          description_ur?: string;
          ends_on: string;
          id?: string;
          is_published?: boolean;
          metric: string;
          starts_on: string;
          target: number;
          title_en: string;
          title_ur?: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          description_en?: string;
          description_ur?: string;
          ends_on?: string;
          id?: string;
          is_published?: boolean;
          metric?: string;
          starts_on?: string;
          target?: number;
          title_en?: string;
          title_ur?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      coach_messages: {
        Row: {
          content: string | null;
          created_at: string;
          id: string;
          proposal: Json | null;
          proposal_status: string | null;
          role: string;
          safety_flags: string[];
          source: string;
          topic: string | null;
          updated_at: string;
          user_id: string;
        };
        Insert: {
          content?: string | null;
          created_at?: string;
          id: string;
          proposal?: Json | null;
          proposal_status?: string | null;
          role: string;
          safety_flags?: string[];
          source: string;
          topic?: string | null;
          updated_at?: string;
          user_id?: string;
        };
        Update: {
          content?: string | null;
          created_at?: string;
          id?: string;
          proposal?: Json | null;
          proposal_status?: string | null;
          role?: string;
          safety_flags?: string[];
          source?: string;
          topic?: string | null;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      daily_checkins: {
        Row: {
          created_at: string;
          day: string;
          id: string;
          mood: number | null;
          moved_workout: boolean;
          plan_off: boolean;
          training_place: string | null;
          updated_at: string;
          user_id: string;
        };
        Insert: {
          created_at?: string;
          day: string;
          id: string;
          mood?: number | null;
          moved_workout?: boolean;
          plan_off?: boolean;
          training_place?: string | null;
          updated_at?: string;
          user_id?: string;
        };
        Update: {
          created_at?: string;
          day?: string;
          id?: string;
          mood?: number | null;
          moved_workout?: boolean;
          plan_off?: boolean;
          training_place?: string | null;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      exercises: {
        Row: {
          category: string;
          created_at: string;
          equipment: string;
          family: string | null;
          id: string;
          is_published: boolean;
          kit: string[];
          level: string;
          mistakes: Json;
          motion_id: string | null;
          name_en: string;
          name_ur: string;
          pattern: string;
          places: string[];
          primary_muscles: string[];
          secondary_muscles: string[];
          set_kind: string;
          steps_en: string[];
          steps_ur: string[];
          tip_en: string;
          tip_ur: string;
          updated_at: string;
        };
        Insert: {
          category?: string;
          created_at?: string;
          equipment?: string;
          family?: string | null;
          id: string;
          is_published?: boolean;
          kit?: string[];
          level?: string;
          mistakes?: Json;
          motion_id?: string | null;
          name_en: string;
          name_ur?: string;
          pattern?: string;
          places?: string[];
          primary_muscles: string[];
          secondary_muscles?: string[];
          set_kind?: string;
          steps_en?: string[];
          steps_ur?: string[];
          tip_en?: string;
          tip_ur?: string;
          updated_at?: string;
        };
        Update: {
          category?: string;
          created_at?: string;
          equipment?: string;
          family?: string | null;
          id?: string;
          is_published?: boolean;
          kit?: string[];
          level?: string;
          mistakes?: Json;
          motion_id?: string | null;
          name_en?: string;
          name_ur?: string;
          pattern?: string;
          places?: string[];
          primary_muscles?: string[];
          secondary_muscles?: string[];
          set_kind?: string;
          steps_en?: string[];
          steps_ur?: string[];
          tip_en?: string;
          tip_ur?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      meal_logs: {
        Row: {
          carbs_g: number;
          created_at: string;
          fat_g: number;
          food_id: string | null;
          grams: number;
          id: string;
          kcal: number;
          logged_at: string;
          meal_type: string;
          name: string;
          protein_g: number;
          updated_at: string;
          user_id: string;
        };
        Insert: {
          carbs_g: number;
          created_at?: string;
          fat_g: number;
          food_id?: string | null;
          grams: number;
          id: string;
          kcal: number;
          logged_at: string;
          meal_type: string;
          name: string;
          protein_g: number;
          updated_at?: string;
          user_id?: string;
        };
        Update: {
          carbs_g?: number;
          created_at?: string;
          fat_g?: number;
          food_id?: string | null;
          grams?: number;
          id?: string;
          kcal?: number;
          logged_at?: string;
          meal_type?: string;
          name?: string;
          protein_g?: number;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      nutrition_goals: {
        Row: {
          activity: string | null;
          age_years: number | null;
          carbs_g: number;
          created_at: string;
          fat_g: number;
          goal: string | null;
          height_cm: number | null;
          id: string;
          kcal: number;
          protein_g: number;
          sex: string | null;
          updated_at: string;
          water_ml: number;
        };
        Insert: {
          activity?: string | null;
          age_years?: number | null;
          carbs_g: number;
          created_at?: string;
          fat_g: number;
          goal?: string | null;
          height_cm?: number | null;
          id?: string;
          kcal: number;
          protein_g: number;
          sex?: string | null;
          updated_at?: string;
          water_ml: number;
        };
        Update: {
          activity?: string | null;
          age_years?: number | null;
          carbs_g?: number;
          created_at?: string;
          fat_g?: number;
          goal?: string | null;
          height_cm?: number | null;
          id?: string;
          kcal?: number;
          protein_g?: number;
          sex?: string | null;
          updated_at?: string;
          water_ml?: number;
        };
        Relationships: [];
      };
      planned_entries: {
        Row: {
          activity: string | null;
          added_at: string;
          created_at: string;
          day: string;
          done_at: string | null;
          duration_min: number | null;
          id: string;
          kind: string;
          moves: Json;
          name: string | null;
          updated_at: string;
          user_id: string;
        };
        Insert: {
          activity?: string | null;
          added_at: string;
          created_at?: string;
          day: string;
          done_at?: string | null;
          duration_min?: number | null;
          id: string;
          kind: string;
          moves?: Json;
          name?: string | null;
          updated_at?: string;
          user_id?: string;
        };
        Update: {
          activity?: string | null;
          added_at?: string;
          created_at?: string;
          day?: string;
          done_at?: string | null;
          duration_min?: number | null;
          id?: string;
          kind?: string;
          moves?: Json;
          name?: string | null;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      profiles: {
        Row: {
          created_at: string;
          display_name: string | null;
          id: string;
          locale: string;
          updated_at: string;
          weight_unit: string;
        };
        Insert: {
          created_at?: string;
          display_name?: string | null;
          id: string;
          locale?: string;
          updated_at?: string;
          weight_unit?: string;
        };
        Update: {
          created_at?: string;
          display_name?: string | null;
          id?: string;
          locale?: string;
          updated_at?: string;
          weight_unit?: string;
        };
        Relationships: [];
      };
      site_settings: {
        Row: {
          download_label_en: string;
          download_label_ur: string;
          download_note_en: string;
          download_note_ur: string;
          download_url: string;
          id: boolean;
          updated_at: string;
        };
        Insert: {
          download_label_en?: string;
          download_label_ur?: string;
          download_note_en?: string;
          download_note_ur?: string;
          download_url?: string;
          id?: boolean;
          updated_at?: string;
        };
        Update: {
          download_label_en?: string;
          download_label_ur?: string;
          download_note_en?: string;
          download_note_ur?: string;
          download_url?: string;
          id?: boolean;
          updated_at?: string;
        };
        Relationships: [];
      };
      site_visits: {
        Row: {
          city: string | null;
          country_code: string | null;
          device: string;
          id: number;
          kind: string;
          locale: string;
          occurred_at: string;
          os: string;
          path: string;
          referrer_host: string | null;
          source: string;
          utm_campaign: string | null;
          utm_medium: string | null;
          utm_source: string | null;
          visitor_hash: string;
        };
        Insert: {
          city?: string | null;
          country_code?: string | null;
          device?: string;
          kind?: string;
          locale?: string;
          occurred_at?: string;
          os?: string;
          path?: string;
          referrer_host?: string | null;
          source?: string;
          utm_campaign?: string | null;
          utm_medium?: string | null;
          utm_source?: string | null;
          visitor_hash?: string;
        };
        Update: {
          city?: string | null;
          country_code?: string | null;
          device?: string;
          kind?: string;
          locale?: string;
          occurred_at?: string;
          os?: string;
          path?: string;
          referrer_host?: string | null;
          source?: string;
          utm_campaign?: string | null;
          utm_medium?: string | null;
          utm_source?: string | null;
          visitor_hash?: string;
        };
        Relationships: [];
      };
      staff_members: {
        Row: {
          created_at: string;
          created_by: string | null;
          role: string;
          user_id: string;
        };
        Insert: {
          created_at?: string;
          created_by?: string | null;
          role?: string;
          user_id: string;
        };
        Update: {
          created_at?: string;
          created_by?: string | null;
          role?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      training_profiles: {
        Row: {
          avoid_muscles: string[];
          birth_year: number;
          coach_style: string;
          created_at: string;
          diet: string;
          display_name: string | null;
          equipment: string[];
          experience: string;
          focus_muscles: string[];
          goal: string;
          gym_kit: string[] | null;
          height_cm: number;
          id: string;
          is_fasting: boolean;
          onboarded_at: string;
          plan_started_on: string;
          session_minutes: number;
          sex: string | null;
          training_days: number[];
          training_place: string;
          updated_at: string;
        };
        Insert: {
          avoid_muscles?: string[];
          birth_year: number;
          coach_style?: string;
          created_at?: string;
          diet?: string;
          display_name?: string | null;
          equipment?: string[];
          experience: string;
          focus_muscles?: string[];
          goal: string;
          gym_kit?: string[] | null;
          height_cm: number;
          id?: string;
          is_fasting?: boolean;
          onboarded_at: string;
          plan_started_on: string;
          session_minutes: number;
          sex?: string | null;
          training_days: number[];
          training_place: string;
          updated_at?: string;
        };
        Update: {
          avoid_muscles?: string[];
          birth_year?: number;
          coach_style?: string;
          created_at?: string;
          diet?: string;
          display_name?: string | null;
          equipment?: string[];
          experience?: string;
          focus_muscles?: string[];
          goal?: string;
          gym_kit?: string[] | null;
          height_cm?: number;
          id?: string;
          is_fasting?: boolean;
          onboarded_at?: string;
          plan_started_on?: string;
          session_minutes?: number;
          sex?: string | null;
          training_days?: number[];
          training_place?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      user_suspensions: {
        Row: {
          reason: string;
          suspended_at: string;
          suspended_by: string | null;
          user_id: string;
        };
        Insert: {
          reason?: string;
          suspended_at?: string;
          suspended_by?: string | null;
          user_id: string;
        };
        Update: {
          reason?: string;
          suspended_at?: string;
          suspended_by?: string | null;
          user_id?: string;
        };
        Relationships: [];
      };
      water_logs: {
        Row: {
          amount_ml: number;
          created_at: string;
          id: string;
          logged_at: string;
          updated_at: string;
          user_id: string;
        };
        Insert: {
          amount_ml: number;
          created_at?: string;
          id: string;
          logged_at: string;
          updated_at?: string;
          user_id?: string;
        };
        Update: {
          amount_ml?: number;
          created_at?: string;
          id?: string;
          logged_at?: string;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      weight_logs: {
        Row: {
          created_at: string;
          id: string;
          measured_at: string;
          updated_at: string;
          user_id: string;
          weight_kg: number;
        };
        Insert: {
          created_at?: string;
          id: string;
          measured_at: string;
          updated_at?: string;
          user_id?: string;
          weight_kg: number;
        };
        Update: {
          created_at?: string;
          id?: string;
          measured_at?: string;
          updated_at?: string;
          user_id?: string;
          weight_kg?: number;
        };
        Relationships: [];
      };
      workout_sessions: {
        Row: {
          created_at: string;
          finished_at: string | null;
          id: string;
          plan_id: string;
          started_at: string;
          updated_at: string;
          user_id: string;
        };
        Insert: {
          created_at?: string;
          finished_at?: string | null;
          id: string;
          plan_id: string;
          started_at: string;
          updated_at?: string;
          user_id?: string;
        };
        Update: {
          created_at?: string;
          finished_at?: string | null;
          id?: string;
          plan_id?: string;
          started_at?: string;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      workout_sets: {
        Row: {
          completed_at: string;
          created_at: string;
          exercise_id: string;
          id: string;
          kind: string;
          session_id: string;
          set_number: number;
          updated_at: string;
          user_id: string;
          value: number;
          weight_kg: number | null;
        };
        Insert: {
          completed_at: string;
          created_at?: string;
          exercise_id: string;
          id: string;
          kind: string;
          session_id: string;
          set_number: number;
          updated_at?: string;
          user_id?: string;
          value: number;
          weight_kg?: number | null;
        };
        Update: {
          completed_at?: string;
          created_at?: string;
          exercise_id?: string;
          id?: string;
          kind?: string;
          session_id?: string;
          set_number?: number;
          updated_at?: string;
          user_id?: string;
          value?: number;
          weight_kg?: number | null;
        };
        Relationships: [
          {
            foreignKeyName: 'workout_sets_session_id_fkey';
            columns: ['session_id'];
            isOneToOne: false;
            referencedRelation: 'workout_sessions';
            referencedColumns: ['id'];
          },
        ];
      };
    };
    Views: { [_ in never]: never };
    Functions: {
      admin_analytics: { Args: { as_of: string; weeks?: number }; Returns: Json };
      admin_dashboard_stats: { Args: { as_of: string; days?: number }; Returns: Json };
      admin_delete_user: { Args: { target_user_id: string }; Returns: undefined };
      admin_list_users: {
        Args: { page_offset?: number; page_size?: number; search?: string };
        Returns: {
          created_at: string;
          display_name: string | null;
          email: string;
          id: string;
          is_admin: boolean;
          last_workout_at: string | null;
          locale: string;
          suspended_at: string | null;
          total_count: number;
          workout_count: number;
        }[];
      };
      admin_set_staff: {
        Args: { make_admin: boolean; target_user_id: string };
        Returns: undefined;
      };
      admin_set_suspended: {
        Args: { reason?: string; suspended: boolean; target_user_id: string };
        Returns: undefined;
      };
      admin_traffic: { Args: { as_of: string; days?: number }; Returns: Json };
      delete_my_account: { Args: never; Returns: undefined };
      export_my_account: { Args: never; Returns: Json };
      exercise_mistakes_valid: { Args: { mistakes: Json }; Returns: boolean };
      is_admin: { Args: never; Returns: boolean };
      is_suspended: { Args: never; Returns: boolean };
      owns_session: { Args: { target_session_id: string }; Returns: boolean };
      record_site_visit: {
        Args: {
          p_city: string;
          p_country_code: string;
          p_device: string;
          p_kind: string;
          p_locale: string;
          p_os: string;
          p_path: string;
          p_referrer_host: string;
          p_source: string;
          p_utm_campaign: string;
          p_utm_medium: string;
          p_utm_source: string;
          p_visitor_hash: string;
        };
        Returns: boolean;
      };
      text_items_within: {
        Args: { items: string[]; max_length: number };
        Returns: boolean;
      };
    };
    Enums: { [_ in never]: never };
    CompositeTypes: { [_ in never]: never };
  };
};
