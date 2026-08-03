export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.15"
  }
  public: {
    Tables: {
      charger_commands: {
        Row: {
          acknowledged_at: string | null
          charger_id: string
          connector_id: string | null
          created_at: string
          created_by: string | null
          error: string | null
          id: string
          payload: Json
          status: Database["public"]["Enums"]["command_status"]
          type: Database["public"]["Enums"]["command_type"]
        }
        Insert: {
          acknowledged_at?: string | null
          charger_id: string
          connector_id?: string | null
          created_at?: string
          created_by?: string | null
          error?: string | null
          id?: string
          payload?: Json
          status?: Database["public"]["Enums"]["command_status"]
          type: Database["public"]["Enums"]["command_type"]
        }
        Update: {
          acknowledged_at?: string | null
          charger_id?: string
          connector_id?: string | null
          created_at?: string
          created_by?: string | null
          error?: string | null
          id?: string
          payload?: Json
          status?: Database["public"]["Enums"]["command_status"]
          type?: Database["public"]["Enums"]["command_type"]
        }
        Relationships: [
          {
            foreignKeyName: "charger_commands_charger_id_fkey"
            columns: ["charger_id"]
            isOneToOne: false
            referencedRelation: "chargers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "charger_commands_connector_id_fkey"
            columns: ["connector_id"]
            isOneToOne: false
            referencedRelation: "connectors"
            referencedColumns: ["id"]
          },
        ]
      }
      charger_events: {
        Row: {
          charger_id: string | null
          charger_serial: string | null
          id: number
          payload: Json
          processed_at: string | null
          received_at: string
          type: string
        }
        Insert: {
          charger_id?: string | null
          charger_serial?: string | null
          id?: number
          payload?: Json
          processed_at?: string | null
          received_at?: string
          type: string
        }
        Update: {
          charger_id?: string | null
          charger_serial?: string | null
          id?: number
          payload?: Json
          processed_at?: string | null
          received_at?: string
          type?: string
        }
        Relationships: [
          {
            foreignKeyName: "charger_events_charger_id_fkey"
            columns: ["charger_id"]
            isOneToOne: false
            referencedRelation: "chargers"
            referencedColumns: ["id"]
          },
        ]
      }
      chargers: {
        Row: {
          connector_count: number
          created_at: string
          enabled: boolean
          firmware_version: string | null
          id: string
          last_heartbeat: string | null
          max_output_pct: number
          model: string | null
          serial: string
          station_id: string
          status: Database["public"]["Enums"]["charger_status"]
          updated_at: string
          vendor: string | null
        }
        Insert: {
          connector_count?: number
          created_at?: string
          enabled?: boolean
          firmware_version?: string | null
          id?: string
          last_heartbeat?: string | null
          max_output_pct?: number
          model?: string | null
          serial: string
          station_id: string
          status?: Database["public"]["Enums"]["charger_status"]
          updated_at?: string
          vendor?: string | null
        }
        Update: {
          connector_count?: number
          created_at?: string
          enabled?: boolean
          firmware_version?: string | null
          id?: string
          last_heartbeat?: string | null
          max_output_pct?: number
          model?: string | null
          serial?: string
          station_id?: string
          status?: Database["public"]["Enums"]["charger_status"]
          updated_at?: string
          vendor?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "chargers_station_id_fkey"
            columns: ["station_id"]
            isOneToOne: false
            referencedRelation: "stations"
            referencedColumns: ["id"]
          },
        ]
      }
      connectors: {
        Row: {
          charger_id: string
          connector_index: number
          id: string
          label: string
          lock_battery_pct: number | null
          lock_state: string | null
          power_kw: number
          space_occupied: boolean | null
          status: Database["public"]["Enums"]["connector_status"]
          type: string
          updated_at: string
        }
        Insert: {
          charger_id: string
          connector_index?: number
          id?: string
          label: string
          lock_battery_pct?: number | null
          lock_state?: string | null
          power_kw?: number
          space_occupied?: boolean | null
          status?: Database["public"]["Enums"]["connector_status"]
          type?: string
          updated_at?: string
        }
        Update: {
          charger_id?: string
          connector_index?: number
          id?: string
          label?: string
          lock_battery_pct?: number | null
          lock_state?: string | null
          power_kw?: number
          space_occupied?: boolean | null
          status?: Database["public"]["Enums"]["connector_status"]
          type?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "connectors_charger_id_fkey"
            columns: ["charger_id"]
            isOneToOne: false
            referencedRelation: "chargers"
            referencedColumns: ["id"]
          },
        ]
      }
      drivers: {
        Row: {
          created_at: string
          default_pay_method: Database["public"]["Enums"]["pay_method"]
          display_name: string | null
          id: string
          phone: string | null
          updated_at: string
          user_id: string | null
          wallet_balance_rwf: number
        }
        Insert: {
          created_at?: string
          default_pay_method?: Database["public"]["Enums"]["pay_method"]
          display_name?: string | null
          id?: string
          phone?: string | null
          updated_at?: string
          user_id?: string | null
          wallet_balance_rwf?: number
        }
        Update: {
          created_at?: string
          default_pay_method?: Database["public"]["Enums"]["pay_method"]
          display_name?: string | null
          id?: string
          phone?: string | null
          updated_at?: string
          user_id?: string | null
          wallet_balance_rwf?: number
        }
        Relationships: []
      }
      faults: {
        Row: {
          charger_id: string
          cleared_at: string | null
          code: string
          connector_id: string | null
          id: string
          label: string
          raised_at: string
          severity: Database["public"]["Enums"]["fault_severity"]
        }
        Insert: {
          charger_id: string
          cleared_at?: string | null
          code: string
          connector_id?: string | null
          id?: string
          label: string
          raised_at?: string
          severity?: Database["public"]["Enums"]["fault_severity"]
        }
        Update: {
          charger_id?: string
          cleared_at?: string | null
          code?: string
          connector_id?: string | null
          id?: string
          label?: string
          raised_at?: string
          severity?: Database["public"]["Enums"]["fault_severity"]
        }
        Relationships: [
          {
            foreignKeyName: "faults_charger_id_fkey"
            columns: ["charger_id"]
            isOneToOne: false
            referencedRelation: "chargers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "faults_connector_id_fkey"
            columns: ["connector_id"]
            isOneToOne: false
            referencedRelation: "connectors"
            referencedColumns: ["id"]
          },
        ]
      }
      meter_values: {
        Row: {
          connector_id: string | null
          current: number | null
          id: number
          kwh: number | null
          power_kw: number | null
          session_id: string
          soc: number | null
          temp_c: number | null
          ts: string
          voltage: number | null
        }
        Insert: {
          connector_id?: string | null
          current?: number | null
          id?: number
          kwh?: number | null
          power_kw?: number | null
          session_id: string
          soc?: number | null
          temp_c?: number | null
          ts?: string
          voltage?: number | null
        }
        Update: {
          connector_id?: string | null
          current?: number | null
          id?: number
          kwh?: number | null
          power_kw?: number | null
          session_id?: string
          soc?: number | null
          temp_c?: number | null
          ts?: string
          voltage?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "meter_values_connector_id_fkey"
            columns: ["connector_id"]
            isOneToOne: false
            referencedRelation: "connectors"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "meter_values_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      operators: {
        Row: {
          airtel_merchant_id: string | null
          created_at: string
          id: string
          momo_merchant_id: string | null
          name: string
          revenue_share_pct: number
          updated_at: string
        }
        Insert: {
          airtel_merchant_id?: string | null
          created_at?: string
          id?: string
          momo_merchant_id?: string | null
          name: string
          revenue_share_pct?: number
          updated_at?: string
        }
        Update: {
          airtel_merchant_id?: string | null
          created_at?: string
          id?: string
          momo_merchant_id?: string | null
          name?: string
          revenue_share_pct?: number
          updated_at?: string
        }
        Relationships: []
      }
      payments: {
        Row: {
          amount_rwf: number
          created_at: string
          currency: string
          driver_id: string | null
          id: string
          kind: string
          method: Database["public"]["Enums"]["pay_method"]
          operator_id: string | null
          operator_share_rwf: number
          provider_ref: string | null
          session_id: string | null
          settled_at: string | null
          status: Database["public"]["Enums"]["payment_status"]
        }
        Insert: {
          amount_rwf: number
          created_at?: string
          currency?: string
          driver_id?: string | null
          id?: string
          kind?: string
          method: Database["public"]["Enums"]["pay_method"]
          operator_id?: string | null
          operator_share_rwf?: number
          provider_ref?: string | null
          session_id?: string | null
          settled_at?: string | null
          status?: Database["public"]["Enums"]["payment_status"]
        }
        Update: {
          amount_rwf?: number
          created_at?: string
          currency?: string
          driver_id?: string | null
          id?: string
          kind?: string
          method?: Database["public"]["Enums"]["pay_method"]
          operator_id?: string | null
          operator_share_rwf?: number
          provider_ref?: string | null
          session_id?: string | null
          settled_at?: string | null
          status?: Database["public"]["Enums"]["payment_status"]
        }
        Relationships: [
          {
            foreignKeyName: "payments_driver_id_fkey"
            columns: ["driver_id"]
            isOneToOne: false
            referencedRelation: "drivers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_operator_id_fkey"
            columns: ["operator_id"]
            isOneToOne: false
            referencedRelation: "operators"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string
          display_name: string | null
          id: string
          lang: string
          operator_id: string | null
          phone: string | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          display_name?: string | null
          id: string
          lang?: string
          operator_id?: string | null
          phone?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          display_name?: string | null
          id?: string
          lang?: string
          operator_id?: string | null
          phone?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "profiles_operator_fk"
            columns: ["operator_id"]
            isOneToOne: false
            referencedRelation: "operators"
            referencedColumns: ["id"]
          },
        ]
      }
      rfid_cards: {
        Row: {
          active: boolean
          created_at: string
          driver_id: string
          id: string
          logical_number: string
          offline_enabled: boolean
          physical_uid: string
        }
        Insert: {
          active?: boolean
          created_at?: string
          driver_id: string
          id?: string
          logical_number: string
          offline_enabled?: boolean
          physical_uid: string
        }
        Update: {
          active?: boolean
          created_at?: string
          driver_id?: string
          id?: string
          logical_number?: string
          offline_enabled?: boolean
          physical_uid?: string
        }
        Relationships: [
          {
            foreignKeyName: "rfid_cards_driver_id_fkey"
            columns: ["driver_id"]
            isOneToOne: false
            referencedRelation: "drivers"
            referencedColumns: ["id"]
          },
        ]
      }
      sessions: {
        Row: {
          charger_id: string
          connector_id: string
          cost_rwf: number
          created_at: string
          driver_id: string | null
          ended_at: string | null
          id: string
          kwh: number
          offline: boolean
          parallel_group_id: string | null
          serial_no: string
          soc_end: number | null
          soc_start: number | null
          start_method: Database["public"]["Enums"]["start_method"]
          started_at: string
          station_id: string
          status: Database["public"]["Enums"]["session_status"]
          stop_reason_code: string | null
          tariff_id: string | null
          vin: string | null
        }
        Insert: {
          charger_id: string
          connector_id: string
          cost_rwf?: number
          created_at?: string
          driver_id?: string | null
          ended_at?: string | null
          id?: string
          kwh?: number
          offline?: boolean
          parallel_group_id?: string | null
          serial_no: string
          soc_end?: number | null
          soc_start?: number | null
          start_method?: Database["public"]["Enums"]["start_method"]
          started_at?: string
          station_id: string
          status?: Database["public"]["Enums"]["session_status"]
          stop_reason_code?: string | null
          tariff_id?: string | null
          vin?: string | null
        }
        Update: {
          charger_id?: string
          connector_id?: string
          cost_rwf?: number
          created_at?: string
          driver_id?: string | null
          ended_at?: string | null
          id?: string
          kwh?: number
          offline?: boolean
          parallel_group_id?: string | null
          serial_no?: string
          soc_end?: number | null
          soc_start?: number | null
          start_method?: Database["public"]["Enums"]["start_method"]
          started_at?: string
          station_id?: string
          status?: Database["public"]["Enums"]["session_status"]
          stop_reason_code?: string | null
          tariff_id?: string | null
          vin?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "sessions_charger_id_fkey"
            columns: ["charger_id"]
            isOneToOne: false
            referencedRelation: "chargers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sessions_connector_id_fkey"
            columns: ["connector_id"]
            isOneToOne: false
            referencedRelation: "connectors"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sessions_driver_id_fkey"
            columns: ["driver_id"]
            isOneToOne: false
            referencedRelation: "drivers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sessions_station_id_fkey"
            columns: ["station_id"]
            isOneToOne: false
            referencedRelation: "stations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sessions_tariff_id_fkey"
            columns: ["tariff_id"]
            isOneToOne: false
            referencedRelation: "tariffs"
            referencedColumns: ["id"]
          },
        ]
      }
      stations: {
        Row: {
          area: string
          code: string | null
          created_at: string
          district: string | null
          gps_lat: number | null
          gps_lng: number | null
          id: string
          kind: string
          name: string
          operator_id: string
          tariff_id: string | null
          updated_at: string
        }
        Insert: {
          area: string
          code?: string | null
          created_at?: string
          district?: string | null
          gps_lat?: number | null
          gps_lng?: number | null
          id?: string
          kind?: string
          name: string
          operator_id: string
          tariff_id?: string | null
          updated_at?: string
        }
        Update: {
          area?: string
          code?: string | null
          created_at?: string
          district?: string | null
          gps_lat?: number | null
          gps_lng?: number | null
          id?: string
          kind?: string
          name?: string
          operator_id?: string
          tariff_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "stations_operator_id_fkey"
            columns: ["operator_id"]
            isOneToOne: false
            referencedRelation: "operators"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stations_tariff_id_fkey"
            columns: ["tariff_id"]
            isOneToOne: false
            referencedRelation: "tariffs"
            referencedColumns: ["id"]
          },
        ]
      }
      tariff_rates: {
        Row: {
          energy_rwf_per_kwh: number
          id: string
          service_rwf_per_kwh: number
          tariff_id: string
          tier: Database["public"]["Enums"]["tariff_tier"]
        }
        Insert: {
          energy_rwf_per_kwh?: number
          id?: string
          service_rwf_per_kwh?: number
          tariff_id: string
          tier: Database["public"]["Enums"]["tariff_tier"]
        }
        Update: {
          energy_rwf_per_kwh?: number
          id?: string
          service_rwf_per_kwh?: number
          tariff_id?: string
          tier?: Database["public"]["Enums"]["tariff_tier"]
        }
        Relationships: [
          {
            foreignKeyName: "tariff_rates_tariff_id_fkey"
            columns: ["tariff_id"]
            isOneToOne: false
            referencedRelation: "tariffs"
            referencedColumns: ["id"]
          },
        ]
      }
      tariff_segments: {
        Row: {
          half_hour_index: number
          id: string
          tariff_id: string
          tier: Database["public"]["Enums"]["tariff_tier"]
        }
        Insert: {
          half_hour_index: number
          id?: string
          tariff_id: string
          tier?: Database["public"]["Enums"]["tariff_tier"]
        }
        Update: {
          half_hour_index?: number
          id?: string
          tariff_id?: string
          tier?: Database["public"]["Enums"]["tariff_tier"]
        }
        Relationships: [
          {
            foreignKeyName: "tariff_segments_tariff_id_fkey"
            columns: ["tariff_id"]
            isOneToOne: false
            referencedRelation: "tariffs"
            referencedColumns: ["id"]
          },
        ]
      }
      tariffs: {
        Row: {
          created_at: string
          currency: string
          id: string
          is_default: boolean
          loss_ratio_pct: number
          name: string
          operator_id: string
        }
        Insert: {
          created_at?: string
          currency?: string
          id?: string
          is_default?: boolean
          loss_ratio_pct?: number
          name: string
          operator_id: string
        }
        Update: {
          created_at?: string
          currency?: string
          id?: string
          is_default?: boolean
          loss_ratio_pct?: number
          name?: string
          operator_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "tariffs_operator_id_fkey"
            columns: ["operator_id"]
            isOneToOne: false
            referencedRelation: "operators"
            referencedColumns: ["id"]
          },
        ]
      }
      transactions: {
        Row: {
          created_at: string
          energy_rwf: number
          id: string
          meter_start: number
          meter_stop: number
          operator_share_rwf: number
          service_rwf: number
          session_id: string
          settled: boolean
          tier_breakdown: Json
          total_kwh: number
          total_rwf: number
        }
        Insert: {
          created_at?: string
          energy_rwf?: number
          id?: string
          meter_start?: number
          meter_stop?: number
          operator_share_rwf?: number
          service_rwf?: number
          session_id: string
          settled?: boolean
          tier_breakdown?: Json
          total_kwh?: number
          total_rwf?: number
        }
        Update: {
          created_at?: string
          energy_rwf?: number
          id?: string
          meter_start?: number
          meter_stop?: number
          operator_share_rwf?: number
          service_rwf?: number
          session_id?: string
          settled?: boolean
          tier_breakdown?: Json
          total_kwh?: number
          total_rwf?: number
        }
        Relationships: [
          {
            foreignKeyName: "transactions_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: true
            referencedRelation: "sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      charger_is_mine: { Args: { _charger_id: string }; Returns: boolean }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_admin: { Args: never; Returns: boolean }
      my_driver_id: { Args: never; Returns: string }
      my_operator_id: { Args: never; Returns: string }
      session_is_visible: { Args: { _session_id: string }; Returns: boolean }
      station_is_mine: { Args: { _station_id: string }; Returns: boolean }
    }
    Enums: {
      app_role: "driver" | "operator" | "admin" | "investor" | "regulator"
      charger_status: "online" | "offline" | "faulted"
      command_status: "queued" | "sent" | "acknowledged" | "failed"
      command_type:
        | "remote_start"
        | "remote_stop"
        | "reset"
        | "unlock"
        | "update_firmware"
        | "set_max_power"
        | "enable"
        | "disable"
        | "push_local_list"
        | "get_local_list"
        | "clear_local_list"
        | "lock_raise"
        | "lock_lower"
      connector_status:
        | "available"
        | "preparing"
        | "charging"
        | "finishing"
        | "faulted"
        | "offline"
      fault_severity: "info" | "warning" | "critical"
      pay_method: "momo" | "airtel" | "wallet"
      payment_status: "pending" | "settled" | "failed"
      session_status: "active" | "completed" | "aborted" | "pending"
      start_method: "app" | "rfid" | "vin" | "offline"
      tariff_tier: "sharp" | "peak" | "standard" | "valley"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["driver", "operator", "admin", "investor", "regulator"],
      charger_status: ["online", "offline", "faulted"],
      command_status: ["queued", "sent", "acknowledged", "failed"],
      command_type: [
        "remote_start",
        "remote_stop",
        "reset",
        "unlock",
        "update_firmware",
        "set_max_power",
        "enable",
        "disable",
        "push_local_list",
        "get_local_list",
        "clear_local_list",
        "lock_raise",
        "lock_lower",
      ],
      connector_status: [
        "available",
        "preparing",
        "charging",
        "finishing",
        "faulted",
        "offline",
      ],
      fault_severity: ["info", "warning", "critical"],
      pay_method: ["momo", "airtel", "wallet"],
      payment_status: ["pending", "settled", "failed"],
      session_status: ["active", "completed", "aborted", "pending"],
      start_method: ["app", "rfid", "vin", "offline"],
      tariff_tier: ["sharp", "peak", "standard", "valley"],
    },
  },
} as const
