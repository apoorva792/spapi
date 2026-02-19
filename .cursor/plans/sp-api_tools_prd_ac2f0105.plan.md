---
name: SP-API Tools PRD
overview: Comprehensive Product Requirements Document for building a full-featured Amazon Selling Partner API management platform with workflow-based UI covering Listings Management (Recipes), Notifications, Pricing, and Analytics (Data Kiosk).
todos:
  - id: phase1a
    content: Implement Inventory & Fulfillment recipe operations (MFN inventory, fulfillment latency, channel switching, close listing)
    status: cancelled
  - id: phase1b
    content: Implement Pricing & Offers recipes (B2C/B2B offers, discounts, restrictions checker)
    status: cancelled
  - id: phase1c
    content: Implement Product Content recipes (title, images, descriptions, bullets)
    status: cancelled
  - id: phase1d
    content: Implement Compliance recipes (tax codes, GPSR attributes)
    status: cancelled
  - id: phase2
    content: Build Notifications API integration (destinations, subscriptions, monitoring dashboard)
    status: cancelled
  - id: phase3
    content: Build Pricing API features (competitive pricing, repricing rules, Buy Box analysis)
    status: cancelled
  - id: phase4
    content: Build Data Kiosk Analytics (query builder, status polling, data visualization)
    status: cancelled
  - id: shared
    content: Build shared components (SkuSelector, BulkActionBar, StatusPolling, ChartWrapper)
    status: cancelled
isProject: false
---

# SP-API Tools - Product Requirements Document

## Executive Summary

Transform the SP-API Tools application from a basic catalog viewer and listing creator into a comprehensive Amazon seller management platform. The application will provide workflow-based interfaces for managing all aspects of Amazon selling: inventory, pricing, product content, notifications, and analytics.

## Current State

**Implemented Features:**

- Catalog Viewer (ASIN lookup with product details)
- Create Listing (4 modes):
  - Create Offer on existing ASIN
  - Create New Product Listing (with dynamic JSON schema forms)
  - Update Listing (PATCH operations)
  - Bulk Upload via JSON_LISTINGS_FEED

**Architecture:**

- Next.js full-stack application
- Backend: API routes in `pages/api/`
- Frontend: React components with Tailwind CSS dark theme
- Shared utilities: `lib/sp-api.js` (auth, marketplace mapping)
- Dynamic form generation from Amazon JSON schemas

## Phase 1: Listings API Recipes (Priority)

### Overview

Implement all recipe operations from the Listings API Recipes Postman collection, organized by seller workflows rather than API operations.

### Workflow Organization

**1. Manage Inventory & Fulfillment**

- Add MFN (Merchant Fulfilled Network) Inventory
- Update Fulfillment Latency
- Switch Fulfillment Channel (MFN/FBA toggle)
- Close a Listing (deactivate/reactivate)

**2. Manage Pricing & Offers**

- Add/Update B2C Purchasable Offer (standard consumer offers)
- Add/Update B2B Purchasable Offer (business-to-business pricing)
- Make an Offer B2B-only (restrict to business customers)
- Add/Remove/Deactivate Discounted Price (promotions)

**3. Manage Product Content**

- Update Product Title
- Update Product Images (main image, additional images)
- Update Product Description (via PATCH)
- Update Bullet Points

**4. Compliance & Categorization**

- Assign Product Tax Code (PTC for tax classification)
- Manage GPSR Attributes (EU-UK General Product Safety Regulation)

### Technical Implementation

**Backend API Routes:**

- `pages/api/listings/recipes/inventory.js` - MFN inventory, fulfillment operations
- `pages/api/listings/recipes/offers.js` - B2C/B2B offer management
- `pages/api/listings/recipes/pricing.js` - Discount price operations
- `pages/api/listings/recipes/content.js` - Title, images, descriptions
- `pages/api/listings/recipes/compliance.js` - Tax codes, GPSR attributes
- `pages/api/listings/restrictions.js` - Check ASIN eligibility/restrictions (from Postman Step 2)
- `pages/api/listings/delete.js` - DELETE operation to remove listings

