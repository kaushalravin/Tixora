# Tixora

**Tixora** is a full-stack Event Ticketing, Booking, and QR Code Validation platform built with a **Spring Boot** OAuth2/JWT backend (`server/`) and a **React + Vite + Tailwind CSS** frontend (`client/`).

---

## Tech Stack

### Backend (`server/`)
- Java & Spring Boot (Web, Data JPA, Validation)
- Spring Security OAuth2 Resource Server (Keycloak OIDC JWT with `realm_access.roles` RBAC)
- PostgreSQL / Docker Compose

### Frontend (`client/`)
- React 18 (JavaScript), Vite, Tailwind CSS
- React Router v7, TanStack React Query, Axios, React Hook Form
- Lucide React Icons, Sonner Toasts
- `html5-qrcode` (live camera QR scanning) & `html-to-image` (PNG pass export)

---

## Project Structure

```text
Tixora/
├── client/                 # Vite + React JS frontend
│   ├── src/
│   │   ├── api/            # Axios client & Tixora API bindings
│   │   ├── components/     # AppShell, ProtectedRoute, QrPassModal, StatusBadge
│   │   ├── constants/      # Backend-aligned enums
│   │   ├── context/        # AuthContext (OIDC + JWT) & ThemeContext
│   │   ├── pages/          # Public, Attendee, Organizer, Scanner, Error pages
│   │   └── utils/          # Currency, date, and gradient helpers
│   ├── .env                # Frontend environment variables
│   └── vite.config.js      # Dev server & /api proxy configuration
└── server/                 # Spring Boot REST API
    ├── docker-compose.yml
    └── src/main/java/com/kaushal/tixora/
```

---

## Prerequisites

- **Node.js** 18+ and **npm**
- **Java** 21+ and **Maven** (or `./mvnw` wrapper)
- **Docker** (for running Keycloak and database services)

---

## 1. Keycloak Setup (Docker)

Run Keycloak on port `8081`:

```yaml
services:
  keycloak:
    image: quay.io/keycloak/keycloak:latest
    container_name: tixora-keycloak
    command:
      - start-dev
      - --db=dev-file
    environment:
      KC_BOOTSTRAP_ADMIN_USERNAME: admin
      KC_BOOTSTRAP_ADMIN_PASSWORD: admin
    ports:
      - "8081:8080"
    volumes:
      - keycloak_data:/opt/keycloak/data
```

In the Keycloak Admin Console (`http://localhost:8081/admin`):
1. Create a realm named **`tixora`**.
2. Create a public OIDC client named **`tixora-client`**:
   - **Valid redirect URIs:** `http://localhost:5173/events`
   - **Valid post logout redirect URIs:** `http://localhost:5173`
   - **Web origins:** `http://localhost:5173`
3. Create realm roles matching Spring Security's `JwtAuthenticationConverter`:
   - `ROLE_ATTENDEE`
   - `ROLE_ORGANIZER`
   - `ROLE_STAFF`

---

## 2. Backend Setup (`server/`)

```bash
cd server
./mvnw spring-boot:run
```

The Spring Boot API runs on `http://localhost:8080`.

---

## 3. Frontend Setup (`client/`)

1. Install dependencies inside `client/`:
   ```bash
   cd client
   npm install
   ```

2. Configure `client/.env`:
   ```env
   # Vite proxies /api and /oauth2 to this backend target in dev
   VITE_BACKEND_URL=http://localhost:8080

   # Leave empty in dev so requests go through Vite's same-origin proxy (no CORS issues)
   VITE_API_BASE_URL=

   # Keycloak Docker instance (mapped to port 8081)
   VITE_KEYCLOAK_URL=http://localhost:8081
   VITE_KEYCLOAK_REALM=tixora
   VITE_KEYCLOAK_CLIENT_ID=tixora-client
   ```

3. Start the Vite dev server:
   ```bash
   npm run dev
   ```
   Open `http://localhost:5173` in your browser.

4. Build for production:
   ```bash
   npm run build
   ```

---

## Application Routes

| Role | Route | Description |
| :--- | :--- | :--- |
| Public | `/login` | Role selector & Keycloak OAuth2/OIDC SSO sign-in |
| Public | `/events` | Browse & search published events with pagination |
| Public | `/events/:eventId` | Event details, ticket tiers & ticket purchase |
| Attendee | `/my-tickets` | Ticket wallet with status filters (`PUBLISHED`, `CANCELLED`) |
| Attendee | `/my-tickets/:ticketId` | Digital QR Entrance Pass modal & PNG download |
| Organizer | `/organizer/events` | Organizer dashboard with KPIs & event management table |
| Organizer | `/organizer/events/new` | Create new event & configure initial ticket tiers |
| Organizer | `/organizer/events/:eventId/edit` | Edit event details, schedule, status & tiers |
| Organizer | `/organizer/events/:eventId` | Ticket Tier Manager & capacity breakdown |
| Staff | `/scanner` | Gate check-in terminal (live QR camera scan & manual UUID) |
