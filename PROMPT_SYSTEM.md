`# CCUX Web - Prompt System & Internal Architecture

## 🧠 Overview

This document explains how CCUX Web's prompt system works internally, what prompts are sent to AI providers, and how the entire generation process functions.

## 🔄 Complete Generation Flow

### 1. User Input Processing
```
User types: "Create a landing page for my coffee shop"
↓
Natural Language Detection System
↓
Triggers: shouldGenerate = true
↓
Calls: generateContent(userMessage)
```

### 2. Configuration Assembly
```javascript
const config = {
  productDescription: "Create a landing page for my coffee shop",
  theme: "minimal",  // Current selected theme
  sections: ["hero", "features", "pricing", "footer"],
  framework: "html", // HTML or React
  includeForms: false
}
```

### 3. Prompt Generation
```javascript
// From promptGenerator.ts
const prompt = generateLandingPagePrompt(config)
// Creates a ~2000 character professional prompt
```

### 4. AI Provider Call
```javascript
// From aiProviders.ts
const output = await aiProviders[provider].generateContent(prompt, apiKey)
// Calls Claude/Groq/Gemini API
```

### 5. Output Cleaning
```javascript
// From htmlExtractor.ts
const cleanedOutput = extractHtmlFromResponse(output)
// Removes markdown formatting, extracts pure HTML/JSX
```

### 6. Preview Display
```javascript
setGeneratedOutput(cleanedOutput)
// Shows in iframe or code view
```

## 📋 Exact Prompt Templates

### **Main Landing Page Prompt** (Full 2000+ characters)

When user says "Create a landing page for my coffee shop" with minimal theme, this exact prompt is sent:

```
You are a professional UX/UI designer and frontend developer specializing in conversion-optimized landing pages. Create a HTML landing page using the following specifications:

**Product/Service:** Create a landing page for my coffee shop

**Design Theme:** minimal
Clean, content-focused design inspired by Dieter Rams principles. Use lots of whitespace, simple typography, and subtle elements.

**Required Sections:** hero, features, pricing, footer

**Framework:** Create clean, semantic HTML5 with Tailwind CSS classes

**Forms:** No forms required

**Requirements:**
1. Use only Tailwind CSS classes for styling (no custom CSS)
2. Make it fully responsive (mobile-first approach)
3. Include proper SEO meta tags
4. Use semantic HTML elements
5. Ensure accessibility (ARIA labels, alt texts, etc.)
6. Make it conversion-focused with clear CTAs
7. Use professional copy that matches the theme
8. Include proper spacing and typography hierarchy
9. Add subtle animations with Tailwind utilities
10. Make it production-ready (no placeholder content)

**Color Palette for minimal:**
Primary: gray-900, Secondary: gray-600, Accent: blue-600, Background: white/gray-50

**Typography:**
- Headings: Use font-bold, font-extrabold for impact
- Body: Use font-normal, font-medium for readability
- Proper text sizing (text-sm to text-6xl)

**Content Guidelines:**
- Write compelling headlines that grab attention
- Create benefit-focused copy (not feature-focused)
- Use power words and emotional triggers
- Include social proof elements
- Make CTAs action-oriented and urgent
- Keep paragraphs short and scannable

**CRITICAL OUTPUT INSTRUCTIONS:**
- Generate ONLY the raw HTML code
- DO NOT wrap code in markdown blocks or code fences
- DO NOT include any explanations, comments, or text before/after the code
- Start directly with <!DOCTYPE html>
- End directly with </html>
- The output must be immediately usable in production without any modifications

The code should be production-ready and render perfectly in a browser iframe.
```

### **Theme-Specific Variations**

Each theme changes the prompt significantly:

**Brutalist Theme:**
```
**Design Theme:** brutalist
Raw, honest design inspired by Brutalist architecture. Use bold typography, high contrast, and geometric shapes.

