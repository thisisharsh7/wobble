interface Configuration {
  productDescription: string
  theme: string
  sections: string[]
  framework: string
  includeForms: boolean
  noDesignThinking: boolean
  enableImageAnalysis: boolean
  isMultipage: boolean
  referenceUrls: string[]
}

export function generatePromptById(promptId: string, config: Configuration): string {
  switch (promptId) {
    case 'landing_prompt':
      return generateLandingPagePrompt(config)
    default:
      throw new Error(`Unknown prompt ID: ${promptId}`)
  }
}

function generateLandingPagePrompt(config: Configuration): string {
  const {
    productDescription,
    theme,
    framework,
    includeForms,
    noDesignThinking
  } = config

  const themeInstructions = getThemeInstructions(theme)
  const designProcess = noDesignThinking ? '' : `
First, analyze the product/service briefly:
1. Core value proposition
2. Target audience
3. Key benefits and features

Then create the landing page with:`

  return `You are an expert web developer and UX designer specializing in conversion-optimized landing pages.

Product/Service: ${productDescription}

${designProcess}

Create a professional, conversion-optimized landing page using ${framework.toUpperCase()} with the following specifications:

**Theme: ${theme}**
${themeInstructions}

**Technical Requirements:**
- Use TailwindCSS for styling
- Mobile-first responsive design
- Semantic HTML structure
- Fast loading and optimized
- SEO-friendly with proper meta tags
${includeForms ? '- Include contact forms with validation' : ''}

**Content Structure:**
- Compelling hero section with clear value proposition
- Features/benefits section highlighting key advantages
- Social proof/testimonials (use placeholders if needed)
- Clear call-to-action buttons
- Professional footer

**Design Guidelines:**
- Clean, modern aesthetic
- Consistent typography and spacing
- Appropriate color scheme for the theme
- High contrast for accessibility
- Professional imagery placeholders where needed

**Output Format:**
Provide ONLY the complete HTML file with inline CSS (TailwindCSS classes) and any necessary JavaScript. No explanation, no markdown code blocks, just the raw HTML that can be directly saved as an .html file.

The page should be production-ready and look professional when opened in a browser.`
}

function getThemeInstructions(theme: string): string {
  const themeMap: Record<string, string> = {
    minimal: 'Clean, uncluttered design with lots of whitespace. Focus on typography and subtle interactions. Use neutral colors (whites, grays) with a single accent color.',
    brutalist: 'Bold, raw design with strong geometric shapes. Use high contrast, bold typography, and unexpected layouts. Embrace intentional imperfection.',
    playful: 'Fun, approachable design with rounded corners, friendly colors, and delightful micro-interactions. Use bright colors and organic shapes.',
    corporate: 'Professional, trustworthy design with clean lines and conservative styling. Use business-appropriate colors (blues, grays) and formal typography.',
    morphism: 'Soft, tactile design combining neumorphism and glassmorphism effects. Use subtle shadows, blurred backgrounds, and gentle gradients.',
    animated: 'Motion-first design where animations drive the user experience. Include hover effects, transitions, and scroll-triggered animations.',
    terminal: 'CLI-inspired design with monospace fonts, dark backgrounds, and green/cyan accents. Emulate command-line aesthetics.',
    aesthetic: 'Retro-futuristic design with Y2K and vaporwave styling. Use gradients, neon colors, and nostalgic elements.',
    dark: 'Modern dark theme optimized for reduced eye strain. Use dark backgrounds with light text and subtle accent colors.',
    vibrant: 'Ultra-colorful, energetic design with rainbow gradients, neon accents, and explosive color combinations. Use holographic effects, iridescent backgrounds, color-shifting animations, and maximum saturation. Create visual impact with rainbow text effects, colorful glassmorphism, and vibrant shadow effects.',
    sustainable: 'Nature-inspired design with earth tones and eco-conscious messaging. Use greens, browns, and natural imagery.',
    data: 'Information-dense design optimized for dashboards and analytics. Use clean charts, organized data, and functional layouts.',
    illustrated: 'Hand-drawn, custom illustration-driven design. Use organic shapes, artistic elements, and creative visual storytelling.'
  }

  return themeMap[theme] || themeMap.minimal
}