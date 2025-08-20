# AI Chat Hub

An open-source multi-model AI chatbot interface that allows you to chat with different AI models through a single, unified interface. Switch between OpenAI, Anthropic Claude, Google Gemini, OpenRouter, and DeepSeek models seamlessly.

## ✨ Features

- **Multi-Model Support**: Chat with AI models from OpenAI, Anthropic, Google Gemini, OpenRouter, and DeepSeek
- **Real-time Model Switching**: Change AI models mid-conversation without losing chat history
- **Secure API Key Management**: Store your API keys securely in your browser's local storage
- **Conversation History**: Save and manage multiple chat conversations
- **Modern UI**: Clean, responsive interface built with React and Tailwind CSS
- **Real-time Updates**: Hot module replacement for smooth development experience

## 🚀 Quick Start

### Prerequisites

Before running the application, make sure you have:

- **Node.js** (version 18 or higher)
- **npm** (comes with Node.js)
- API keys from one or more AI providers (see [API Keys Setup](#-api-keys-setup))

### Installation

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd ai-chat-hub
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm run dev
   ```

4. **Open your browser**
   Navigate to `http://localhost:5000`

The application will automatically start both the backend API server and frontend development server on the same port.

## 🔑 API Keys Setup

To use the chat functionality, you need API keys from the AI providers you want to use. You can configure these through the application's Settings modal.

### OpenAI API Key
1. Visit [OpenAI Platform](https://platform.openai.com/account/api-keys)
2. Sign up or log in to your account
3. Create a new API key
4. Copy the key (starts with `sk-...`)

### Anthropic API Key (Claude)
1. Visit [Anthropic Console](https://console.anthropic.com)
2. Sign up or log in to your account
3. Navigate to API Keys section
4. Create a new API key
5. Copy the key (starts with `sk-ant-...`)

### Google Gemini API Key
1. Visit [Google AI Studio](https://aistudio.google.com)
2. Sign in with your Google account
3. Click "Get API Key" in the sidebar
4. Create a new API key
5. Copy the key

### OpenRouter API Key
1. Visit [OpenRouter](https://openrouter.ai)
2. Sign up or log in to your account
3. Go to [API Keys](https://openrouter.ai/keys)
4. Create a new API key
5. Copy the key (starts with `sk-or-...`)
6. **Important**: Add credits to your OpenRouter account at [Credits Page](https://openrouter.ai/credits)

### DeepSeek API Key
1. Visit [DeepSeek Platform](https://platform.deepseek.com)
2. Sign up or log in to your account
3. Navigate to API Keys section
4. Create a new API key
5. Copy the key

## 🎯 How to Use

### 1. Configure API Keys
- Click the **Settings** button in the sidebar
- Enter your API keys for the providers you want to use
- Click **Test Connection** to verify each key
- Click **Save Keys** to store them securely

### 2. Start Chatting
- Select an AI model from the dropdown in the chat header
- Type your message in the input box at the bottom
- Press **Enter** to send (or **Shift+Enter** for new line)
- The AI will respond using the selected model

### 3. Manage Conversations
- Click **+ New Chat** to start a fresh conversation
- Previous conversations are saved in the sidebar
- Click any conversation in the sidebar to continue it
- Use the trash icon to delete conversations

### 4. Switch Models
- Click the model selector in the chat header
- Choose any model from providers with configured API keys
- Continue your conversation with the new model

## 🤖 Supported AI Models

### OpenAI Models
- **GPT-4o**: Latest and most capable model
- **GPT-4o Mini**: Faster, cost-effective version
- **GPT-3.5 Turbo**: Classic conversational model

### Anthropic Claude Models
- **Claude Sonnet 4**: Latest and most advanced Claude model
- **Claude 3.7 Sonnet**: High-performance model
- **Claude 3 Haiku**: Fast and efficient model

### Google Gemini Models
- **Gemini 2.5 Flash**: Fast and efficient model
- **Gemini 2.5 Pro**: Advanced reasoning capabilities
- **Gemini Pro**: Balanced performance model

### OpenRouter Models
- **OpenAI GPT-4o**: GPT-4o through OpenRouter
- **Claude 3 Opus**: Claude's most powerful model
- **Claude 3.5 Sonnet**: Balanced Claude model
- **Gemini Pro 1.5**: Extended context Gemini model

### DeepSeek Models
- **DeepSeek Chat**: General conversation model
- **DeepSeek Coder**: Specialized coding assistant

## 🛠 Development

### Project Structure
```
├── client/src/                 # Frontend React application
│   ├── components/            # UI components
│   ├── pages/                # Page components
│   ├── stores/               # Zustand state management
│   ├── lib/                  # Utility functions
│   └── hooks/                # Custom React hooks
├── server/                   # Backend Express server
│   ├── index.ts             # Server entry point
│   ├── routes.ts            # API routes
│   └── storage.ts           # Data storage layer
├── shared/                  # Shared types and schemas
│   └── schema.ts           # Database and API schemas
└── package.json            # Dependencies and scripts
```

### Available Scripts
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server

### Technology Stack
- **Frontend**: React, TypeScript, Tailwind CSS, Vite
- **Backend**: Node.js, Express, TypeScript
- **State Management**: Zustand
- **Data Fetching**: TanStack Query
- **UI Components**: shadcn/ui, Radix UI
- **Storage**: In-memory storage (development)

## 🔧 Troubleshooting

### Common Issues

**"API key required" error**
- Make sure you've entered your API key in Settings
- Click "Test Connection" to verify the key is valid
- Check that you're using the correct format for each provider

**OpenRouter "Payment Required" error**
- OpenRouter requires credits to use their API
- Add credits at [OpenRouter Credits](https://openrouter.ai/credits)
- Even small amounts ($5-10) are sufficient for testing

**Application won't start**
- Ensure Node.js version 18+ is installed
- Delete `node_modules` and run `npm install` again
- Check that port 5000 is not in use by another application

**Models not appearing**
- Make sure you've configured API keys for the providers
- Only models from providers with valid API keys will appear
- Refresh the page after adding new API keys

### Getting Help

If you encounter issues:
1. Check the browser console for error messages
2. Verify your API keys are correct and have sufficient credits/quota
3. Ensure you're using the latest version of Node.js
4. Try clearing your browser's local storage and re-entering API keys

## 📝 License

This project is open-source and available under the MIT License.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

---

**Note**: This application stores API keys locally in your browser. Your keys are never sent to any servers other than the respective AI providers' official APIs.