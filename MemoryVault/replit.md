# Overview

This is a full-stack note-taking application built with React (frontend) and Express (backend). The app allows users to create, read, update, and delete personal notes with a timeline-based interface. Users can add contextual information, set reminders, and filter notes by time periods. The application features a clean, modern UI built with shadcn/ui components and uses PostgreSQL for data persistence.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React 18 with TypeScript and Vite for development
- **UI Library**: shadcn/ui components built on Radix UI primitives
- **Styling**: Tailwind CSS with CSS variables for theming
- **State Management**: TanStack Query (React Query) for server state management
- **Routing**: Wouter for lightweight client-side routing
- **Forms**: React Hook Form with Zod validation
- **Component Structure**: Modular component architecture with reusable UI components

## Backend Architecture
- **Framework**: Express.js with TypeScript
- **Database ORM**: Drizzle ORM for type-safe database operations
- **API Design**: RESTful API with CRUD operations for notes
- **Data Validation**: Zod schemas for request/response validation
- **Storage Pattern**: Repository pattern with interface abstraction (IStorage)
- **Development Setup**: Vite integration for hot reloading in development

## Data Storage Solutions
- **Primary Database**: PostgreSQL with Neon serverless driver
- **Schema Management**: Drizzle Kit for migrations and schema management
- **Schema Definition**: Centralized schema in shared directory for type safety
- **Fallback Storage**: In-memory storage implementation for development/testing

## Authentication and Authorization
- **Current State**: No authentication system implemented
- **Session Management**: Express sessions configured but not actively used
- **Future Consideration**: Authentication system can be added as the app uses a clean separation pattern

## External Dependencies
- **Database**: Neon PostgreSQL serverless database
- **UI Components**: Radix UI for accessible component primitives
- **Icons**: Lucide React for consistent iconography
- **Date Handling**: date-fns for date manipulation and formatting
- **Development Tools**: ESBuild for production builds, TSX for development server
- **Validation**: Zod for runtime type checking and validation
- **HTTP Client**: Native fetch API with custom wrapper functions

The application follows a clean architecture pattern with clear separation between frontend, backend, and shared code, making it maintainable and scalable for future enhancements.