import { z } from 'zod';

// Product schemas
export const ProductSchema = z.object({
  id: z.string(),
  code: z.string(),
  name: z.string(),
  description: z.string(),
  type: z.string(),
  availableNotificationTypes: z.array(z.string()),
});

export const UserProductPreferenceSchema = z.object({
  id: z.string(),
  code: z.string(),
  name: z.string(),
  description: z.string(),
  type: z.string(),
  notificationTypes: z.array(z.string()),
});

// API response schemas
export const ProductsResponseSchema = z.object({
  status: z.number(),
  products: z.array(ProductSchema),
});

export const UserPreferencesResponseSchema = z.object({
  status: z.number(),
  data: z.object({
    user: z.object({
      id: z.string(),
      name: z.string(),
      email: z.string(),
    }),
    preferences: z.object({
      notifications: z.object({
        product: z.array(UserProductPreferenceSchema),
      }),
    }),
  }),
});

// Update request schema
export const NotificationUpdateSchema = z.object({
  productId: z.string(),
  notificationTypes: z.array(z.string()),
});

export const BatchUpdateRequestSchema = z.object({
  updates: z.array(NotificationUpdateSchema),
});

// TypeScript types
export type Product = z.infer<typeof ProductSchema>;
export type UserProductPreference = z.infer<typeof UserProductPreferenceSchema>;
export type ProductsResponse = z.infer<typeof ProductsResponseSchema>;
export type UserPreferencesResponse = z.infer<typeof UserPreferencesResponseSchema>;
export type NotificationUpdate = z.infer<typeof NotificationUpdateSchema>;
export type BatchUpdateRequest = z.infer<typeof BatchUpdateRequestSchema>;

// Internal types for UI state
export interface ProductNotificationState {
  productId: string;
  productName: string;
  availableTypes: string[];
  selectedTypes: string[];
  saving?: boolean;
  error?: string;
}

export interface PendingChange {
  productId: string;
  notificationTypes: string[];
  timestamp: number;
}

export interface SyncStatus {
  syncing: boolean;
  lastSyncTime?: number;
  pendingCount: number;
  failed: string[];
}