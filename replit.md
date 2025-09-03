# Carousel Generator

## Overview

This is a React-based Instagram carousel generator application that uses AI to create engaging social media content. The application allows users to input a topic and key points, then leverages OpenAI's API to generate multiple slides for Instagram carousels with customizable templates and color schemes.

The system is built as a full-stack application with a React frontend using modern UI components and an Express.js backend that handles AI content generation and data persistence.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript and Vite for fast development
- **UI Components**: Shadcn/ui component library built on Radix UI primitives
- **Styling**: Tailwind CSS with custom design tokens and CSS variables
- **State Management**: TanStack Query (React Query) for server state and caching
- **Routing**: Wouter for lightweight client-side routing
- **Forms**: React Hook Form with Zod validation for type-safe form handling

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **API Design**: RESTful endpoints following conventional patterns
- **Development**: Hot reloading with Vite integration for seamless development experience
- **Error Handling**: Centralized error middleware with structured error responses

### Data Storage Solutions
- **Database**: PostgreSQL configured through Drizzle ORM
- **Schema Definition**: Type-safe database schemas with Drizzle and Zod integration
- **Development Storage**: In-memory storage implementation for rapid prototyping
- **Migrations**: Drizzle Kit for database schema management and migrations

### Authentication and Authorization
- **Session Management**: Express sessions with PostgreSQL session store (connect-pg-simple)
- **User Model**: Simple username/password authentication system
- **Data Isolation**: User-scoped data access patterns throughout the application

### External Service Integrations
- **AI Content Generation**: OpenAI API integration for carousel content creation
- **Database Hosting**: Neon Database serverless PostgreSQL for production deployment
- **Development Tools**: Replit-specific plugins for enhanced development experience

### Key Design Patterns
- **Separation of Concerns**: Clear separation between frontend components, backend services, and data access layers
- **Type Safety**: End-to-end TypeScript with shared type definitions between client and server
- **Component Composition**: Modular React components with single responsibility principle
- **API Abstraction**: Centralized API client with error handling and request/response typing
- **Configuration Management**: Environment-based configuration with sensible defaults

### Content Generation Workflow
1. User inputs topic, key points, and carousel preferences
2. Frontend validates input and sends generation request
3. Backend creates carousel record and calls OpenAI API
4. AI generates structured slide content based on specified parameters
5. System creates individual slide records with generated content
6. Frontend displays interactive slide editor with customization options
7. Users can modify templates, colors, and content for each slide

## External Dependencies

- **OpenAI API**: GPT models for intelligent content generation
- **Neon Database**: Serverless PostgreSQL for data persistence
- **Shadcn/ui**: Modern React component library
- **Radix UI**: Accessible primitive components
- **TanStack Query**: Server state management and caching
- **Drizzle ORM**: Type-safe database operations
- **Tailwind CSS**: Utility-first styling framework
- **Vite**: Build tool and development server
- **Wouter**: Lightweight React router