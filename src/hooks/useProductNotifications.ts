import { useState, useCallback, useRef, useEffect } from 'react';
import {
  Product,
  UserProductPreference,
  ProductNotificationState,
  PendingChange,
  SyncStatus,
  BatchUpdateRequestSchema,
} from '@/types/notifications';

interface UseProductNotificationsOptions {
  syncInterval?: number; // milliseconds
  onSyncSuccess?: () => void;
  onSyncError?: (error: Error) => void;
  apiEndpoint?: string;
}

/**
 * Custom hook for managing product notification preferences with auto-sync functionality.
 *
 * This hook provides:
 * - Optimistic UI updates for immediate user feedback
 * - Automatic background synchronization of changes
 * - Batching of multiple changes for efficient API calls
 * - Error handling
 * - Real-time sync status tracking
 *
 * @param products - Array of available products with their notification types
 * @param userPreferences - Current user notification preferences for each product
 * @param options - Configuration options for sync behavior
 * @returns Object containing product states, toggle functions, and sync status
 *
 */
export const useProductNotifications = (
  products: Product[],
  userPreferences: UserProductPreference[],
  options: UseProductNotificationsOptions = {}
) => {
  const {
    syncInterval = 1000, // Default 1 second delay before syncing changes
    onSyncSuccess,
    onSyncError,
    apiEndpoint = '/users/123/preferences', // Default API endpoint
  } = options;

  // Initialize product states by combining products with user preferences
  const initialiseProductStates = useCallback(() => {
    return products.map((product) => {
      const userPref = userPreferences.find((pref) => pref.id === product.id);
      return {
        productId: product.id,
        productName: product.name,
        availableTypes: product.availableNotificationTypes,
        selectedTypes: userPref?.notificationTypes || [], // Default to empty if no preferences exist
      };
    });
  }, [products, userPreferences]);

  // State management
  const [productStates, setProductStates] =
    useState<ProductNotificationState[]>(initialiseProductStates());

  // Map to store pending changes that haven't been synced yet
  const [pendingChanges, setPendingChanges] = useState<Map<string, PendingChange>>(new Map());

  // Ref to access current pending changes without stale closure issues
  const pendingChangesRef = useRef<Map<string, PendingChange>>(new Map());

  // Track sync operation status for UI feedback
  const [syncStatus, setSyncStatus] = useState<SyncStatus>({
    syncing: false,
    pendingCount: 0,
    failed: [],
  });

  // Refs for managing async operations
  const syncTimeoutRef = useRef<NodeJS.Timeout>(); // Reference to scheduled sync timeout

  // Update product states when products or preferences change
  useEffect(() => {
    setProductStates(initialiseProductStates());
  }, [initialiseProductStates]);

  // Keep ref in sync with state to avoid stale closure issues in async operations
  useEffect(() => {
    pendingChangesRef.current = pendingChanges;
  }, [pendingChanges]);

  // Debug logging for pending changes
  useEffect(() => {
    if (pendingChanges.size > 0) {
      console.log('Pending changes:', Array.from(pendingChanges.entries()));
    }
  }, [pendingChanges]);

  /**
   * Handles the actual synchronization of pending changes to the server.
   *
   * Business Logic:
   * - Batches all pending changes into a single API request
   * - Validates data before sending
   * - Handles success: clears pending changes and updates UI state
   * - Handles failure: marks changes as failed and updates error states
   * - Uses the ref to avoid stale closure issues with pending changes
   */

  const syncChanges = useCallback(async () => {
    const currentPendingChanges = pendingChangesRef.current;
    console.log('TEST_RUN: SYNCING CHANGESSSSSS:', currentPendingChanges);

    // Early return if no changes to sync or already syncing
    if (currentPendingChanges.size === 0 || syncStatus.syncing) return;

    // Mark as syncing to prevent concurrent sync operations
    setSyncStatus((prev) => ({ ...prev, syncing: true }));

    // Transform pending changes into API request format
    const updates = Array.from(currentPendingChanges.values()).map(
      ({ productId, notificationTypes }) => ({
        productId,
        notificationTypes,
      })
    );

    try {
      // Validate request data using Zod schema
      const validatedData = BatchUpdateRequestSchema.parse({ updates });

      console.log('Syncing batch update:', validatedData);

      // Send batch update to server
      const response = await fetch(`${apiEndpoint}/user/123/preferences`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify(validatedData),
      });

      console.log('TEST_RUN: response', response);

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Batch update failed: ${response.status} - ${errorText}`);
      }

      const result = await response.json();
      console.log('Sync successful:', result);

      // SUCCESS: Clear all pending changes and update state
      setPendingChanges(new Map());

      setSyncStatus((prev) => ({
        ...prev,
        syncing: false,
        lastSyncTime: Date.now(),
        pendingCount: 0,
        failed: [], // Clear any previous failures
      }));

      // Remove loading/error states from product UI
      setProductStates((prev) =>
        prev.map((state) => ({
          ...state,
          error: undefined,
          saving: false,
        }))
      );

      onSyncSuccess?.();
    } catch (error) {
      console.error('Sync failed:', error);

      // FAILURE: Mark products as failed and show error state
      const failedIds = Array.from(currentPendingChanges.keys());

      setSyncStatus((prev) => ({
        ...prev,
        syncing: false,
        failed: failedIds,
        pendingCount: 0,
      }));

      // Update product states to show error
      setProductStates((prev) =>
        prev.map((state) =>
          failedIds.includes(state.productId)
            ? {
                ...state,
                error: `Sync has failed`,
                saving: false,
              }
            : state
        )
      );

      // Clear pending changes since they failed (prevents infinite retry)
      setPendingChanges(new Map());

      setSyncStatus((prev) => ({ ...prev, syncing: false }));
      onSyncError?.(error instanceof Error ? error : new Error(String(error)));
    }
  }, [syncStatus.syncing, apiEndpoint, maxRetries, onSyncSuccess, onSyncError]);

  /**
   * Schedules a sync operation to occur after the specified interval.
   * Cancels any existing scheduled sync to prevent duplicate operations.
   *
   * Business Logic:
   * - Debounces multiple rapid changes by canceling previous timeouts
   * - Logs current state for debugging
   * - Uses setTimeout to delay sync until user stops making changes
   */
  const scheduledSync = useCallback(() => {
    console.log('TEST_RUN: Scheduling sync with interval:', syncInterval);
    console.log(
      'TEST_RUN: Current pending changes size when scheduling:',
      pendingChangesRef.current.size
    );

    // Cancel any existing scheduled sync to avoid duplicates
    if (syncTimeoutRef.current) {
      clearTimeout(syncTimeoutRef.current);
    }

    // Schedule new sync after the specified interval
    syncTimeoutRef.current = setTimeout(() => {
      console.log('TEST_RUN: Timeout fired, calling syncChanges');
      syncChanges();
    }, syncInterval);
  }, [syncChanges, syncInterval]);

  /**
   * Updates notification types for a specific product with optimistic UI updates.
   *
   * Business Logic:
   * - Immediately updates UI state for responsive user experience (optimistic update)
   * - Adds change to pending queue for batch processing
   * - Schedules async sync operation to persist changes
   * - Updates sync status counters for UI feedback
   *
   * @param productId - Unique identifier for the product
   * @param notificationTypes - Array of notification type strings to enable
   */
  const updateNotificationTypes = useCallback(
    (productId: string, notificationTypes: string[]) => {
      console.log(`Updating product ${productId} notification types:`, notificationTypes);

      // OPTIMISTIC UPDATE: Immediately update UI state for responsive feel
      setProductStates((prev) =>
        prev.map((state) =>
          state.productId === productId
            ? {
                ...state,
                selectedTypes: notificationTypes,
                error: undefined, // Clear any previous errors
                saving: true, // Show loading state
              }
            : state
        )
      );

      // Add change to pending queue for batch processing
      setPendingChanges((prev) => {
        const newMap = new Map(prev);
        newMap.set(productId, {
          productId,
          notificationTypes,
          timestamp: Date.now(), // Track when change was made
        });

        // Schedule sync after state update to ensure we have the latest changes
        // Use setTimeout(0) to ensure this runs after the state update
        setTimeout(() => {
          console.log('TEST_RUN: Calling scheduledSync after state update');
          scheduledSync();
        }, 0);

        return newMap;
      });

      // Update sync status for UI feedback (loading indicators, counters)
      setSyncStatus((prev) => ({
        ...prev,
        pendingCount: prev.pendingCount + 1,
      }));
    },
    [scheduledSync]
  );

  /**
   * Toggles a single notification type on/off for a specific product.
   * Convenience method that builds the new notification types array and calls updateNotificationTypes.
   *
   * Business Logic:
   * - Finds the current product state
   * - Determines if the notification type is currently enabled
   * - Creates new array by adding/removing the notification type
   * - Delegates to updateNotificationTypes for actual state management
   *
   * @param productId - Unique identifier for the product
   * @param notificationType - Specific notification type to toggle
   */
  const toggleNotificationType = useCallback(
    (productId: string, notificationType: string) => {
      console.log('TEST_RUN: Toggling notification type:', { productId, notificationType });

      // Find current state for this product
      const productState = productStates.find((state) => state.productId === productId);
      if (!productState) return;

      // Determine if notification type is currently selected
      const isCurrentlySelected = productState.selectedTypes.includes(notificationType);

      // Create new array with the type added or removed
      const newTypes = isCurrentlySelected
        ? productState.selectedTypes.filter((type) => type !== notificationType) // Remove
        : [...productState.selectedTypes, notificationType]; // Add

      // Delegate to main update function for state management
      updateNotificationTypes(productId, newTypes);
    },
    [productStates, updateNotificationTypes]
  );

  // Cleanup and lifecycle management
  // TODO: Consider implementing page visibility and beforeunload sync for better UX
  useEffect(() => {
    // Future enhancement: Force sync when page becomes hidden or user navigates away
    // This would ensure no data loss if user closes tab while changes are pending

    // const handleVisibilityChange = () => {
    //   if (document.visibilityState === 'hidden' && pendingChanges.size > 0) {
    //     console.log('Page hidden - force syncing');
    //     syncChanges();
    //   }
    // };

    // const handleBeforeUnload = (e: BeforeUnloadEvent) => {
    //   if (pendingChanges.size > 0) {
    //     console.log('Page unloading - sending beacon');
    //     const updates = Array.from(pendingChanges.values()).map(
    //       ({ productId, notificationTypes }) => ({
    //         productId,
    //         notificationTypes,
    //       })
    //     );
    //     const payload = JSON.stringify({ updates });
    //     if (!navigator.sendBeacon(apiEndpoint, payload)) {
    //       e.preventDefault();
    //       e.returnValue = 'You have unsaved changes. Are you sure you want to leave?';
    //     }
    //   }
    // };

    // document.addEventListener('visibilitychange', handleVisibilityChange);
    // window.addEventListener('beforeunload', handleBeforeUnload);

    // Cleanup function: Clear any pending timeouts to prevent memory leaks
    return () => {
      // document.removeEventListener('visibilitychange', handleVisibilityChange);
      // window.removeEventListener('beforeunload', handleBeforeUnload);
      if (syncTimeoutRef.current) {
        clearTimeout(syncTimeoutRef.current);
      }
    };
  }, [pendingChanges, syncChanges, apiEndpoint]);

  // Public API: Return the interface for consuming components
  return {
    productStates, // Current state of all products with their notification settings
    toggleNotificationType, // Function to toggle individual notification types
    updateNotificationTypes, // Function to update all notification types for a product
    syncStatus: {
      ...syncStatus,
      pendingCount: pendingChanges.size, // Real-time count of unsaved changes
    },
  };
};
