# GreenLoop

A smart waste management web platform for Local Government Units (LGUs) in the Philippines. GreenLoop connects residents, waste collectors, and LGU administrators in one system — enabling pickup scheduling, real-time tracking, and data-driven waste management.

Built for **Sison, Pangasinan** covering all 28 barangays.

---

## Features

- **Residents** — Schedule waste pickups, track request status in real-time, earn points, and view leaderboard rankings
- **Collectors** — View assigned pickups, navigate to locations with live map routing, and submit photo proof on completion
- **LGU Admins** — Manage residents, collectors, pickup requests, and drop-off areas from a single dashboard

---

## Tech Stack

### Frontend
- [React 19](https://react.dev/) + [Vite](https://vitejs.dev/)
- [React Router v7](https://reactrouter.com/)
- Custom CSS
- [Socket.IO Client](https://socket.io/) — real-time updates
- [Leaflet](https://leafletjs.com/) + [React Leaflet](https://react-leaflet.js.org/) — interactive maps
- [OpenStreetMap](https://www.openstreetmap.org/) — map tiles
- [OSRM](https://project-osrm.org/) — driving route calculation
- [Nominatim](https://nominatim.openstreetmap.org/) — address geocoding
- [Recharts](https://recharts.org/) — data charts

### Backend
- [Node.js](https://nodejs.org/) + [Express v5](https://expressjs.com/)
- [MongoDB](https://www.mongodb.com/) + [Mongoose](https://mongoosejs.com/)
- [Socket.IO](https://socket.io/) — real-time bi-directional communication
- [JWT](https://jwt.io/) — authentication
- [bcrypt](https://github.com/kelektiv/node.bcrypt.js) — password hashing
- [Cloudinary](https://cloudinary.com/) — image/media storage
- [Multer](https://github.com/expressjs/multer) — file upload handling
- [Nodemailer](https://nodemailer.com/) + [Brevo](https://www.brevo.com/) — email notifications
- [Helmet](https://helmetjs.github.io/) — HTTP security headers
- [express-validator](https://express-validator.github.io/) — input validation

### Infrastructure
- [Render](https://render.com/) — cloud hosting (client + server)
- [MongoDB Atlas](https://www.mongodb.com/atlas) — cloud database
- [Cloudinary](https://cloudinary.com/) — cloud media storage
- [GitLab](https://gitlab.com/) — version control

---

## Project Structure

```
group2/
├── client/          # React frontend
│   ├── src/
│   │   ├── pages/
│   │   │   ├── collector/    # Collector dashboard pages
│   │   │   ├── resident/     # Resident dashboard pages
│   │   │   └── lguAdmin/     # Admin dashboard pages
│   │   ├── components/       # Reusable UI components
│   │   ├── layouts/          # Page layout wrappers
│   │   ├── contexts/         # React context providers
│   │   ├── api/              # API call functions
│   │   └── lib/              # Utilities (socket, etc.)
│   └── public/
└── server/          # Node.js backend
    ├── controllers/ # Route handler logic
    ├── routes/      # API route definitions
    ├── models/      # Mongoose data models
    └── middleware/  # Auth and other middleware
```

---

## Getting Started

### Prerequisites
- Node.js v18+
- MongoDB (local or Atlas)
- Cloudinary account
- Brevo account (for emails)

### 1. Clone the repository

```bash
git clone <repo-url>
cd group2
```

### 2. Set up the server

```bash
cd server
npm install
```

Create a `.env` file in the `server/` directory based on `.env_example`:

```env
PORT=3000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret

BREVO_API_KEY=your_brevo_api_key
BREVO_SENDER_EMAIL=your_sender_email

CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_SECRET=your_api_secret

PAYMONGO_SECRET_KEY=your_paymongo_secret_key
PAYMONGO_WEBHOOK_SECRET=your_webhook_secret

CLIENT_URL=http://localhost:5173
CLIENT_URL_PROD=https://your-production-url.onrender.com

NODE_ENV=development
OPENAI_API_KEY=your_openai_api_key
```

Start the server:

```bash
npm run server
```

### 3. Set up the client

```bash
cd ../client
npm install
```

Create a `.env` file in the `client/` directory:

```env
VITE_API_URL=http://localhost:3000/api
VITE_SOCKET_URL=http://localhost:3000
```

Start the client:

```bash
npm run dev
```

The app will be available at `http://localhost:5173`.

---

## User Roles

| Role | Access |
|---|---|
| **Resident** | `/resident/*` — Dashboard, pickup requests, leaderboard, profile |
| **Collector** | `/collector/*` — Dashboard, assigned pickups, completed requests, profile |
| **LGU Admin** | `/admin/*` — Full management dashboard |

---

## Team

Stephanie, Byron, Rapp, Robert
