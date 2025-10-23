# MultiSheet Notepad API Documentation

## Overview

This document provides API endpoints for mobile app integration and external access.

## Authentication

All API requests require authentication via Bearer token:

```
Authorization: Bearer YOUR_SUPABASE_JWT_TOKEN
```

## Endpoints

### Upload Asset

**POST** `/api/upload`

Create a presigned upload URL for asset upload.

**Request Body:**
```json
{
  "filename": "example.jpg",
  "contentType": "image/jpeg",
  "userId": "user-uuid"
}
```

**Response:**
```json
{
  "uploadUrl": "https://...",
  "path": "user-id/file-path"
}
```

---

### Get Plan Status

**GET** `/api/plan-status`

Retrieve current user plan and storage information.

**Headers:**
```
x-user-id: user-uuid
```

**Response:**
```json
{
  "plan": {
    "name": "Pro",
    "storage_limit_mb": 5120
  },
  "storageUsed": 1024,
  "storageLimit": 5120,
  "isTrialActive": false
}
```

---

### Create Checkout Session

**POST** `/api/stripe/checkout`

Create a Stripe checkout session for plan upgrade.

**Request Body:**
```json
{
  "priceId": "price_xxx",
  "userId": "user-uuid",
  "email": "user@example.com"
}
```

**Response:**
```json
{
  "sessionId": "cs_xxx",
  "url": "https://checkout.stripe.com/..."
}
```

---

## Database Direct Access

For mobile apps, use Supabase client SDK with the following tables:

- `documents` - User documents
- `sheets` - Document sheets
- `assets` - Uploaded media files
- `user_profiles` - User information and plan details
- `plans` - Available subscription plans

## Rate Limits

- 100 requests per minute per user
- 1000 requests per hour per user

## Error Responses

All errors follow this format:

```json
{
  "error": "Error message description",
  "code": "ERROR_CODE"
}
```

## TODO: Expand API Documentation

- [ ] Add WebSocket support for real-time collaboration
- [ ] Document asset transformation endpoints
- [ ] Add bulk operations endpoints
- [ ] Implement API versioning (v1, v2)
