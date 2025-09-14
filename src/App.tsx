import { useState, useRef, useEffect } from 'react'
import { Palette, Send, Loader2, Download, Upload, Sliders, Globe, Sparkles, ChevronLeft, Check } from 'lucide-react'
import { ApiKeyManager, type ApiKeyManagerRef } from './components/ApiKeyManager'
import { aiProviders, type ProviderType } from './services/aiProviders'
import { generatePromptById } from './services/promptGenerator'
import { THEMES } from './config/constants'
import { extractHtmlFromResponse } from './utils/htmlExtractor'

interface ChatMessage {
  id: string
  role: 'user' | 'assistant' | 'system'
  content: string
  timestamp: Date
}

function App() {
  const [apiKey, setApiKey] = useState('')
  const [provider, setProvider] = useState<ProviderType>('claude')
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      role: 'system',
      content: 'Welcome to Wobble! I can help you generate professional landing pages. Tell me about your product or service to get started.',
      timestamp: new Date()
    }
  ])
  const [inputMessage, setInputMessage] = useState('')
  const [isGenerating, setIsGenerating] = useState(false)
  const [generatedOutput, setGeneratedOutput] = useState('')
  const [mobileActivePanel, setMobileActivePanel] = useState<'chat' | 'preview'>('chat')

  // Enhanced UI state
  const [showAdvanced, setShowAdvanced] = useState(false)
  const [showThemeDialog, setShowThemeDialog] = useState(false)
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([])
  const settingsRef = useRef<HTMLDivElement>(null)
  const apiKeyManagerRef = useRef<ApiKeyManagerRef>(null)

  // Panel resizing state
  const [chatWidth, setChatWidth] = useState(40) // Percentage
  const [isResizing, setIsResizing] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  // Configuration state
  const [configuration, setConfiguration] = useState({
    productDescription: '',
    theme: 'minimal',
    sections: ['hero', 'features', 'pricing', 'footer'],
    framework: 'html' as const,
    includeForms: false,
    noDesignThinking: false,
    enableImageAnalysis: true,
    isMultipage: false,
    referenceUrls: [] as string[]
  })

  // Close settings when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (settingsRef.current && !settingsRef.current.contains(event.target as Node)) {
        setShowAdvanced(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  // Panel resizing handlers
  const handleMouseDown = () => {
    setIsResizing(true)
  }

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isResizing || !containerRef.current) return

      const containerRect = containerRef.current.getBoundingClientRect()
      const newWidth = ((e.clientX - containerRect.left) / containerRect.width) * 100

      // Constrain between 20% and 80%
      const constrainedWidth = Math.min(Math.max(newWidth, 35), 80)
      setChatWidth(constrainedWidth)
    }

    const handleMouseUp = () => {
      setIsResizing(false)
    }

    if (isResizing) {
      document.addEventListener('mousemove', handleMouseMove)
      document.addEventListener('mouseup', handleMouseUp)
      document.body.style.cursor = 'col-resize'
      document.body.style.userSelect = 'none'
    }

    return () => {
      document.removeEventListener('mousemove', handleMouseMove)
      document.removeEventListener('mouseup', handleMouseUp)
      document.body.style.cursor = ''
      document.body.style.userSelect = ''
    }
  }, [isResizing])

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || [])
    setUploadedFiles(files)
    if (files.length > 0) {
      setInputMessage(`📎 ${files[0].name} uploaded - ready to generate!`)
    }
  }

  const removeFile = (index: number) => {
    setUploadedFiles(prev => prev.filter((_, i) => i !== index))
    if (uploadedFiles.length === 1) {
      setInputMessage('')
    }
  }

  const addMessage = (role: 'user' | 'assistant' | 'system', content: string) => {
    const newMessage: ChatMessage = {
      id: Date.now().toString(),
      role,
      content,
      timestamp: new Date()
    }
    setMessages(prev => [...prev, newMessage])
  }

  const handleSendMessage = async () => {
    if (!inputMessage.trim() || isGenerating) return

    const userMessage = inputMessage.trim()
    setInputMessage('')
    addMessage('user', userMessage)

    // Check if API key is configured first
    if (!apiKey) {
      addMessage('system', 'Please connect your API key to generate landing pages. Click the "Connect Now" button above or the API setup button in the header.')
      return
    }

    // Natural language generation detection
    const generationKeywords = [
      'generate', 'create', 'build', 'make', 'design', 'develop', 'code',
      'landing page', 'website', 'page', 'site', 'app', 'application'
    ]

    const shouldGenerate = generationKeywords.some(keyword =>
      userMessage.toLowerCase().includes(keyword)
    ) || uploadedFiles.length > 0 || !configuration.productDescription

    if (shouldGenerate) {
      // Set product description if not already set
      if (!configuration.productDescription || userMessage.length > 10) {
        setConfiguration(prev => ({ ...prev, productDescription: userMessage }))
      }

      addMessage('assistant', `Perfect! I'll create a professional landing page for you. Let me get started...`)
      await generateContent(userMessage)
    } else if (userMessage.toLowerCase().includes('theme')) {
      // Handle theme changes
      const lowerMessage = userMessage.toLowerCase()
      const themeMatch = THEMES.find(t =>
        lowerMessage.includes(t.id) ||
        lowerMessage.includes(t.name.toLowerCase())
      )
      if (themeMatch) {
        setConfiguration(prev => ({ ...prev, theme: themeMatch.id }))
        addMessage('assistant', `Great! I've changed the theme to ${themeMatch.name}. Would you like me to regenerate with this new theme?`)
      } else {
        const themeList = THEMES.map(t => `${t.name} (${t.id})`).join(', ')
        addMessage('assistant', `Available themes: ${themeList}. Just say "use brutalist theme" or similar.`)
      }
    } else if (userMessage.toLowerCase().includes('framework')) {
      if (userMessage.toLowerCase().includes('react')) {
        // HTML-only framework, no change needed
        addMessage('assistant', 'Switched to React framework. Next generation will be in JSX.')
      } else if (userMessage.toLowerCase().includes('html')) {
        setConfiguration(prev => ({ ...prev, framework: 'html' }))
        addMessage('assistant', 'Switched to HTML framework. Next generation will be in HTML.')
      }
    } else {
      // Handle general conversation and settings
      addMessage('assistant', `I understand. You can describe your product or service, and I'll automatically create a landing page for you. Just tell me what you want to build!`)

      // If it seems like a product description, save it
      if (userMessage.length > 15) {
        setConfiguration(prev => ({ ...prev, productDescription: userMessage }))
      }
    }
  }

  const generateContent = async (description?: string) => {
    if (!apiKey) {
      addMessage('system', 'API key is required for generation.')
      return
    }

    const config = description
      ? { ...configuration, productDescription: description }
      : configuration

    if (!config.productDescription.trim()) {
      addMessage('system', 'Please provide a product description first.')
      return
    }

    setIsGenerating(true)
    addMessage('assistant', `Generating your landing page with ${aiProviders[provider].name}...`)

    try {
      const prompt = generatePromptById('landing_prompt', config)
      const rawOutput = await aiProviders[provider].generateContent(prompt, apiKey)
      const cleanedOutput = extractHtmlFromResponse(rawOutput)
      setGeneratedOutput(cleanedOutput)
      addMessage('assistant', '🎉 Your landing page has been generated! Check it out in the preview panel.')
    } catch (error) {
      console.error('Generation failed:', error)
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred'
      addMessage('system', `Generation failed: ${errorMessage}`)
    } finally {
      setIsGenerating(false)
    }
  }

  const handleDownload = () => {
    if (!generatedOutput) return

    const blob = new Blob([generatedOutput], { type: 'text/html' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `landing-page-${configuration.theme}.html`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage()
    }
  }

  return (
    <div className="h-screen flex flex-col overflow-hidden bg-gray-50">
      <div className="mx-auto w-full h-full flex flex-col overflow-hidden">
        {/* Header with API Setup */}
        <header className="relative bg-white border-b border-gray-100">
          <div className="flex items-center justify-between px-4 py-0.2">
            <div className="flex items-center space-x-1 justify-center">
              <Palette className="h-10 w-10 lg:h-12 lg:w-12 2xl:h-14 2xl:w-14" style={{ color: 'var(--primary)' }} />
              <div>
                <h1 className="text-lg lg:text-lg 2xl:text-2xl font-semibold text-gray-900">Wobble</h1>
                <p className="text-sm lg:text-xs 2xl:text-lg text-gray-500 leading-none mt-[-14px] ml-[-8px]">AI Generator</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              {/* Status Indicators */}
              {apiKey && configuration.productDescription && (
                <div className="hidden sm:flex items-center space-x-1.5 text-xs lg:text-sm 2xl:text-lg  text-green-600">
                  <div className="w-1.5 h-1.5 bg-green-500 rounded-full"></div>
                  <span>Ready to Generate</span>
                </div>
              )}
              <div className={`flex items-center space-x-1.5 text-xs lg:text-sm  2xl:text-lg  ${apiKey ? 'text-green-600' : 'text-orange-600'
                }`}>
                <div className={`w-1.5 h-1.5 2xl:w-2 2xl:h-2 rounded-full ${apiKey ? 'bg-green-500' : 'bg-orange-400'
                  }`}></div>
                <span className="hidden sm:inline">{apiKey ? 'API Connected' : 'Setup Required'}</span>
              </div>
              <ApiKeyManager
                ref={apiKeyManagerRef}
                apiKey={apiKey}
                setApiKey={setApiKey}
                provider={provider}
                setProvider={setProvider}
              />
            </div>
          </div>
          {/* API Setup Banner */}
          {!apiKey && (
            <div className="bg-orange-50 border-b border-orange-100 px-4 py-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2 justify-center">
                  <div className="flex items-center justify-center w-4 h-4 lg:w-5 lg:h-5 2xl:h-8 2xl:w-8 bg-orange-100 rounded-full">
                    <span className="text-orange-600 text-xs font-bold">!</span>
                  </div>
                  <div>
                    <p className="text-xs 2xl:text-lg font-medium text-orange-800">Connect your API key to start generating landing pages</p>
                    <p className="text-xs 2xl:text-lg text-orange-600 mt-[-11px] 2xl:mt-[-20px]">Choose from Gemini, Claude, or Groq providers</p>
                  </div>
                </div>
                <button
                  onClick={() => {
                    apiKeyManagerRef.current?.openModal();
                  }}
                  className="px-2.5 py-1 text-xs lg:text-sm 2xl:text-lg cursor-pointer font-medium text-orange-700 bg-orange-100 hover:bg-orange-200 rounded-md transition-colors"
                >
                  Connect Now
                </button>
              </div>
            </div>
          )}
          {/* Mobile Toggle Button - Absolute positioned at center bottom of header */}
          {/* <div className="fixed top-[10%] right-0 md:hidden z-10">
            <button
              onClick={() => setMobileActivePanel(mobileActivePanel === 'chat' ? 'preview' : 'chat')}
              className="px-4 py-2 border-none rounded-l-full text-xs font-medium transition-all text-white shadow-lg"
              style={{ backgroundColor: 'var(--primary)' }}
            >
              <span>{mobileActivePanel === 'chat' ? 'Preview' : 'Chat'}</span>
            </button>
          </div> */}
        </header>

        {/* Main Content */}
        <div className="flex-1 flex min-h-0" ref={containerRef}>
          {/* Chat Panel */}
          <div
            className={`flex flex-col bg h-full border-r border-gray-200 relative ${mobileActivePanel === 'chat' ? 'block' : 'hidden'
              } md:flex`}
            style={{ width: `${chatWidth}%` }}
            data-mobile-width="100%"
          >

            {/* Messages */}
            <div className="flex-1 h-full overflow-y-auto p-4 md:p-6 space-y-4 min-h-0">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[80%] rounded-lg px-4 py-3 shadow-sm flex items-start space-x-3 ${message.role === 'user'
                      ? 'text-white'
                      : message.role === 'system'
                        ? 'bg-gray-50 text-gray-700 border border-gray-200'
                        : 'bg-white text-gray-800 border border-gray-200'
                      }`}
                    style={message.role === 'user' ? {
                      backgroundColor: 'var(--primary)'
                    } : {}}
                  >
                    {message.role === 'system' && (
                      <div className="flex-shrink-0 mt-0.5">
                        <div className="w-6 h-6 2xl:w-8 2xl:h-8 bg-blue-100 rounded-full flex items-center justify-center">
                          <Sparkles className="w-3 h-3 2xl:w-4 2xl:h-4 text-blue-600" />
                        </div>
                      </div>
                    )}
                    {message.role === 'assistant' && (
                      <div className="flex-shrink-0 mt-0.5">
                        <div className="w-6 h-6 2xl:w-8 2xl:h-8 bg-gray-100 rounded-full flex items-center justify-center">
                          <Palette className="w-3 h-3 2xl:w-4 2xl:h-4 text-gray-600" />
                        </div>
                      </div>
                    )}
                    <div className="flex-1">
                      <p className="text-sm lg:text-base 2xl:text-2xl">{message.content}</p>
                      <p className="text-xs lg:text-sm 2xl:text-lg opacity-60 mt-1">
                        {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
              {isGenerating && (
                <div className="flex justify-start">
                  <div className="bg-white text-gray-800 rounded-lg px-4 py-3 flex items-center space-x-3 border border-gray-200 shadow-sm">
                    <div className="flex-shrink-0">
                      <div className="w-6 h-6 bg-gray-100 rounded-full flex items-center justify-center">
                        <Loader2 className="w-3 h-3 2xl:w-4 2xl:h-4 animate-spin" style={{ color: 'var(--primary)' }} />
                      </div>
                    </div>
                    <div>
                      <span className="text-sm lg:text-base 2xl:text-xl font-medium">Generating your landing page...</span>
                      <div className="text-xs lg:text-sm 2xl:text-lg text-gray-500 mt-0.5">This usually takes 10-15 seconds</div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Chat Input - Fixed at bottom */}
            <div className="p-4 md:p-6 bg-gray-50 border-t border-gray-100">
              <form onSubmit={(e) => { e.preventDefault(); handleSendMessage(); }}>
                {/* Main Input Container */}
                <div className="bg-white rounded-lg border border-gray-200 p-4 focus-within:ring-2 focus-within:ring-pink-500 focus-within:border-transparent transition-all shadow-sm hover:shadow-md mb-4">
                  {/* File Chips */}
                  {uploadedFiles.length > 0 && (
                    <div className="flex flex-wrap gap-2 mb-3 pb-3 border-b border-gray-200">
                      {uploadedFiles.map((file, index) => (
                        <div
                          key={index}
                          className="inline-flex items-center gap-2 text-xs font-medium px-3 py-1.5 rounded-full border"
                          style={{
                            backgroundColor: 'var(--primary-light)',
                            color: 'var(--primary)',
                            borderColor: 'rgba(236, 72, 153, 0.2)'
                          }}
                        >
                          <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M3 4a1 1 0 011-1h3.586a1 1 0 01.707.293l1.414 1.414a1 1 0 00.707.293H16a1 1 0 011 1v8a1 1 0 01-1 1H4a1 1 0 01-1-1V4zm2 1v9h10V6h-3.586a1 1 0 01-.707-.293L9.293 4H5z" clipRule="evenodd" />
                          </svg>
                          <span className="truncate max-w-32">{file.name}</span>
                          <button
                            onClick={() => removeFile(index)}
                            className="rounded-full p-0.5 cursor-pointer rounded-full transition-all"
                            style={{
                              color: 'rgba(236, 72, 153, 0.6)'
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.color = 'rgba(236, 72, 153, 0.8)'
                              e.currentTarget.style.backgroundColor = 'rgba(236, 72, 153, 0.1)'
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.color = 'rgba(236, 72, 153, 0.6)'
                              e.currentTarget.style.backgroundColor = 'transparent'
                            }}
                            title="Remove file"
                          >
                            <svg className="w-3 h-3 2xl:h-6 2xl:w-6" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                            </svg>
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Text Input */}
                  <textarea
                    placeholder={uploadedFiles.length > 0 ? "File uploaded - ready to generate!" : "Tell me about your project idea..."}
                    value={inputMessage}
                    onChange={(e) => setInputMessage(e.target.value)}
                    onKeyDown={handleKeyPress}
                    rows={3}
                    disabled={uploadedFiles.length > 0}
                    className="w-full bg-transparent text-sm lg:text-base 2xl:text-xl resize-none outline-none border-none focus:outline-none focus:border-none placeholder:text-gray-500 leading-relaxed disabled:opacity-60 disabled:cursor-not-allowed text-gray-900"
                    style={{
                      minHeight: '50px',
                      maxHeight: '120px',
                      height: inputMessage.length > 50 ? 'auto' : '50px'
                    }}
                  />

                  {/* Controls Container */}
                  <div className="flex items-center justify-between pt-3 border-t border-gray-100 mt-3">
                    {/* Left Side - Settings and Upload */}
                    <div className="flex items-center space-x-1">
                      {/* File Upload Button */}
                      <div className="relative">
                        <input
                          type="file"
                          accept=".txt,.md,.pdf,.doc,.docx,text/*,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                          onChange={handleFileUpload}
                          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                          title={uploadedFiles.length > 0 ? "Remove existing file to upload new one" : "Upload document file"}
                          disabled={uploadedFiles.length > 0}
                        />
                        <button
                          type="button"
                          disabled={uploadedFiles.length > 0}
                          className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 bg-transparent border-none  rounded-lg transition-all disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-transparent"
                          title={uploadedFiles.length > 0 ? "Remove existing file to upload new one" : "Upload document file"}
                        >
                          <Upload className="w-5 h-5 2xl:h-8 2xl:w-8" />
                        </button>
                      </div>

                      {/* Settings Button */}
                      <div className="relative" ref={settingsRef}>
                        <button
                          type="button"
                          onClick={() => setShowAdvanced(!showAdvanced)}
                          className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 bg-transparent border-none rounded-lg transition-all"
                          title="Settings"
                        >
                          <Sliders className="w-5 h-5 2xl:h-8 2xl:w-8" strokeWidth={3} />
                        </button>

                        {/* Settings Menu */}
                        {showAdvanced && (
                          <div className="absolute bottom-full left-0 mb-2 bg-white border border-gray-200 rounded-lg shadow-lg p-1.5 w-80 z-50">
                            {!showThemeDialog ? (
                              <div className="space-y-1">
                                {/* Theme Selection */}
                                <button
                                  onClick={() => setShowThemeDialog(true)}
                                  className="flex items-center justify-between px-3 py-2 w-full text-gray-500 hover:text-gray-700 hover:bg-gray-100 bg-transparent border-none rounded-lg transition-all"
                                >
                                  <div className="flex items-center space-x-3">
                                    <Palette className="w-4 h-4 text-gray-500" />
                                    <span className="text-xs text-gray-800">Theme</span>
                                  </div>
                                  <span className="text-xs text-gray-600">{THEMES.find(t => t.id === configuration.theme)?.name}</span>
                                </button>

                                {/* Framework Selection */}
                                <div className="flex items-center justify-between px-3 py-2 hover:bg-gray-100 rounded-lg">
                                  <div className="flex items-center space-x-3">
                                    <Globe className="w-4 h-4 text-gray-500" />
                                    <span className="text-xs text-gray-800">Framework</span>
                                  </div>
                                  <span className="text-xs text-gray-600">{configuration.framework.toUpperCase()}</span>
                                </div>
                              </div>
                            ) : (
                              <div>
                                {/* Theme Selection Header */}
                                <div className="flex items-center px-3 py-2 border-b border-gray-200 mb-1">
                                  <button
                                    onClick={() => setShowThemeDialog(false)}
                                    className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 bg-transparent border-none rounded-lg transition-all"
                                  >
                                    <ChevronLeft className="w-3 h-3" />
                                  </button>
                                  <span className="text-xs font-medium text-gray-800">Choose theme</span>
                                </div>

                                {/* Theme List */}
                                <div className="max-h-60 overflow-y-auto space-y-1">
                                  {THEMES.map((theme) => (
                                    <button
                                      key={theme.id}
                                      onClick={() => {
                                        setConfiguration(prev => ({ ...prev, theme: theme.id }))
                                        setShowThemeDialog(false)
                                      }}
                                      className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 bg-transparent border-none rounded-lg transition-all group"
                                    >
                                      <div className="flex-1 text-left">
                                        <div className="flex items-center space-x-3">
                                          <Palette className="w-3 h-3 text-gray-500" />
                                          <div>
                                            <div className="text-xs font-medium text-gray-900">{theme.name}</div>
                                            <div className="text-xs text-gray-500 mt-0.5">{theme.description}</div>
                                          </div>
                                        </div>
                                      </div>
                                      {configuration.theme === theme.id && (
                                        <Check className="w-3 h-3 text-green-600" />
                                      )}
                                    </button>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Right Side - Send and Preview Buttons */}
                    <div className="flex items-center space-x-2">
                      <button
                        type="submit"
                        disabled={(uploadedFiles.length === 0 && !inputMessage.trim()) || isGenerating}
                        className="p-2 text-white rounded-lg disabled:opacity-50 bg-transparent border-none  disabled:cursor-not-allowed transition-all shadow-md hover:shadow-lg  active:scale-95"
                        style={{
                          backgroundColor: 'var(--primary)',
                          boxShadow: '0 4px 6px -1px var(--primary-shadow), 0 2px 4px -1px var(--primary-shadow)'
                        }}
                        onMouseEnter={(e) => {
                          if (!e.currentTarget.disabled) {
                            e.currentTarget.style.backgroundColor = 'var(--primary-hover)'
                            e.currentTarget.style.boxShadow = '0 8px 25px -5px var(--primary-shadow), 0 10px 10px -5px var(--primary-shadow)'
                          }
                        }}
                        onMouseLeave={(e) => {
                          if (!e.currentTarget.disabled) {
                            e.currentTarget.style.backgroundColor = 'var(--primary)'
                            e.currentTarget.style.boxShadow = '0 4px 6px -1px var(--primary-shadow), 0 2px 4px -1px var(--primary-shadow)'
                          }
                        }}
                        title={isGenerating ? "Generating..." : uploadedFiles.length > 0 ? "Generate from uploaded file" : "Send Message"}
                      >
                        {isGenerating ? (
                          <Loader2 className="w-5 h-5  2xl:h-8 2xl:w-8 animate-spin" strokeWidth={3} />
                        ) : (
                          <Send className="w-5 h-5  2xl:h-8 2xl:w-8" strokeWidth={3} />
                        )}
                      </button>

                      {/* Preview Button - only show if there's content to preview */}
                      {(configuration.productDescription || inputMessage.trim()) && (
                        <button
                          type="button"
                          onClick={() => setMobileActivePanel('preview')}
                          className="flex md:hidden bg-transparent border border-gray-300 hover:border-gray-400 text-gray-700 hover:text-gray-900 rounded-lg px-3 py-1.5 text-xs lg:text-sm 2xl:text-lg font-medium transition-all items-center space-x-1"
                        >
                          <Globe className="w-6 h-6" strokeWidth={2} />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </form>

              {/* Quick Start Samples Below Input */}
              {!configuration.productDescription && messages.length === 1 && (
                <div className="mt-3">
                  <p className="text-xs lg:text-sm 2xl:text-xl font-medium text-gray-600 mb-2 text-center">Quick Start</p>
                  <div className="flex flex-wrap justify-center gap-2">
                    {[
                      { text: "AI travel planner", icon: "✈️" },
                      { text: "Plant care app", icon: "🌱" },
                      { text: "Recipe platform", icon: "👨‍🍳" },
                      { text: "Fitness coaching", icon: "💪" },
                      { text: "Travel discovery startup", icon: "⭐" }
                    ].map((suggestion, index) => (
                      <button
                        key={index}
                        onClick={() => setInputMessage(index === 4 ? "My First Startup - A revolutionary app that helps people discover local hidden gems and plan amazing experiences" : suggestion.text)}
                        className="px-3 py-1.5 text-xs lg:text-sm 2xl:text-xl bg-white border border-gray-200 rounded-full hover:border-gray-300 hover:shadow-sm transition-all text-gray-700 font-medium flex items-center space-x-1"
                      >
                        <span>{suggestion.icon}</span>
                        <span>{suggestion.text}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Resize Handle - Hidden on mobile */}
          <div
            className={`hidden md:block w-[2px] bg-gray-200 hover:bg-blue-400 cursor-col-resize transition-colors duration-200 relative group z-1 ${isResizing ? 'bg-blue-500' : ''}`}
            onMouseDown={handleMouseDown}
          >
            <div className="absolute inset-y-0 -left-1 -right-1"></div>
            {/* Resize handle visual indicator */}
            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-3 h-8 bg-gray-400 group-hover:bg-blue-500 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center">
              <div className="w-0.5 h-4 bg-white rounded-full"></div>
            </div>
            {/* Visual feedback when squeezed */}
            {(100 - chatWidth) <= 28 && (
              <div
                className="absolute right-2 top-1/2 transform -translate-y-1/2 z-10 bg-white shadow-lg rounded-full p-2 border border-gray-200 cursor-pointer hover:shadow-xl transition-shadow"
                onClick={() => setChatWidth(40)}
              >
                <div className="w-1 h-8 bg-gradient-to-b from-pink-400 to-pink-600 rounded-full animate-pulse"></div>
              </div>
            )}

          </div>



          {/* Preview Panel */}
          <div
            className={`flex flex-col h-full bg-white relative ${mobileActivePanel === 'preview' ? 'block' : 'hidden'
              } md:block`}
            style={{ width: `${100 - chatWidth}%` }}
            data-mobile-width="100%"
          >
            {/* Mobile Back to Chat Button */}
            {mobileActivePanel === 'preview' && (
              <div className="flex-shrink-0 px-4 py-2 md:hidden">
                <button
                  onClick={() => setMobileActivePanel('chat')}
                  className="px-3 py-1.5 text-xs font-medium border bg-white rounded-lg hover:shadow-sm transition-all"
                  style={{ borderColor: 'var(--primary)', color: 'var(--primary)' }}
                >
                  <span>← Back to Chat</span>
                </button>
              </div>
            )}

            {/* Preview Header */}
            {generatedOutput && (
              <div className="flex-shrink-0 px-4 py-3 border-b border-gray-200">
                <div className="flex items-center justify-center">
                  <button
                    onClick={handleDownload}
                    className="flex items-center space-x-1.5 px-3 py-1.5 bg-green-600 hover:bg-green-700 text-white rounded-md text-xs lg:text-sm font-medium transition-colors"
                  >
                    <Download className="h-3 w-3" />
                    <span>Download</span>
                  </button>
                </div>
              </div>
            )}
            {/* Preview Content */}
            <div className="flex-1 min-h-0 h-full">
              {!generatedOutput ? (
                <div className="h-full flex items-center justify-center p-4 overflow-auto">
                  <div className="w-full">
                    <div className="text-center max-w-xl mx-auto">
                      {/* Live Preview Mockup */}
                      <div className="mb-8">
                        <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-6 transition-all duration-500">
                          {/* Header skeleton */}
                          <div className="flex items-center justify-between mb-4">
                            <div className="w-20 h-6 bg-gray-200 rounded animate-pulse"></div>
                            <div className="w-16 h-6 bg-gray-200 rounded animate-pulse"></div>
                          </div>
                          {/* Hero section with dynamic content */}
                          <div className="text-center mb-6">
                            {configuration.productDescription ? (
                              <>
                                <h3 className="text-lg lg:text-xl 2xl:text-2xl font-bold text-gray-800 mb-2">
                                  {configuration.productDescription.length > 30
                                    ? configuration.productDescription.substring(0, 30) + '...'
                                    : configuration.productDescription}
                                </h3>
                                <p className="text-sm lg:text-base 2xl:text-xl text-gray-600 mb-3">Professional Landing Page</p>
                              </>
                            ) : (
                              <>
                                <div className="w-32 h-8 bg-gray-300 rounded mx-auto mb-2 animate-pulse"></div>
                                <div className="w-32 lg:w-40 h-4 bg-gray-200 rounded mx-auto mb-3 animate-pulse"></div>
                                <div className="w-24 h-8 rounded mx-auto animate-pulse" style={{ backgroundColor: 'var(--primary-light)' }}></div>
                              </>
                            )}
                          </div>
                          {/* Features skeleton */}
                          <div className="grid grid-cols-2 gap-3 mb-4">
                            <div className="h-12 bg-gray-100 2xl:h-16 rounded animate-pulse"></div>
                            <div className="h-12 bg-gray-100 2xl:h-16 rounded animate-pulse"></div>
                          </div>
                          {/* Footer skeleton */}
                          <div className="w-full h-3 2xl:h-4 bg-gray-100 rounded animate-pulse"></div>
                        </div>
                        <p className="text-xs 2xl:text-xl text-gray-400 mt-2">
                          {configuration.productDescription
                            ? 'Preview of your landing page structure'
                            : 'Example landing page structure'
                          }
                        </p>
                      </div>

                      {!apiKey ? (
                        <>
                          <h3 className="text-xl lg:text-2xl 2xl:text-4xl font-bold text-gray-900 mb-2">Connect API to Generate</h3>
                          <p className="text-gray-600 lg:text-lg mb-6 2xl:text-xl">Your landing page will appear here once generated</p>
                          <div className="text-sm lg:text-base text-gray-500 bg-orange-50 p-4 rounded-lg border border-orange-200">
                            <div className="flex items-center justify-center space-x-2 mb-2">
                              <div className="w-2 h-2 2xl:h-3 2xl:w-3 bg-orange-400 rounded-full"></div>
                              <span className="font-medium 2xl:text-lg text-orange-700">API Setup Required</span>
                            </div>
                            <p className="text-xs lg:text-sm 2xl:text-lg text-orange-600">Free tiers available • Secure connection • Multiple providers</p>
                          </div>
                        </>
                      ) : configuration.productDescription ? (
                        <>
                          <h3 className="text-xl lg:text-2xl font-bold text-gray-900 mb-2">Ready to Generate</h3>
                          <p className="text-gray-600 lg:text-lg 2xl:text-xl mb-6">Your landing page is ready — edit or generate again anytime</p>
                          <div className="text-sm lg:text-base text-gray-500 bg-green-50 p-4 rounded-lg border border-green-200">
                            <div className="flex items-center justify-center space-x-2 mb-2">
                              <Sparkles className="w-4 h-4 2xl:w-6 2xl:h-6 text-green-600" />
                              <span className="font-medium 2xl:text-lg text-green-700">Everything Ready</span>
                            </div>
                            <p className="text-xs lg:text-sm 2xl:text-lg text-green-600">Professional design • Mobile responsive • SEO optimized</p>
                          </div>
                        </>
                      ) : (
                        <>
                          <h3 className="text-xl lg:text-2xl 2xl:text-4xl font-bold text-gray-900 mb-2">Landing Page Preview</h3>
                          <p className="text-gray-600 lg:text-lg 2xl:text-xl mb-6">Your landing page will appear here once generated</p>
                          <div className="text-sm lg:text-base text-gray-500 bg-blue-50 p-4 rounded-lg border border-blue-200">
                            <div className="flex items-center justify-center space-x-2 mb-2">
                              <div className="w-2 h-2 2xl:h-3 2xl:w-3 bg-blue-400 rounded-full animate-pulse"></div>
                              <span className="font-medium text-blue-700 2xl:text-lg">Waiting for Input</span>
                            </div>
                            <p className="text-xs lg:text-sm text-blue-600 2xl:text-lg">Try a sample or describe your product</p>
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="h-full p-4 overflow-auto">
                  <iframe
                    srcDoc={generatedOutput}
                    className="w-full h-full border border-gray-300 rounded-lg shadow-inner animate-in fade-in duration-500"
                    title="Generated Landing Page Preview"
                    sandbox="allow-scripts allow-same-origin"
                    style={{ transition: 'opacity 0.3s ease-in-out', minHeight: '600px' }}
                    onLoad={(e) => {
                      e.currentTarget.style.opacity = '1';
                    }}
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

    </div>
  )
}

export default App