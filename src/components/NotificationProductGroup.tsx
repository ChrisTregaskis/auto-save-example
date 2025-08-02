import { ProductNotificationState } from '@/types/notifications';

interface ProductNotificationSectionProps {
  productState: ProductNotificationState;
  onToggleNotificationType: (productId: string, notificationType: string) => void;
}

export const ProductNotificationSection: React.FC<ProductNotificationSectionProps> = ({
  productState,
  onToggleNotificationType,
}) => {
  const handleToggle = (notificationType: string) => {
    onToggleNotificationType(productState.productId, notificationType);
  };

  return (
    <div className="mb-8">
      {/* Product Header */}
      <div className="mb-4">
        <h2 className="text-xl font-semibold text-gray-900 mb-1">{productState.productName}</h2>
        {productState.error && (
          <div className="flex items-center space-x-1 text-red-600 text-sm">
            <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
              <path
                fillRule="evenodd"
                d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
                clipRule="evenodd"
              />
            </svg>
            <span>{productState.error}</span>
          </div>
        )}
      </div>

      {/* Notification Types */}
      <div className="space-y-3">
        {productState.availableTypes.map((notificationType) => {
          const isSelected = productState.selectedTypes.includes(notificationType);
          const checkboxId = `${productState.productId}-${notificationType.replace(/\s+/g, '-').toLowerCase()}`;

          return (
            <div key={notificationType} className="flex items-center space-x-3">
              <input
                type="checkbox"
                id={checkboxId}
                checked={isSelected}
                onChange={() => handleToggle(notificationType)}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <label
                htmlFor={checkboxId}
                className="text-sm font-medium text-gray-700 cursor-pointer"
              >
                {notificationType}
              </label>
            </div>
          );
        })}
      </div>
    </div>
  );
};
