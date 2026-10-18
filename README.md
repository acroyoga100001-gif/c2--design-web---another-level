# ANOTHER LEVEL - Transformative Events & Connection

A modern Next.js application for managing transformative events, workshops, wellness services, and AI-powered book creation. This platform automates event management, content generation for social media, and implements high-level marketing strategies through artificial intelligence.

## 🚀 Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **State Management**: React Context API
- **AI Integration**: Google Gemini API
- **Database**: Supabase (PostgreSQL)
- **Payments**: Stripe (optional)
- **Image Processing**: Sharp
- **PDF Generation**: jsPDF
- **QR Codes**: qrcode
- **Deployment**: Vercel (recommended)

## 📋 Prerequisites

- Node.js 18+ and npm
- Google Gemini API Key ([Get it here](https://aistudio.google.com/))
- Supabase account ([Sign up here](https://supabase.com/))
- Stripe account (optional, for payments) ([Sign up here](https://stripe.com/))
- GitHub account (for deployment)

## 🛠️ Installation

1. Clone the repository:
```bash
git clone <your-repo-url>
cd c2--design-web---another-level
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env.local` file with required variables (see Environment Variables section)

4. Set up Supabase database:
```bash
# Run migrations in Supabase SQL Editor
# Files are in supabase/migrations/
```

5. Run the development server:
```bash
npm run dev
```

6. Open [http://localhost:3000](http://localhost:3000) in your browser.

## 📁 Project Structure

```
├── app/                          # Next.js App Router
│   ├── (routes)/                # Route groups
│   │   ├── about/               # About page
│   │   ├── admin/               # Admin dashboard
│   │   ├── contact/             # Contact page
│   │   ├── events/              # Event pages (dynamic & static)
│   │   ├── form-editor/         # Form editor page
│   │   ├── services/            # Services pages
│   │   └── vision/              # Vision page
│   ├── api/                     # API routes
│   │   ├── books/               # Book creation & generation APIs
│   │   │   ├── create/          # Create book
│   │   │   ├── generate-chapter/# Generate chapter content
│   │   │   ├── generate-cover/  # Generate book cover
│   │   │   ├── generate-illustration/ # Generate illustrations
│   │   │   ├── generate-personas/ # Generate reader personas
│   │   │   ├── generate-structure/ # Generate book structure
│   │   │   └── analyze-titles/  # Analyze book titles
│   │   ├── chat/                # Chatbot API
│   │   ├── events/              # Events CRUD API
│   │   ├── images/              # Image generation & optimization
│   │   ├── registrations/       # Registration API
│   │   ├── stripe/              # Stripe payment integration
│   │   │   ├── create-checkout/ # Create checkout session
│   │   │   ├── verify-session/  # Verify payment session
│   │   │   └── webhook/         # Stripe webhook handler
│   │   ├── subscriptions/       # Subscription management
│   │   ├── categories/          # Category management
│   │   └── text/                # Text generation & analysis
│   ├── layout.tsx               # Root layout
│   ├── page.tsx                 # Home page
│   ├── sitemap.ts               # SEO sitemap
│   └── robots.ts                # SEO robots.txt
├── components/                   # React components
│   ├── book-editor/             # Book creation components
│   │   ├── MakeBookEditor.tsx   # Main book editor
│   │   ├── Step1Idea.tsx        # Step 1: Book idea
│   │   ├── Step2Persona.tsx     # Step 2: Reader personas
│   │   ├── Step3Structure.tsx  # Step 3: Book structure
│   │   ├── Step4Generation.tsx # Step 4: Content generation
│   │   └── StepIndicator.tsx   # Step progress indicator
│   ├── AISuggestions.tsx        # AI text suggestions
│   ├── Chatbot.tsx              # AI chatbot with context
│   ├── EventCard.tsx            # Event card component
│   ├── EventAccordion.tsx       # Event accordion
│   ├── FormEditor.tsx           # Form editor component
│   ├── Navbar.tsx               # Navigation bar
│   ├── Footer.tsx               # Footer component
│   ├── Hero.tsx                 # Hero section
│   ├── RegistrationForm.tsx     # Event registration form
│   ├── SmartImage.tsx           # AI-powered image component
│   ├── SmartText.tsx            # Editable text with AI features
│   ├── SocialMediaGenerator.tsx # Social media content generator
│   └── ...
├── views/                        # Page components
│   ├── AdminDashboard.tsx       # Admin dashboard view
│   ├── HomePage.tsx             # Home page view
│   ├── EventsPages.tsx          # Events listing page
│   ├── DynamicEventPage.tsx    # Dynamic event page
│   ├── ServicesPages.tsx        # Services page
│   └── ...
├── context/                      # React Context
│   ├── AppContext.tsx            # Main app context
│   └── BookEditorContext.tsx    # Book editor context
├── lib/                          # Library configurations
│   ├── env.ts                   # Environment validation
│   ├── logger.ts                # Logging utilities
│   ├── stripe.ts                # Stripe integration
│   ├── supabase.ts              # Supabase client
│   └── validation.ts            # Zod validation schemas
├── utils/                        # Utility functions
│   ├── aiCache.ts               # AI response caching
│   ├── aiUsageTracking.ts       # AI usage tracking
│   ├── apiUsage.ts              # API usage tracking
│   ├── bookEditorService.ts     # Book editor services
│   ├── books.ts                 # Book CRUD functions
│   ├── dateConverter.ts        # Date conversion utilities
│   ├── events.ts                # Event CRUD functions
│   ├── eventStatusCalculator.ts # Event status calculations
│   ├── imageGenerator.ts       # AI image generation
│   ├── imageOptimizer.ts       # Image optimization
│   ├── payments.ts              # Payment utilities
│   ├── registrations.ts        # Registration utilities
│   ├── subscriptions.ts         # Subscription management
│   ├── textGenerator.ts         # AI text generation
│   └── ...
├── supabase/                     # Database migrations
│   └── migrations/              # SQL migration files
│       ├── 001_initial_schema.sql
│       ├── 002_add_categories.sql
│       └── 003_books_and_subscriptions.sql
├── types.ts                      # TypeScript types
├── constants.ts                  # App constants
└── v2-editorial/                 # Standalone editorial tool (Vite)
```

## 🎯 Features

### Core Features
- ✅ **Event Management System** - Full CRUD operations for events
- ✅ **Dynamic Event Pages** - Auto-generated event pages with SEO
- ✅ **Admin Dashboard** - Comprehensive admin interface
- ✅ **Registration System** - Event registration with email integration
- ✅ **Facilitator Profiles** - Manage event facilitators
- ✅ **Responsive Design** - Mobile-first, fully responsive
- ✅ **Real-time Updates** - Supabase real-time subscriptions

### AI-Powered Features
- ✅ **AI Content Generation** - Images and text generation with Gemini
- ✅ **Smart Text Editor** - AI-powered text editing and suggestions
- ✅ **Context-Aware Chatbot** - Intelligent chatbot with page context
- ✅ **Book Creation Tool** - AI-powered book generation system
  - Generate book structure
  - Create reader personas
  - Generate chapters with AI
  - Create book covers and illustrations
  - Analyze and optimize titles
- ✅ **Social Media Generator** - AI-generated social media content
- ✅ **Image Optimization** - Automatic image optimization with Sharp

### Payment & Subscriptions
- ✅ **Stripe Integration** - Secure payment processing
- ✅ **Subscription System** - Monthly/yearly subscriptions
- ✅ **Checkout Sessions** - Stripe checkout integration
- ✅ **Webhook Handling** - Payment event processing

### Developer Features
- ✅ **API Rate Limiting** - Built-in rate limiting
- ✅ **Response Caching** - AI response caching system
- ✅ **Usage Tracking** - API and AI usage monitoring
- ✅ **Error Logging** - Comprehensive error logging
- ✅ **Type Safety** - Full TypeScript coverage
- ✅ **SEO Optimized** - Sitemap and robots.txt generation

## 🚀 Deployment

### Vercel (Recommended)

1. Push your code to GitHub
2. Import project in [Vercel](https://vercel.com)
3. Add environment variables (see Environment Variables section)
4. Configure Stripe webhook URL (if using payments)
5. Deploy!

### Manual Build

```bash
npm run build
npm start
```

### Database Setup

1. Create a Supabase project
2. Run migrations in order:
   - `supabase/migrations/001_initial_schema.sql`
   - `supabase/migrations/002_add_categories.sql`
   - `supabase/migrations/003_books_and_subscriptions.sql`
3. Configure Row Level Security (RLS) policies as needed

## 📝 Environment Variables

| Variable | Description | Required | Where to Get |
|----------|-------------|----------|--------------|
| `GEMINI_API_KEY` | Google Gemini API key | Yes | [Google AI Studio](https://aistudio.google.com/) |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL | Yes | Supabase Dashboard → Settings → API |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anonymous key | Yes | Supabase Dashboard → Settings → API |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service role key | Optional | Supabase Dashboard → Settings → API |
| `NEXT_PUBLIC_SITE_URL` | Site URL for SEO | Yes | Your production URL (e.g., `https://anotherlevel.no`) |
| `ADMIN_PASSWORD` | Admin authentication password | Optional | Set your own |
| `STRIPE_SECRET_KEY` | Stripe secret key | Optional* | [Stripe Dashboard](https://dashboard.stripe.com/apikeys) |
| `STRIPE_PUBLISHABLE_KEY` | Stripe publishable key | Optional* | [Stripe Dashboard](https://dashboard.stripe.com/apikeys) |
| `STRIPE_WEBHOOK_SECRET` | Stripe webhook secret | Optional* | Stripe Dashboard → Webhooks |
| `STRIPE_MONTHLY_PRICE_ID` | Stripe monthly subscription price ID | Optional* | Stripe Dashboard → Products |
| `STRIPE_YEARLY_PRICE_ID` | Stripe yearly subscription price ID | Optional* | Stripe Dashboard → Products |
| `NODE_ENV` | Environment (development/production) | Optional | Set to `production` for production |
| `REDIS_URL` | Redis URL for caching (optional) | Optional | Redis provider |
| `REDIS_TOKEN` | Redis authentication token | Optional | Redis provider |

*Required if using payment features

### Example `.env.local`:

```bash
# Required
GEMINI_API_KEY=your_gemini_api_key_here
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key_here
NEXT_PUBLIC_SITE_URL=http://localhost:3000

# Optional - Supabase
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_here

# Optional - Admin
ADMIN_PASSWORD=your_admin_password

# Optional - Stripe (for payments)
STRIPE_SECRET_KEY=sk_test_...
STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
STRIPE_MONTHLY_PRICE_ID=price_...
STRIPE_YEARLY_PRICE_ID=price_...
```

## 🔌 API Endpoints

### Events
- `GET /api/events` - Get all events
- `POST /api/events` - Create new event
- `GET /api/events/[id]` - Get event by ID
- `PATCH /api/events/[id]` - Update event
- `DELETE /api/events/[id]` - Delete event

### Registrations
- `POST /api/registrations` - Create new registration

### Books (AI-Powered Book Creation)
- `POST /api/books/create` - Create a new book project
- `POST /api/books/generate-personas` - Generate reader personas
- `POST /api/books/generate-structure` - Generate book structure
- `POST /api/books/generate-chapter` - Generate chapter content
- `POST /api/books/generate-cover` - Generate book cover image
- `POST /api/books/generate-illustration` - Generate book illustrations
- `POST /api/books/analyze-titles` - Analyze and optimize book titles

### Payments (Stripe)
- `POST /api/stripe/create-checkout` - Create checkout session
- `POST /api/stripe/verify-session` - Verify payment session
- `POST /api/stripe/webhook` - Handle Stripe webhooks

### Subscriptions
- `POST /api/subscriptions/create` - Create subscription

### Categories
- `PATCH /api/categories/update` - Update category

### AI Endpoints
- `POST /api/chat` - Chat with AI chatbot
- `POST /api/images/generate` - Generate AI image
- `POST /api/images/optimize` - Optimize image
- `POST /api/text/rewrite` - Rewrite text with AI
- `POST /api/text/suggestions` - Get AI text suggestions
- `POST /api/text/analyze` - Analyze text quality
- `POST /api/text/translate` - Translate text

All AI endpoints include:
- Rate limiting (10 req/min per IP)
- Response caching
- Usage tracking

## 🎨 AI Features Usage

### SmartText Component
The `SmartText` component provides AI-powered text editing:
- **Edit**: Click to edit text directly
- **AI Replace**: Click sparkles icon to rewrite with AI
- **Auto-complete**: Click wand icon to auto-complete text
- **Save**: Click save icon to persist changes

### AI Suggestions Component
Use `AISuggestions` to get multiple text variations:
```tsx
import AISuggestions from '@/components/AISuggestions';

<AISuggestions
  currentText="Your text here"
  onSelect={(suggestion) => setText(suggestion)}
  context="Event description"
/>
```

### Chatbot
The chatbot automatically includes page context:
- On event pages: Knows about the event
- On services pages: Knows about services
- On contact page: Can help with inquiries

### Book Creation Tool
Access the book creation tool at `/services/make-book`:
1. **Step 1**: Enter your book idea
2. **Step 2**: Generate or create reader personas
3. **Step 3**: Generate book structure (chapters, sections)
4. **Step 4**: Generate content for each chapter with AI
5. Export your book as PDF

## 📊 Performance Metrics

Target metrics (Lighthouse):
- Performance: > 80
- SEO: > 90
- Accessibility: > 90
- Best Practices: > 90

## 🔒 Security

- Rate limiting on all AI endpoints
- Row Level Security (RLS) on Supabase tables
- Environment variables for sensitive data
- Secure headers configured in `next.config.js`
- Content Security Policy (CSP) headers
- XSS protection
- HTTPS enforcement

## 📈 Monitoring

- API usage tracking via `utils/apiUsage.ts`
- AI usage tracking via `utils/aiUsageTracking.ts`
- Cache statistics via `utils/aiCache.ts`
- Error logging in console and API responses
- Request/response logging via `lib/logger.ts`

## 🐛 Troubleshooting

### Gemini API Errors
- Check API key is set correctly
- Verify rate limits (15 RPM free tier)
- Check API quota in Google AI Studio
- Ensure API key has proper permissions

### Supabase Connection Issues
- Verify environment variables are correct
- Check Supabase project is active
- Ensure RLS policies allow your operations
- Verify network connectivity

### Image Generation Fails
- Check Gemini API quota
- Verify image generation model is available
- Check cache for previous successful generations
- Ensure sufficient API credits

### Stripe Payment Issues
- Verify Stripe keys are correct (test vs production)
- Check webhook endpoint is configured correctly
- Ensure webhook secret matches
- Verify price IDs exist in Stripe dashboard

### Book Generation Issues
- Ensure user has active subscription
- Check Gemini API quota
- Verify book structure is valid
- Check database connection

## 🗄️ Database Schema

### Main Tables
- `events` - Event information
- `registrations` - Event registrations
- `facilitators` - Event facilitators
- `categories` - Event categories
- `books` - Book projects
- `subscriptions` - User subscriptions
- `payments` - Payment records

See `supabase/migrations/` for full schema details.

## 📄 Creating New Pages

### Quick Start Guide for New Pages

When creating a new page in the application, follow this structure:

#### 1. Create Route Directory
```bash
app/(routes)/your-new-page/
├── page.tsx          # Main page component
├── layout.tsx        # Optional: page-specific layout
└── loading.tsx       # Optional: loading state
```

#### 2. Page Component Template
```tsx
// app/(routes)/your-new-page/page.tsx
import { Metadata } from 'next';
import YourPageView from '@/views/YourPageView';

export const metadata: Metadata = {
  title: 'Your Page Title | Another Level',
  description: 'Page description for SEO',
};

export default function YourNewPage() {
  return <YourPageView />;
}
```

#### 3. View Component (if needed)
```tsx
// views/YourPageView.tsx
'use client';

import { useContext } from 'react';
import { AppContext } from '@/context/AppContext';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import Chatbot from '@/components/Chatbot';

export default function YourPageView() {
  const { language } = useContext(AppContext);

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="container mx-auto px-4 py-8">
        {/* Your page content */}
      </main>
      <Footer />
      <Chatbot />
    </div>
  );
}
```

#### 4. Add to Navigation (if needed)
Update `components/Navbar.tsx` to include your new page in the navigation menu.

#### 5. Update Sitemap (if needed)
The sitemap is auto-generated, but you can manually add routes in `app/sitemap.ts` if needed.

#### 6. SEO Best Practices
- Add proper metadata in `page.tsx`
- Use semantic HTML
- Include proper heading hierarchy
- Add alt text to images
- Ensure mobile responsiveness

#### 7. Add API Route (if needed)
```bash
app/api/your-endpoint/
└── route.ts
```

```tsx
// app/api/your-endpoint/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { validateRequest } from '@/lib/validation';
import { logApiRequest, logApiError } from '@/lib/logger';

export async function GET(request: NextRequest) {
  try {
    logApiRequest('/api/your-endpoint', 'GET');
    // Your logic here
    return NextResponse.json({ success: true });
  } catch (error) {
    logApiError('/api/your-endpoint', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
```

#### 8. Environment Variables
If your new page needs new environment variables, add them to:
- `.env.local` (for development)
- `lib/env.ts` (for validation)
- This README (for documentation)

#### 9. Types (if needed)
Add new types to `types.ts` if your page introduces new data structures.

#### 10. Testing Checklist
- [ ] Page loads without errors
- [ ] Responsive on mobile/tablet/desktop
- [ ] SEO metadata is correct
- [ ] Navigation works
- [ ] Chatbot context is appropriate
- [ ] Any API calls work correctly
- [ ] Error handling is in place

### Example: Complete New Page

```tsx
// app/(routes)/workshops/page.tsx
import { Metadata } from 'next';
import WorkshopsView from '@/views/WorkshopsView';

export const metadata: Metadata = {
  title: 'Workshops | Another Level',
  description: 'Discover our transformative workshops and training programs',
  openGraph: {
    title: 'Workshops | Another Level',
    description: 'Discover our transformative workshops',
  },
};

export default function WorkshopsPage() {
  return <WorkshopsView />;
}
```

```tsx
// views/WorkshopsView.tsx
'use client';

import { useContext } from 'react';
import { AppContext } from '@/context/AppContext';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import Chatbot from '@/components/Chatbot';
import SmartText from '@/components/SmartText';

export default function WorkshopsView() {
  const { language } = useContext(AppContext);

  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      <main className="container mx-auto px-4 py-12">
        <h1 className="text-4xl font-bold mb-8">
          <SmartText id="workshops-title" defaultValue="Our Workshops" />
        </h1>
        <div className="prose max-w-none">
          <SmartText 
            id="workshops-description" 
            defaultValue="Discover our transformative workshops..."
          />
        </div>
      </main>
      <Footer />
      <Chatbot />
    </div>
  );
}
```

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is private and proprietary.

## 👥 Contact

Another Level - connection@anotherlevel.no

---

**Built with ❤️ using Next.js, TypeScript, and AI**
