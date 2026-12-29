# Tours and Travels in Madurai — Full-Stack Web Application

Full-stack Cab Booking, Outstation Tour Packages, and Live Fare Estimator built with **React + Vite + Tailwind CSS** (Frontend) and **Node.js + Express** (Backend).

## Project Structure

```
Tours & Travels in Madurai/
├── backend/                  # Stateless Express API + static catalog
│   ├── .env                  # PORT and business contact config
│   ├── .env.example
│   ├── package.json
│   └── src/
│       ├── data/catalogData.js  # In-memory Madurai fleet, routes, packages & reviews
│       ├── routes/
│       │   └── publicRoutes.js  # Catalog, Fare Estimator, WhatsApp Bookings & Enquiries
│       └── server.js
├── frontend/                 # Editable React + Vite + Tailwind CSS app
│   ├── public/images/        # Hero photos, car cut-outs, and brand logos
│   ├── index.html
│   ├── vite.config.js        # Proxies /api -> http://localhost:5000
│   └── src/
│       ├── components/       # Navbar (EN/தமிழ்/हिन्दी), Footer, HeroSection, FloatingActions
│       ├── pages/            # Home, About, Routes, Vehicles, Packages, Book, Contact
│       ├── data/constants.js
│       └── services/api.js
├── madurai-tours-travels/    # Original standalone static archive (kept intact)
└── package.json              # Root scripts to run both frontend & backend together
```

## Quick Start

1. **Install dependencies:**
   ```bash
   npm run install:all
   ```
2. **Run both Frontend & Backend in development:**
   ```bash
   npm run dev
   ```
   - Frontend: `http://localhost:5173`
   - Backend API: `http://localhost:5000/api/health`
3. **Production Build & Single-Server Run:**
   ```bash
   npm run build
   npm start
   ```

## Key API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/health` | API health check |
| `GET` | `/api/catalog` | Vehicles, routes, packages, reviews & business info |
| `GET` | `/api/vehicles` | Active fleet & outstation tariffs |
| `GET` | `/api/routes` | Madurai outstation routes (supports `?q=`) |
| `GET` | `/api/packages` | Tour packages (supports `?category=`) |
| `POST` | `/api/estimate-fare` | Itemized fare calculator (Round Trip, One-Way, Local, Airport, Outstation Package) |
| `POST` | `/api/bookings` | Generates `#MBT-XXXX` ID, fare estimate & WhatsApp booking URL |
| `POST` | `/api/enquiries` | Generates WhatsApp customer enquiry URL |
