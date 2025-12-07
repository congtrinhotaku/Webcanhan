# Copilot Instructions for Webcanhan Codebase

## Project Overview

**Webcanhan** is a full-stack web application with a **Next.js 16 frontend** (React 19) and **Express.js backend**, connected by REST API with JWT authentication. The project demonstrates a portfolio/web development showcase with user authentication capabilities.

### Architecture
- **Client**: Next.js 16 (App Router) + React 19 + Tailwind CSS 4 + next-themes
- **Server**: Express.js + MongoDB (Mongoose) + JWT + bcrypt
- **Cross-Origin**: CORS enabled for localhost:3000 ↔ localhost:5000

---

## Critical Developer Workflows

### Running the Application

**Start both servers simultaneously:**

```powershell
# Terminal 1: Client (runs on http://localhost:3000)
cd client
npm run dev

# Terminal 2: Server (runs on http://localhost:5000)
cd server
npm run dev
```

**Server requires environment variables** in `server/.env`:
- `MONGODB_URI`: MongoDB connection string
- `JWT_SECRET`: Secret key for JWT token signing
- `PORT`: Server port (defaults to 5000 if not set)

**Build for production:**
```powershell
# Client
cd client
npm run build
npm start

# Server
cd server
npm start
```

---

## Architecture & Data Flow

### Authentication Flow (Key Pattern)

1. **Client Login** (`client/src/app/(main)/login/page.js`):
   - User submits email/password via `POST /api/auth/login`
   - On success: stores token + user info in `localStorage`
   - Redirects to `/dashboard`

2. **Server Authentication** (`server/controller/authController.js`):
   - Validates email exists in MongoDB User collection
   - Uses bcrypt to compare password hash
   - Returns JWT token (expires in 1 day)
   - Never returns password in response

3. **API Protection** (`server/middlewares/auth.js`):
   - Middleware expects `Authorization: Bearer <token>` header
   - Verifies JWT signature against `JWT_SECRET`
   - Extracts user ID and role into `req.user`
   - Role-based authorization via `authorizeRole(role)` middleware

### Component Structure

**Client Layout Hierarchy** (`(main)` route group):
```
(main)/layout.js          # Root layout with header, theme switcher, nav
├── page.js              # Home/hero section
├── login/page.js        # Login form (client component)
└── dashboard/           # Protected dashboard (needs auth guard)
    ├── layout.js
    └── page.js
```

**Theme System** (via `next-themes`):
- Provider injected in `(main)/layout.js`
- Uses `data-theme` attribute (not class-based)
- Dark mode default with `enableSystem: false`
- Client component with hydration check in `ThemeSwitcher.js`

### Database Schema

**User Model** (`server/models/users.js`):
```javascript
{
  username: String (unique, required),
  email: String (unique, lowercase, required),
  password: String (bcrypt-hashed, never returned in API),
  role: "admin" | "user" (default: "user"),
  timestamps: true (createdAt, updatedAt)
}
```

**Password Handling**:
- Automatically hashed via mongoose pre-save hook with salt rounds: 10
- Comparison done via instance method `comparePassword()`
- Never log or return raw password in API responses

---

## Project-Specific Conventions

### Naming & Localization
- **Vietnamese Content**: Route names, error messages, UI text use Vietnamese
  - Examples: "Đăng nhập", "Sai email hoặc mật khẩu"
  - HTML lang: `lang="vi"`

### Styling Approach
- **Tailwind CSS 4** (PostCSS integration via `@tailwindcss/postcss`)
- **Gradients**: Custom inline styles preferred over Tailwind for complex gradients
- **Dark Mode**: Data attribute driven via next-themes
- **Global CSS**: `globals.css` in `src/app/`
- **Component Classes**: Inline className strings (watch for long className props)

### Client Component Markers
- Files with `"use client"` directive indicate Client Components (event handlers, hooks)
- `useRouter` from `next/navigation` (not `next/router`)
- `useTheme` from `next-themes` for theme switching

### API Endpoint Pattern
- All API routes mounted under `/api` prefix
- Request/response format: JSON
- Error responses include `message` field for user-facing errors
- Success responses may include additional fields (e.g., `token`, `user`)

---

## Integration Points & Dependencies

### Key External Libraries

**Client Dependencies**:
- `next-themes`: Theme persistence and switching
- `@heroicons/react`: Icon set (not yet used; available for future components)
- `tailwindcss` v4: Styling engine with new PostCSS syntax

**Server Dependencies**:
- `mongoose` v9: MongoDB ODM for schema validation and querying
- `bcrypt` v6 + `bcryptjs` v3: Password hashing (note: both installed—consolidate if redundant)
- `jsonwebtoken`: JWT token generation and verification
- `cors`: Cross-origin request handling
- `dotenv`: Environment variable loading

### CORS Configuration
Currently allows all origins in development:
```javascript
app.use(cors());
```
**For production**, uncomment and configure:
```javascript
app.use(cors({ origin: 'http://localhost:3000' }));
```

### MongoDB Connection
- Initialized in `server/config/database.js`
- Connection URI from `process.env.MONGODB_URI`
- Logs success/failure on startup
- Exit process (code 1) on connection failure

---

## Common Patterns to Follow

### Adding New API Endpoints

1. Create controller function in `server/controller/` (e.g., `userController.js`)
2. Define route in `server/routes/index.js` or create new route file
3. Protect with `authenticate` middleware if needed:
   ```javascript
   router.get('/protected', authenticate, controllerFunction);
   ```
4. Return consistent JSON format: `{ message, data }`

### Adding New Pages

1. Create folder in `client/src/app/` with `page.js`
2. Mark as `"use client"` if using hooks or events
3. Import components from `client/src/components/`
4. Use `useRouter` for navigation (from `next/navigation`)

### Error Handling

**Server**: Use `http-errors` for consistency. Controller catches errors and returns appropriate status codes.

**Client**: Wrap fetch calls in try-catch, display `err.message` to user via state.

---

## Configuration Files

- **Client Config**: `client/eslint.config.mjs`, `client/postcss.config.mjs`, `client/next.config.mjs` (minimal setup)
- **Server Config**: Environment variables in `server/.env`; database connection in `server/config/database.js`
- **Root**: No monorepo tool (yarn workspaces, lerna, etc.)—manage `client/` and `server/` separately

---

## Tips for AI Agents

1. **Always check both client and server** for authentication flows—changes in one may require changes in the other
2. **Token storage**: Currently localStorage (vulnerable to XSS)—consider httpOnly cookies for production
3. **Hardcoded API URL**: `http://localhost:5000` in login component—move to environment variable
4. **Theme hydration**: Always check for `mounted` state in components using `useTheme()` to avoid hydration mismatches
5. **Unused dependencies**: Review if both `bcrypt` and `bcryptjs` are necessary
6. **Route groups**: `(main)` is a Next.js route group—doesn't create a URL segment but groups related routes

