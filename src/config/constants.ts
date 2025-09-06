export const THEMES = [
  { id: 'minimal', name: 'Minimal', description: 'Clean, content-focused design (Dieter Rams principles)' },
  { id: 'brutalist', name: 'Brutalist', description: 'Raw, honest design (Brutalist architecture inspired)' },
  { id: 'playful', name: 'Playful', description: 'Joyful, approachable design with organic shapes' },
  { id: 'corporate', name: 'Corporate', description: 'Traditional, trustworthy business design' },
  { id: 'morphism', name: 'Morphism', description: 'Soft, tactile design (neumorphism + glassmorphism)' },
  { id: 'animated', name: 'Animated', description: 'Motion-first design where animation drives experience' },
  { id: 'terminal', name: 'Terminal', description: 'Monospace, CLI-inspired aesthetic for developers' },
  { id: 'aesthetic', name: 'Aesthetic', description: 'Retro-futuristic Y2K and vaporwave styling' },
  { id: 'dark', name: 'Dark', description: 'Modern dark theme optimized for reduced eye strain' },
  { id: 'vibrant', name: 'Vibrant', description: 'Colorful, dopamine-rich design that energizes users' },
  { id: 'sustainable', name: 'Sustainable', description: 'Nature-inspired design for eco-conscious brands' },
  { id: 'data', name: 'Data', description: 'Information-dense design for dashboards and analytics' },
  { id: 'illustrated', name: 'Illustrated', description: 'Hand-drawn, custom illustration-driven design' }
]

export const SECTIONS = [
  { id: 'hero', name: 'Hero', description: 'Main headline and call-to-action' },
  { id: 'features', name: 'Features', description: 'Product features and benefits' },
  { id: 'pricing', name: 'Pricing', description: 'Pricing plans and options' },
  { id: 'testimonials', name: 'Testimonials', description: 'Customer reviews and social proof' },
  { id: 'stats', name: 'Stats', description: 'Key statistics and metrics' },
  { id: 'faq', name: 'FAQ', description: 'Frequently asked questions' },
  { id: 'footer', name: 'Footer', description: 'Contact info and links' },
  { id: 'about', name: 'About', description: 'Company or product information' },
  { id: 'contact', name: 'Contact', description: 'Contact form and details' }
]

export const PROMPT_TEMPLATES = [
  {
    id: 'landing_prompt',
    name: 'Landing Page Generator',
    description: 'Complete landing page with theme system',
    category: 'Generation'
  },
  {
    id: 'implementation_prompt', 
    name: 'Implementation Ready',
    description: 'Production-ready implementation from research',
    category: 'Generation'
  },
  {
    id: 'regeneration_prompt',
    name: 'Section Regeneration',
    description: 'Update specific sections while preserving design',
    category: 'Editing'
  },
  {
    id: 'editgen_prompt',
    name: 'Content Editing',
    description: 'Make targeted edits while preserving theme',
    category: 'Editing'
  },
  {
    id: 'deep_product_understanding_prompt',
    name: 'Product Analysis',
    description: 'Strategic product analysis for UX research',
    category: 'Research'
  },
  {
    id: 'ux_analysis_prompt',
    name: 'UX Competitive Analysis',
    description: 'Analyze competitor screenshots for UX patterns',
    category: 'Research'
  },
  {
    id: 'empathize_prompt',
    name: 'User Empathy Mapping',
    description: 'Generate user personas and empathy maps',
    category: 'Research'
  },
  {
    id: 'design_system_prompt',
    name: 'Design System',
    description: 'Create comprehensive design system with theme',
    category: 'Design'
  }
]