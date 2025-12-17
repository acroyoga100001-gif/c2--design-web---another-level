# ANOTHER LEVEL - Transformative Events & Connection

A modern Next.js application for managing transformative events, workshops, and wellness services.

## 🚀 Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **State Management**: React Context API
- **AI Integration**: Google Gemini API
- **Database**: Supabase (PostgreSQL)
- **Deployment**: Vercel (recommended)

## 📋 Prerequisites

- Node.js 18+ and npm
- Google Gemini API Key ([Get it here](https://aistudio.google.com/))
- Supabase account ([Sign up here](https://supabase.com/))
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

3. Create `.env.local` file:
```bash
GEMINI_API_KEY=your_gemini_api_key_here
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

4. Run the development server:
```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000) in your browser.

## 📁 Project Structure

```
├── app/                    # Next.js App Router
│   ├── (routes)/          # Route groups
│   ├── api/               # API routes
│   │   ├── chat/          # Chatbot API
│   │   ├── events/        # Events CRUD API
│   │   ├── images/        # Image generation API
│   │   ├── text/          # Text generation & analysis API
│   │   └── registrations/ # Registration API
│   ├── layout.tsx         # Root layout
│   ├── page.tsx           # Home page
│   ├── sitemap.ts         # SEO sitemap
│   └── robots.ts          # SEO robots.txt
├── components/            # React components
│   ├── AISuggestions.tsx  # AI text suggestions component
│   ├── Chatbot.tsx        # AI chatbot with context
│   ├── SmartText.tsx      # Editable text with AI features
│   └── ...
├── views/                 # Page components
├── context/               # React Context
├── lib/                   # Library configurations
│   └── supabase.ts        # Supabase client
├── utils/                 # Utility functions
│   ├── events.ts          # Event CRUD functions
│   ├── storage.ts         # Image storage functions
│   ├── aiCache.ts         # AI response caching
│   └── apiUsage.ts        # API usage tracking
├── supabase/              # Database migrations
│   └── migrations/        # SQL migration files
├── types.ts              # TypeScript types
└── constants.ts          # App constants
```

## 🎯 Features

- ✅ Event management system
- ✅ Dynamic event pages
- ✅ Admin dashboard
- ✅ AI-powered content generation (images & text)
- ✅ Chatbot with Gemini AI
- ✅ Registration forms
- ✅ Facilitator profiles
- ✅ Responsive design
- ✅ Real-time updates (with Supabase)

## 🚀 Deployment

### Vercel (Recommended)

1. Push your code to GitHub
2. Import project in Vercel
3. Add environment variables
4. Deploy!

### Manual Build

```bash
npm run build
npm start
```

## 📝 Environment Variables

| Variable | Description | Required | Where to Get |
|----------|-------------|----------|--------------|
| `GEMINI_API_KEY` | Google Gemini API key | Yes | [Google AI Studio](https://aistudio.google.com/) |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL | Yes | Supabase Dashboard → Settings → API |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anonymous key | Yes | Supabase Dashboard → Settings → API |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service role key | Optional | Supabase Dashboard → Settings → API |
| `ADMIN_PASSWORD` | Admin authentication password | Optional | Set your own |
| `NEXT_PUBLIC_SITE_URL` | Site URL for SEO | Optional | Your production URL |

## 🔌 API Endpoints

### Events
- `GET /api/events` - Get all events
- `POST /api/events` - Create new event
- `GET /api/events/[id]` - Get event by ID
- `PATCH /api/events/[id]` - Update event
- `DELETE /api/events/[id]` - Delete event

### Registrations
- `POST /api/registrations` - Create new registration

### AI Endpoints
- `POST /api/chat` - Chat with AI chatbot
- `POST /api/images/generate` - Generate AI image
- `POST /api/text/rewrite` - Rewrite text with AI
- `POST /api/text/suggestions` - Get AI text suggestions
- `POST /api/text/analyze` - Analyze text quality

All AI endpoints include:
- Rate limiting (10 req/min per IP)
- Response caching
- Usage tracking

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is private and proprietary.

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

## 📈 Monitoring

- API usage tracking via `utils/apiUsage.ts`
- Cache statistics via `utils/aiCache.ts`
- Error logging in console and API responses

## 🐛 Troubleshooting

### Gemini API Errors
- Check API key is set correctly
- Verify rate limits (15 RPM free tier)
- Check API quota in Google AI Studio

### Supabase Connection Issues
- Verify environment variables
- Check Supabase project is active
- Ensure RLS policies allow your operations

### Image Generation Fails
- Check Gemini API quota
- Verify image generation model is available
- Check cache for previous successful generations

## 👥 Contact

Another Level - connection@anotherlevel.no

## 📄 License

This project is private and proprietary.
