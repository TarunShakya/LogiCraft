\# Logicraft - System Design (Phase 1)



\## 1. Functional Requirements



\### MVP (First Release)

1\.  Authentication: Register, Login, JWT token

2\.  User Management: Admin can create Dispatcher \& Driver

3\.  Vehicle Management: Add, List, Update, Delete vehicles

4\.  Driver Management: CRUD for drivers

5\.  Shipment Management: Create shipment, Assign driver + vehicle

6\.  Tracking: Status history (Created -> Assigned -> Picked -> In-Transit -> Delivered)

7\.  Dashboard: Total shipments, vehicles, drivers count



\### V2 (Baad me)

\- Warehouse management

\- Route optimization

\- Real-time GPS tracking



\## 2. Non-Functional Requirements

\- Security: Password bcrypt se hash hoga, JWT expiry 1 day

\- Performance: API response < 500ms for list APIs

\- Validation: Har input validate hoga

\- Logging: Har error log hoga

\- Code Quality: Controller -> Service -> Model pattern



\## 3. Roles \& Permissions



| Feature | Admin | Dispatcher | Driver |

|---------|-------|------------|--------|

| Manage Users | Yes | No | No |

| Manage Vehicles | Yes | Yes | No (View only) |

| Create Shipment | Yes | Yes | No |

| Assign Shipment | Yes | Yes | No |

| Update Own Shipment Status | No | Yes | Yes (Own only) |

| View Dashboard | Yes | Yes | No |



\## 4. Main Entities



1\.  \*\*User\*\*: name, email, password, role (admin/dispatcher/driver), isActive

2\.  \*\*Vehicle\*\*: vehicleNumber (unique), type (truck/van), capacity, status (available/in-transit/maintenance), driver

3\.  \*\*Driver\*\*: Linked to User, licenseNumber, phone, status

4\.  \*\*Shipment\*\*: trackingNumber (unique), origin, destination, status, customerName, weight, assignedDriver, assignedVehicle, history\[]

5\.  \*\*ShipmentHistory\*\*: shipmentId, status, location, updatedBy, timestamp



\## 5. Relationships

\- One User can be one Driver

\- One Vehicle can have one Driver at a time

\- One Shipment has one Driver and one Vehicle

\- One Shipment has many History entries

