import { Product, UserProductPreference, ProductsResponse, UserPreferencesResponse } from '@/types/notifications';

// Mock products data (what's available)
export const mockProductsResponse: ProductsResponse = {
  status: 200,
  products: [
    {
      id: '67890',
      code: '5GChip',
      name: '5G Network Chip',
      description: 'A high-speed 5G network chip for mobile devices.',
      type: 'chip',
      availableNotificationTypes: [
        'Product Update Notification',
        'Product Change Notification',
        'Product Discontinuation Notification',
        'Errata',
        'Security Advisory',
        'Certifications',
        'Nord Academy Courses',
        'Environmental Compliance',
        'Application Notes'
      ]
    },
    {
      id: '12345',
      code: 'WiFiModule',
      name: 'WiFi Module Pro',
      description: 'Advanced WiFi module with dual-band support.',
      type: 'module',
      availableNotificationTypes: [
        'Product Update Notification',
        'Product Change Notification',
        'Product Discontinuation Notification',
        'Errata',
        'Security Advisory',
        'Certifications',
        'Application Notes',
        'Regulatory Updates'
      ]
    },
    {
      id: '54321',
      code: 'BluetoothSoC',
      name: 'Bluetooth System on Chip',
      description: 'Low-power Bluetooth SoC for IoT applications.',
      type: 'soc',
      availableNotificationTypes: [
        'Product Update Notification',
        'Product Change Notification',
        'Errata',
        'Security Advisory',
        'Certifications',
        'Nord Academy Courses',
        'Environmental Compliance'
      ]
    }
  ]
};

// Mock user preferences (what user has selected)
export const mockUserPreferencesResponse: UserPreferencesResponse = {
  status: 200,
  data: {
    user: {
      id: '12345',
      name: 'John Doe',
      email: 'john.doe@example.com'
    },
    preferences: {
      notifications: {
        product: [
          {
            id: '67890',
            code: '5GChip',
            name: '5G Network Chip',
            description: 'A high-speed 5G network chip for mobile devices.',
            type: 'chip',
            notificationTypes: [
              'Product Change Notification',
              'Product Discontinuation Notification',
              'Errata',
              'Security Advisory',
              'Certifications'
            ]
          },
          {
            id: '12345',
            code: 'WiFiModule',
            name: 'WiFi Module Pro',
            description: 'Advanced WiFi module with dual-band support.',
            type: 'module',
            notificationTypes: [
              'Product Update Notification',
              'Security Advisory'
            ]
          },
          {
            id: '54321',
            code: 'BluetoothSoC',
            name: 'Bluetooth System on Chip',
            description: 'Low-power Bluetooth SoC for IoT applications.',
            type: 'soc',
            notificationTypes: [
              'Errata',
              'Certifications'
            ]
          }
        ]
      }
    }
  }
};
