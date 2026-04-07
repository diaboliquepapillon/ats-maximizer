// ============================================================
// LLM Provider Abstraction — Adapter Pattern
// Priority: OpenRouter → HuggingFace → Ollama
// ============================================================
import type { LLMProvider, LLMMessage, LLMOptions } from '@/types'

// ---- OpenRouter Provider ----
class OpenRouterProvider implements LLMProvider {
  name = 'OpenRouter'
  private apiKey: string
  private model: string

  constructor(apiKey: string, model: string) {
    this.apiKey = apiKey
    this.model = model
  }

  isAvailable(): boolean {
    return Boolean(this.apiKey)
  }

  async generate(messages: LLMMessage[], options: LLMOptions = {}): Promise<string> {
    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${this.apiKey}`,
        'HTTP-Referer': 'https://ats-maximizer.local',
        'X-Title': 'ATS Maximizer AI',
      },
      body: JSON.stringify({
        model: this.model,
        messages,
        temperature: options.temperature ?? 0.3,
        max_tokens: options.maxTokens ?? 4096,
        ...(options.jsonMode ? { response_format: { type: 'json_object' } } : {}),
      }),
    })

    if (!response.ok) {
      const err = await response.text()
      throw new Error(`OpenRouter error ${response.status}: ${err}`)
    }

    const data = await response.json()
    return data.choices?.[0]?.message?.content ?? ''
  }
}

// ---- HuggingFace Provider ----
class HuggingFaceProvider implements LLMProvider {
  name = 'HuggingFace'
  private apiKey: string
  private model: string

  constructor(apiKey: string, model: string) {
    this.apiKey = apiKey
    this.model = model || 'mistralai/Mistral-7B-Instruct-v0.2'
  }

  isAvailable(): boolean {
    return Boolean(this.apiKey)
  }

  async generate(messages: LLMMessage[], options: LLMOptions = {}): Promise<string> {
    // Convert chat messages to a single prompt for HF
    const prompt = messages
      .map(m => {
        if (m.role === 'system') return `[INST] <<SYS>>\n${m.content}\n<</SYS>>`
        if (m.role === 'user') return `${m.content} [/INST]`
        return m.content
      })
      .join('\n')

    const response = await fetch(
      `https://api-inference.huggingface.co/models/${this.model}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify({
          inputs: prompt,
          parameters: {
            max_new_tokens: options.maxTokens ?? 4096,
            temperature: options.temperature ?? 0.3,
            return_full_text: false,
          },
        }),
      }
    )

    if (!response.ok) {
      const err = await response.text()
      throw new Error(`HuggingFace error ${response.status}: ${err}`)
    }

    const data = await response.json()
    if (Array.isArray(data)) {
      return data[0]?.generated_text ?? ''
    }
    return data?.generated_text ?? ''
  }
}

// ---- Ollama Provider ----
class OllamaProvider implements LLMProvider {
  name = 'Ollama'
  private baseUrl: string
  private model: string

  constructor(baseUrl: string, model: string) {
    this.baseUrl = baseUrl || 'http://localhost:11434'
    this.model = model || 'mistral'
  }

  isAvailable(): boolean {
    return Boolean(this.baseUrl)
  }

  async generate(messages: LLMMessage[], options: LLMOptions = {}): Promise<string> {
    const response = await fetch(`${this.baseUrl}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: this.model,
        messages,
        stream: false,
        options: {
          temperature: options.temperature ?? 0.3,
          num_predict: options.maxTokens ?? 4096,
        },
      }),
    })

    if (!response.ok) {
      const err = await response.text()
      throw new Error(`Ollama error ${response.status}: ${err}`)
    }

    const data = await response.json()
    return data.message?.content ?? ''
  }
}

// ---- No-op Provider (fallback when nothing is configured) ----
export class NoProviderError extends Error {
  constructor() {
    super(
      'No LLM provider is configured. Please set at least one of:\n' +
        '  • OPENROUTER_API_KEY — get a free key at https://openrouter.ai\n' +
        '  • HUGGINGFACE_API_KEY — get a key at https://huggingface.co\n' +
        '  • OLLAMA_BASE_URL — install Ollama at https://ollama.ai and run `ollama serve`\n\n' +
        'Then copy .env.example to .env.local and fill in your values.'
    )
    this.name = 'NoProviderError'
  }
}

// ---- Provider Factory ----
export function getProvider(): LLMProvider {
  const model = process.env.MODEL_NAME || 'mistralai/mistral-7b-instruct:free'

  const openrouterKey = process.env.OPENROUTER_API_KEY
  if (openrouterKey) {
    return new OpenRouterProvider(openrouterKey, model)
  }

  const hfKey = process.env.HUGGINGFACE_API_KEY
  if (hfKey) {
    return new HuggingFaceProvider(hfKey, model)
  }

  const ollamaUrl = process.env.OLLAMA_BASE_URL
  if (ollamaUrl) {
    return new OllamaProvider(ollamaUrl, model)
  }

  // Check for default Ollama (might be running locally without explicit env var)
  // We'll try this as a last resort — the provider itself will fail gracefully
  return new OllamaProvider('http://localhost:11434', 'mistral')
}

export { OpenRouterProvider, HuggingFaceProvider, OllamaProvider }
