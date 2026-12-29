# Mia She Luxury Perfumes — Firestore Security Specification

## Data Invariants
1. **Identity & PII Isolation**: Customer profile documents (`/users/{userId}`) and orders (`/orders/{orderId}`) contain PII (`email`, `phone`, `address`). Only the authenticated, email-verified owner (`request.auth.uid == userId`) or a verified store admin (`miashiperfumes159@gmail.com` or UID in `/admins/{uid}`) may read them.
2. **Owner Binding & Immutability**: `userId` / `uid` must strictly equal `request.auth.uid` on creation and can never change on update. `createdAt` must equal `request.time` on creation and remain immutable. `updatedAt` must equal `request.time` on every write.
3. **Subcollection Master Gate**: `/users/{userId}/cart/{itemId}` verifies ownership via `userId == request.auth.uid` and parent existence. `/orders/{orderId}/items/{itemId}` and `/orders/{orderId}/events/{eventId}` verify parent `/orders/{orderId}` ownership/admin access via `get()`/`getAfter()`.
4. **Order Integrity & Tiered Updates**:
   - New orders can only start in `status == 'Confirmed'` with valid payment states (`'Pending'` for COD or `'Awaiting WhatsApp Confirmation'` for WhatsApp booking).
   - Non-admin customers can ONLY cancel their own order while `status == 'Confirmed'`, modifying only `['status', 'trackingNote', 'updatedAt']`.
   - Terminal states (`'Delivered'`, `'Cancelled'`) cannot be modified by non-admin customers.
   - Store admin (`isAdmin()`) can advance fulfillment `status`, `paymentStatus`, `courierName`, `trackingCode`, and `trackingNote`.
5. **No Client Admin Escalation**: `/admins/{adminId}` denies all client writes (`allow write: if false`).
6. **Zero Shadow Fields**: Every create validates both `hasAll(required)` and `hasOnly(allowed)`. Every update validates `affectedKeys().hasOnly(...)` inside named action branches, wrapped by the entity validation helper.

## Dirty Dozen Adversarial Payloads
1. Unauthenticated read of `/users/alice` → `PERMISSION_DENIED`
2. Cross-user read of `/orders/ord_1` where `resource.data.userId != request.auth.uid` → `PERMISSION_DENIED`
3. Unverified email admin spoof (`email: 'miashiperfumes159@gmail.com'`, `email_verified: false`) → `PERMISSION_DENIED`
4. Shadow field injection on `/users/{uid}` creation (`isAdmin: true`) → `PERMISSION_DENIED`
5. Self-promotion write to `/admins/{uid}` → `PERMISSION_DENIED`
6. Forged `userId` on `/orders/{orderId}` creation (`userId: 'victim_uid'`) → `PERMISSION_DENIED`
7. Order creation skipping initial state (`status: 'Delivered'`, `paymentStatus: 'Paid'`) → `PERMISSION_DENIED`
8. Customer tampering with order `total` or `paymentStatus` via update → `PERMISSION_DENIED`
9. Customer cancelling an already `'Shipped'` or `'Delivered'` order → `PERMISSION_DENIED`
10. Client-forged `createdAt` or `updatedAt` not equal to `request.time` → `PERMISSION_DENIED`
11. Poisoned document ID (`../../bad id` or >128 chars) on `/orders/{orderId}` → `PERMISSION_DENIED`
12. Blanket `list` query on `/orders` without `where('userId', '==', uid)` by non-admin → `PERMISSION_DENIED`
