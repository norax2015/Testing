# FamilyHub - Family Management Web App

A comprehensive, mobile-friendly web application for managing a family's schedules, tasks, homework, groceries, bills, and rewards all in one place.

## Features

### Core Features (MVP)
- **Family Dashboard** - Overview of today's schedule, tasks, homework, and household summary
- **Family Calendar** - Daily, weekly, and monthly views with event management
- **To-Do List** - Create, assign, and track tasks with priorities and status
- **Homework Tracker** - Track assignments with subjects, due dates, and grades
- **Grocery List** - Shared shopping list with item assignments and price tracking
- **Bills & Payments** - Request and track household bill payments
- **Reward System** - Earn and redeem points for completed tasks
- **Family Members** - Manage family member profiles and roles
- **Notifications** - In-app notifications for reminders and updates
- **Reports** - Activity summaries and family statistics

### Advanced Features (Coming Soon)
- SMS notifications
- School portal integrations
- Automatic grocery ordering
- Direct bill payments
- Advanced analytics

## Tech Stack

- **Frontend**: Next.js 16+ with TypeScript and Tailwind CSS
- **Backend**: Supabase (PostgreSQL database, authentication, storage)
- **Hosting**: Vercel
- **Libraries**: Lucide React for icons, date-fns for date handling, Zustand for state

## Prerequisites

- Node.js 18+ and npm
- Supabase account (free tier available)
- Vercel account (for deployment)

## Quick Start

### 1. Clone and Install

```bash
cd familyhub
npm install
```

### 2. Set Up Supabase

1. Create a free account at [supabase.com](https://supabase.com)
2. Create a new project
3. Copy your Project URL and Anon API Key
4. Create `.env.local`:

```
NEXT_PUBLIC_SUPABASE_URL=your_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
```

### 3. Initialize Database

1. Go to Supabase SQL Editor
2. Open `DATABASE_SCHEMA.sql` and run it
3. This creates all tables, indexes, and RLS policies

### 4. Enable Email Authentication

In Supabase > Authentication > Providers:
- Enable Email authentication
- Set redirect URL to `http://localhost:3000/app/dashboard`

### 5. Run Locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Deployment to Vercel

### 1. Push to GitHub
```bash
git add .
git commit -m "Initial FamilyHub deployment"
git push origin claude/task-management-app-design-bipek2
```

### 2. Deploy
1. Visit [vercel.com](https://vercel.com)
2. Import your GitHub repository
3. Add environment variables:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. Deploy

### 3. Update Supabase Redirect URLs
Add your Vercel URL: `https://your-app.vercel.app/app/dashboard`

## MVP Checklist

### Authentication ✅
- [x] Sign up with email/password
- [x] Sign in
- [x] Automatic redirect to dashboard
- [x] Sign out

### Family Management ✅
- [x] Create family on signup
- [x] Add/remove family members
- [x] Role-based access (parent/child)
- [x] Family member profiles

### Dashboard ✅
- [x] Today's events and schedule
- [x] Task summary (due, overdue, completed)
- [x] Homework overview
- [x] Grocery and bill summaries
- [x] Quick action buttons
- [x] Member points display

### Calendar ✅
- [x] Monthly calendar view
- [x] Create/view events
- [x] Event categories (school, quran, etc.)
- [x] All-day events
- [x] Date/time scheduling
- [x] Event listing

### Tasks ✅
- [x] Create/edit/delete tasks
- [x] Mark complete/incomplete
- [x] Priority levels (urgent, high, medium, low)
- [x] Due dates and status tracking
- [x] Filter by status
- [x] Descriptions and notes

### Homework ✅
- [x] List assignments
- [x] Track subjects and due dates
- [x] Status tracking
- [x] Teacher/school info

### Groceries ✅
- [x] Add items to shopping list
- [x] Categorize items
- [x] Price tracking
- [x] Status management

### Bills ✅
- [x] Create bill requests
- [x] Track amounts and due dates
- [x] Payment status
- [x] Category organization

### Rewards ✅
- [x] Display available rewards
- [x] Show point costs
- [x] Track member points
- [x] Redemption interface

### Settings & Navigation ✅
- [x] Sidebar navigation (desktop)
- [x] Mobile bottom navigation
- [x] Settings page
- [x] Editable family/app name
- [x] Sign out functionality

## Database Schema

### Core Tables
- `families` - Family accounts
- `family_members` - User profiles with roles
- `events` - Calendar events
- `tasks` - To-do items
- `subtasks` - Checklist items
- `homework_assignments` - School assignments
- `grocery_items` - Shopping list
- `bills` - Payment requests
- `rewards` - Reward catalog
- `point_transactions` - Points ledger
- `notifications` - User notifications
- `activity_logs` - Audit trail

**See DATABASE_SCHEMA.sql for full schema**

## User Roles

### Parent/Administrator
- Create and manage family
- Assign tasks and homework
- Approve completed work
- Award/adjust points
- Create schedules
- View all family data
- Manage settings

### Child/Family Member
- View personal schedule
- Complete assigned tasks
- Submit homework
- Request groceries
- View points and rewards
- Add task comments

## Project Structure

```
app/
├── auth/              # Login & signup
├── app/               # Protected pages
│   ├── dashboard/     # Main dashboard
│   ├── calendar/      # Calendar
│   ├── tasks/         # To-do list
│   ├── homework/      # Homework tracker
│   ├── groceries/     # Grocery list
│   ├── bills/         # Bills & payments
│   ├── rewards/       # Rewards system
│   ├── family/        # Family members
│   ├── notifications/ # Notifications
│   ├── reports/       # Reports
│   ├── settings/      # Settings
│   ├── setup/         # Initial setup
│   └── layout.tsx     # App layout
├── components/        # Shared components
├── lib/              # Utilities
├── types/            # TypeScript types
└── layout.tsx        # Root layout
```

## Environment Variables

Create `.env.local`:

```
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

## Initial Schedule (August 2026)

Pre-configured events:
- **Nafeesah School**: Aug 10, 8:30 AM - 12:00 PM (Half-day)
- **Nadeerah & Naeemah School**: Aug 12, 7:45 AM - 3:30 PM (M-F recurring)
- **Quran Classes**: Saturday & Sunday, 10:00 AM - 1:50 PM

## Security

- Authentication via Supabase Auth
- Row-Level Security (RLS) on all tables
- Family data isolation
- Encrypted passwords
- No sensitive data in client code

## Performance

- Optimized database queries with indexes
- Tailwind CSS for minimal bundle size
- Server-side authentication checks
- Efficient data fetching

## Future Roadmap

### Phase 2
- SMS notifications
- Email summaries
- Advanced search
- Print reports
- Data export

### Phase 3
- School portal integration
- Google Calendar sync
- Mobile app
- Two-factor authentication

### Phase 4
- Payment processing
- Automatic ordering
- AI suggestions
- Multi-language support

## Learn More

- [Next.js Documentation](https://nextjs.org/docs)
- [Supabase Documentation](https://supabase.com/docs)
- [Tailwind CSS](https://tailwindcss.com)

## Support

For issues or suggestions, please create an issue in the repository.

## License

MIT License - Free to use for personal or commercial projects.

---

**Happy Family Managing! 🎉**