**Color Palette for brutalist:**
Primary: black, Secondary: red-600, Accent: yellow-400, Background: white/gray-100
```

**Aesthetic Theme:**
```
**Design Theme:** aesthetic
Retro-futuristic Y2K and vaporwave styling. Use gradient backgrounds, neon colors, and futuristic elements.

**Color Palette for aesthetic:**
Primary: purple-500, Secondary: pink-400, Accent: cyan-300, Background: gradient from purple to pink
```

## 🤖 AI Provider System

### **Claude (Anthropic) API**
```javascript
// Request to https://api.anthropic.com/v1/messages
{
  model: 'claude-3-sonnet-20240229',
  max_tokens: 4000,
  messages: [{
    role: 'user',
    content: [FULL_PROMPT_HERE]
  }]
}

// Headers
{
  'Content-Type': 'application/json',
  'x-api-key': 'sk-ant-...',
  'anthropic-version': '2023-06-01'
}
```

### **Groq API**
```javascript
// Request to https://api.groq.com/openai/v1/chat/completions
{
  model: 'llama3-70b-8192',
  messages: [{
    role: 'user',
    content: [FULL_PROMPT_HERE]
  }],
  max_tokens: 4000,
  temperature: 0.7
}

// Headers
{
  'Content-Type': 'application/json',
  'Authorization': 'Bearer gsk_...'
}
```

### **Gemini API**
```javascript
// Request to https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent?key=API_KEY
{
  contents: [{
    parts: [{
      text: [FULL_PROMPT_HERE]
    }]
  }],
  generationConfig: {
    maxOutputTokens: 4000,
    temperature: 0.7
  }
}
```

## 🧹 Output Cleaning System

### **Raw AI Response** (Typical)
```
```html
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>Coffee Shop Landing Page</title>
    ...
</html>
```

### **Cleaned Output**
```html
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>Coffee Shop Landing Page</title>
    ...
</html>
```