**Frontend Page:**

- `pages/manage.js` - New "Manage Listings" page with workflow tabs
- `components/ManageListings.jsx` - Main component with workflow modes
- `components/recipes/` - Individual recipe form components

**Key Features:**

- SKU/ASIN lookup to load existing listing data
- Pre-fill forms with current values for quick updates
- Recipe templates (common patterns like "Update price", "Add discount")
- Batch operations (update multiple SKUs at once for inventory/pricing)
- Restrictions checker before creating offers (eligibility validation)

### API Integration Details

All operations use Listings Items API v2021-08-01 with PATCH operations for targeted updates:

```javascript
// Example: Update product title
PATCH /listings/2021-08-01/items/{sellerId}/{sku}
{
  "productType": "PRODUCT",
  "patches": [{
    "op": "replace",
    "path": "/attributes/item_name",
    "value": [{"value": "New Title", "language_tag": "en_US", "marketplace_id": "..."}]
  }]
}
```

## Phase 2: Notifications API

### Overview

Enable real-time event subscriptions for listing changes, inventory updates, and feed processing completion.

### Features

**1. Notification Destinations**

- Create SQS destination (AWS queue for receiving notifications)
- Create EventBridge destination (AWS EventBridge integration)
- List all destinations
- Get destination details
- Delete destinations

**2. Subscription Management**

- Subscribe to notification types:
  - `LISTINGS_ITEM_STATUS_CHANGE` - When listings are created/updated
  - `LISTINGS_ITEM_ISSUES_CHANGE` - When validation issues occur
  - `FEED_PROCESSING_FINISHED` - When bulk feed completes
  - `FBA_INVENTORY_AVAILABILITY_CHANGES` - Inventory level changes
  - `PRODUCT_TYPE_DEFINITIONS_CHANGE` - Schema updates
- Get subscription by ID
- List all subscriptions
- Delete subscriptions

**3. Notification Monitor Dashboard**

- View recent notifications (polling SQS queue)
- Notification history with filtering (by type, date, SKU)
- Auto-refresh toggle
- Click notification to navigate to relevant listing/feed

### Technical Implementation

**Backend API Routes:**

- `pages/api/notifications/destinations.js` - CRUD for destinations
- `pages/api/notifications/subscriptions.js` - CRUD for subscriptions
- `pages/api/notifications/poll.js` - Poll SQS queue for messages

**Frontend:**

- `pages/notifications.js` - Notifications management page
- `components/NotificationSetup.jsx` - Destination & subscription setup
- `components/NotificationMonitor.jsx` - Real-time notification feed

**Environment Variables:**

- `AWS_SQS_QUEUE_URL` - Your SQS queue URL for notifications
- `AWS_REGION` - AWS region for SQS
- Optionally: `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY` if using SDK polling

### Integration with Existing Features

- Link from bulk upload to subscribe to `FEED_PROCESSING_FINISHED`
- Link from listings to subscribe to `LISTINGS_ITEM_STATUS_CHANGE`
- Show notification badge in nav when unread messages exist

## Phase 3: Pricing API

### Overview

Advanced competitive pricing tools including repricing strategies and competitor analysis.

### Features

**1. Get Competitive Pricing**

- Bulk pricing lookup by ASIN/SKU
- See Buy Box winner, landed price, shipping
- Compare your offer vs competitors
- Filter by condition type

**2. Get Lowest Priced Offers**

- Detailed offer breakdown by condition
- See all seller offers (FBA/MFN)
- Shipping costs, seller feedback ratings
- Prime eligibility indicators

**3. Get Item Offers**

- Real-time offer snapshot for specific items
- Track Buy Box eligibility factors
- Historical offer count trends

**4. Repricing Dashboard**

