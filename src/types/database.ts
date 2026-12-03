export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

// Defined in supabase/admin-role-migration.sql
export type UserRole = 'user' | 'admin' | 'super_admin'
export type SocialPlatform = 'facebook' | 'instagram' | 'twitter' | 'linkedin'
export type SocialPostStatus = 'pending' | 'posted' | 'failed' | 'scheduled'

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          display_name: string | null
          avatar_url: string | null
          parish: string | null
          role: UserRole | null
          created_at: string
        }
        Insert: {
          id: string
          display_name?: string | null
          avatar_url?: string | null
          parish?: string | null
          role?: UserRole | null
          created_at?: string
        }
        Update: {
          id?: string
          display_name?: string | null
          avatar_url?: string | null
          parish?: string | null
          role?: UserRole | null
          created_at?: string
        }
        Relationships: []
      }
      listings: {
        Row: {
          id: string
          user_id: string
          listing_type: 'have' | 'need'
          title: string
          description: string | null
          make: string | null
          model: string | null
          year: string | null
          condition: 'new' | 'used' | 'refurb' | null
          price: number | null
          currency: string
          parish: string | null
          images: Json
          status: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          listing_type: 'have' | 'need'
          title: string
          description?: string | null
          make?: string | null
          model?: string | null
          year?: string | null
          condition?: 'new' | 'used' | 'refurb' | null
          price?: number | null
          currency?: string
          parish?: string | null
          images?: Json
          status?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          listing_type?: 'have' | 'need'
          title?: string
          description?: string | null
          make?: string | null
          model?: string | null
          year?: string | null
          condition?: 'new' | 'used' | 'refurb' | null
          price?: number | null
          currency?: string
          parish?: string | null
          images?: Json
          status?: string
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "listings_user_id_fkey"
            columns: ["user_id"]
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          }
        ]
      }
      comments: {
        Row: {
          id: string
          listing_id: string
          user_id: string
          message: string
          price_offer: number | null
          created_at: string
        }
        Insert: {
          id?: string
          listing_id: string
          user_id: string
          message: string
          price_offer?: number | null
          created_at?: string
        }
        Update: {
          id?: string
          listing_id?: string
          user_id?: string
          message?: string
          price_offer?: number | null
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "comments_listing_id_fkey"
            columns: ["listing_id"]
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comments_user_id_fkey"
            columns: ["user_id"]
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          }
        ]
      }
      favorites: {
        Row: {
          user_id: string
          listing_id: string
          created_at: string
        }
        Insert: {
          user_id: string
          listing_id: string
          created_at?: string
        }
        Update: {
          user_id?: string
          listing_id?: string
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "favorites_user_id_fkey"
            columns: ["user_id"]
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "favorites_listing_id_fkey"
            columns: ["listing_id"]
            referencedRelation: "listings"
            referencedColumns: ["id"]
          }
        ]
      }
      reports: {
        Row: {
          id: string
          listing_id: string | null
          reporter_id: string | null
          reason: string | null
          created_at: string
        }
        Insert: {
          id?: string
          listing_id?: string | null
          reporter_id?: string | null
          reason?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          listing_id?: string | null
          reporter_id?: string | null
          reason?: string | null
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "reports_listing_id_fkey"
            columns: ["listing_id"]
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reports_reporter_id_fkey"
            columns: ["reporter_id"]
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          }
        ]
      }
      // Defined in supabase/social-media-schema.sql
      social_media_posts: {
        Row: {
          id: string
          listing_id: string
          platform: SocialPlatform
          post_id: string | null
          content: string
          hashtags: string | null
          scheduled_at: string | null
          posted_at: string | null
          status: SocialPostStatus | null
          error_message: string | null
          created_at: string | null
          updated_at: string | null
        }
        Insert: {
          id?: string
          listing_id: string
          platform: SocialPlatform
          post_id?: string | null
          content: string
          hashtags?: string | null
          scheduled_at?: string | null
          posted_at?: string | null
          status?: SocialPostStatus | null
          error_message?: string | null
          created_at?: string | null
          updated_at?: string | null
        }
        Update: {
          id?: string
          listing_id?: string
          platform?: SocialPlatform
          post_id?: string | null
          content?: string
          hashtags?: string | null
          scheduled_at?: string | null
          posted_at?: string | null
          status?: SocialPostStatus | null
          error_message?: string | null
          created_at?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "social_media_posts_listing_id_fkey"
            columns: ["listing_id"]
            referencedRelation: "listings"
            referencedColumns: ["id"]
          }
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}
