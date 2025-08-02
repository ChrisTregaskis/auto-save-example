# Product Notification Preferences Auto-Save Prototype

A Next.js prototype implementing **Approach 2: Batched Updates with Smart Sync** for auto-saving product notification preferences.

## Features

- ✅ **Batched API calls** - Reduces server load by grouping changes
- ✅ **Optimistic updates** - Immediate UI feedback
- ✅ **Smart retry logic** - Exponential backoff for failed requests
- ✅ **Page unload handling** - Uses `sendBeacon` to save pending changes
- ✅ **Simple checkbox UI** - Clean, minimal interface
- ✅ **TypeScript + Zod** - Type safety and runtime validation
- ✅ **Console logging** - Debug-friendly pending changes tracking

## New Data Structure

The prototype now handles product-based notification preferences:

### Available Products Response

```json
{
  "status": 200,
  "products": [
    {
      "id": "67890",
      "code": "5GChip",
      "name": "5G Network Chip",
      "description": "A high-speed 5G network chip for mobile devices.",
      "type": "chip",
      "availableNotificationTypes": [
        "Product Update Notification",
        "Product Change Notification",
        "Errata",
        "Security Advisory"
      ]
    }
  ]
}
```

### User Preferences Response

```json
{
  "status": 200,
  "data": {
    "user": {
      "id": "12345",
      "name": "John Doe",
      "email": "john.doe@example.com"
    },
    "preferences": {
      "notifications": {
        "product": [
          {
            "id": "67890",
            "code": "5GChip",
            "name": "5G Network Chip",
            "notificationTypes": [
              "Product Change Notification",
              "Security Advisory"
            ]
          }
        ]
      }
    }
  }
}
```

## Simplified UI

- **Product headers** with simple subheadings
- **Checkbox lists** for each notification type
- **No complex status indicators** - errors shown inline
- **Console-based debugging** instead of UI pending states
- **Debug panel** for development insights

## Core Components

- **`useProductNotifications`** - Main hook for batched sync logic
- **`NotificationPage`** - Simple container component
- **`ProductNotificationSection`** - Checkbox groups per product

## Setup Instructions

### 1. Install Dependencies

```bash
cd ~/CodeWork/nordic/examples/auto-save-example
npm install
```

### 2. Setup Postman Mock Server

1. Import the updated collection JSON (provided above)
2. Create mock server from collection
3. Copy the generated URL

### 3. Configure Environment

```bash
cp .env.example .env.local
```

Edit `.env.local`:

```bash
NEXT_PUBLIC_API_ENDPOINT=https://your-postman-mock.pstmn.io/api/user/preferences
```

### 4. Run Development Server

```bash
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000)

## Testing the Auto-Save Feature

### Normal Operation

- Toggle any checkbox → See immediate update → Auto-sync after 2 seconds
- Check browser console for detailed sync logging

### Error Scenarios

To trigger different error responses, create products with these specific IDs:

- `"trigger-error"` → Forces 500 server error (tests retry logic)
- `"rate-limit-test"` → Forces 429 rate limiting

### Console Debugging

The app logs comprehensive debug information:

- 📝 **Setting updates**: When checkboxes are toggled
- 🔄 **Pending changes**: Map of unsaved changes
- 🔄 **Sync operations**: Batch API calls
- ✅ **Success confirmations**: Completed syncs
- ❌ **Error details**: Failed requests with retry info

## API Contract

### Request Format

```typescript
{
  updates: Array<{
    productId: string;
    notificationTypes: string[];
  }>;
}
```

### Response Format

```typescript
{
  status: 200,
  data: {
    user: { ... },
    preferences: {
      notifications: {
        product: Array<{
          id: string;
          code: string;
          name: string;
          notificationTypes: string[];
        }>
      }
    }
  },
  meta: {
    updated: number;
    timestamp: string;
    request_id: string;
  }
}
```

## Sample Data

The prototype includes 3 sample products:

- **5G Network Chip** (9 notification types)
- **WiFi Module Pro** (8 notification types)
- **Bluetooth System on Chip** (7 notification types)

Each product has different pre-selected preferences to demonstrate the functionality.

## File Structure

```
src/
├── app/
│   ├── globals.css          # Tailwind + custom styles
│   ├── layout.tsx           # Root layout
│   └── page.tsx             # Main page
├── components/
│   ├── NotificationProductGroup.tsx      # Product section with checkboxes
│   └── NotificationPage.tsx # Main container
├── hooks/
│   └── useNotificationSettings.ts # Core batching logic
├── types/
│   └── notifications.ts     # TypeScript types + Zod schemas
└── data/
    └── mockNotifications.ts # Sample product & user data
```

## Development Features

### Simplified Debugging

- **Console-only logging** for pending changes
- **Inline error display** on failed products
- **Development debug panel** with state overview
- **No manual sync buttons** - fully automatic

### Type Safety

- **Product-based schemas** with Zod validation
- **Notification type arrays** instead of boolean flags
- **Comprehensive error handling** with proper typing

## Next Steps for Production

1. **Real API integration** - Replace mock endpoints
2. **User authentication** - Add proper auth headers
3. **Product data fetching** - Load available products from API
4. **Conflict resolution** - Handle concurrent user updates
5. **Offline support** - Queue changes when offline

The simplified prototype focuses on the core auto-save batching functionality without UI complexity, making it easier to understand and integrate into larger applications.