- Set pricing rules (match lowest, beat by X%, stay within range)
- Auto-update offers when competitor prices change
- Schedule price changes (clearance, seasonal pricing)
- Bulk repricing across SKU groups/categories

### Technical Implementation

**Backend API Routes:**

- `pages/api/pricing/competitive.js` - Get competitive pricing
- `pages/api/pricing/lowest-offers.js` - Lowest priced offers
- `pages/api/pricing/item-offers.js` - Item offer details
- `pages/api/pricing/reprice.js` - Apply repricing rules

**Frontend:**

- `pages/pricing.js` - Pricing & repricing dashboard
- `components/CompetitivePricing.jsx` - Price comparison views
- `components/RepricingRules.jsx` - Rule builder interface

**APIs Used:**

- Product Pricing API v2022-05-01
- Listings Items API v2021-08-01 (for updating offers)

## Phase 4: Data Kiosk (Analytics)

### Overview

Amazon's Data Kiosk provides aggregated analytics data for seller performance, traffic, and sales insights.

### Features

**1. Query Management**

- Create new analytics query with SQL
- Query templates (Top Products, Sales by Day, Traffic Sources, etc.)
- Schedule recurring queries (daily/weekly reports)
- Query history with saved results

**2. Document Processing**

- Check query status (polling with auto-refresh)
- Download result documents (CSV/JSON)
- Parse and visualize data in-app (charts, tables)
- Export results to Excel/CSV

**3. Analytics Dashboards**

- Sales Overview: Revenue, units sold, average order value
- Traffic Analytics: Sessions, page views, conversion rates
- Product Performance: Top sellers, slow movers, out-of-stock
- Geographic breakdown by marketplace

### Technical Implementation

**Backend API Routes:**

- `pages/api/analytics/create-query.js` - Submit new query
- `pages/api/analytics/query-status.js` - Check processing status
- `pages/api/analytics/get-document.js` - Fetch result document metadata
- `pages/api/analytics/download.js` - Download and parse document content

**Frontend:**

- `pages/analytics.js` - Analytics & reporting dashboard
- `components/QueryBuilder.jsx` - SQL query interface with templates
- `components/DataVisualizer.jsx` - Charts and tables for results
- Library: Consider adding `recharts` or `chart.js` for visualizations

**APIs Used:**

- Data Kiosk API (queries and documents)

## UI/UX Architecture

### Navigation Structure (Workflow-Based)

```
SP-API Tools
├── Catalog Search (existing)
├── Create Listing (existing, enhanced with recipe operations)
├── Manage Listings (NEW)
│   ├── Inventory & Fulfillment
│   ├── Pricing & Offers
│   ├── Product Content
│   └── Compliance
├── Notifications (NEW)
│   ├── Setup (destinations & subscriptions)
│   └── Monitor (notification feed)
├── Pricing & Repricing (NEW)
│   ├── Competitive Analysis
│   └── Repricing Rules
└── Analytics (NEW)
    ├── Query Builder
    └── Reports & Dashboards
```

### Design System Enhancements

- Consistent card-based layouts
- Workflow progress indicators (existing `StepIndicator` component)
- Bulk operation patterns (select multiple SKUs, apply action)
- Real-time status updates (polling with loading states)
- Error recovery flows (retry, edit, go back patterns)

### Shared Components to Build

- `components/SkuSelector.jsx` - Multi-SKU picker with search
- `components/ListingPreview.jsx` - Show listing summary card
- `components/BulkActionBar.jsx` - Bulk operation controls
- `components/StatusPolling.jsx` - Generic polling component with exponential backoff
- `components/ChartWrapper.jsx` - Reusable chart container (for analytics)

## Data Flow & State Management

### Current State Pattern

Using React `useState` within components. As complexity grows, consider:

**Option A:** Continue with component state + context for shared data (marketplace, seller ID)
**Option B:** Add lightweight state management (Zustand, Jotai) for cross-page state (notification count, recent listings, etc.)

