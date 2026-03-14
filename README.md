# 💰 Expense Tracker — Frontend

A modern, responsive web application for personal expense management with AI-powered financial insights. Built with Next.js 16, React 19, and Tailwind CSS 4.

## ✨ Features

- **Dashboard** — Real-time financial overview with stat cards, category breakdown, and recent transactions
- **Expense Management** — Add, edit, delete expenses with server-side pagination
- **AI Financial Assistant** — Chat interface powered by Groq API for spending insights
- **Smart Filters** — Search by description, filter by category, sort by date/amount
- **Premium UI** — Glassmorphism effects, smooth animations, responsive design
- **Secure Auth** — JWT-based login/register with SSR hydration handling

## 🏗️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 16 (App Router) |
| UI | React 19 |
| Styling | Tailwind CSS 4 |
| State | Zustand 4 |
| Icons | React Icons (Feather + Material) |
| Font | Inter (Google Fonts) |
| Language | JavaScript (JSX) |

## 📁 Project Structure

```
├── app/
│   ├── layout.jsx             # Root layout — SEO metadata, Google Fonts
│   ├── page.jsx               # Home — auth redirect with loading spinner
│   ├── globals.css             # Design system — tokens, animations, components
│   ├── not-found.jsx           # Custom 404 page
│   ├── login/
│   │   └── page.jsx            # Split-screen login with branding panel
│   ├── register/
│   │   └── page.jsx            # Split-screen registration
│   ├── dashboard/
│   │   └── page.jsx            # Stats, category chart, AI chat, recent txns
│   ├── expenses/
│   │   └── page.jsx            # Paginated expense list with search/filter
│   └── add-expense/
│       └── page.jsx            # Add expense form with quick amounts
├── components/
│   ├── Navbar.jsx              # Sticky navbar with active links & mobile menu
│   ├── AddExpenseForm.jsx      # Expense form with category picker
│   └── ExpenseList.jsx         # Data table, edit modal, pagination
├── stores/
│   └── authStore.js            # Zustand auth state (SSR-safe hydration)
├── lib/
│   └── api.js                  # Centralized API client (auto auth, 401 redirect)
├── next.config.js              # Security headers
└── package.json
```

## 🚀 Quick Start

### Prerequisites

- **Node.js** 20 or higher
- **Backend API** running (see [Backend README](https://github.com/Ankushkumar021/Expense_Tracker_Backend))

### Setup

```bash
# 1. Clone the repo
git clone <your-frontend-repo-url>
cd Expense_Tracker_Frontend

# 2. Install dependencies
npm install

# 3. Configure environment
# Create a .env.local file automatically or manually
# Edit .env.local with your backend API URL

# 4. Start development server
npm run dev
```

The app starts at `http://localhost:3000`.

### Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `NEXT_PUBLIC_API_URL` | **Yes** | Backend API URL (e.g., `http://localhost:5000`) |

## 📱 Pages

### Login / Register
Split-screen design with branded panel and feature highlights. Form validation with inline error messages, password visibility toggle.

### Dashboard
- **Stat Cards** — Total spent, this month (with % change vs last month), average, last month
- **Category Breakdown** — Visual progress bars showing spending distribution
- **AI Chat** — Ask about spending patterns, get budget tips, analyze expenses
- **Recent Transactions** — Last 5 expenses at a glance

### Expenses
- **Data Table** — Sortable columns (date, category, amount)
- **Search** — Debounced description search (server-side)
- **Category Filter** — Pill-style filter buttons
- **Date Range Filter** — Filter expenses between specific start and end dates
- **Inline Actions** — Edit (modal) and delete per row
- **Pagination** — Server-side with page numbers

### Add Expense
- **Quick Amounts** — One-tap buttons for ₹50, ₹100, ₹200, ₹500, ₹1000, ₹2000
- **Category Picker** — Grid of emoji categories with selection highlight
- **Custom Date Picker** — Select past or future dates (defaults to today)
- **Character Counter** — Live count for description field
- **Success State** — Confirmation with auto-redirect

## 🎨 Design System

The CSS is organized as a clean design system in `globals.css`:

- **CSS Variables** — Gradients, shadows, border radii
- **Animations** — `fadeIn`, `fadeInUp`, `slideIn`, `scaleIn`, `shimmer`, `float`, stagger delays
- **Component Classes** — `.card`, `.stat-card`, `.glass`, `.btn-primary`, `.input-field`, `.category-badge`, `.modal-overlay`, `.chat-bubble`, `.data-table`, `.progress-bar`
- **Typography** — Inter font family with 300–800 weights

## 🔧 Architecture Decisions

| Decision | Rationale |
|----------|-----------|
| **Zustand** over Context | Simpler API, better performance, no provider nesting |
| **Explicit hydration** | Prevents SSR/client mismatch — `hydrate()` called in `useEffect` |
| **Centralized API client** | Single place for auth headers, 401 handling, error parsing |
| **Server-side pagination** | Scales to 10K+ expenses vs loading all in memory |
| **CSS design system** | Reusable classes, no class duplication, consistent spacing |
| **App Router** | Next.js recommended pattern, better layouts and loading states |



## 📜 Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start dev server with Turbopack |
| `npm run build` | Production build |
| `npm start` | Serve production build |
| `npm run lint` | Run ESLint |

## 🌐 Browser Support

Tested on all modern browsers: Chrome, Firefox, Safari, Edge. Responsive from 320px mobile to 4K desktop.

## 📄 License

ISC
