export type ProviderType = 'claude' | 'gemini' | 'groq'

export interface ApiValidation {
  isValid: boolean
  message: string
}

export interface TestConnectionResult {
  success: boolean
  message: string
}

export interface AIProvider {
  name: string
  description: string
  placeholder: string
  getKeyUrl: string
  pricing?: string
  validateApiKey: (key: string) => ApiValidation
  testConnection: (key: string) => Promise<TestConnectionResult>
  generateContent: (prompt: string, apiKey: string) => Promise<string>
}

export const aiProviders: Record<ProviderType, AIProvider> = {
  claude: {
    name: 'Claude',
    description: 'Anthropic Claude API - Advanced AI assistant with excellent reasoning',
    placeholder: 'sk-ant-api03-...',
    getKeyUrl: 'https://console.anthropic.com/',
    pricing: 'Pay per use',
    validateApiKey: (key: string): ApiValidation => {
      if (!key) {
        return { isValid: false, message: 'API key is required' }
      }
      if (!key.startsWith('sk-ant-api03-')) {
        return { isValid: false, message: 'Claude API key must start with sk-ant-api03-' }
      }
      if (key.length < 50) {
        return { isValid: false, message: 'Claude API key appears to be incomplete' }
      }
      return { isValid: true, message: 'API key format is valid' }
    },
    testConnection: async (key: string): Promise<TestConnectionResult> => {
      try {
        const response = await fetch('https://api.anthropic.com/v1/messages', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-api-key': key,
            'anthropic-version': '2023-06-01'
          },
          body: JSON.stringify({
            model: 'claude-3-haiku-20240307',
            max_tokens: 10,
            messages: [{ role: 'user', content: 'Test' }]
          })
        })

        if (response.ok) {
          return { success: true, message: 'Successfully connected to Claude API' }
        } else {
          const error = await response.json()
          return { success: false, message: error.error?.message || 'Invalid API key' }
        }
      } catch {
        return { success: false, message: 'Network error or invalid API key' }
      }
    },
    generateContent: async (prompt: string, apiKey: string): Promise<string> => {
      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': apiKey,
          'anthropic-version': '2023-06-01'
        },
        body: JSON.stringify({
          model: 'claude-3-sonnet-20240229',
          max_tokens: 4000,
          messages: [{ role: 'user', content: prompt }]
        })
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error?.message || 'Failed to generate content')
      }

      const data = await response.json()
      return data.content[0].text
    }
  },
  gemini: {
    name: 'Gemini',
    description: 'Google Gemini Pro - Fast and powerful AI with excellent multimodal capabilities',
    placeholder: 'Enter your Gemini API key...',
    getKeyUrl: 'https://makersuite.google.com/app/apikey',
    pricing: 'Free tier available',
    validateApiKey: (key: string): ApiValidation => {
      if (!key) {
        return { isValid: false, message: 'API key is required' }
      }
      if (key.length < 20) {
        return { isValid: false, message: 'Gemini API key appears to be too short' }
      }
      return { isValid: true, message: 'API key format is valid' }
    },
    testConnection: async (key: string): Promise<TestConnectionResult> => {
      try {
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${key}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            contents: [{ parts: [{ text: 'Test' }] }],
            generationConfig: { maxOutputTokens: 10 }
          })
        })

        if (response.ok) {
          return { success: true, message: 'Successfully connected to Gemini API' }
        } else {
          const error = await response.json()
          return { success: false, message: error.error?.message || 'Invalid API key' }
        }
      } catch {
        return { success: false, message: 'Network error or invalid API key' }
      }
    },
    generateContent: async (prompt: string, apiKey: string): Promise<string> => {
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            maxOutputTokens: 4000,
            temperature: 0.7
          }
        })
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error?.message || 'Failed to generate content')
      }

      const data = await response.json()
      return data.candidates[0].content.parts[0].text
    }
  },
  groq: {
    name: 'Groq',
    description: 'Groq Cloud - Ultra-fast inference with Llama and Mixtral models',
    placeholder: 'gsk_...',
    getKeyUrl: 'https://console.groq.com/keys',
    pricing: 'Free tier available',
    validateApiKey: (key: string): ApiValidation => {
      if (!key) {
        return { isValid: false, message: 'API key is required' }
      }
      if (!key.startsWith('gsk_')) {
        return { isValid: false, message: 'Groq API key must start with gsk_' }
      }
      if (key.length < 30) {
        return { isValid: false, message: 'Groq API key appears to be incomplete' }
      }
      return { isValid: true, message: 'API key format is valid' }
    },
    testConnection: async (key: string): Promise<TestConnectionResult> => {
      try {
        const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${key}`
          },
          body: JSON.stringify({
            model: 'llama3-8b-8192',
            messages: [{ role: 'user', content: 'Test' }],
            max_tokens: 10
          })
        })

        if (response.ok) {
          return { success: true, message: 'Successfully connected to Groq API' }
        } else {
          const error = await response.json()
          return { success: false, message: error.error?.message || 'Invalid API key' }
        }
      } catch {
        return { success: false, message: 'Network error or invalid API key' }
      }
    },
    generateContent: async (prompt: string, apiKey: string): Promise<string> => {
      const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model: 'llama3-70b-8192',
          messages: [{ role: 'user', content: prompt }],
          max_tokens: 4000,
          temperature: 0.7
        })
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error?.message || 'Failed to generate content')
      }

      const data = await response.json()
      return data.choices[0].message.content
    }
  }
}