'use client';

import { NotificationPage } from '@/components/NotificationPage';
import { mockProductsResponse, mockUserPreferencesResponse } from '@/data/mockNotifications';

export default function HomePage() {
  // You can replace this with your Postman mock server URL
  const apiEndpoint =
    process.env.NEXT_PUBLIC_API_ENDPOINT ||
    'https://your-postman-mock.postman.co/api/user/preferences';

  return (
    <main className="min-h-screen bg-gray-50 py-8">
      <NotificationPage
        products={mockProductsResponse.products}
        userPreferences={mockUserPreferencesResponse.data.preferences.notifications.product}
        apiEndpoint={apiEndpoint}
      />
    </main>
  );
}
