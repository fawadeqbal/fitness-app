// Database types in the shape `supabase gen types typescript --local` produces.
// Regenerate with `pnpm --filter @fitness/api db:types` after every migration; CI's db job
// fails if this file drifts from supabase/migrations.

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  public: {
    Tables: {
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
      owns_session: { Args: { target_session_id: string }; Returns: boolean };
    };
    Enums: { [_ in never]: never };
    CompositeTypes: { [_ in never]: never };
  };
};
