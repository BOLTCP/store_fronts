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
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      brand_categories: {
        Row: {
          brand_id: string
          category_id: string
          created_at: string
        }
        Insert: {
          brand_id?: string
          category_id?: string
          created_at?: string
        }
        Update: {
          brand_id?: string
          category_id?: string
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "brand_categories_brand_id_fkey"
            columns: ["brand_id"]
            isOneToOne: false
            referencedRelation: "brands"
            referencedColumns: ["uuid"]
          },
          {
            foreignKeyName: "brand_categories_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["uuid"]
          },
        ]
      }
      brands: {
        Row: {
          brand_name: string | null
          brand_website: string | null
          created_at: string
          is_featured: boolean | null
          logo_url: string | null
          metadata: Json | null
          slug: string | null
          uuid: string
        }
        Insert: {
          brand_name?: string | null
          brand_website?: string | null
          created_at?: string
          is_featured?: boolean | null
          logo_url?: string | null
          metadata?: Json | null
          slug?: string | null
          uuid?: string
        }
        Update: {
          brand_name?: string | null
          brand_website?: string | null
          created_at?: string
          is_featured?: boolean | null
          logo_url?: string | null
          metadata?: Json | null
          slug?: string | null
          uuid?: string
        }
        Relationships: []
      }
      carts: {
        Row: {
          created_at: string
          items: Json
          last_active_at: string
          user_uuid: string | null
          uuid: string
        }
        Insert: {
          created_at?: string
          items?: Json
          last_active_at?: string
          user_uuid?: string | null
          uuid?: string
        }
        Update: {
          created_at?: string
          items?: Json
          last_active_at?: string
          user_uuid?: string | null
          uuid?: string
        }
        Relationships: []
      }
      categories: {
        Row: {
          cat_name: string | null
          created_at: string
          icon_url: string | null
          level: number | null
          path: unknown
          path_string: string | null
          slug: string | null
          sort_order: number
          spec_schema: Json | null
          uuid: string
        }
        Insert: {
          cat_name?: string | null
          created_at?: string
          icon_url?: string | null
          level?: number | null
          path?: unknown
          path_string?: string | null
          slug?: string | null
          sort_order?: number
          spec_schema?: Json | null
          uuid?: string
        }
        Update: {
          cat_name?: string | null
          created_at?: string
          icon_url?: string | null
          level?: number | null
          path?: unknown
          path_string?: string | null
          slug?: string | null
          sort_order?: number
          spec_schema?: Json | null
          uuid?: string
        }
        Relationships: []
      }
      notifications: {
        Row: {
          body: string
          created_at: string
          is_read: boolean
          metadata: Json
          order_uuid: string | null
          title: string
          type: string
          user_uuid: string
          uuid: string
        }
        Insert: {
          body: string
          created_at?: string
          is_read?: boolean
          metadata?: Json
          order_uuid?: string | null
          title: string
          type: string
          user_uuid: string
          uuid?: string
        }
        Update: {
          body?: string
          created_at?: string
          is_read?: boolean
          metadata?: Json
          order_uuid?: string | null
          title?: string
          type?: string
          user_uuid?: string
          uuid?: string
        }
        Relationships: [
          {
            foreignKeyName: "notifications_order_uuid_fkey"
            columns: ["order_uuid"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["uuid"]
          },
        ]
      }
      order_audit_log: {
        Row: {
          action_type: string
          changed_by: string
          created_at: string
          metadata: Json
          new_snapshot: Json
          order_uuid: string
          previous_snapshot: Json
          reason: string
          uuid: string
        }
        Insert: {
          action_type: string
          changed_by: string
          created_at?: string
          metadata?: Json
          new_snapshot: Json
          order_uuid: string
          previous_snapshot: Json
          reason: string
          uuid?: string
        }
        Update: {
          action_type?: string
          changed_by?: string
          created_at?: string
          metadata?: Json
          new_snapshot?: Json
          order_uuid?: string
          previous_snapshot?: Json
          reason?: string
          uuid?: string
        }
        Relationships: [
          {
            foreignKeyName: "order_audit_log_order_uuid_fkey"
            columns: ["order_uuid"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["uuid"]
          },
        ]
      }
      order_items: {
        Row: {
          created_at: string
          discount_price: number | null
          line_total: number
          order_uuid: string
          product_uuid: string | null
          quantity: number
          snapshot_brand_name: string | null
          snapshot_category_path: string | null
          snapshot_name: string
          snapshot_sku: string | null
          snapshot_specs: Json
          snapshot_thumbnail_url: string | null
          unit_price: number
          uuid: string
        }
        Insert: {
          created_at?: string
          discount_price?: number | null
          line_total: number
          order_uuid: string
          product_uuid?: string | null
          quantity: number
          snapshot_brand_name?: string | null
          snapshot_category_path?: string | null
          snapshot_name: string
          snapshot_sku?: string | null
          snapshot_specs?: Json
          snapshot_thumbnail_url?: string | null
          unit_price: number
          uuid?: string
        }
        Update: {
          created_at?: string
          discount_price?: number | null
          line_total?: number
          order_uuid?: string
          product_uuid?: string | null
          quantity?: number
          snapshot_brand_name?: string | null
          snapshot_category_path?: string | null
          snapshot_name?: string
          snapshot_sku?: string | null
          snapshot_specs?: Json
          snapshot_thumbnail_url?: string | null
          unit_price?: number
          uuid?: string
        }
        Relationships: [
          {
            foreignKeyName: "order_items_order_uuid_fkey"
            columns: ["order_uuid"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["uuid"]
          },
          {
            foreignKeyName: "order_items_product_uuid_fkey"
            columns: ["product_uuid"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["uuid"]
          },
        ]
      }
      order_items_audit_log: {
        Row: {
          action_type: string
          changed_by: string
          created_at: string
          metadata: Json
          order_item_uuid: string
          order_uuid: string
          previous_snapshot: Json
          reason: string
          uuid: string
        }
        Insert: {
          action_type: string
          changed_by: string
          created_at?: string
          metadata?: Json
          order_item_uuid: string
          order_uuid: string
          previous_snapshot: Json
          reason: string
          uuid?: string
        }
        Update: {
          action_type?: string
          changed_by?: string
          created_at?: string
          metadata?: Json
          order_item_uuid?: string
          order_uuid?: string
          previous_snapshot?: Json
          reason?: string
          uuid?: string
        }
        Relationships: [
          {
            foreignKeyName: "order_items_audit_log_order_item_uuid_fkey"
            columns: ["order_item_uuid"]
            isOneToOne: false
            referencedRelation: "order_items"
            referencedColumns: ["uuid"]
          },
          {
            foreignKeyName: "order_items_audit_log_order_uuid_fkey"
            columns: ["order_uuid"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["uuid"]
          },
        ]
      }
      orders: {
        Row: {
          billing_address: Json
          created_at: string
          currency: string
          delivery_fee: number
          delivery_notes: string | null
          gps_location: string | null
          grand_total: number
          payment_method_snapshot: Json
          payment_method_type: string | null
          refund_reason: string | null
          refund_requested_at: string | null
          refundable: boolean
          refunded_at: string | null
          shipping_address: Json
          shipping_zone_uuid: string | null
          status: string
          total_amount: number
          updated_at: string
          use_profile_address: boolean
          user_uuid: string
          uuid: string
        }
        Insert: {
          billing_address?: Json
          created_at?: string
          currency?: string
          delivery_fee?: number
          delivery_notes?: string | null
          gps_location?: string | null
          grand_total: number
          payment_method_snapshot?: Json
          payment_method_type?: string | null
          refund_reason?: string | null
          refund_requested_at?: string | null
          refundable?: boolean
          refunded_at?: string | null
          shipping_address?: Json
          shipping_zone_uuid?: string | null
          status?: string
          total_amount: number
          updated_at?: string
          use_profile_address?: boolean
          user_uuid: string
          uuid?: string
        }
        Update: {
          billing_address?: Json
          created_at?: string
          currency?: string
          delivery_fee?: number
          delivery_notes?: string | null
          gps_location?: string | null
          grand_total?: number
          payment_method_snapshot?: Json
          payment_method_type?: string | null
          refund_reason?: string | null
          refund_requested_at?: string | null
          refundable?: boolean
          refunded_at?: string | null
          shipping_address?: Json
          shipping_zone_uuid?: string | null
          status?: string
          total_amount?: number
          updated_at?: string
          use_profile_address?: boolean
          user_uuid?: string
          uuid?: string
        }
        Relationships: [
          {
            foreignKeyName: "orders_shipping_zone_uuid_fkey"
            columns: ["shipping_zone_uuid"]
            isOneToOne: false
            referencedRelation: "shipping_zones"
            referencedColumns: ["uuid"]
          },
        ]
      }
      payment_methods: {
        Row: {
          card_last4: string | null
          card_masked: string | null
          cardholder_name: string | null
          created_at: string
          type: string
          updated_at: string
          user_uuid: string
          uuid: string
          wallet_balance: number
          wallet_id: string | null
        }
        Insert: {
          card_last4?: string | null
          card_masked?: string | null
          cardholder_name?: string | null
          created_at?: string
          type: string
          updated_at?: string
          user_uuid: string
          uuid?: string
          wallet_balance?: number
          wallet_id?: string | null
        }
        Update: {
          card_last4?: string | null
          card_masked?: string | null
          cardholder_name?: string | null
          created_at?: string
          type?: string
          updated_at?: string
          user_uuid?: string
          uuid?: string
          wallet_balance?: number
          wallet_id?: string | null
        }
        Relationships: []
      }
      platform_members: {
        Row: {
          created_at: string | null
          invited_by: string | null
          is_active: boolean | null
          role_key: string | null
          user_uuid: string | null
          uuid: string
        }
        Insert: {
          created_at?: string | null
          invited_by?: string | null
          is_active?: boolean | null
          role_key?: string | null
          user_uuid?: string | null
          uuid: string
        }
        Update: {
          created_at?: string | null
          invited_by?: string | null
          is_active?: boolean | null
          role_key?: string | null
          user_uuid?: string | null
          uuid?: string
        }
        Relationships: [
          {
            foreignKeyName: "platform_members_invited_by_fkey"
            columns: ["invited_by"]
            isOneToOne: false
            referencedRelation: "platform_members"
            referencedColumns: ["uuid"]
          },
        ]
      }
      product_reviews: {
        Row: {
          body: string | null
          created_at: string
          is_verified_purchase: boolean
          product_uuid: string
          rating: number
          title: string | null
          updated_at: string
          user_uuid: string | null
          uuid: string
        }
        Insert: {
          body?: string | null
          created_at?: string
          is_verified_purchase?: boolean
          product_uuid: string
          rating: number
          title?: string | null
          updated_at?: string
          user_uuid?: string | null
          uuid?: string
        }
        Update: {
          body?: string | null
          created_at?: string
          is_verified_purchase?: boolean
          product_uuid?: string
          rating?: number
          title?: string | null
          updated_at?: string
          user_uuid?: string | null
          uuid?: string
        }
        Relationships: [
          {
            foreignKeyName: "product_reviews_product_uuid_fkey"
            columns: ["product_uuid"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["uuid"]
          },
        ]
      }
      products: {
        Row: {
          base_price: number
          brand_uuid: string | null
          category_path: unknown
          category_path_string: string | null
          created_at: string
          currency_text: string | null
          description: string | null
          discount_price: number | null
          images_url: string[] | null
          name: string
          search_vector: unknown
          sku: string | null
          slug: string
          specs: Json | null
          stock_quantity: number | null
          tags: string[] | null
          thumbnail_url: string | null
          updated_at: string
          uuid: string
        }
        Insert: {
          base_price: number
          brand_uuid?: string | null
          category_path: unknown
          category_path_string?: string | null
          created_at?: string
          currency_text?: string | null
          description?: string | null
          discount_price?: number | null
          images_url?: string[] | null
          name: string
          search_vector?: unknown
          sku?: string | null
          slug: string
          specs?: Json | null
          stock_quantity?: number | null
          tags?: string[] | null
          thumbnail_url?: string | null
          updated_at?: string
          uuid?: string
        }
        Update: {
          base_price?: number
          brand_uuid?: string | null
          category_path?: unknown
          category_path_string?: string | null
          created_at?: string
          currency_text?: string | null
          description?: string | null
          discount_price?: number | null
          images_url?: string[] | null
          name?: string
          search_vector?: unknown
          sku?: string | null
          slug?: string
          specs?: Json | null
          stock_quantity?: number | null
          tags?: string[] | null
          thumbnail_url?: string | null
          updated_at?: string
          uuid?: string
        }
        Relationships: [
          {
            foreignKeyName: "products_brand_uuid_fkey"
            columns: ["brand_uuid"]
            isOneToOne: false
            referencedRelation: "brands"
            referencedColumns: ["uuid"]
          },
        ]
      }
      profiles: {
        Row: {
          account_type: Database["public"]["Enums"]["account_type"] | null
          address: string | null
          address_manual_input: string | null
          app_theme: string
          created_at: string
          default_currency: string
          delivery_phone: string | null
          gps_location: string | null
          login_name: string
          name: string | null
          notifications_enabled: boolean
          password: string
          phone_number: string | null
          registry_number: string | null
          surname: string | null
          uuid: string
        }
        Insert: {
          account_type?: Database["public"]["Enums"]["account_type"] | null
          address?: string | null
          address_manual_input?: string | null
          app_theme?: string
          created_at?: string
          default_currency?: string
          delivery_phone?: string | null
          gps_location?: string | null
          login_name: string
          name?: string | null
          notifications_enabled?: boolean
          password: string
          phone_number?: string | null
          registry_number?: string | null
          surname?: string | null
          uuid: string
        }
        Update: {
          account_type?: Database["public"]["Enums"]["account_type"] | null
          address?: string | null
          address_manual_input?: string | null
          app_theme?: string
          created_at?: string
          default_currency?: string
          delivery_phone?: string | null
          gps_location?: string | null
          login_name?: string
          name?: string | null
          notifications_enabled?: boolean
          password?: string
          phone_number?: string | null
          registry_number?: string | null
          surname?: string | null
          uuid?: string
        }
        Relationships: []
      }
      shipments: {
        Row: {
          carrier: string | null
          created_at: string
          delivered_at: string | null
          estimated_delivery: string | null
          notes: string | null
          order_uuid: string
          shipped_at: string | null
          status: string
          tracking_number: string | null
          updated_at: string
          uuid: string
        }
        Insert: {
          carrier?: string | null
          created_at?: string
          delivered_at?: string | null
          estimated_delivery?: string | null
          notes?: string | null
          order_uuid: string
          shipped_at?: string | null
          status?: string
          tracking_number?: string | null
          updated_at?: string
          uuid?: string
        }
        Update: {
          carrier?: string | null
          created_at?: string
          delivered_at?: string | null
          estimated_delivery?: string | null
          notes?: string | null
          order_uuid?: string
          shipped_at?: string | null
          status?: string
          tracking_number?: string | null
          updated_at?: string
          uuid?: string
        }
        Relationships: [
          {
            foreignKeyName: "shipments_order_uuid_fkey"
            columns: ["order_uuid"]
            isOneToOne: true
            referencedRelation: "orders"
            referencedColumns: ["uuid"]
          },
        ]
      }
      shipping_rates: {
        Row: {
          created_at: string
          estimated_days_max: number | null
          estimated_days_min: number | null
          flat_rate: number
          free_shipping_threshold: number | null
          is_active: boolean
          min_order_amount: number
          name: string
          per_kg_rate: number
          updated_at: string
          uuid: string
          zone_uuid: string
        }
        Insert: {
          created_at?: string
          estimated_days_max?: number | null
          estimated_days_min?: number | null
          flat_rate?: number
          free_shipping_threshold?: number | null
          is_active?: boolean
          min_order_amount?: number
          name: string
          per_kg_rate?: number
          updated_at?: string
          uuid?: string
          zone_uuid: string
        }
        Update: {
          created_at?: string
          estimated_days_max?: number | null
          estimated_days_min?: number | null
          flat_rate?: number
          free_shipping_threshold?: number | null
          is_active?: boolean
          min_order_amount?: number
          name?: string
          per_kg_rate?: number
          updated_at?: string
          uuid?: string
          zone_uuid?: string
        }
        Relationships: [
          {
            foreignKeyName: "shipping_rates_zone_uuid_fkey"
            columns: ["zone_uuid"]
            isOneToOne: false
            referencedRelation: "shipping_zones"
            referencedColumns: ["uuid"]
          },
        ]
      }
      shipping_zones: {
        Row: {
          created_at: string
          description: string | null
          is_active: boolean
          slug: string
          uuid: string
          zone_name: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          is_active?: boolean
          slug: string
          uuid?: string
          zone_name: string
        }
        Update: {
          created_at?: string
          description?: string | null
          is_active?: boolean
          slug?: string
          uuid?: string
          zone_name?: string
        }
        Relationships: []
      }
      store_front: {
        Row: {
          business_name: string | null
          contact: string | null
          created_at: string
          docs: string | null
          membership_type:
            | Database["public"]["Enums"]["store_front_membership_types"]
            | null
          store_name: string | null
          thumbnail_url: string | null
          uuid: string
        }
        Insert: {
          business_name?: string | null
          contact?: string | null
          created_at?: string
          docs?: string | null
          membership_type?:
            | Database["public"]["Enums"]["store_front_membership_types"]
            | null
          store_name?: string | null
          thumbnail_url?: string | null
          uuid?: string
        }
        Update: {
          business_name?: string | null
          contact?: string | null
          created_at?: string
          docs?: string | null
          membership_type?:
            | Database["public"]["Enums"]["store_front_membership_types"]
            | null
          store_name?: string | null
          thumbnail_url?: string | null
          uuid?: string
        }
        Relationships: []
      }
      storefront_members: {
        Row: {
          created_at: string | null
          invited_by: string | null
          is_active: boolean | null
          role_key: string | null
          storefront_uuid: string | null
          user_uuid: string | null
          uuid: string
        }
        Insert: {
          created_at?: string | null
          invited_by?: string | null
          is_active?: boolean | null
          role_key?: string | null
          storefront_uuid?: string | null
          user_uuid?: string | null
          uuid: string
        }
        Update: {
          created_at?: string | null
          invited_by?: string | null
          is_active?: boolean | null
          role_key?: string | null
          storefront_uuid?: string | null
          user_uuid?: string | null
          uuid?: string
        }
        Relationships: [
          {
            foreignKeyName: "storefront_members_invited_by_fkey"
            columns: ["invited_by"]
            isOneToOne: false
            referencedRelation: "storefront_members"
            referencedColumns: ["uuid"]
          },
          {
            foreignKeyName: "storefront_members_storefront_uuid_fkey"
            columns: ["storefront_uuid"]
            isOneToOne: false
            referencedRelation: "store_front"
            referencedColumns: ["uuid"]
          },
        ]
      }
      subscription_ledger: {
        Row: {
          amount: number
          billing_period_end: string
          billing_period_start: string
          created_at: string
          currency: string
          event_type: string
          metadata: Json
          plan_key: Database["public"]["Enums"]["store_front_membership_types"]
          reason: string | null
          status: string
          storefront_uuid: string
          subscription_uuid: string
          trigger_source: string
          triggered_by: string | null
          uuid: string
        }
        Insert: {
          amount: number
          billing_period_end: string
          billing_period_start: string
          created_at?: string
          currency?: string
          event_type: string
          metadata?: Json
          plan_key: Database["public"]["Enums"]["store_front_membership_types"]
          reason?: string | null
          status: string
          storefront_uuid: string
          subscription_uuid: string
          trigger_source: string
          triggered_by?: string | null
          uuid?: string
        }
        Update: {
          amount?: number
          billing_period_end?: string
          billing_period_start?: string
          created_at?: string
          currency?: string
          event_type?: string
          metadata?: Json
          plan_key?: Database["public"]["Enums"]["store_front_membership_types"]
          reason?: string | null
          status?: string
          storefront_uuid?: string
          subscription_uuid?: string
          trigger_source?: string
          triggered_by?: string | null
          uuid?: string
        }
        Relationships: [
          {
            foreignKeyName: "subscription_ledger_storefront_uuid_fkey"
            columns: ["storefront_uuid"]
            isOneToOne: false
            referencedRelation: "store_front"
            referencedColumns: ["uuid"]
          },
          {
            foreignKeyName: "subscription_ledger_subscription_uuid_fkey"
            columns: ["subscription_uuid"]
            isOneToOne: false
            referencedRelation: "subscriptions"
            referencedColumns: ["uuid"]
          },
        ]
      }
      subscriptions: {
        Row: {
          created_at: string
          current_period_end: string
          current_period_start: string
          latest_ledger_uuid: string | null
          plan_key: Database["public"]["Enums"]["store_front_membership_types"]
          status: string
          storefront_uuid: string
          updated_at: string
          uuid: string
        }
        Insert: {
          created_at?: string
          current_period_end: string
          current_period_start: string
          latest_ledger_uuid?: string | null
          plan_key: Database["public"]["Enums"]["store_front_membership_types"]
          status: string
          storefront_uuid: string
          updated_at?: string
          uuid?: string
        }
        Update: {
          created_at?: string
          current_period_end?: string
          current_period_start?: string
          latest_ledger_uuid?: string | null
          plan_key?: Database["public"]["Enums"]["store_front_membership_types"]
          status?: string
          storefront_uuid?: string
          updated_at?: string
          uuid?: string
        }
        Relationships: [
          {
            foreignKeyName: "subscriptions_storefront_uuid_fkey"
            columns: ["storefront_uuid"]
            isOneToOne: false
            referencedRelation: "store_front"
            referencedColumns: ["uuid"]
          },
        ]
      }
      system_admins: {
        Row: {
          created_at: string
          email: string | null
          password: string | null
          phone_number: string | null
          uuid: string
        }
        Insert: {
          created_at?: string
          email?: string | null
          password?: string | null
          phone_number?: string | null
          uuid?: string
        }
        Update: {
          created_at?: string
          email?: string | null
          password?: string | null
          phone_number?: string | null
          uuid?: string
        }
        Relationships: []
      }
      user_delete_requests: {
        Row: {
          created_at: string | null
          user_uuid: string
          uuid: string
        }
        Insert: {
          created_at?: string | null
          user_uuid: string
          uuid?: string
        }
        Update: {
          created_at?: string | null
          user_uuid?: string
          uuid?: string
        }
        Relationships: []
      }
      wishlists: {
        Row: {
          created_at: string
          product_uuid: string
          user_uuid: string
          uuid: string
        }
        Insert: {
          created_at?: string
          product_uuid: string
          user_uuid: string
          uuid?: string
        }
        Update: {
          created_at?: string
          product_uuid?: string
          user_uuid?: string
          uuid?: string
        }
        Relationships: [
          {
            foreignKeyName: "wishlists_product_uuid_fkey"
            columns: ["product_uuid"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["uuid"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      decrement_stock: {
        Args: { p_product_uuid: string; p_quantity: number }
        Returns: undefined
      }
      text2ltree: { Args: { "": string }; Returns: unknown }
    }
    Enums: {
      account_type: "platform_member" | "store_front_member" | "customer"
      store_front_membership_types: "starter" | "pro"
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
      account_type: ["platform_member", "store_front_member", "customer"],
      store_front_membership_types: ["starter", "pro"],
    },
  },
} as const
