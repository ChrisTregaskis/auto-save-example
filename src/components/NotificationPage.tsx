import { Product, UserProductPreference } from '@/types/notifications';
import { useProductNotifications } from '@/hooks/useProductNotifications';
import { ProductNotificationSection } from './NotificationProductGroup';
import { useEffect } from 'react';

interface NotificationPageProps {
  products: Product[];
  userPreferences: UserProductPreference[];
  apiEndpoint?: string;
}

export const NotificationPage: React.FC<NotificationPageProps> = ({
  products,
  userPreferences,
  apiEndpoint,
}) => {
  const { productStates, toggleNotificationType, syncStatus } = useProductNotifications(
    products,
    userPreferences,
    {
      apiEndpoint,
      onSyncSuccess: () => {
        console.log('Sync completed successfully');
      },
      onSyncError: (error) => {
        console.error('Sync failed:', error);
      },
    }
  );

  useEffect(() => {
    console.log('TEST_RUN: syncStatus', syncStatus);
  }, [syncStatus]);

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-8">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Product Notification Preferences</h1>
        <p className="text-gray-600">
          Select which notifications you'd like to receive for each product. Changes are
          automatically saved.
        </p>
      </div>

      {/* Product Sections */}
      <div className="space-y-8">
        {productStates.map((productState) => (
          <ProductNotificationSection
            key={productState.productId}
            productState={productState}
            onToggleNotificationType={toggleNotificationType}
          />
        ))}
      </div>

      {/* Debug Panel (only in development) */}
      {process.env.NODE_ENV === 'development' && (
        <div className="card bg-gray-50 border-dashed">
          <h3 className="text-sm font-medium text-gray-700 mb-2">Debug Info</h3>
          <div className="text-xs text-gray-600 space-y-1">
            <div>Pending Changes: {syncStatus.pendingCount}</div>
            <div>Failed: {syncStatus.failed.length}</div>
            <div>Syncing: {syncStatus.syncing ? 'Yes' : 'No'}</div>
            {syncStatus.lastSyncTime && (
              <div>Last Sync: {new Date(syncStatus.lastSyncTime).toLocaleTimeString()}</div>
            )}
            <div className="mt-2">
              <strong>Product States:</strong>
              <pre className="text-xs bg-white p-2 rounded mt-1 max-h-32 overflow-y-auto">
                {JSON.stringify(
                  productStates.map((state) => ({
                    productId: state.productId,
                    selectedCount: state.selectedTypes.length,
                    totalAvailable: state.availableTypes.length,
                    saving: state.saving,
                    error: state.error,
                  })),
                  null,
                  2
                )}
              </pre>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
