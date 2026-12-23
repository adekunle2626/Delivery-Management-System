## Features

- User authentication and authorization using JWT (access and refresh tokens).
- Role-based access control for customers, drivers, and admins.
- Driver profile management and admin verification.
- Automatic driver assignment based on availability and verification status.
- Assignment acceptance, rejection, expiration, and reassignment.
- Delivery lifecycle management (pending, assigned, in transit, delivered, cancelled, and failed).
- Automatic delivery fee calculation based on road distance.
- Address geocoding and route-distance calculation using Nominatim and OSRM.
- Proof of delivery through image uploads.
- Real-time delivery notifications using Socket.IO.
- Background job processing and assignment expiration using BullMQ and Redis.
- API documentation with Swagger.
- Automated tests using Vitest and Supertest.

## Tech Stack

**Runtime & Framework**
- Node.js
- Express 5
- TypeScript

**Database & ODM**
- MongoDB
- Mongoose

**Authentication & Validation**
- JSON Web Tokens (JWT)
- Zod

**Background Jobs & Real-Time Communication**
- Redis
- BullMQ
- Socket.IO

**File Uploads & Storage**
- Multer
- Cloudinary

**Geolocation & Routing**
- Nominatim (address geocoding)
- OSRM (road distance calculation)

**Documentation & Testing**
- Swagger / OpenAPI
- Vitest
- Supertest

## How It Works

1. Users register as customers or drivers.
2. Admins verify driver profiles.
3. Authenticated users create delivery requests.
4. The system calculates delivery fees using road distance.
5. Eligible drivers are automatically assigned.
6. Drivers accept, reject, or report issues with assignments.
7. Customers receive real-time delivery updates.
8. Drivers complete deliveries by uploading proof of delivery.

## Installation & Setup

```bash
git clone https://github.com/adekunle2626/delivery-management-system.git
cd delivery-management-system/server
npm install
```

Create a `.env` file using the required environment variables.

Run the development server:

```bash
npm run dev
```

Run tests:

```bash
npm test
```

## API Documentation

Swagger documentation is available at:

`http://localhost:5000/api-docs`


## Author

**Adekunle**

- GitHub: https://github.com/adekunle2626
