# Overview

KisanMitra is a farmer advisory mobile application designed to provide personalized agricultural guidance through modern AI technology. The application focuses on addressing the low adoption rates of existing agri-tech solutions by offering voice-first, multilingual interactions and hyper-localized recommendations. Built as a progressive web app (PWA), it combines crop disease detection, soil health monitoring, weather integration, and market price information into a unified farming companion.

The system targets small and marginal farmers in India who face challenges with digital literacy and language barriers, providing advisory services in multiple Indian languages including Hindi, Punjabi, and Gujarati alongside English.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture

The client-side application is built using **React 18** with **TypeScript** and follows a component-based architecture. The application uses **Vite** as the build tool for fast development and optimized production builds.

**Key Frontend Decisions:**
- **shadcn/ui + Radix UI**: Provides a comprehensive, accessible component library with consistent design patterns
- **TailwindCSS**: Enables rapid UI development with utility-first styling and consistent design tokens
- **Wouter**: Lightweight client-side routing solution suitable for single-page applications
- **React Query (TanStack Query)**: Manages server state, caching, and data synchronization with automatic refetching and error handling

**Mobile-First Design:**
- Progressive Web App (PWA) architecture for mobile optimization
- Touch-friendly interfaces with large buttons and intuitive navigation
- Bottom navigation pattern for easy thumb access
- Voice and camera integration for accessibility

## Backend Architecture

The server is built using **Express.js** with **TypeScript** and follows a RESTful API design pattern.

**Core Backend Components:**
- **Express Server**: Handles HTTP requests, middleware, and routing
- **Drizzle ORM**: Type-safe database operations with PostgreSQL
- **Neon Database**: Serverless PostgreSQL database for scalability
- **Multer**: File upload handling for crop images
- **OpenAI Integration**: AI-powered crop disease analysis and farming advice generation

**Service Layer Architecture:**
- **OpenAI Service**: Handles image analysis and natural language processing for farming advice
- **Weather Service**: Integrates with OpenWeatherMap API for localized weather data
- **Storage Service**: Abstracts database operations with a clean interface

## Data Storage Solutions

**Database Choice: PostgreSQL via Neon**
- **Rationale**: Requires ACID compliance for user data and advisory history
- **Schema Design**: Normalized tables for users, advisories, soil health data, crop scans, and voice queries
- **Type Safety**: Drizzle ORM ensures compile-time type checking and schema validation

**Key Data Models:**
- **Users**: Phone-based authentication with language preferences and farming profile
- **Advisories**: AI-generated recommendations with confidence scores and user ratings
- **Crop Scans**: Image analysis results with disease detection and treatment recommendations
- **Soil Health Data**: Integration with government soil health card data
- **Voice Queries**: Multilingual voice interaction history

## Authentication and Authorization

**Phone-Based Authentication:**
- Simple phone number identification suitable for rural users
- No complex password requirements to reduce barriers
- Session-based user identification with local storage fallback

## Multilingual Support

**Language Strategy:**
- **Supported Languages**: English, Hindi, Punjabi, Gujarati
- **Translation Architecture**: JSON-based translation files with React context for state management
- **AI Integration**: OpenAI API calls include language parameters for native language responses
- **Voice Support**: Web Speech API with language-specific recognition and synthesis

## AI and Machine Learning Integration

**OpenAI Integration:**
- **Crop Disease Analysis**: Computer vision for disease identification from crop images
- **Farming Advice Generation**: Natural language processing for personalized recommendations
- **Confidence Scoring**: AI confidence levels help farmers understand recommendation reliability
- **Voice Query Processing**: Speech-to-text and intelligent response generation

**Rationale**: OpenAI provides robust multilingual capabilities and agricultural knowledge without requiring custom model training, making it suitable for rapid prototyping and deployment.

# External Dependencies

## Core Services

**Neon Database**
- Serverless PostgreSQL database hosting
- Automatic scaling and connection pooling
- Used for all persistent data storage

**OpenAI API**
- GPT-5 model for text generation and analysis
- Vision API for crop image analysis
- Provides multilingual support for farming advice

**OpenWeatherMap API**
- Current weather conditions and forecasts
- Localized weather data for farming recommendations
- UV index and precipitation data for agricultural planning

## Development and Infrastructure

**Replit Platform**
- Development environment and hosting platform
- Integrated with version control and deployment workflows

**Vite Plugins**
- Runtime error overlay for development debugging
- Cartographer plugin for Replit integration

## Frontend Libraries

**UI and Styling**
- **Radix UI**: Headless component primitives for accessibility
- **shadcn/ui**: Pre-built component library based on Radix
- **TailwindCSS**: Utility-first CSS framework
- **Lucide React**: Icon library for consistent iconography

**State Management and Data Fetching**
- **TanStack React Query**: Server state management and caching
- **React Hook Form**: Form state management with validation
- **Zod**: Runtime type validation for forms and API responses

**Mobile and Accessibility**
- **Web Speech API**: Browser-native speech recognition and synthesis
- **MediaDevices API**: Camera access for crop scanning
- **Service Workers**: PWA functionality for offline support

## Communication and Integration

**REST API Architecture**
- Standard HTTP methods for CRUD operations
- JSON data exchange format
- File upload support for image processing

**Real-time Features**
- Voice recording and playback capabilities
- Live camera feed for crop scanning
- Real-time weather updates

The application architecture prioritizes simplicity, accessibility, and multilingual support while leveraging modern web technologies to create a farmer-friendly mobile experience.