### Polling Strategy

Many features require polling (feed status, query status, notification messages):

- Implement exponential backoff helper in `lib/polling.js`
- Store poll intervals in component state
- Clear intervals on unmount
- Show last-updated timestamp

## Environment Variables

**New Variables Needed:**

```
# Notifications
AWS_SQS_QUEUE_URL=https://sqs.us-east-1.amazonaws.com/...
AWS_REGION=us-east-1

# Optional: AWS SDK credentials (if using SDK for SQS polling)
AWS_ACCESS_KEY_ID=...
AWS_SECRET_ACCESS_KEY=...

# Pricing API (if separate credentials needed)
# Uses same SP-API credentials by default
```

## Error Handling & Rate Limits

### Rate Limit Strategy

Track rate limits from `x-amzn-RateLimit-Limit` response headers:

- Display current limits in UI
- Warn when approaching limits
- Auto-retry with backoff on 429 (QuotaExceeded)

### Common Error Patterns

- 403: Credentials/permissions issue - show setup guide
- 404: SKU/ASIN not found - offer to create new listing
- 429: Rate limited - show retry countdown
- INVALID status: Show issues with "Go Back & Fix" pattern (already implemented)

## Testing Strategy

- Test with sandbox environment first (if available)
- Use VALIDATION_PREVIEW mode for all create/update operations during development
- Manual testing checklist for each recipe operation
- Test rate limit handling with rapid requests

## Documentation

Create user-facing docs:

- `docs/SETUP.md` - Environment setup, AWS SQS configuration
- `docs/WORKFLOWS.md` - Guide for each seller workflow
- `docs/API_REFERENCE.md` - Internal API routes documentation

## Future Enhancements (Post-MVP)

- Reports API integration (financial reports, inventory reports)
- FBA Inventory API (inbound shipments, storage fees)
- Orders API (order management, fulfillment)
- Multi-seller support (switch between seller accounts)
- Webhook server for push notifications (vs polling SQS)
- Export/import listing templates
- Scheduled automation (auto-reprice hourly, daily inventory sync)

## Success Metrics

- All Listings API Recipe operations functional and accessible
- Notification subscriptions working with real-time monitoring
- Pricing data fetched and displayed correctly
- Analytics queries successfully submitted and results visualized
- Zero manual Postman usage needed for common seller tasks

## Architecture Diagram

```mermaid
graph TB
    User[Seller/User]
    UI[Next.js Frontend]
    API[Backend API Routes]
    SPAuth[SP-API Auth]
    
    subgraph AmazonAPIs [Amazon SP-APIs]
        Catalog[Catalog Items API]
        Listings[Listings Items API]
        Definitions[Product Type Definitions API]
        Feeds[Feeds API]
        Notifications[Notifications API]
        Pricing[Product Pricing API]
        DataKiosk[Data Kiosk API]
    end
    
    subgraph AWSServices [AWS Services]
        SQS[Amazon SQS Queue]
        S3[S3 Presigned URLs]
    end
    
    User --> UI
    UI --> API
    API --> SPAuth
    SPAuth --> AmazonAPIs
    
    Feeds --> S3
    Notifications --> SQS
    API --> SQS
    
    style UI fill:#1a1a1a
    style API fill:#2a2a2a
    style AmazonAPIs fill:#232f3e
    style AWSServices fill:#ff9900
```



## Implementation Phases

### Phase 1A: Listings Recipes - Inventory & Fulfillment (Weeks 1-2)

**Components:**

- `ManageInventory.jsx` - Inventory management interface
- Forms for: Add MFN inventory, Update fulfillment latency, Switch FBA/MFN, Close listing

**API Routes:**

- `/api/listings/recipes/inventory-add` - PATCH to add fulfillment_availability
- `/api/listings/recipes/fulfillment-latency` - PATCH fulfillment_lag_time
- `/api/listings/recipes/fulfillment-channel` - PATCH fulfillment_channel_code
- `/api/listings/recipes/close` - DELETE or PATCH to deactivate

