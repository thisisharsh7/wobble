// Utility to extract HTML content from AI responses
export function extractHtmlFromResponse(response: string): string {
  // Remove markdown code blocks
  let cleaned = response.trim()
  
  // Remove ```html or ```jsx markers
  cleaned = cleaned.replace(/^```(?:html|jsx|javascript|tsx|ts)?\n?/i, '')
  cleaned = cleaned.replace(/\n?```$/i, '')
  
  // Remove any remaining markdown formatting
  cleaned = cleaned.replace(/^```/gm, '')
  cleaned = cleaned.replace(/```$/gm, '')
  
  // Remove explanatory text before HTML (common AI behavior)
  const htmlStart = cleaned.search(/<(?:!DOCTYPE html|html|HTML)/i)
  if (htmlStart > 0) {
    cleaned = cleaned.substring(htmlStart)
  }
  
  // Remove explanatory text after HTML
  const htmlEnd = cleaned.lastIndexOf('</html>')
  if (htmlEnd > -1) {
    cleaned = cleaned.substring(0, htmlEnd + 7)
  }
  
  // If it's React/JSX, look for component structure
  if (!cleaned.includes('<!DOCTYPE html') && !cleaned.includes('<html')) {
    // Try to find React component structure
    const componentStart = cleaned.search(/(?:export\s+default\s+function|function\s+\w+|const\s+\w+\s*=|<div|<>)/i)
    if (componentStart > 0) {
      cleaned = cleaned.substring(componentStart)
    }
  }
  
  return cleaned.trim()
}

// Validate if the extracted content looks like valid HTML/JSX
export function isValidHtml(content: string): boolean {
  // Basic validation for HTML structure
  if (content.includes('<!DOCTYPE html') || content.includes('<html')) {
    return content.includes('</html>')
  }
  
  // Basic validation for JSX component
  if (content.includes('export') || content.includes('function') || content.includes('const')) {
    return content.includes('<') && content.includes('>')
  }
  
  // Basic validation for JSX fragment
  return content.includes('<') && content.includes('>')
}