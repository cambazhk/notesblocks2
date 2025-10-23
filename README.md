# MultiSheet Notepad

An advanced multisheet notepad application built with Next.js, TypeScript, Supabase, and Fabric.js. Create rich documents with multiple sheets, add text, shapes, images, audio, and export to PDF or text format.

## Features

- **Multi-Sheet Documents**: Organize work across multiple sheets within a single document
- **Canvas Editor**: Visual editor with fabric.js for creating and manipulating objects
- **Rich Media Support**: Upload and embed images, audio files
- **Shapes & Drawing**: Insert rectangles, circles, triangles, lines, and arrows with customizable colors
- **Page Size Options**: Choose from A4, Letter, 16:9 slide formats, or create custom dimensions
- **Export Options**: Export sheets as PDF with preserved layout or as plain text
- **Auto-Save**: All changes automatically saved to Supabase in real-time
- **Authentication**: Secure email/password authentication with Supabase Auth
- **Subscription Plans**: Free, Pro, and Enterprise plans with Stripe integration
- **Admin Dashboard**: User and plan management for administrators
- **Storage Management**: Track storage usage with per-plan quotas
- **2-Day Free Trial**: Full feature access for new users

## Tech Stack

- **Frontend**: Next.js 13 (App Router), React 18, TypeScript
- **Styling**: Tailwind CSS, shadcn/ui components
- **Canvas**: Fabric.js for object manipulation
- **Database**: Supabase (PostgreSQL)
- **Storage**: Supabase Storage for media files
- **Authentication**: Supabase Auth
- **Payments**: Stripe (Checkout + Webhooks)
- **Export**: jsPDF for PDF generation

## Prerequisites

- Node.js 18+ and npm
- Supabase account and project
- Stripe account (for payments)

## Local Setup

### 1. Clone and Install

```bash
git clone <repository-url>
cd multisheet-notepad
npm install
```

### 2. Supabase Setup

1. Create a new project at [supabase.com](https://supabase.com)

2. Run the database migrations:
   - Navigate to SQL Editor in Supabase Dashboard
   - Copy and execute the migration files from the Supabase dashboard (they were already applied via MCP tools)
   - Or use the Supabase CLI:
     ```bash
     supabase db push
     ```

3. Configure Storage:
   - Storage bucket `user-assets` is automatically created
   - RLS policies are applied via migrations

4. Get your API keys:
   - Go to Project Settings → API
   - Copy the Project URL and anon/public key

### 3. Environment Variables

Create a `.env.local` file in the root directory:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

# Optional: Stripe (for payments)
STRIPE_SECRET_KEY=your_stripe_secret_key
STRIPE_WEBHOOK_SECRET=your_stripe_webhook_secret
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=your_stripe_publishable_key
```

### 4. Stripe Setup (Optional)

1. Create products and prices in Stripe Dashboard
2. Update the `stripe_price_id` in the plans table:
   ```sql
   UPDATE plans SET stripe_price_id = 'price_xxx' WHERE name = 'Pro';
   UPDATE plans SET stripe_price_id = 'price_yyy' WHERE name = 'Enterprise';
   ```

3. Configure webhook endpoint:
   - URL: `https://your-domain.com/api/stripe/webhook`
   - Events: `checkout.session.completed`, `customer.subscription.updated`, `customer.subscription.deleted`

### 5. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Database Schema

### Tables

- **plans**: Subscription plans (Free, Pro, Enterprise)
- **user_profiles**: User information, plan, storage usage
- **documents**: User documents
- **sheets**: Individual sheets within documents
- **assets**: Uploaded media files (images, audio, video)

### Key Features

- Row Level Security (RLS) enabled on all tables
- Automatic user profile creation on signup
- Storage tracking and quota enforcement
- 2-day trial period for new users

## Project Structure

```
├── app/
│   ├── (auth)/
│   │   ├── sign-in/          # Sign in page
│   │   └── sign-up/          # Sign up page
│   ├── account/              # Account settings
│   ├── admin/                # Admin dashboard
│   ├── api/                  # API routes
│   │   ├── upload/           # Presigned upload URLs
│   │   ├── plan-status/      # Plan status endpoint
│   │   └── stripe/           # Stripe integration
│   ├── dashboard/            # Documents list
│   ├── document/[id]/        # Document editor
│   └── page.tsx              # Landing page
├── components/
│   ├── editor/               # Canvas editor components
│   │   ├── CanvasEditor.tsx  # Main canvas component
│   │   ├── SheetTabs.tsx     # Sheet navigation
│   │   └── PropertiesPanel.tsx # Object properties
│   ├── ui/                   # shadcn/ui components
│   ├── DashboardHeader.tsx   # App header
│   └── MediaUpload.tsx       # Media upload widget
├── contexts/
│   └── AuthContext.tsx       # Authentication context
├── lib/
│   ├── supabase/             # Supabase clients
│   ├── types.ts              # TypeScript types
│   └── utils.ts              # Utility functions
├── docs/
│   └── API.md                # API documentation
└── tests/
    └── e2e/                  # Playwright E2E tests
```

## Available Scripts

```bash
npm run dev        # Start development server
npm run build      # Build for production
npm run start      # Start production server
npm run lint       # Run ESLint
npm run typecheck  # Run TypeScript compiler check
```

## Testing

### Unit Tests (Jest)

```bash
npm install --save-dev jest @testing-library/react @testing-library/jest-dom
npm test
```

### E2E Tests (Playwright)

```bash
npm install --save-dev @playwright/test
npx playwright install
npx playwright test
```

## Deployment

### Vercel (Recommended)

1. Push your code to GitHub
2. Import project in Vercel
3. Add environment variables in Vercel dashboard
4. Deploy

```bash
vercel deploy
```

### Environment Variables for Production

Add these in your Vercel project settings:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `STRIPE_SECRET_KEY`
- `STRIPE_WEBHOOK_SECRET`
- `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`

## API Documentation

See [docs/API.md](./docs/API.md) for detailed API documentation for mobile app integration.

## Features Roadmap & TODOs

### High Priority
- [ ] Implement image cropping/editing with cropperjs
- [ ] Add audio player controls on canvas
- [ ] Implement video upload and playback support
- [ ] Add real-time collaboration with WebSocket
- [ ] Implement undo/redo functionality
- [ ] Add keyboard shortcuts documentation

### Medium Priority
- [ ] Export multiple sheets to single PDF
- [ ] Add templates and presets
- [ ] Implement document sharing and permissions
- [ ] Add search across all documents
- [ ] Mobile-responsive canvas editor
- [ ] Add custom fonts support

### Low Priority
- [ ] Dark mode support
- [ ] Export to Word/DOCX format
- [ ] Version history for documents
- [ ] Comments and annotations
- [ ] Import from PDF/images

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

MIT License - see LICENSE file for details

## Support

For issues and questions:
- GitHub Issues: [repository-url/issues]
- Email: support@multisheet.example.com
- Documentation: [docs.multisheet.example.com]

## Acknowledgments

- Built with [Next.js](https://nextjs.org/)
- Database and auth by [Supabase](https://supabase.com/)
- Canvas powered by [Fabric.js](http://fabricjs.com/)
- UI components from [shadcn/ui](https://ui.shadcn.com/)
- Icons by [Lucide](https://lucide.dev/)