**Key Patterns:**

- Load existing listing by SKU
- Show current inventory/fulfillment state
- Simple forms with immediate apply
- Batch mode: CSV upload or multi-SKU selector

### Phase 1B: Listings Recipes - Pricing & Offers (Weeks 2-3)

**Components:**

- `ManageOffers.jsx` - Offer management interface
- B2C/B2B offer forms with audience targeting
- Discount scheduling interface

**API Routes:**

- `/api/listings/recipes/offer-b2c` - PATCH purchasable_offer with audience: ALL
- `/api/listings/recipes/offer-b2b` - PATCH business_price or purchasable_offer with business audience
- `/api/listings/recipes/discount-add` - PATCH sale_price
- `/api/listings/recipes/discount-remove` - PATCH to remove sale_price

**Offer Structure:**

```json
{
  "purchasable_offer": [{
    "audience": "ALL", // or "B2B_ONLY"
    "currency": "USD",
    "our_price": [{"schedule": [{"value_with_tax": 29.99}]}],
    "marketplace_id": "ATVPDKIKX0DER"
  }]
}
```

### Phase 1C: Listings Recipes - Product Content (Weeks 3-4)

**Components:**

- `ManageContent.jsx` - Content editor interface
- Rich text editor for descriptions
- Image upload/URL input for product images
- Bullet point editor (add/remove/reorder)

**API Routes:**

- `/api/listings/recipes/title` - PATCH item_name
- `/api/listings/recipes/images` - PATCH main_product_image_locator, other_product_image_locator
- `/api/listings/recipes/description` - PATCH product_description
- `/api/listings/recipes/bullets` - PATCH bullet_point

**Image Handling:**

- Accept image URLs (must be publicly accessible HTTPS)
- Show preview of current images
- Validate image requirements (size, format)

### Phase 1D: Listings Recipes - Compliance (Week 4)

**Components:**

- `ManageCompliance.jsx` - Compliance management
- PTC code selector (hierarchical dropdown)
- GPSR attributes form (EU-specific fields)

**API Routes:**

- `/api/listings/recipes/tax-code` - PATCH product_tax_code
- `/api/listings/recipes/gpsr` - PATCH GPSR-related attributes (manufacturer info, safety warnings)

### Phase 2: Notifications API (Week 5)

**Backend Routes:**

- `/api/notifications/create-destination` - POST create SQS/EventBridge destination
- `/api/notifications/get-destination` - GET destination by ID
- `/api/notifications/delete-destination` - DELETE destination
- `/api/notifications/create-subscription` - POST subscribe to notification type
- `/api/notifications/get-subscription` - GET subscription details
- `/api/notifications/delete-subscription` - DELETE subscription
- `/api/notifications/poll-messages` - Poll SQS queue (server-side proxy to avoid exposing AWS creds)

**Frontend:**

- `pages/notifications.js` - Notifications hub
- Two tabs: "Setup" and "Monitor"
- Setup: Manage destinations and subscriptions with wizards
- Monitor: Real-time notification feed with auto-refresh (every 10-30s)

**Notification Flow:**

```mermaid
sequenceDiagram
    participant User
    participant Frontend
    participant Backend
    participant NotifAPI as Notifications API
    participant SQS as AWS SQS
    participant ListingsAPI as Listings API
    
    User->>Frontend: Setup notification
    Frontend->>Backend: Create destination
    Backend->>NotifAPI: POST /notifications/destinations
    NotifAPI-->>Backend: Destination ID
    Backend-->>Frontend: Success
    
    Frontend->>Backend: Create subscription
    Backend->>NotifAPI: POST /notifications/subscriptions
    NotifAPI-->>Backend: Subscription ID
    
    Note over ListingsAPI,SQS: Listing event occurs
    ListingsAPI->>SQS: Push notification
    
    Frontend->>Backend: Poll messages
    Backend->>SQS: ReceiveMessage
    SQS-->>Backend: Messages
    Backend-->>Frontend: Notifications
    Frontend->>User: Display alerts
```



