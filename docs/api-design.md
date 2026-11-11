\# Logicraft - API Design



\## Base URL

http://localhost:5000/api



\## Conventions

\- All responses in JSON

\- Success: { success: true, data: {...} }

\- Error: { success: false, message: "...", errors: \[...] }

\- Auth: Bearer Token in header -> Authorization: Bearer <JWT>

\- Status Codes:

&#x20;   - 200 OK, 201 Created, 400 Bad Request, 401 Unauthorized, 403 Forbidden, 404 Not Found, 500 Server Error



\## Auth APIs



\### POST /api/auth/register

Body: { name, email, password, role }

Only Admin can create other roles (initially allow first admin open)



\### POST /api/auth/login

Body: { email, password }

Response: { token, user }



\### GET /api/auth/me

Header: Bearer Token

Response: Current user profile



\## Vehicle APIs

GET /api/vehicles?status=available\&page=1\&limit=10

POST /api/vehicles Body: { vehicleNumber, type, capacity }

GET /api/vehicles/:id

PUT /api/vehicles/:id

DELETE /api/vehicles/:id



\## Shipment APIs

POST /api/shipments Body: { origin, destination, customerName, weight, originLatLng, destinationLatLng }

PUT /api/shipments/:id/assign Body: { driverId, vehicleId }

PUT /api/shipments/:id/status Body: { status, location, remarks }



Status Flow: created -> assigned -> picked -> in-transit -> delivered

&#x20;              -> cancelled can happen anytime before delivered



\## Dashboard

GET /api/dashboard/stats

Response: { totalShipments, totalVehicles, availableVehicles, totalDrivers, shipmentsByStatus }



\## Middlewares needed

1\. authMiddleware - JWT verify

2\. authorize(roles) - role check

3\. validate - joi / express-validator

4\. errorHandler - centralized

