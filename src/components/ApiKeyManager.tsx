import { useState, useEffect, useImperativeHandle, forwardRef } from 'react'
import { Key, Eye, EyeOff, Check, X, ChevronDown, TestTube } from 'lucide-react'
import { aiProviders, type ProviderType } from '../services/aiProviders'

interface ApiKeyManagerProps {
  apiKey: string
  setApiKey: (key: string) => void
  provider: ProviderType
  setProvider: (provider: ProviderType) => void
}

export interface ApiKeyManagerRef {
  openModal: () => void
}

export const ApiKeyManager = forwardRef<ApiKeyManagerRef, ApiKeyManagerProps>(
  ({ apiKey, setApiKey, provider, setProvider }, ref) => {
    const [isOpen, setIsOpen] = useState(false)
    const [tempKey, setTempKey] = useState('')
    const [tempProvider, setTempProvider] = useState<ProviderType>(provider)
    const [showKey, setShowKey] = useState(false)
    const [keyStatus, setKeyStatus] = useState<'valid' | 'invalid' | 'unknown'>('unknown')
    const [testing, setTesting] = useState(false)
    const [testResult, setTestResult] = useState<'success' | 'error' | null>(null)
    const [testMessage, setTestMessage] = useState('')

    useImperativeHandle(ref, () => ({
      openModal: () => {
        setTempKey(apiKey)
        setIsOpen(true)
      }
    }))

    useEffect(() => {
      // Load saved API key and provider from localStorage on mount
      const savedKey = localStorage.getItem('wobble-api-key')
      const savedProvider = localStorage.getItem('wobble-provider') as ProviderType
      if (savedKey) {
        setApiKey(savedKey)
        setTempKey(savedKey)
      }
      if (savedProvider && aiProviders[savedProvider]) {
        setProvider(savedProvider)
        setTempProvider(savedProvider)
      }
    }, [setApiKey, setProvider])

    useEffect(() => {
      // Validate API key format using the current provider
      if (apiKey && aiProviders[provider]) {
        const validation = aiProviders[provider].validateApiKey(apiKey)
        setKeyStatus(validation.isValid ? 'valid' : 'invalid')
      } else {
        setKeyStatus('unknown')
      }
    }, [apiKey, provider])

    const handleSaveKey = () => {
      setApiKey(tempKey)
      setProvider(tempProvider)

      // Save to localStorage
      localStorage.setItem('wobble-api-key', tempKey)
      localStorage.setItem('wobble-provider', tempProvider)

      setIsOpen(false)
      setTestResult(null)
      setTestMessage('')
    }

    const handleTestConnection = async () => {
      if (!tempKey.trim()) {
        setTestResult('error')
        setTestMessage('Please enter an API key first.')
        return
      }

      setTesting(true)
      setTestResult(null)
      setTestMessage('')

      try {
        const result = await aiProviders[tempProvider].testConnection(tempKey)
        setTestResult('success')
        setTestMessage(result.message)
      } catch (error) {
        setTestResult('error')
        setTestMessage(error instanceof Error ? error.message : 'Connection test failed')
      } finally {
        setTesting(false)
      }
    }

    const getStatusColor = () => {
      switch (keyStatus) {
        case 'valid': return 'text-green-500'
        case 'invalid': return 'text-red-500'
        default: return 'text-gray-400'
      }
    }

    const getStatusIcon = () => {
      switch (keyStatus) {
        case 'valid':
          return <Check className="h-3 w-3 text-green-500" />
        case 'invalid':
          return <X className="h-3 w-3 text-red-500" />
        default:
          return null
      }
    }

    return (
      <>
        {/* Header Button */}
        <button
          onClick={() => {
            setTempKey(apiKey)
            setTempProvider(provider)
            setIsOpen(true)
          }}
          className={`flex items-center space-x-1.5 px-2.5 py-1.5 cursor-pointer rounded-md border transition-colors ${apiKey
            ? 'border-gray-300 bg-white hover:bg-gray-50'
            : 'border-red-300 bg-red-50 hover:bg-red-100'
            }`}
        >
          <Key className={`h-3.5 w-3.5 ${getStatusColor()}`} />
          <span className="text-xs  2xl:text-lg  font-medium">
            {apiKey ? `${aiProviders[provider].name} API Key` : 'Configure API Key'}
          </span>
          {getStatusIcon()}
        </button>

        {/* Modal Overlay - Only show when isOpen is true */}
        {isOpen && (
          <div
            className="fixed inset-0 bg-gray-900 bg-opacity-75 z-50 flex items-center justify-center p-4"
            style={{
              backdropFilter: 'blur(10px) saturate(100%) contrast(45%) brightness(130%)',
              WebkitBackdropFilter: 'blur(10px) saturate(100%) contrast(45%) brightness(130%)',
              background: 'rgba(0, 0, 0, 0.7)'
            }}
            onClick={(e) => {
              if (e.target === e.currentTarget) {
                setIsOpen(false)
                setTestResult(null)
                setTestMessage('')
              }
            }}
          >
            {/* Modal */}
            <div
              className="bg-white rounded-lg max-w-md w-full shadow-2xl mx-4 max-h-[90vh] overflow-hidden flex flex-col"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal Header */}
              <div className="flex items-center justify-between p-6 pb-2 border-gray-200 flex-shrink-0">
                <div className="flex items-center space-x-2">
                  <Key className="h-5 w-5 2xl:h-7 2xl:w-7 text-gray-600" />
                  <h3 className="text-lg  2xl:text-xl font-semibold text-gray-900">API Key Setup</h3>
                </div>
                <button
                  onClick={() => {
                    setIsOpen(false)
                    setTestResult(null)
                    setTestMessage('')
                  }}
                  className="p-2 text-gray-500 hover:text-gray-700 bg-transparent cursor-pointer border-none"
                >
                  <X className="h-5 w-5 font-extrabold 2xl:h-6 2xl:w-6" strokeWidth={3} />
                </button>
              </div>

              {/* Modal Body */}
              <div className="p-6 space-y-6 overflow-y-auto flex-1 min-h-0">
                {/* Provider Selection */}
                <div>
                  <label className="block text-sm 2xl:text-lg font-medium text-gray-700 mb-2">
                    AI Provider
                  </label>
                  <div className="relative">
                    <select
                      value={tempProvider}
                      onChange={(e) => setTempProvider(e.target.value as ProviderType)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md bg-white text-sm 2xl:text-lg focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-pink-500 appearance-none cursor-pointer"
                    >
                      {Object.entries(aiProviders).map(([key, provider]) => (
                        <option key={key} value={key}>
                          {provider.name} {provider.pricing && `(${provider.pricing})`}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" strokeWidth={3} />
                  </div>
                  <p className="text-xs 2xl:text-sm text-gray-500 mt-1">
                    {aiProviders[tempProvider].description}
                  </p>
                </div>

                {/* API Key Input */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2 2xl:text-lg">
                    API Key
                  </label>
                  <div className="relative border border-gray-300 rounded-md py-3 px-3 pr-12 focus-within:ring-2 focus-within:ring-pink-500 focus-within:border-pink-500">
                    <input
                      type={showKey ? 'text' : 'password'}
                      value={tempKey}
                      onChange={(e) => setTempKey(e.target.value)}
                      placeholder={aiProviders[tempProvider].placeholder}
                      className="w-full border-none rounded-md text-sm 2xl:text-lg focus:outline-none font-mono"
                      style={{ minWidth: 0 }}
                    />
                    <button
                      type="button"
                      onClick={() => setShowKey(!showKey)}
                      className="absolute right-3 top-1/2 bg-transparent border-none transform -translate-y-1/2 p-1.5 text-gray-500 hover:text-gray-700"
                    >
                      {showKey ? <EyeOff className="h-4 w-4 2xl:h-6 2xl:w-6" strokeWidth={3} /> : <Eye className="h-4 w-4 2xl:h-6 2xl:w-6" strokeWidth={3} />}
                    </button>
                  </div>
                  <div className="flex items-center justify-between mt-1">
                    <p className="text-xs 2xl:text-sm text-gray-500">
                      Get your key from{' '}
                      <a
                        href={aiProviders[tempProvider].getKeyUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-pink-500 hover:text-pink-600 underline"
                      >
                        {aiProviders[tempProvider].name}
                      </a>
                    </p>
                  </div>
                </div>

                {/* Test Connection */}
                <div className="pt-2">
                  <button
                    onClick={handleTestConnection}
                    disabled={!tempKey.trim() || testing}
                    className="flex items-center space-x-2 px-3 py-2 bg-blue-50 text-blue-600 hover:bg-blue-100 rounded-md text-sm 2xl:text-base font-medium disabled:opacity-50 disabled:cursor-not-allowed transition-colors border-none "
                  >
                    <TestTube className="h-4 w-4 2xl:h-5 2xl:w-5" />
                    <span>{testing ? 'Testing...' : 'Test Connection'}</span>
                  </button>

                  {/* Test Results */}
                  {testResult && (
                    <div className={`mt-2 p-3 rounded-md text-sm 2xl:text-base ${testResult === 'success'
                      ? 'bg-green-50 text-green-800 border border-green-200'
                      : 'bg-red-50 text-red-800 border border-red-200'
                      }`}>
                      <div className="flex items-center space-x-2">
                        {testResult === 'success' ? (
                          <Check className="h-4 w-4 2xl:h-6 2xl:w-6 text-green-600" />
                        ) : (
                          <X className="h-4 w-4 2xl:h-6 2xl:w-6 text-red-600" />
                        )}
                        <span className="font-medium">
                          {testResult === 'success' ? 'Success!' : 'Connection Failed'}
                        </span>
                      </div>
                      {testMessage && (
                        <p className="mt-1 text-xs 2xl:text-sm">{testMessage}</p>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Modal Footer */}
              <div className="flex items-center justify-end space-x-3 p-6 border-t border-gray-200 bg-gray-50 rounded-b-lg flex-shrink-0">
                <button
                  onClick={() => {
                    setIsOpen(false)
                    setTestResult(null)
                    setTestMessage('')
                  }}
                  className="px-4 py-2 text-sm  2xl:text-xl cursor-pointer font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveKey}
                  disabled={!tempKey.trim()}
                  className="px-4 py-2 text-sm 2xl:text-xl cursor-pointer font-medium text-white bg-pink-500 border border-transparent rounded-md hover:bg-pink-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  Save Key
                </button>
              </div>
            </div>
          </div>
        )}
      </>
    )
  })

ApiKeyManager.displayName = 'ApiKeyManager'