### Phase 3: Pricing API (Week 6)

**Backend Routes:**

- `/api/pricing/competitive` - GET competitive pricing (batch ASINs)
- `/api/pricing/lowest-offers` - GET lowest priced offers by ASIN
- `/api/pricing/item-offers` - GET item offers for SKU
- `/api/pricing/reprice` - Apply repricing logic and update offers

**Frontend:**

- `pages/pricing.js` - Pricing dashboard
- `components/PriceComparison.jsx` - Competitor price tables
- `components/RepricingRules.jsx` - Rule builder (if price < X, set to Y)
- `components/BuyBoxAnalysis.jsx` - Buy Box eligibility calculator

**Repricing Rules Schema:**

```javascript
{
  skus: ["SKU1", "SKU2"],
  strategy: "match_lowest" | "beat_lowest" | "fixed_margin",
  params: { offset: -0.50, minPrice: 10, maxPrice: 100 },
  conditions: ["new_new"], // which conditions to match
  schedule: "realtime" | "hourly" | "daily"
}
```

### Phase 4: Data Kiosk Analytics (Week 7)

**Backend Routes:**

- `/api/analytics/create-query` - POST create query (SQL-like)
- `/api/analytics/check-status` - GET query processing status by ID
- `/api/analytics/get-document` - GET document metadata
- `/api/analytics/download` - GET document content and parse
- `/api/analytics/list-queries` - GET all queries for seller

**Frontend:**

- `pages/analytics.js` - Analytics hub
- `components/QueryBuilder.jsx` - Query composer with templates
- `components/QueryStatus.jsx` - Status tracker with progress indicator
- `components/DataTable.jsx` - Result table with sorting/filtering
- `components/ChartDashboard.jsx` - Pre-built charts (sales trends, top products)

**Query Templates:**

- Sales by Date Range
- Top 20 Products by Revenue
- Traffic and Conversion by ASIN
- Geographic Sales Distribution
- Inventory Turnover Rate

**Data Visualization:**

- Add `recharts` library for charts
- Line charts for time-series (sales over time)
- Bar charts for comparisons (product rankings)
- Pie charts for distributions (marketplace breakdown)
- Export chart as image (PNG/SVG)

## Navigation & User Experience

### Updated Navigation

Extend `components/NavHeader.jsx` with new tabs:

- Catalog Search
- Create Listing
- **Manage Listings** (NEW)
- **Notifications** (NEW) - with badge for unread count
- **Pricing** (NEW)
- **Analytics** (NEW)

### Workflow-Based Landing Cards

Create `pages/index.js` dashboard with workflow cards:

- "List a New Product" -> Create Listing
- "Update Existing Listings" -> Manage Listings
- "Monitor Changes" -> Notifications
- "Optimize Pricing" -> Pricing
- "View Performance" -> Analytics

### Mobile Responsiveness

- Maintain mobile-first approach with Tailwind responsive utilities
- Collapse navigation to hamburger menu on mobile
- Stack table columns vertically on small screens
- Touch-friendly button sizes (min 44px height)

## Security & Performance

### Security Considerations

- Never expose AWS SQS credentials to frontend
- All AWS SDK calls via backend proxy routes
- Rate limit frontend API calls (prevent abuse)
- Validate all user inputs before SP-API calls
- Sanitize SKU/ASIN inputs (prevent injection)

### Performance Optimizations

- Implement request caching for:
  - Product type definitions (cache 24h)
  - Competitive pricing (cache 5-15 min)
  - Catalog searches (cache 1h)
- Use SWR or React Query for data fetching (future enhancement)
- Lazy load components per page
- Pagination for large result sets (listings, notifications, queries)

