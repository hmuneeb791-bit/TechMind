# TeachMind Enterprise - Frontend

Enterprise-ready Learning Management System frontend built with Next.js 14, TypeScript, and Tailwind CSS.

## 🚀 Features

### Core Features
- ✅ **Role-Based Access Control (RBAC)** - Admin, Teacher, Student roles
- ✅ **Approval Workflow** - New users require admin approval
- ✅ **Light/Dark Theme** - Persistent theme switching
- ✅ **Modern UI/UX** - Built with shadcn/ui components
- ✅ **Responsive Design** - Mobile-first approach
- ✅ **Full Backend Integration** - Connected to FastAPI backend

### Authentication & Security
- JWT token-based authentication
- Protected routes with role verification
- Approval status checking
- Automatic token refresh
- Secure logout

### Role-Specific Dashboards

**Admin Dashboard**
- System statistics and health monitoring
- User approval panel
- User management
- Analytics overview

**Teacher Dashboard**
- Class statistics
- Student tracking
- Content management
- Upload materials
- Attendance management

**Student Dashboard**
- Learning progress
- Course enrollment
- AI assistant
- Library access
- Quiz history

## 📋 Prerequisites

- Node.js 18+ or Bun
- Backend API running at `http://localhost:8000`

## 🛠️ Installation

1. **Install dependencies:**
```bash
npm install
# or
bun install
```

2. **Configure environment:**
```bash
# .env.local is already configured with:
NEXT_PUBLIC_API_URL=http://localhost:8000
NEXT_PUBLIC_WS_URL=ws://localhost:8000
```

3. **Run development server:**
```bash
npm run dev
# or
bun dev
```

4. **Open browser:**
```
http://localhost:3000
```

## 🔑 Getting Started

### First Time Setup

1. **Start the backend** (in another terminal):
```bash
cd ../backend
python main.py
```

2. **Register a new account:**
   - Go to http://localhost:3000/register
   - Choose your role (Student/Teacher)
   - Complete registration

3. **Wait for approval:**
   - You'll see the "Pending Approval" page
   - Status auto-refreshes every 30 seconds

4. **Admin approval:**
   - Login as admin (if you have admin credentials)
   - Go to Admin Dashboard → User Approvals
   - Approve the pending user

5. **Access granted:**
   - Once approved, you'll have full access
   - Redirected to your role-specific dashboard

## 📁 Project Structure

```
techmind-enterprise/
├── app/                      # Next.js app router
│   ├── (auth)/              # Auth pages (login, register)
│   ├── admin/               # Admin dashboard & pages
│   ├── teacher/             # Teacher dashboard & pages
│   ├── student/             # Student dashboard & pages
│   ├── pending/             # Pending approval page
│   ├── layout.tsx           # Root layout
│   └── page.tsx             # Home page (router)
├── components/
│   ├── ui/                  # shadcn/ui components
│   ├── layout/              # Layout components
│   ├── auth/                # Auth components
│   └── shared/              # Shared components
├── contexts/                # React contexts
│   ├── AuthContext.tsx      # Authentication state
│   └── ThemeContext.tsx     # Theme management
├── lib/
│   ├── api/                 # API client & endpoints
│   │   ├── axios-client.ts  # Axios instance
│   │   ├── auth.api.ts      # Auth endpoints
│   │   ├── users.api.ts     # User management
│   │   ├── content.api.ts   # Content management
│   │   ├── analytics.api.ts # Analytics
│   │   ├── quiz.api.ts      # Quiz system
│   │   └── agent.api.ts     # AI agent
│   └── utils.ts             # Utility functions
├── types/                   # TypeScript types
└── styles/                  # Global styles
```

## 🎨 Tech Stack

- **Framework:** Next.js 14 (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS
- **UI Components:** shadcn/ui + Radix UI
- **State Management:** React Context + Zustand
- **API Client:** Axios
- **Icons:** Lucide React

## 🔐 Authentication Flow

```
User Registration
   ↓
Status = Pending (is_approved: false)
   ↓
Show Pending Approval Page (Read-only UI)
   ↓
Admin Approves via Admin Panel
   ↓
Status = Approved (is_approved: true)
   ↓
Full Access Granted → Role-based Dashboard
```

## 🚦 Available Routes

### Public Routes
- `/login` - Login page
- `/register` - Registration page

### Protected Routes (Require Authentication)
- `/` - Home (redirects to role dashboard)
- `/pending` - Pending approval page

### Admin Routes
- `/admin` - Admin dashboard
- `/admin/approvals` - User approval panel
- `/admin/users` - User management

### Teacher Routes
- `/teacher` - Teacher dashboard
- `/teacher/courses` - Course management
- `/teacher/students` - Student tracking
- `/teacher/upload` - Content upload
- `/teacher/attendance` - Attendance management

### Student Routes
- `/student` - Student dashboard
- `/student/courses` - Course catalog
- `/student/learning-path` - Learning path
- `/student/library` - Content library
- `/student/progress` - Progress tracking
- `/student/ai-assistant` - AI assistant chat

## 🎯 Key Features Implementation

### Approval Workflow
- New users start with `is_approved: false`
- Pending approval page shows informative message
- Auto-refreshes status every 30 seconds
- Admin can approve/reject from approval panel
- Once approved, user gains full access

### Role-Based Access Control
- Routes protected by role requirements
- Sidebar menu filtered by user role
- API calls include JWT token
- Unauthorized access redirects to appropriate page

### Theme System
- Light/Dark mode toggle
- Persists to localStorage
- System preference detection
- Smooth transitions

## 🔧 Development

### Build for Production
```bash
npm run build
npm run start
```

### Type Checking
```bash
npm run type-check
```

### Linting
```bash
npm run lint
```

## 📝 Environment Variables

```env
NEXT_PUBLIC_API_URL=http://localhost:8000
NEXT_PUBLIC_WS_URL=ws://localhost:8000
```

## 🐛 Troubleshooting

**Cannot connect to backend:**
- Ensure backend is running on port 8000
- Check CORS settings in backend
- Verify `.env.local` has correct API URL

**Login fails:**
- Check backend server logs
- Verify user exists in database
- Check network tab for API errors

**Approval not working:**
- Ensure you're logged in as admin
- Check backend approval endpoints
- Verify user_id is correct

## 📄 License

MIT

## 👥 Support

For issues or questions, please check the backend API documentation or create an issue in the repository.
