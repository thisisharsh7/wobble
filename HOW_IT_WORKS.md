# Wobble - How It Works

## 🚀 Overview

Wobble is an AI-powered landing page generator that creates professional, conversion-optimized web pages through natural conversation. Simply describe your product or service, and it generates production-ready HTML or React code.

## 💬 Natural Language Interface

### How to Use
1. **Just Start Typing**: Describe your product, service, or idea in the chat
2. **Automatic Detection**: The system automatically detects when you want to generate a landing page
3. **No Commands Needed**: You don't need special commands - just natural language

### Examples That Trigger Generation
- "Create a landing page for my AI startup"
- "I need a website for my coffee shop"
- "Build me a page for my fitness app"
- "Design a site for my consulting business"
- "Make a landing page for plant care service"
- "Generate a page for recipe sharing platform"

### Magic Keywords (Automatically Detected)
The system looks for these words to understand you want to generate:
- **Action Words**: generate, create, build, make, design, develop, code
- **Website Words**: landing page, website, page, site, app, application

## 🎨 Features

### 1. **Smart Theme System**
- **13 Professional Themes Available**:
  - `minimal` - Clean, content-focused design
  - `brutalist` - Raw, bold typography
  - `playful` - Joyful with organic shapes
  - `corporate` - Traditional business design
  - `morphism` - Soft, tactile design
  - `animated` - Motion-first experience
  - `terminal` - Developer-focused CLI aesthetic
  - `aesthetic` - Retro-futuristic Y2K styling
  - `dark` - Modern dark theme
  - `vibrant` - Colorful, energy-rich design
  - `sustainable` - Nature-inspired eco design
  - `data` - Information-dense for analytics
  - `illustrated` - Hand-drawn illustration style

**Change Themes**: Just say "use brutalist theme" or "switch to dark theme"

### 2. **Framework Options**
- **HTML**: Static HTML with Tailwind CSS (default)
- **React**: JSX components with hooks

**Switch Frameworks**: Say "use react" or "switch to HTML"

### 3. **File Upload Support**
- Upload `.txt`, `.md`, `.pdf`, `.doc`, `.docx` files
- System reads your document and generates based on content
- Drag & drop or click upload button

### 4. **Advanced Settings**
Click the **sliders icon** (⚙️) to access:
- Theme selection dropdown
- Framework switching
- Reference URL management

## 🔧 Technical Architecture

### Frontend Components
```
src/
├── App.tsx                    # Main application component
├── components/
│   ├── ApiKeyManager.tsx      # API key configuration with testing
│   └── OutputPreview.tsx      # Preview/code view switcher
├── services/
│   ├── aiProviders.ts         # AI provider implementations (Claude, Groq, Gemini)
│   └── promptGenerator.ts     # Professional UX prompt templates
├── utils/
│   └── htmlExtractor.ts       # Clean markdown from AI responses
└── config/
    └── constants.ts           # Theme and configuration constants
```

### AI Integration
- **Multi-Provider Support**: Claude, Groq, Gemini APIs
- **Professional Prompts**: 12-phase UX design methodology
- **Smart Output Cleaning**: Removes markdown artifacts
- **Cost Tracking**: Displays token usage and estimates

### Generation Process
1. **Input Processing**: Natural language detection
2. **Prompt Creation**: Professional UX methodology prompts
3. **AI Generation**: Call selected AI provider
4. **Output Cleaning**: Remove markdown, extract pure HTML/JSX
5. **Preview**: Live iframe preview or code view

## 🎯 User Experience Flow

### First Time Setup
1. **Open App**: Navigate to http://localhost:5173/
2. **Configure API Key**: Click key icon → Add your API key → Test it
3. **Start Chatting**: Describe what you want to build

### Generation Flow
1. **Describe**: Type your product/service description
2. **Auto-Detection**: System detects generation intent
3. **Processing**: AI creates professional landing page
4. **Preview**: See live preview or view source code
5. **Download**: Click download to save your files

### Conversation Examples

**Example 1 - Simple Product**
```
User: I have a plant care app that reminds users to water plants
Assistant: Perfect! I'll create a professional landing page for you. Let me get started...
[Generates landing page with hero, features, pricing, testimonials]
```

**Example 2 - Complex Service**
```
User: Create a website for my consulting business that helps startups with go-to-market strategy
Assistant: Perfect! I'll create a professional landing page for you. Let me get started...
[Generates comprehensive landing page with case studies, services, team]
```

**Example 3 - Theme Change**
```
User: Use brutalist theme
Assistant: Great! I've changed the theme to Brutalist. Would you like me to regenerate with this new theme?
```

## 🔐 API Key Management

### Supported Providers
1. **Claude (Anthropic)**: Most advanced, best for complex UX
2. **Groq**: Fastest generation, cost-effective
3. **Gemini (Google)**: Good balance of quality and speed

### API Key Testing
- Built-in API key validation
- Real connection testing with sample prompts
- Clear error messages for troubleshooting
- Secure local storage (never sent to our servers)

## 🎨 Design Philosophy

### Professional UX Methodology
Wobble implements a 12-phase design process used by professional agencies:
1. Reference Discovery
2. Screenshot Analysis  
3. Product Understanding
4. Competitive Analysis
5. User Research
6. Site Flow Definition
7. Content Strategy
8. Wireframe Validation
9. Design System Creation
10. Visual Design
11. Copy Optimization
12. Code Implementation

### Output Quality
- **Production Ready**: Immediately deployable code
- **SEO Optimized**: Proper meta tags, semantic HTML
- **Responsive**: Mobile-first design approach
- **Accessible**: WCAG compliance, ARIA labels
- **Performance**: Optimized loading, minimal dependencies

## 🚀 Advanced Features

### Theme Customization
Each theme includes:
- **Design Philosophy**: Core principles and inspiration
- **Color Palette**: Primary, secondary, accent colors
- **Typography**: Font choices and hierarchy
- **Component Style**: Buttons, forms, cards styling
- **Animation**: Theme-appropriate motion design

### Smart Suggestions
- **Suggestion Chips**: Quick-start ideas for common businesses
- **Sample Generator**: Complex example to demonstrate capabilities
- **Context Awareness**: Suggestions adapt based on conversation

### File Processing
- **PDF Reading**: Extracts text from PDF documents
- **Document Analysis**: Understands structure and content
- **Multi-Format Support**: Various file types accepted
- **Visual Feedback**: File chips with easy removal

## 🐛 Troubleshooting

### Common Issues

**"API key is required"**
- Click the key icon in header
- Add your API key
- Test the connection

**"Generation failed"**
- Check your internet connection
- Verify API key is correct
- Try a different AI provider

**"No output generated"**
- Make sure your description is clear
- Try using generation keywords (create, generate, build)
- Check if API has quota remaining

### Getting Help
- The chat interface provides helpful error messages
- Use the suggestion chips for inspiration
- Try shorter, clearer descriptions if generation fails

## 🔮 Future Enhancements

### Planned Features
- **Multi-page Websites**: Generate complete sites with navigation
- **Custom Branding**: Upload logos and brand colors  
- **Template Library**: Pre-built industry templates
- **Export Options**: More framework support (Vue, Svelte)
- **Collaboration**: Share and collaborate on designs

---

*Wobble - Professional landing pages through natural conversation* 🎨✨