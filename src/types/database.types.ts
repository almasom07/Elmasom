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
    PostgrestVersion: "17.1"
  }
  private: {
    Tables: {
      [_ in never]: never
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      admin_set_exchange_rate: {
        Args: { p_usd_to_ssp: number }
        Returns: {
          updated_at: string
          usd_to_ssp: number
        }[]
      }
      can_submit_payment_receipt: {
        Args: { p_order_id: string }
        Returns: boolean
      }
      support_admin_delete_conversation: {
        Args: { p_conversation_id: string }
        Returns: boolean
      }
      support_admin_list: { Args: Record<PropertyKey, never>; Returns: Json }
      support_admin_storage_path_allowed: {
        Args: { p_name: string }
        Returns: boolean
      }
      support_create_conversation: {
        Args: { p_message?: string; p_name?: string; p_phone?: string }
        Returns: Json
      }
      support_get_messages: {
        Args: { p_client_token?: string; p_conversation_id: string }
        Returns: Json
      }
      support_resolve_conversation: {
        Args: {
          p_client_token?: string
          p_conversation_id?: string
          p_name?: string
          p_phone?: string
        }
        Returns: Json
      }
      support_send_media: {
        Args: {
          p_attachment_name: string
          p_attachment_path: string
          p_attachment_type: string
          p_client_token: string
          p_conversation_id: string
          p_message: string
        }
        Returns: Json
      }
      support_send_message: {
        Args: {
          p_client_token: string
          p_conversation_id: string
          p_message: string
        }
        Returns: Json
      }
      support_storage_path_allowed: {
        Args: { p_name: string; p_write?: boolean }
        Returns: boolean
      }
      track_order_by_phone_impl: {
        Args: { p_order_number: number; p_phone: string }
        Returns: {
          created_at: string
          delivery_city: string
          delivery_fee_usd: number
          order_number: number
          status: string
          total_usd: number
        }[]
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
  public: {
    Tables: {
      account_deletion_events: {
        Row: {
          created_at: string
          customer_user_id: string | null
          details: NonNullable<Json>
          event_ref: string
          event_type: string
          id: string
          reason_code: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          customer_user_id?: string | null
          details?: NonNullable<Json>
          event_ref?: string
          event_type: string
          id?: string
          reason_code?: string | null
          status: string
        }
        Update: {
          created_at?: string
          customer_user_id?: string | null
          details?: NonNullable<Json>
          event_ref?: string
          event_type?: string
          id?: string
          reason_code?: string | null
          status?: string
        }
        Relationships: []
      }
      admin_activity_log: {
        Row: {
          action: string
          actor_user_id: string | null
          changes: NonNullable<Json>
          created_at: string
          entity_id: string
          entity_type: string
          id: string
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_user_id?: string | null
          changes?: NonNullable<Json>
          created_at?: string
          entity_id: string
          entity_type: string
          id?: string
        }
        Update: {
          action?: string
          actor_user_id?: string | null
          changes?: NonNullable<Json>
          created_at?: string
          entity_id?: string
          entity_type?: string
          id?: string
        }
        Relationships: []
      }
      categories: {
        Row: {
          created_at: string
          id: string
          image_url: string | null
          is_active: boolean
          name: string
          name_en: string | null
          slug: string
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          image_url?: string | null
          is_active?: boolean
          name: string
          name_en?: string | null
          slug: string
          sort_order?: number
        }
        Update: {
          created_at?: string
          id?: string
          image_url?: string | null
          is_active?: boolean
          name?: string
          name_en?: string | null
          slug?: string
          sort_order?: number
        }
        Relationships: []
      }
      checkout_rate_limits: {
        Row: {
          ip_hash: string
          request_count: number
          window_started_at: string
        }
        ComputedFields: never
        Insert: {
          ip_hash: string
          request_count?: number
          window_started_at?: string
        }
        Update: {
          ip_hash?: string
          request_count?: number
          window_started_at?: string
        }
        Relationships: []
      }
      customer_favorites: {
        Row: {
          created_at: string
          product_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          product_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          product_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "customer_favorites_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      customer_reviews: {
        Row: {
          comment: string
          created_at: string
          email: string
          id: string
          name: string
          rating: number
        }
        ComputedFields: never
        Insert: {
          comment?: string
          created_at?: string
          email: string
          id?: string
          name: string
          rating: number
        }
        Update: {
          comment?: string
          created_at?: string
          email?: string
          id?: string
          name?: string
          rating?: number
        }
        Relationships: []
      }
      customers: {
        Row: {
          address: string | null
          created_at: string
          full_name: string
          id: string
          phone: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          created_at?: string
          full_name: string
          id?: string
          phone: string
          user_id?: string | null
        }
        Update: {
          address?: string | null
          created_at?: string
          full_name?: string
          id?: string
          phone?: string
          user_id?: string | null
        }
        Relationships: []
      }
      exchange_rates: {
        Row: {
          id: string
          is_active: boolean
          updated_at: string
          usd_to_ssp: number
        }
        ComputedFields: never
        Insert: {
          id?: string
          is_active?: boolean
          updated_at?: string
          usd_to_ssp: number
        }
        Update: {
          id?: string
          is_active?: boolean
          updated_at?: string
          usd_to_ssp?: number
        }
        Relationships: []
      }
      order_items: {
        Row: {
          color: string | null
          id: string
          line_total_usd: number
          order_id: string
          product_id: string | null
          product_name: string
          quantity: number
          size: string | null
          unit_price_usd: number
        }
        ComputedFields: never
        Insert: {
          color?: string | null
          id?: string
          line_total_usd: number
          order_id: string
          product_id?: string | null
          product_name: string
          quantity: number
          size?: string | null
          unit_price_usd: number
        }
        Update: {
          color?: string | null
          id?: string
          line_total_usd?: number
          order_id?: string
          product_id?: string | null
          product_name?: string
          quantity?: number
          size?: string | null
          unit_price_usd?: number
        }
        Relationships: [
          {
            foreignKeyName: "order_items_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      orders: {
        Row: {
          client_request_id: string | null
          coupon_code: string | null
          created_at: string
          currency: string
          customer_email: string | null
          customer_id: string | null
          customer_name: string
          customer_phone: string
          delivery_address: string
          delivery_city: string | null
          delivery_fee_usd: number | null
          discount_usd: number
          exchange_rate: number | null
          id: string
          notes: string | null
          order_number: number
          payment_method: string
          status: string
          stock_reserved: boolean
          subtotal_usd: number
          total_local: number | null
          total_usd: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          client_request_id?: string | null
          coupon_code?: string | null
          created_at?: string
          currency?: string
          customer_email?: string | null
          customer_id?: string | null
          customer_name: string
          customer_phone: string
          delivery_address: string
          delivery_city?: string | null
          delivery_fee_usd?: number | null
          discount_usd?: number
          exchange_rate?: number | null
          id?: string
          notes?: string | null
          order_number?: never
          payment_method: string
          status?: string
          stock_reserved?: boolean
          subtotal_usd: number
          total_local?: number | null
          total_usd: number
          updated_at?: string
        }
        Update: {
          client_request_id?: string | null
          coupon_code?: string | null
          created_at?: string
          currency?: string
          customer_email?: string | null
          customer_id?: string | null
          customer_name?: string
          customer_phone?: string
          delivery_address?: string
          delivery_city?: string | null
          delivery_fee_usd?: number | null
          discount_usd?: number
          exchange_rate?: number | null
          id?: string
          notes?: string | null
          order_number?: never
          payment_method?: string
          status?: string
          stock_reserved?: boolean
          subtotal_usd?: number
          total_local?: number | null
          total_usd?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "orders_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
        ]
      }
      payment_receipts: {
        Row: {
          created_at: string
          id: string
          note: string | null
          object_path: string
          order_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          note?: string | null
          object_path: string
          order_id: string
        }
        Update: {
          created_at?: string
          id?: string
          note?: string | null
          object_path?: string
          order_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "payment_receipts_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      payments: {
        Row: {
          amount: number
          created_at: string
          currency: string
          id: string
          method: string
          order_id: string
          status: string
          transaction_reference: string | null
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          currency: string
          id?: string
          method: string
          order_id: string
          status?: string
          transaction_reference?: string | null
        }
        Update: {
          amount?: number
          created_at?: string
          currency?: string
          id?: string
          method?: string
          order_id?: string
          status?: string
          transaction_reference?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "payments_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          category_id: string | null
          color_images: NonNullable<Json>
          colors: string[]
          created_at: string
          description: string | null
          description_en: string | null
          id: string
          image_urls: string[]
          is_active: boolean
          name: string
          name_en: string | null
          price_usd: number
          sizes: string[]
          stock: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category_id?: string | null
          color_images?: NonNullable<Json>
          colors?: string[]
          created_at?: string
          description?: string | null
          description_en?: string | null
          id?: string
          image_urls?: string[]
          is_active?: boolean
          name: string
          name_en?: string | null
          price_usd: number
          sizes?: string[]
          stock?: number
          updated_at?: string
        }
        Update: {
          category_id?: string | null
          color_images?: NonNullable<Json>
          colors?: string[]
          created_at?: string
          description?: string | null
          description_en?: string | null
          id?: string
          image_urls?: string[]
          is_active?: boolean
          name?: string
          name_en?: string | null
          price_usd?: number
          sizes?: string[]
          stock?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "products_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
        ]
      }
      restock_subscriptions: {
        Row: {
          created_at: string
          customer_email: string
          id: string
          last_error: string | null
          notified_at: string | null
          product_id: string
          status: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          customer_email: string
          id?: string
          last_error?: string | null
          notified_at?: string | null
          product_id: string
          status?: string
        }
        Update: {
          created_at?: string
          customer_email?: string
          id?: string
          last_error?: string | null
          notified_at?: string | null
          product_id?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "restock_subscriptions_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      store_coupons: {
        Row: {
          code: string
          created_at: string
          created_by: string | null
          discount_type: string
          discount_value: number
          expires_at: string | null
          id: string
          is_active: boolean
          max_discount_usd: number | null
          min_subtotal_usd: number
          starts_at: string | null
          updated_at: string
          usage_count: number
          usage_limit: number | null
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string
          created_by?: string | null
          discount_type: string
          discount_value: number
          expires_at?: string | null
          id?: string
          is_active?: boolean
          max_discount_usd?: number | null
          min_subtotal_usd?: number
          starts_at?: string | null
          updated_at?: string
          usage_count?: number
          usage_limit?: number | null
        }
        Update: {
          code?: string
          created_at?: string
          created_by?: string | null
          discount_type?: string
          discount_value?: number
          expires_at?: string | null
          id?: string
          is_active?: boolean
          max_discount_usd?: number | null
          min_subtotal_usd?: number
          starts_at?: string | null
          updated_at?: string
          usage_count?: number
          usage_limit?: number | null
        }
        Relationships: []
      }
      store_settings: {
        Row: {
          country: string
          default_currency: string
          id: number
          store_name: string
          supported_currencies: string[]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          country?: string
          default_currency?: string
          id?: number
          store_name?: string
          supported_currencies?: string[]
          updated_at?: string
        }
        Update: {
          country?: string
          default_currency?: string
          id?: number
          store_name?: string
          supported_currencies?: string[]
          updated_at?: string
        }
        Relationships: []
      }
      support_conversations: {
        Row: {
          client_token: string
          created_at: string
          customer_name: string
          customer_phone: string | null
          id: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          client_token?: string
          created_at?: string
          customer_name?: string
          customer_phone?: string | null
          id?: string
          status?: string
          updated_at?: string
        }
        Update: {
          client_token?: string
          created_at?: string
          customer_name?: string
          customer_phone?: string | null
          id?: string
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      support_messages: {
        Row: {
          attachment_name: string | null
          attachment_path: string | null
          attachment_type: string | null
          conversation_id: string
          created_at: string
          id: string
          message: string
          sender: string
        }
        ComputedFields: never
        Insert: {
          attachment_name?: string | null
          attachment_path?: string | null
          attachment_type?: string | null
          conversation_id: string
          created_at?: string
          id?: string
          message: string
          sender: string
        }
        Update: {
          attachment_name?: string | null
          attachment_path?: string | null
          attachment_type?: string | null
          conversation_id?: string
          created_at?: string
          id?: string
          message?: string
          sender?: string
        }
        Relationships: [
          {
            foreignKeyName: "support_messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "support_conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          id: string
          role: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role?: string
          user_id: string
        }
        Update: {
          id?: string
          role?: string
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      admin_confirm_order_payment: {
        Args: { p_order_id: string }
        Returns: Json
      }
      admin_set_delivery_fee: {
        Args: { p_delivery_fee_usd: number; p_order_id: string }
        Returns: Json
      }
      admin_set_exchange_rate: {
        Args: { p_usd_to_ssp: number }
        Returns: {
          updated_at: string
          usd_to_ssp: number
        }[]
      }
      allow_checkout_attempt: { Args: { p_ip_hash: string }; Returns: boolean }
      create_order_atomic: { Args: { p_payload: Json }; Returns: Json }
      get_public_customer_reviews: {
        Args: Record<PropertyKey, never>
        Returns: {
          comment: string
          created_at: string
          id: string
          name: string
          rating: number
        }[]
      }
      is_admin: { Args: Record<PropertyKey, never>; Returns: boolean }
      process_customer_account_deletion: {
        Args: { p_user_id: string }
        Returns: Json
      }
      subscribe_product_restock: {
        Args: { p_email: string; p_product_id: string }
        Returns: Json
      }
      support_admin_delete_conversation: {
        Args: { p_conversation_id: string }
        Returns: boolean
      }
      support_admin_list: { Args: Record<PropertyKey, never>; Returns: Json }
      support_create_conversation: {
        Args: { p_message?: string; p_name?: string; p_phone?: string }
        Returns: Json
      }
      support_get_messages: {
        Args: { p_client_token?: string; p_conversation_id: string }
        Returns: Json
      }
      support_resolve_conversation: {
        Args: {
          p_client_token?: string
          p_conversation_id?: string
          p_name?: string
          p_phone?: string
        }
        Returns: Json
      }
      support_send_media: {
        Args: {
          p_attachment_name: string
          p_attachment_path: string
          p_attachment_type: string
          p_client_token: string
          p_conversation_id: string
          p_message: string
        }
        Returns: Json
      }
      support_send_message: {
        Args: {
          p_client_token: string
          p_conversation_id: string
          p_message: string
        }
        Returns: Json
      }
      track_order_by_phone: {
        Args: { p_order_number: number; p_phone: string }
        Returns: {
          created_at: string
          delivery_city: string
          delivery_fee_usd: number
          order_number: number
          status: string
          total_usd: number
        }[]
      }
      validate_store_coupon: {
        Args: { p_code: string; p_subtotal_usd: number }
        Returns: Json
      }
    }
    Enums: {
      [_ in never]: never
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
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
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  private: {
    Enums: {},
  },
  public: {
    Enums: {},
  },
} as const
