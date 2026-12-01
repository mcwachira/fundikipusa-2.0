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
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      audit_logs: {
        Row: {
          action: string
          actor_id: string | null
          created_at: string
          description: string | null
          entity_id: string | null
          entity_type: string
          id: string
          ip_address: unknown
          metadata: Json
          user_agent: string | null
        }
        Insert: {
          action: string
          actor_id?: string | null
          created_at?: string
          description?: string | null
          entity_id?: string | null
          entity_type: string
          id?: string
          ip_address?: unknown
          metadata?: Json
          user_agent?: string | null
        }
        Update: {
          action?: string
          actor_id?: string | null
          created_at?: string
          description?: string | null
          entity_id?: string | null
          entity_type?: string
          id?: string
          ip_address?: unknown
          metadata?: Json
          user_agent?: string | null
        }
        Relationships: []
      }
      candidate_access: {
        Row: {
          access_status: string
          created_at: string
          employer_user_id: string
          expires_at: string | null
          granted_at: string
          granted_by: string | null
          id: string
          nurse_profile_id: string
          revocation_reason: string | null
          revoked_at: string | null
          subscription_id: string | null
          updated_at: string
        }
        Insert: {
          access_status?: string
          created_at?: string
          employer_user_id: string
          expires_at?: string | null
          granted_at?: string
          granted_by?: string | null
          id?: string
          nurse_profile_id: string
          revocation_reason?: string | null
          revoked_at?: string | null
          subscription_id?: string | null
          updated_at?: string
        }
        Update: {
          access_status?: string
          created_at?: string
          employer_user_id?: string
          expires_at?: string | null
          granted_at?: string
          granted_by?: string | null
          id?: string
          nurse_profile_id?: string
          revocation_reason?: string | null
          revoked_at?: string | null
          subscription_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "candidate_access_nurse_profile_id_fkey"
            columns: ["nurse_profile_id"]
            isOneToOne: false
            referencedRelation: "nurse_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "candidate_access_subscription_id_fkey"
            columns: ["subscription_id"]
            isOneToOne: false
            referencedRelation: "employer_subscriptions"
            referencedColumns: ["id"]
          },
        ]
      }
      categories: {
        Row: {
          created_at: string
          description: string | null
          id: string
          image_url: string | null
          is_active: boolean
          name: string
          parent_id: string | null
          slug: string
          sort_order: number
          updated_at: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean
          name: string
          parent_id?: string | null
          slug: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean
          name?: string
          parent_id?: string | null
          slug?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "categories_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
        ]
      }
      contact_messages: {
        Row: {
          admin_notes: string | null
          assigned_to: string | null
          created_at: string
          email: string
          id: string
          message: string
          name: string
          phone: string | null
          source_page: string | null
          status: Database["public"]["Enums"]["contact_message_status"]
          subject: string
          updated_at: string
          user_id: string | null
        }
        Insert: {
          admin_notes?: string | null
          assigned_to?: string | null
          created_at?: string
          email: string
          id?: string
          message: string
          name: string
          phone?: string | null
          source_page?: string | null
          status?: Database["public"]["Enums"]["contact_message_status"]
          subject: string
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          admin_notes?: string | null
          assigned_to?: string | null
          created_at?: string
          email?: string
          id?: string
          message?: string
          name?: string
          phone?: string | null
          source_page?: string | null
          status?: Database["public"]["Enums"]["contact_message_status"]
          subject?: string
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      donation_events: {
        Row: {
          donation_id: string | null
          donation_payment_id: string | null
          event_type: string
          id: string
          payload: Json
          processed_at: string | null
          processing_error: string | null
          processing_status: string
          provider: string
          provider_event_id: string | null
          received_at: string
          recurring_donation_id: string | null
        }
        Insert: {
          donation_id?: string | null
          donation_payment_id?: string | null
          event_type: string
          id?: string
          payload?: Json
          processed_at?: string | null
          processing_error?: string | null
          processing_status?: string
          provider: string
          provider_event_id?: string | null
          received_at?: string
          recurring_donation_id?: string | null
        }
        Update: {
          donation_id?: string | null
          donation_payment_id?: string | null
          event_type?: string
          id?: string
          payload?: Json
          processed_at?: string | null
          processing_error?: string | null
          processing_status?: string
          provider?: string
          provider_event_id?: string | null
          received_at?: string
          recurring_donation_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "donation_events_donation_id_fkey"
            columns: ["donation_id"]
            isOneToOne: false
            referencedRelation: "donations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "donation_events_donation_payment_id_fkey"
            columns: ["donation_payment_id"]
            isOneToOne: false
            referencedRelation: "donation_payments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "donation_events_recurring_donation_id_fkey"
            columns: ["recurring_donation_id"]
            isOneToOne: false
            referencedRelation: "recurring_donations"
            referencedColumns: ["id"]
          },
        ]
      }
      donation_payments: {
        Row: {
          amount: number
          checkout_request_id: string | null
          completed_at: string | null
          created_at: string
          currency: string
          donation_id: string | null
          failure_code: string | null
          failure_message: string | null
          id: string
          initiated_at: string
          merchant_request_id: string | null
          phone_number: string | null
          provider: string
          provider_reference: string | null
          provider_response: Json
          recurring_donation_id: string | null
          status: string
          updated_at: string
        }
        Insert: {
          amount: number
          checkout_request_id?: string | null
          completed_at?: string | null
          created_at?: string
          currency?: string
          donation_id?: string | null
          failure_code?: string | null
          failure_message?: string | null
          id?: string
          initiated_at?: string
          merchant_request_id?: string | null
          phone_number?: string | null
          provider: string
          provider_reference?: string | null
          provider_response?: Json
          recurring_donation_id?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          amount?: number
          checkout_request_id?: string | null
          completed_at?: string | null
          created_at?: string
          currency?: string
          donation_id?: string | null
          failure_code?: string | null
          failure_message?: string | null
          id?: string
          initiated_at?: string
          merchant_request_id?: string | null
          phone_number?: string | null
          provider?: string
          provider_reference?: string | null
          provider_response?: Json
          recurring_donation_id?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "donation_payments_donation_id_fkey"
            columns: ["donation_id"]
            isOneToOne: false
            referencedRelation: "donations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "donation_payments_recurring_donation_id_fkey"
            columns: ["recurring_donation_id"]
            isOneToOne: false
            referencedRelation: "recurring_donations"
            referencedColumns: ["id"]
          },
        ]
      }
      donations: {
        Row: {
          amount: number
          campaign_name: string | null
          created_at: string
          currency: string
          donation_number: string
          donation_type: string
          donor_email: string
          donor_name: string
          donor_phone: string | null
          id: string
          is_anonymous: boolean
          message: string | null
          paid_at: string | null
          status: string
          updated_at: string
          user_id: string | null
        }
        Insert: {
          amount: number
          campaign_name?: string | null
          created_at?: string
          currency?: string
          donation_number: string
          donation_type?: string
          donor_email: string
          donor_name: string
          donor_phone?: string | null
          id?: string
          is_anonymous?: boolean
          message?: string | null
          paid_at?: string | null
          status?: string
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          amount?: number
          campaign_name?: string | null
          created_at?: string
          currency?: string
          donation_number?: string
          donation_type?: string
          donor_email?: string
          donor_name?: string
          donor_phone?: string | null
          id?: string
          is_anonymous?: boolean
          message?: string | null
          paid_at?: string | null
          status?: string
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      employer_access_plans: {
        Row: {
          candidate_access_limit: number | null
          created_at: string
          currency: string
          description: string | null
          duration_days: number
          features: Json
          id: string
          is_active: boolean
          name: string
          price: number
          slug: string
          sort_order: number
          updated_at: string
        }
        Insert: {
          candidate_access_limit?: number | null
          created_at?: string
          currency?: string
          description?: string | null
          duration_days: number
          features?: Json
          id?: string
          is_active?: boolean
          name: string
          price: number
          slug: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          candidate_access_limit?: number | null
          created_at?: string
          currency?: string
          description?: string | null
          duration_days?: number
          features?: Json
          id?: string
          is_active?: boolean
          name?: string
          price?: number
          slug?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      employer_profiles: {
        Row: {
          company_description: string | null
          company_name: string
          contact_person: string
          country: string | null
          county: string | null
          created_at: string
          email: string
          id: string
          industry: string | null
          organization_type: string | null
          phone: string | null
          registration_number: string | null
          rejection_reason: string | null
          town: string | null
          updated_at: string
          user_id: string
          verification_status: string
          verified_at: string | null
          verified_by: string | null
          website: string | null
        }
        Insert: {
          company_description?: string | null
          company_name: string
          contact_person: string
          country?: string | null
          county?: string | null
          created_at?: string
          email: string
          id?: string
          industry?: string | null
          organization_type?: string | null
          phone?: string | null
          registration_number?: string | null
          rejection_reason?: string | null
          town?: string | null
          updated_at?: string
          user_id: string
          verification_status?: string
          verified_at?: string | null
          verified_by?: string | null
          website?: string | null
        }
        Update: {
          company_description?: string | null
          company_name?: string
          contact_person?: string
          country?: string | null
          county?: string | null
          created_at?: string
          email?: string
          id?: string
          industry?: string | null
          organization_type?: string | null
          phone?: string | null
          registration_number?: string | null
          rejection_reason?: string | null
          town?: string | null
          updated_at?: string
          user_id?: string
          verification_status?: string
          verified_at?: string | null
          verified_by?: string | null
          website?: string | null
        }
        Relationships: []
      }
      employer_subscriptions: {
        Row: {
          amount_paid: number
          candidate_access_limit: number | null
          candidate_access_used: number
          created_at: string
          currency: string
          employer_user_id: string
          expires_at: string | null
          id: string
          metadata: Json
          payment_provider: string | null
          payment_reference: string | null
          plan_id: string | null
          starts_at: string | null
          status: string
          updated_at: string
        }
        Insert: {
          amount_paid: number
          candidate_access_limit?: number | null
          candidate_access_used?: number
          created_at?: string
          currency?: string
          employer_user_id: string
          expires_at?: string | null
          id?: string
          metadata?: Json
          payment_provider?: string | null
          payment_reference?: string | null
          plan_id?: string | null
          starts_at?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          amount_paid?: number
          candidate_access_limit?: number | null
          candidate_access_used?: number
          created_at?: string
          currency?: string
          employer_user_id?: string
          expires_at?: string | null
          id?: string
          metadata?: Json
          payment_provider?: string | null
          payment_reference?: string | null
          plan_id?: string | null
          starts_at?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "employer_subscriptions_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "employer_access_plans"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          action_url: string | null
          body: string
          channel: string
          created_at: string
          delivery_status: string
          failure_reason: string | null
          id: string
          metadata: Json
          notification_type: string
          read_at: string | null
          sent_at: string | null
          title: string
          user_id: string
        }
        Insert: {
          action_url?: string | null
          body: string
          channel?: string
          created_at?: string
          delivery_status?: string
          failure_reason?: string | null
          id?: string
          metadata?: Json
          notification_type: string
          read_at?: string | null
          sent_at?: string | null
          title: string
          user_id: string
        }
        Update: {
          action_url?: string | null
          body?: string
          channel?: string
          created_at?: string
          delivery_status?: string
          failure_reason?: string | null
          id?: string
          metadata?: Json
          notification_type?: string
          read_at?: string | null
          sent_at?: string | null
          title?: string
          user_id?: string
        }
        Relationships: []
      }
      nurse_documents: {
        Row: {
          created_at: string
          description: string | null
          document_type: string
          file_name: string
          file_size: number | null
          id: string
          mime_type: string | null
          nurse_profile_id: string
          storage_path: string
          updated_at: string
          verification_notes: string | null
          verification_status: string
          verified_at: string | null
          verified_by: string | null
        }
        Insert: {
          created_at?: string
          description?: string | null
          document_type: string
          file_name: string
          file_size?: number | null
          id?: string
          mime_type?: string | null
          nurse_profile_id: string
          storage_path: string
          updated_at?: string
          verification_notes?: string | null
          verification_status?: string
          verified_at?: string | null
          verified_by?: string | null
        }
        Update: {
          created_at?: string
          description?: string | null
          document_type?: string
          file_name?: string
          file_size?: number | null
          id?: string
          mime_type?: string | null
          nurse_profile_id?: string
          storage_path?: string
          updated_at?: string
          verification_notes?: string | null
          verification_status?: string
          verified_at?: string | null
          verified_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "nurse_documents_nurse_profile_id_fkey"
            columns: ["nurse_profile_id"]
            isOneToOne: false
            referencedRelation: "nurse_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      nurse_profiles: {
        Row: {
          application_status: string
          approved_at: string | null
          availability: string | null
          country: string | null
          county: string | null
          created_at: string
          email: string | null
          employer_access_consent: boolean
          employer_access_consent_at: string | null
          employer_access_consent_revoked_at: string | null
          employment_preference: string | null
          first_name: string
          id: string
          last_name: string
          licensing_body: string | null
          phone: string | null
          professional_summary: string | null
          professional_title: string | null
          profile_visibility: string
          qualifications: Json
          registration_number: string | null
          rejection_reason: string | null
          review_notes: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          specialization: string | null
          submitted_at: string | null
          town: string | null
          updated_at: string
          user_id: string
          years_experience: number | null
        }
        Insert: {
          application_status?: string
          approved_at?: string | null
          availability?: string | null
          country?: string | null
          county?: string | null
          created_at?: string
          email?: string | null
          employer_access_consent?: boolean
          employer_access_consent_at?: string | null
          employer_access_consent_revoked_at?: string | null
          employment_preference?: string | null
          first_name: string
          id?: string
          last_name: string
          licensing_body?: string | null
          phone?: string | null
          professional_summary?: string | null
          professional_title?: string | null
          profile_visibility?: string
          qualifications?: Json
          registration_number?: string | null
          rejection_reason?: string | null
          review_notes?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          specialization?: string | null
          submitted_at?: string | null
          town?: string | null
          updated_at?: string
          user_id: string
          years_experience?: number | null
        }
        Update: {
          application_status?: string
          approved_at?: string | null
          availability?: string | null
          country?: string | null
          county?: string | null
          created_at?: string
          email?: string | null
          employer_access_consent?: boolean
          employer_access_consent_at?: string | null
          employer_access_consent_revoked_at?: string | null
          employment_preference?: string | null
          first_name?: string
          id?: string
          last_name?: string
          licensing_body?: string | null
          phone?: string | null
          professional_summary?: string | null
          professional_title?: string | null
          profile_visibility?: string
          qualifications?: Json
          registration_number?: string | null
          rejection_reason?: string | null
          review_notes?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          specialization?: string | null
          submitted_at?: string | null
          town?: string | null
          updated_at?: string
          user_id?: string
          years_experience?: number | null
        }
        Relationships: []
      }
      order_items: {
        Row: {
          created_at: string
          discount_amount: number
          id: string
          line_total: number
          order_id: string
          product_id: string | null
          product_name: string
          product_snapshot: Json
          quantity: number
          sku: string | null
          tax_amount: number
          unit_price: number
          variant_id: string | null
          variant_name: string | null
        }
        Insert: {
          created_at?: string
          discount_amount?: number
          id?: string
          line_total: number
          order_id: string
          product_id?: string | null
          product_name: string
          product_snapshot?: Json
          quantity: number
          sku?: string | null
          tax_amount?: number
          unit_price: number
          variant_id?: string | null
          variant_name?: string | null
        }
        Update: {
          created_at?: string
          discount_amount?: number
          id?: string
          line_total?: number
          order_id?: string
          product_id?: string | null
          product_name?: string
          product_snapshot?: Json
          quantity?: number
          sku?: string | null
          tax_amount?: number
          unit_price?: number
          variant_id?: string | null
          variant_name?: string | null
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
          {
            foreignKeyName: "order_items_variant_id_fkey"
            columns: ["variant_id"]
            isOneToOne: false
            referencedRelation: "product_variants"
            referencedColumns: ["id"]
          },
        ]
      }
      orders: {
        Row: {
          billing_address: Json | null
          cancelled_at: string | null
          created_at: string
          currency: string
          customer_email: string
          customer_name: string
          customer_notes: string | null
          customer_phone: string
          delivered_at: string | null
          discount_total: number
          fulfilled_at: string | null
          grand_total: number
          id: string
          internal_notes: string | null
          order_number: string
          paid_at: string | null
          payment_status: string
          shipped_at: string | null
          shipping_address: Json | null
          shipping_provider: string | null
          shipping_total: number
          status: string
          subtotal: number
          tax_total: number
          tracking_number: string | null
          updated_at: string
          user_id: string | null
        }
        Insert: {
          billing_address?: Json | null
          cancelled_at?: string | null
          created_at?: string
          currency?: string
          customer_email: string
          customer_name: string
          customer_notes?: string | null
          customer_phone: string
          delivered_at?: string | null
          discount_total?: number
          fulfilled_at?: string | null
          grand_total?: number
          id?: string
          internal_notes?: string | null
          order_number: string
          paid_at?: string | null
          payment_status?: string
          shipped_at?: string | null
          shipping_address?: Json | null
          shipping_provider?: string | null
          shipping_total?: number
          status?: string
          subtotal?: number
          tax_total?: number
          tracking_number?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          billing_address?: Json | null
          cancelled_at?: string | null
          created_at?: string
          currency?: string
          customer_email?: string
          customer_name?: string
          customer_notes?: string | null
          customer_phone?: string
          delivered_at?: string | null
          discount_total?: number
          fulfilled_at?: string | null
          grand_total?: number
          id?: string
          internal_notes?: string | null
          order_number?: string
          paid_at?: string | null
          payment_status?: string
          shipped_at?: string | null
          shipping_address?: Json | null
          shipping_provider?: string | null
          shipping_total?: number
          status?: string
          subtotal?: number
          tax_total?: number
          tracking_number?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      payment_events: {
        Row: {
          event_type: string
          id: string
          order_id: string | null
          payload: Json
          payment_id: string | null
          processed_at: string | null
          processing_error: string | null
          processing_status: string
          provider: string
          provider_event_id: string | null
          received_at: string
        }
        Insert: {
          event_type: string
          id?: string
          order_id?: string | null
          payload?: Json
          payment_id?: string | null
          processed_at?: string | null
          processing_error?: string | null
          processing_status?: string
          provider: string
          provider_event_id?: string | null
          received_at?: string
        }
        Update: {
          event_type?: string
          id?: string
          order_id?: string | null
          payload?: Json
          payment_id?: string | null
          processed_at?: string | null
          processing_error?: string | null
          processing_status?: string
          provider?: string
          provider_event_id?: string | null
          received_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "payment_events_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payment_events_payment_id_fkey"
            columns: ["payment_id"]
            isOneToOne: false
            referencedRelation: "payments"
            referencedColumns: ["id"]
          },
        ]
      }
      payments: {
        Row: {
          amount: number
          checkout_request_id: string | null
          completed_at: string | null
          created_at: string
          currency: string
          failure_code: string | null
          failure_message: string | null
          id: string
          initiated_at: string
          merchant_request_id: string | null
          order_id: string
          phone_number: string | null
          provider: string
          provider_reference: string | null
          provider_response: Json
          status: string
          updated_at: string
        }
        Insert: {
          amount: number
          checkout_request_id?: string | null
          completed_at?: string | null
          created_at?: string
          currency?: string
          failure_code?: string | null
          failure_message?: string | null
          id?: string
          initiated_at?: string
          merchant_request_id?: string | null
          order_id: string
          phone_number?: string | null
          provider: string
          provider_reference?: string | null
          provider_response?: Json
          status?: string
          updated_at?: string
        }
        Update: {
          amount?: number
          checkout_request_id?: string | null
          completed_at?: string | null
          created_at?: string
          currency?: string
          failure_code?: string | null
          failure_message?: string | null
          id?: string
          initiated_at?: string
          merchant_request_id?: string | null
          order_id?: string
          phone_number?: string | null
          provider?: string
          provider_reference?: string | null
          provider_response?: Json
          status?: string
          updated_at?: string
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
      product_images: {
        Row: {
          alt_text: string | null
          created_at: string
          id: string
          image_url: string
          is_primary: boolean
          product_id: string
          sort_order: number
        }
        Insert: {
          alt_text?: string | null
          created_at?: string
          id?: string
          image_url: string
          is_primary?: boolean
          product_id: string
          sort_order?: number
        }
        Update: {
          alt_text?: string | null
          created_at?: string
          id?: string
          image_url?: string
          is_primary?: boolean
          product_id?: string
          sort_order?: number
        }
        Relationships: [
          {
            foreignKeyName: "product_images_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      product_inventory: {
        Row: {
          id: string
          low_stock_threshold: number
          product_id: string
          quantity: number
          updated_at: string
          variant_id: string | null
        }
        Insert: {
          id?: string
          low_stock_threshold?: number
          product_id: string
          quantity?: number
          updated_at?: string
          variant_id?: string | null
        }
        Update: {
          id?: string
          low_stock_threshold?: number
          product_id?: string
          quantity?: number
          updated_at?: string
          variant_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "product_inventory_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_inventory_variant_id_fkey"
            columns: ["variant_id"]
            isOneToOne: false
            referencedRelation: "product_variants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_inventory_variant_product_fkey"
            columns: ["variant_id", "product_id"]
            isOneToOne: false
            referencedRelation: "product_variants"
            referencedColumns: ["id", "product_id"]
          },
        ]
      }
      product_variants: {
        Row: {
          attributes: Json
          created_at: string
          id: string
          is_active: boolean
          name: string
          price: number | null
          product_id: string
          sku: string | null
          sort_order: number
          updated_at: string
        }
        Insert: {
          attributes?: Json
          created_at?: string
          id?: string
          is_active?: boolean
          name: string
          price?: number | null
          product_id: string
          sku?: string | null
          sort_order?: number
          updated_at?: string
        }
        Update: {
          attributes?: Json
          created_at?: string
          id?: string
          is_active?: boolean
          name?: string
          price?: number | null
          product_id?: string
          sku?: string | null
          sort_order?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "product_variants_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          category_id: string | null
          compare_at_price: number | null
          created_at: string
          created_by: string | null
          currency: string
          description: string | null
          id: string
          is_featured: boolean
          metadata: Json
          name: string
          price: number
          requires_shipping: boolean
          short_description: string | null
          sku: string | null
          slug: string
          status: string
          updated_at: string
        }
        Insert: {
          category_id?: string | null
          compare_at_price?: number | null
          created_at?: string
          created_by?: string | null
          currency?: string
          description?: string | null
          id?: string
          is_featured?: boolean
          metadata?: Json
          name: string
          price: number
          requires_shipping?: boolean
          short_description?: string | null
          sku?: string | null
          slug: string
          status?: string
          updated_at?: string
        }
        Update: {
          category_id?: string | null
          compare_at_price?: number | null
          created_at?: string
          created_by?: string | null
          currency?: string
          description?: string | null
          id?: string
          is_featured?: boolean
          metadata?: Json
          name?: string
          price?: number
          requires_shipping?: boolean
          short_description?: string | null
          sku?: string | null
          slug?: string
          status?: string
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
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          full_name: string | null
          id: string
          phone: string | null
          updated_at: string
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string
          full_name?: string | null
          id: string
          phone?: string | null
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          full_name?: string | null
          id?: string
          phone?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      recurring_donations: {
        Row: {
          amount: number
          campaign_name: string | null
          cancelled_at: string | null
          created_at: string
          currency: string
          donor_email: string
          donor_name: string
          donor_phone: string | null
          frequency: string
          id: string
          last_payment_date: string | null
          metadata: Json
          next_payment_date: string | null
          provider: string
          provider_subscription_id: string | null
          start_date: string | null
          status: string
          updated_at: string
          user_id: string | null
        }
        Insert: {
          amount: number
          campaign_name?: string | null
          cancelled_at?: string | null
          created_at?: string
          currency?: string
          donor_email: string
          donor_name: string
          donor_phone?: string | null
          frequency: string
          id?: string
          last_payment_date?: string | null
          metadata?: Json
          next_payment_date?: string | null
          provider: string
          provider_subscription_id?: string | null
          start_date?: string | null
          status?: string
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          amount?: number
          campaign_name?: string | null
          cancelled_at?: string | null
          created_at?: string
          currency?: string
          donor_email?: string
          donor_name?: string
          donor_phone?: string | null
          frequency?: string
          id?: string
          last_payment_date?: string | null
          metadata?: Json
          next_payment_date?: string | null
          provider?: string
          provider_subscription_id?: string | null
          start_date?: string | null
          status?: string
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      saved_candidates: {
        Row: {
          created_at: string
          employer_user_id: string
          id: string
          notes: string | null
          nurse_profile_id: string
        }
        Insert: {
          created_at?: string
          employer_user_id: string
          id?: string
          notes?: string | null
          nurse_profile_id: string
        }
        Update: {
          created_at?: string
          employer_user_id?: string
          id?: string
          notes?: string | null
          nurse_profile_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "saved_candidates_nurse_profile_id_fkey"
            columns: ["nurse_profile_id"]
            isOneToOne: false
            referencedRelation: "nurse_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      shop_checkout_requests: {
        Row: {
          guest_token_hash: string | null
          idempotency_key: string
          order_id: string
          request_hash: string
          user_id: string | null
        }
        Insert: {
          guest_token_hash?: string | null
          idempotency_key: string
          order_id: string
          request_hash: string
          user_id?: string | null
        }
        Update: {
          guest_token_hash?: string | null
          idempotency_key?: string
          order_id?: string
          request_hash?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "shop_checkout_requests_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: true
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      shop_inventory_reservations: {
        Row: {
          consumed_at: string | null
          created_at: string
          expires_at: string
          id: string
          order_id: string
          order_item_id: string
          product_id: string
          quantity: number
          released_at: string | null
          status: string
          updated_at: string
          variant_id: string | null
        }
        Insert: {
          consumed_at?: string | null
          created_at?: string
          expires_at: string
          id?: string
          order_id: string
          order_item_id: string
          product_id: string
          quantity: number
          released_at?: string | null
          status?: string
          updated_at?: string
          variant_id?: string | null
        }
        Update: {
          consumed_at?: string | null
          created_at?: string
          expires_at?: string
          id?: string
          order_id?: string
          order_item_id?: string
          product_id?: string
          quantity?: number
          released_at?: string | null
          status?: string
          updated_at?: string
          variant_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "shop_inventory_reservations_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shop_inventory_reservations_order_item_id_fkey"
            columns: ["order_item_id"]
            isOneToOne: true
            referencedRelation: "order_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shop_inventory_reservations_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shop_inventory_reservations_variant_id_product_id_fkey"
            columns: ["variant_id", "product_id"]
            isOneToOne: false
            referencedRelation: "product_variants"
            referencedColumns: ["id", "product_id"]
          },
        ]
      }
      stock_movements: {
        Row: {
          created_at: string
          created_by: string | null
          id: string
          product_id: string
          quantity_change: number
          reason: string
          reference: string | null
          variant_id: string | null
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: string
          product_id: string
          quantity_change: number
          reason: string
          reference?: string | null
          variant_id?: string | null
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: string
          product_id?: string
          quantity_change?: number
          reason?: string
          reference?: string | null
          variant_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "stock_movements_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_movements_variant_id_fkey"
            columns: ["variant_id"]
            isOneToOne: false
            referencedRelation: "product_variants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_movements_variant_product_fkey"
            columns: ["variant_id", "product_id"]
            isOneToOne: false
            referencedRelation: "product_variants"
            referencedColumns: ["id", "product_id"]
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
      admin_review_employer_application: {
        Args: {
          p_decision: string
          p_employer_profile_id: string
          p_reason?: string
        }
        Returns: Json
      }
      admin_review_nurse_application: {
        Args: {
          p_decision: string
          p_nurse_profile_id: string
          p_reason?: string
        }
        Returns: Json
      }
      admin_review_nurse_document: {
        Args: { p_decision: string; p_document_id: string; p_reason?: string }
        Returns: Json
      }
      can_manage_donations: { Args: { _user_id?: string }; Returns: boolean }
      can_manage_employers: { Args: { _user_id?: string }; Returns: boolean }
      can_manage_nursing: { Args: { _user_id?: string }; Returns: boolean }
      create_checkout_order: {
        Args: { p_request: Json; p_guest_token?: string }
        Returns: { order_id: string; order_number: string; is_guest: boolean }[]
      }
      get_checkout_confirmation: { Args: { p_order_id: string; p_guest_token?: string }; Returns: Json }
      release_expired_shop_reservations: { Args: Record<PropertyKey, never>; Returns: string | null }
      consume_shop_reservations: { Args: { p_order_id: string }; Returns: number }
      lock_shop_inventory_owner: {
        Args: { p_product_id: string; p_variant_id: string | null }
        Returns: undefined
      }
      can_manage_orders: { Args: { _user_id?: string }; Returns: boolean }
      can_manage_shop: { Args: { _user_id?: string }; Returns: boolean }

      admin_delete_product_image: {
        Args: { p_image_id: string; p_product_id: string }
        Returns: string
      }
      admin_reorder_product_images: {
        Args: { p_image_ids: string[]; p_product_id: string }
        Returns: undefined
      }
      admin_set_product_primary_image: {
        Args: { p_image_id: string; p_product_id: string }
        Returns: undefined
      }

      get_public_product_stock: {
        Args: Record<PropertyKey, never>
        Returns: {
          product_id: string
          quantity: number
        }[]
      }

      get_public_product_inventory: {
        Args: Record<PropertyKey, never>
        Returns: {
          product_id: string
          variant_id: string | null
          quantity: number
        }[]
      }

      admin_adjust_product_inventory: {
        Args: {
          p_product_id: string
          p_variant_id: string | null
          p_quantity_change: number
          p_reason: string
        }
        Returns: number
      }

      employer_has_candidate_access: {
        Args: { _employer_user_id?: string; _nurse_profile_id: string }
        Returns: boolean
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id?: string
        }
        Returns: boolean
      }
      is_staff: { Args: { _user_id?: string }; Returns: boolean }
      is_verified_employer: { Args: { _user_id?: string }; Returns: boolean }
      nurse_delete_document: { Args: { p_document_id: string }; Returns: Json }
      nurse_register_document:
        | {
            Args: {
              p_description?: string
              p_document_type: string
              p_file_name: string
              p_file_size: number
              p_mime_type: string
              p_storage_path: string
            }
            Returns: Json
          }
        | {
            Args: {
              p_description?: string
              p_document_type: string
              p_file_name: string
              p_file_size: number
              p_mime_type: string
              p_nurse_profile_id: string
              p_storage_path: string
            }
            Returns: Json
          }
      nurse_save_application: {
        Args: { p_profile: Json; p_submit?: boolean }
        Returns: Json
      }
      save_employer_application: { Args: { p_profile: Json }; Returns: Json }
    }
    Enums: {
      app_role: "admin" | "nurse" | "employer" | "customer"
      contact_message_status: "new" | "in_progress" | "resolved" | "spam"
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
  public: {
    Enums: {
      app_role: ["admin", "nurse", "employer", "customer"],
      contact_message_status: ["new", "in_progress", "resolved", "spam"],
    },
  },
} as const