## Deployment & DevOps

### Environment Setup

Development:

```bash
npm run dev
```

Production:

```bash
npm run build
npm start
```

Consider deployment to:

- Vercel (easiest for Next.js)
- AWS (EC2/ECS for full control)
- Docker containerization (for reproducibility)

### Required Environment Variables Checklist

```
# SP-API Core
AMAZON_CLIENT_ID=...
AMAZON_CLIENT_SECRET=...
AMAZON_REFRESH_TOKEN=...
AMAZON_SELLER_ID=...
AMAZON_REGION=na

# AWS (for Notifications)
AWS_SQS_QUEUE_URL=...
AWS_REGION=us-east-1

# Optional: AWS SDK
AWS_ACCESS_KEY_ID=...
AWS_SECRET_ACCESS_KEY=...
```

## Risks & Mitigation

### Technical Risks

1. **Rate Limit Exhaustion**
  - Mitigation: Implement request queuing, show warnings before bulk operations
2. **Schema Complexity**
  - Mitigation: Already handled with dynamic form generation and $ref resolution
3. **Notification Reliability**
  - Mitigation: Implement retry logic, dead letter queue handling
4. **Data Kiosk Query Failures**
  - Mitigation: Query validation before submission, save failed queries for retry

### Business Risks

1. **API Access Approval**
  - User must have SP-API access with proper roles
  - Notifications require AWS SQS setup
  - Some APIs have stricter approval requirements (Pricing may require approval)
2. **Marketplace Variations**
  - Different marketplaces have different requirements
  - GPSR only applies to EU/UK marketplaces
  - Testing needed across all 11 supported marketplaces

## Success Criteria

### Phase 1 Complete

- All 15+ recipe operations from Listings API Recipes functional
- Workflow-based UI intuitive for non-technical sellers
- Batch operations work for inventory/pricing updates
- Zero reliance on Postman for listing management

### Phase 2 Complete

- Notification destinations created and validated
- Subscriptions active for key event types
- Real-time monitoring dashboard shows notifications within 30s

### Phase 3 Complete

- Competitive pricing data displayed for any ASIN
- Manual repricing working (update price based on competition)
- Basic repricing rules applicable to SKU groups

### Phase 4 Complete

- Analytics queries submit successfully
- Query status polling works with auto-refresh
- Downloaded data visualized in charts/tables
- At least 5 query templates available

## Appendix: API Endpoints Reference

### Listings Items API v2021-08-01

- `PUT /items/{sellerId}/{sku}` - Create/full update
- `PATCH /items/{sellerId}/{sku}` - Partial update
- `GET /items/{sellerId}/{sku}` - Get listing details
- `DELETE /items/{sellerId}/{sku}` - Delete listing
- `GET /restrictions` - Check ASIN restrictions

### Notifications API v1

- `POST /destinations` - Create destination
- `GET /destinations/{destinationId}` - Get destination
- `DELETE /destinations/{destinationId}` - Delete destination
- `POST /subscriptions/{notificationType}` - Create subscription
- `GET /subscriptions/{notificationType}` - Get subscription
- `DELETE /subscriptions/{notificationType}/{subscriptionId}` - Delete subscription

### Product Pricing API v2022-05-01

- `POST /items/competitivePrice` - Competitive pricing (batch)
- `GET /items/{Asin}/offers` - Lowest priced offers
- `GET /offers` - Item offers for SKU

### Data Kiosk API

- `POST /queries` - Create query
- `GET /queries/{queryId}` - Get query status
- `GET /documents/{documentId}` - Get document details
- `GET /documents/{documentId}/download` - Download content

## Next Steps

1. Finalize any additional recipe operations from images not listed
2. Confirm AWS SQS setup is available for Notifications phase
3. Verify SP-API access includes Pricing API permissions
4. Begin implementation with Phase 1A (Inventory & Fulfillment recipes)

