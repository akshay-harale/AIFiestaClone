# AI Chat Interface

## Overview

This is a full-stack AI chat application built with React, Express, and TypeScript. The application provides a modern chat interface that supports multiple AI providers including OpenAI, Anthropic Claude, Google Gemini, OpenRouter, and DeepSeek. Users can manage API keys, create conversations, and interact with different AI models through a clean, responsive interface.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript and Vite for fast development and building
- **Styling**: Tailwind CSS with shadcn/ui component library for consistent UI design
- **State Management**: Zustand for lightweight state management with persistence
- **Data Fetching**: TanStack Query (React Query) for server state management and caching
- **Routing**: Wouter for minimal client-side routing
- **Form Handling**: React Hook Form with Zod validation for type-safe form management

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules for modern JavaScript features
- **Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **Session Storage**: PostgreSQL-backed sessions using connect-pg-simple
- **Development**: Vite integration for hot module replacement in development mode

### Data Storage Solutions
- **Primary Database**: PostgreSQL (configured via Neon Database serverless)
- **ORM**: Drizzle ORM with generated migrations in `./migrations` directory
- **Schema**: Shared schema definition in `./shared/schema.ts` with Zod validation
- **Backup Storage**: In-memory storage fallback for development (`MemStorage` class)

### Authentication and Authorization
- **API Key Management**: Client-side encrypted storage using Zustand with localStorage persistence
- **Session Management**: Express sessions with PostgreSQL backing for server-side state
- **Provider Authentication**: Direct API key validation with each AI provider's endpoints

### Database Schema Design
- **conversations**: Stores chat conversation metadata with UUID primary keys
- **messages**: Stores individual messages with conversation references and metadata
- **Relationships**: Foreign key constraints between conversations and messages
- **Timestamps**: Automatic creation and update timestamps for all records

### AI Provider Integration
- **Multi-Provider Support**: Unified interface for OpenAI, Anthropic, Gemini, OpenRouter, and DeepSeek
- **Model Selection**: Dynamic model switching with provider-specific configurations
- **API Key Testing**: Built-in validation system for verifying API key authenticity
- **Response Streaming**: Prepared for streaming responses (infrastructure in place)

### Component Architecture
- **Design System**: shadcn/ui components with Radix UI primitives
- **Layout**: Responsive sidebar and main content area with mobile support
- **State Persistence**: Conversation history and API keys persist across sessions
- **Error Handling**: Comprehensive error boundaries and user feedback via toast notifications

## External Dependencies

### AI Services
- **OpenAI**: GPT models including GPT-4o and GPT-3.5-turbo
- **Anthropic**: Claude models (Sonnet and Haiku variants)
- **Google Gemini**: Gemini Pro and Flash models via @google/genai SDK
- **OpenRouter**: Multi-model access point for various AI providers
- **DeepSeek**: Specialized coding and reasoning models

### Database and Infrastructure
- **Neon Database**: Serverless PostgreSQL hosting with connection pooling
- **Drizzle Kit**: Database migration and schema management tools

### Development and Build Tools
- **Vite**: Fast build tool with React plugin and runtime error overlay
- **ESBuild**: Fast JavaScript bundler for production builds
- **TypeScript**: Type checking and compilation
- **Tailwind CSS**: Utility-first CSS framework

### UI and UX Libraries
- **Radix UI**: Accessible component primitives for complex UI elements
- **Lucide React**: Consistent icon library
- **Class Variance Authority**: Utility for managing component variants
- **React Hook Form**: Form state management and validation

### Utility Libraries
- **date-fns**: Date manipulation and formatting
- **clsx/twMerge**: CSS class name utilities
- **nanoid**: Unique ID generation
- **zod**: Runtime type validation and schema definition