### **Cleaning Process**
```javascript
// From htmlExtractor.ts
export function extractHtmlFromResponse(response: string): string {
  let cleaned = response.trim()
  
  // Remove markdown code blocks
  cleaned = cleaned.replace(/^```(?:html|jsx|javascript|tsx|ts)?\n?/i, '')
  cleaned = cleaned.replace(/\n?```$/i, '')
  
  // Find HTML start
  const htmlStart = cleaned.search(/<(?:!DOCTYPE html|html|HTML)/i)
  if (htmlStart > 0) {
    cleaned = cleaned.substring(htmlStart)
  }
  
  // Find HTML end
  const htmlEnd = cleaned.lastIndexOf('</html>')
  if (htmlEnd > -1) {
    cleaned = cleaned.substring(0, htmlEnd + 7)
  }
  
  return cleaned.trim()
}
```

## 💬 Natural Language Processing

### **Input Analysis Flow**
```javascript
const handleSendMessage = async () => {
  const userMessage = inputMessage.trim()
  
  // Step 1: API Key Check
  if (!apiKey) {
    return "Please configure your API key first"
  }
  
  // Step 2: Theme Detection
  if (userMessage.toLowerCase().includes('theme')) {
    const themeMatch = THEMES.find(t => 
      lowerMessage.includes(t.id) || 
      lowerMessage.includes(t.name.toLowerCase())
    )
    // Updates theme, asks to regenerate
    return
  }
  
  // Step 3: Framework Detection  
  if (userMessage.toLowerCase().includes('framework')) {
    // Updates framework setting
    return
  }
  
  // Step 4: Generation Detection
  const generationKeywords = [
    'generate', 'create', 'build', 'make', 'design', 'develop', 'code', 
    'landing page', 'website', 'page', 'site', 'app', 'application'
  ]
  
  const shouldGenerate = generationKeywords.some(keyword => 
    userMessage.toLowerCase().includes(keyword)
  ) || uploadedFiles.length > 0 || !configuration.productDescription
  
  if (shouldGenerate) {
    // Triggers full generation process
    await generateContent(userMessage)
    return
  }
  
  // Step 5: General Conversation
  // Saves as product description if long enough
}
```

## 🎨 Theme System Deep Dive

### **Theme Configuration**
```javascript
// 13 themes with complete specifications
const themes = {
  minimal: {
    description: 'Clean, content-focused design inspired by Dieter Rams principles...',
    palette: 'Primary: gray-900, Secondary: gray-600, Accent: blue-600...',
    philosophy: 'Less is more, focus on content, white space is key'
  },
  brutalist: {
    description: 'Raw, honest design inspired by Brutalist architecture...',
    palette: 'Primary: black, Secondary: red-600, Accent: yellow-400...',
    philosophy: 'Bold, raw, geometric, high contrast'
  },
  // ... 11 more themes
}
```

### **Dynamic Theme Switching**
```javascript
// When user says "use brutalist theme"
const themeMatch = THEMES.find(t => 
  userMessage.toLowerCase().includes('brutalist')
)

if (themeMatch) {
  setConfiguration(prev => ({ ...prev, theme: 'brutalist' }))
  // Next generation will use brutalist theme in prompt
}
```

## 📊 Cost Tracking System

### **Token Estimation**
```javascript
// From aiProviders.ts
estimateCost(prompt: string): number {
  const inputTokens = Math.ceil(prompt.length / 4)  // ~4 chars per token
  const estimatedOutputTokens = 3000                // Expected output
  
  // Claude pricing
  const inputCost = (inputTokens / 1000) * 0.003   // $0.003 per 1K input
  const outputCost = (estimatedOutputTokens / 1000) * 0.015  // $0.015 per 1K output
  
  return Number((inputCost + outputCost).toFixed(4))
}
```

### **API Key Validation**
```javascript
// Provider-specific validation
claude: apiKey.startsWith('sk-ant-') && apiKey.length > 20
groq: apiKey.startsWith('gsk_') && apiKey.length > 20  
gemini: apiKey.length > 20  // No specific prefix
```

## 🔧 Configuration State Management

### **React State Structure**
```javascript
const [configuration, setConfiguration] = useState({
  productDescription: '',      // From user input
  theme: 'minimal',           // Changes with theme commands
  sections: ['hero', 'features', 'pricing', 'footer'],
  framework: 'html',          // 'html' or 'react'
  includeForms: false,        // Future feature
  noDesignThinking: false,    // Future feature
  enableImageAnalysis: true,  // Future feature
  isMultipage: false,         // Future feature
  referenceUrls: []           // Future feature
})
```

## 🎯 Complete Example Flow

### **User Journey: Theme Change**

**User Input:**
```
"I have a coffee shop app"
```

**System Response:**
1. Detects generation keywords: ✅ "app"
2. Creates configuration with productDescription: "I have a coffee shop app"  
3. Generates prompt with minimal theme (default)
4. Calls Claude API
5. Cleans output, shows preview

**User Input:**
```
"Use brutalist theme"
```

**System Response:**
1. Detects theme keyword: ✅ "theme"
2. Finds theme match: ✅ "brutalist" 
3. Updates configuration.theme = 'brutalist'
4. Responds: "Great! I've changed the theme to Brutalist. Would you like me to regenerate with this new theme?"

**User Input:**
```
"Yes, regenerate"
```

**System Response:**
1. Detects generation keyword: ✅ "regenerate"
2. Uses existing productDescription + new brutalist theme
3. Generates new prompt with brutalist specifications
4. Calls API, shows new brutalist-themed page

## 🚀 Performance Optimizations

### **Prompt Caching**
- Templates are pre-built, only variables change
- Theme descriptions cached in memory
- No dynamic string building during generation

### **Output Processing**
- Single-pass HTML extraction
- Regex-based cleaning (fast)
- No DOM parsing needed

### **State Management**
- Minimal re-renders with React state
- Configuration updates don't trigger regeneration
- Only explicit generation calls hit APIs

---

*This system creates professional, conversion-optimized landing pages through carefully crafted prompts and intelligent natural language processing.* 🎨🤖