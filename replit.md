# Bozorcha - E-commerce Platform

## Overview

Bozorcha is a comprehensive e-commerce platform designed specifically for Uzbek local producers, farmers, artisans, and chefs to sell their products online. The platform features a modern React frontend with a Node.js/Express backend, PostgreSQL database integration, and AI-powered features for content generation and customer support. The application is built with a focus on local culture and the Uzbek language, providing an intuitive marketplace experience for both sellers and buyers.

## Recent Changes (August 12, 2025)

### ✅ Migration Completed:
- **Full Migration to Replit**: Successfully migrated from Replit Agent to standard Replit environment
- **Memory Storage System**: Replaced PostgreSQL with memory-based storage for development
- **All API Endpoints Working**: Products, sellers, categories, cart, orders, blog all functional
- **Frontend Integration**: React frontend fully connected to backend APIs
- **Sample Data Loaded**: Authentic Uzbek content and products available
- **Error Resolution**: Fixed all TypeScript/LSP errors and compilation issues

### ✅ Functional Features:
- **Product Catalog**: Complete product listings with categories and featured items
- **Seller Profiles**: Seller management with ratings and business information
- **Shopping Cart**: Add/remove items, quantity management
- **Blog System**: Content management with AI generation capabilities
- **Order Management**: Order creation and tracking system
- **Category System**: Product categorization with icons and colors

### 🔧 Technical Improvements:
- **API Routes**: All endpoints returning proper JSON responses
- **Error Handling**: Graceful error handling across all endpoints
- **Memory Storage**: Fully implemented IStorage interface with in-memory data
- **Type Safety**: Complete TypeScript integration without errors

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
The client-side application is built using **React 18** with **TypeScript** and follows a component-based architecture. The frontend uses **Wouter** for lightweight routing instead of React Router, and **TanStack Query** for server state management. The UI is built with **shadcn/ui** components on top of **Radix UI** primitives, styled with **Tailwind CSS** using a custom design system with Uzbek-themed colors and cultural elements.

Key architectural decisions:
- **Component Structure**: Organized into feature-based folders (product, seller, blog, chat, layout) with reusable UI components
- **State Management**: TanStack Query for server state, local React state for UI state
- **Styling**: Tailwind CSS with CSS custom properties for theming and dark mode support
- **Form Handling**: React Hook Form with Zod validation for type-safe form schemas
- **Mobile-First Design**: Responsive design with custom mobile breakpoints and touch-friendly interactions

### Backend Architecture
The server-side is built with **Node.js** and **Express** following a layered architecture pattern. The application uses **Drizzle ORM** for database operations with type-safe schema definitions and migrations.

Key architectural decisions:
- **Database Layer**: Drizzle ORM with PostgreSQL for type-safe database operations
- **Storage Pattern**: Repository pattern implemented through the storage interface for data access abstraction
- **Route Organization**: RESTful API design with modular route handlers
- **Error Handling**: Centralized error handling middleware with structured error responses
- **Development Setup**: Vite integration for development with hot module replacement

### Data Storage Solutions
The application uses **PostgreSQL** as the primary database with **Neon** as the serverless PostgreSQL provider. The database schema is managed through **Drizzle ORM** with the following core entities:

- **Users**: Customer and seller authentication and profiles
- **Sellers**: Business profiles with verification status and ratings
- **Categories**: Product categorization with icons and colors
- **Products**: Product catalog with images, pricing, and seller associations
- **Orders**: Order management with items and status tracking
- **Cart**: Shopping cart functionality with user sessions
- **Blog Posts**: AI-generated content with categories and metadata
- **Reviews**: Product rating and review system

The schema uses UUID primary keys and maintains referential integrity through foreign key constraints.

### Authentication and Authorization
The application implements a role-based authentication system with three user types:
- **Customers**: Regular users who can browse and purchase products
- **Sellers**: Verified business users who can list and manage products
- **Admins**: Platform administrators with full system access

Session management is handled through PostgreSQL-backed sessions using `connect-pg-simple`.

### External Dependencies

**Database Services**:
- Neon Database (PostgreSQL): Serverless PostgreSQL database hosting
- Drizzle ORM: Type-safe database toolkit and query builder

**AI Services**:
- OpenAI GPT-4o: Powers multiple AI features including:
  - Product description generation in Uzbek language
  - Blog post content creation
  - Chatbot customer support responses
  - Administrative report generation

**UI and Styling**:
- shadcn/ui: Component library built on Radix UI primitives
- Radix UI: Headless UI components for accessibility
- Tailwind CSS: Utility-first CSS framework
- Lucide React: Icon library
- Google Fonts (Inter): Typography system

**Development Tools**:
- Vite: Build tool and development server
- TypeScript: Type safety across the application
- ESBuild: Fast JavaScript bundler for production builds

**Third-Party Integrations**:
- Font Awesome: Additional icon set for cultural elements
- Date-fns: Date manipulation with Uzbek locale support
- n8n: Workflow automation for email notifications and order processing (referenced in documentation)

The platform is designed to be culturally relevant to the Uzbek market with localized content, traditional color schemes, and support for local business practices.