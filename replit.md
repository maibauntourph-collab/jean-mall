# Just Citrinee Fashion Brand Website

## Overview

Just Citrinee is a modern fashion brand website built as a single-page application featuring premium streetwear and accessories. The brand, established in 2025 and based in Cebu, Philippines, focuses on "fashion that moves you" with the tagline "WEAR WHAT MOVES YOU" and "WARDROBE UPGRADE STARTS HERE." The website showcases the brand's collections through a visually striking interface with sections for hero content, featured products, brand story, lookbook, newsletter signup, and customer contact functionality.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
The application uses a modern React-based architecture with TypeScript, featuring:

- **React 18** with functional components and hooks for state management
- **Vite** as the build tool and development server for fast hot module replacement
- **Wouter** for lightweight client-side routing instead of React Router
- **TanStack React Query** for server state management and API caching
- **Tailwind CSS** with CSS variables for consistent theming and responsive design
- **shadcn/ui** component library built on Radix UI primitives for accessible, customizable components

The frontend follows a component-based architecture with clear separation of concerns:
- Page components in `/client/src/pages/`
- Reusable UI components in `/client/src/components/`
- Utility functions and API clients in `/client/src/lib/`
- Custom hooks in `/client/src/hooks/`

### Backend Architecture
The backend is built with Express.js and follows a RESTful API design:

- **Express.js** server with TypeScript for type safety
- **File-based routing** with API endpoints in `/server/routes.ts`
- **In-memory storage** implementation with interface-based design for easy database migration
- **Zod** for request/response validation and type inference
- **Development middleware** for logging, error handling, and Vite integration

The backend uses a repository pattern with the `IStorage` interface, making it easy to swap between in-memory storage (current) and database implementations.

### Data Storage Solutions
Currently uses in-memory storage for development with plans for PostgreSQL migration:

- **MemStorage class** implements the storage interface for development
- **Drizzle ORM** configured for PostgreSQL with schema definitions in `/shared/schema.ts`
- **Database schemas** defined for users, newsletter subscribers, and contact messages
- **Neon Database** integration configured but not yet implemented

### Design System and Styling
The application implements a cohesive design system:

- **Citrine-inspired color palette** with yellow/orange accent colors (#FFD700 range)
- **CSS custom properties** for consistent theming across components
- **Mobile-first responsive design** with Tailwind breakpoints
- **Font Awesome icons** for social media and interactive elements
- **Inter font family** for clean, modern typography
- **Gradient backgrounds** and animations for visual appeal

### Key Features Implementation
- **Newsletter subscription** with email validation and duplicate prevention
- **Contact form** with comprehensive field validation
- **Smooth scrolling navigation** between page sections
- **Image optimization** using Unsplash CDN for performance
- **Toast notifications** for user feedback on form submissions
- **Responsive image gallery** for product showcases and lookbook

## External Dependencies

### Development and Build Tools
- **Vite** - Fast build tool and development server
- **TypeScript** - Static type checking and improved developer experience
- **ESBuild** - Fast JavaScript bundler for production builds
- **PostCSS with Autoprefixer** - CSS processing and vendor prefixing

### UI Framework and Components
- **React 18** - Core frontend framework
- **Radix UI primitives** - Accessible component foundations
- **shadcn/ui** - Pre-built component library
- **Tailwind CSS** - Utility-first CSS framework
- **Lucide React** - Icon library for UI elements

### Backend and Database
- **Express.js** - Web application framework
- **Drizzle ORM** - Type-safe database toolkit
- **Neon Database** - Serverless PostgreSQL database
- **Zod** - Schema validation and type inference

### State Management and Data Fetching
- **TanStack React Query** - Server state management and caching
- **Wouter** - Lightweight routing solution

### Styling and Assets
- **Font Awesome** - Icon library for social media
- **Google Fonts (Inter)** - Typography
- **Unsplash** - High-quality stock photography CDN

### Validation and Forms
- **React Hook Form** - Form state management
- **Hookform Resolvers** - Validation integration
- **Zod** - Schema validation for both frontend and backend

The application is designed for easy deployment on Replit with automatic database provisioning and environment variable management.