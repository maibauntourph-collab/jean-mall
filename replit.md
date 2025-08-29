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
Uses PostgreSQL database with comprehensive e-commerce schema:

- **DatabaseStorage class** implements full database operations using Drizzle ORM
- **Comprehensive database schema** in `/shared/schema.ts` including:
  - **Users table** for basic user authentication
  - **Customers table** with detailed customer information (name, contact, address, preferences)
  - **Products table** with full e-commerce product details (pricing, inventory, categories, images)
  - **Orders table** for order management and tracking
  - **Order Items table** for individual products within orders
  - **Newsletter subscribers** and **contact messages** for marketing
- **Relational database design** with proper foreign keys and relationships
- **Neon PostgreSQL database** fully configured and operational

### Design System and Styling
The application implements a Gen Z-focused design system:

- **Enhanced citrine-inspired color palette** with vibrant multi-color gradients (#FFB800, #FF6B35, #F7931E, #FFD23F)
- **Dynamic gradient animations** with shifting color positions for modern appeal
- **Bold typography system** with impact fonts, display text, and strong letter spacing
- **Advanced CSS animations** including bounce-in, slide-up, pulse-glow, and float effects
- **Glass morphism effects** with backdrop blur and translucent backgrounds
- **Neon border styling** with glowing accent effects
- **Mobile-first responsive design** with enhanced hover interactions
- **Prominent social media integration** with larger, animated social icons
- **Contemporary UI patterns** including rounded corners, bold shadows, and micro-interactions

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