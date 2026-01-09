# Internship/Job Application Tracker

## Overview

This is a React-based web application for tracking internship and job applications. The app provides a modern SaaS-style dashboard where users can manage their job applications, track application statuses, and monitor their job search progress. Built with React, Vite, and Supabase for backend services.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with Vite as the build tool and dev server
- **Language**: JavaScript (JSX) with TypeScript configuration available for optional type checking
- **Styling**: Plain CSS with CSS custom properties (variables) for theming - no UI libraries
- **State Management**: React's built-in state (`useState`) with page navigation controlled by `activePage` state
- **Design Pattern**: Single-page application with component-based architecture

### Component Structure
- Main application component (`App.jsx`) handles routing between pages using state
- Modern SaaS dashboard layout with:
  - Fixed left sidebar navigation
  - Top header with user information
  - Main content area with card-based layouts

### UI/UX Design System
- Color scheme uses CSS custom properties for consistency
- Status-based color coding:
  - Applied: gray/blue
  - Interview: orange/warning
  - Accepted: green/success
  - Rejected: red/danger
- Soft shadows, rounded corners, and modern spacing throughout

### Backend Architecture
- **Backend-as-a-Service**: Supabase handles all backend functionality
- **Database**: Supabase PostgreSQL (managed)
- **Authentication**: Supabase Auth for user login/logout
- **Data Operations**: Direct Supabase client queries for CRUD operations on applications

### Build Configuration
- Vite configured with React plugin
- Development server binds to `0.0.0.0` for Replit compatibility
- ES Modules (`"type": "module"`) for modern JavaScript imports

## External Dependencies

### Core Dependencies
- **@supabase/supabase-js** (^2.90.1): Supabase JavaScript client for database operations and authentication

### Development Dependencies
- **react** (^18.2.0): UI component library
- **react-dom** (^18.2.0): React DOM renderer
- **vite** (^5.0.0): Build tool and development server
- **@vitejs/plugin-react** (^4.2.0): Vite plugin for React support
- **typescript** (^5.2.2): Optional TypeScript support
- **@types/react**, **@types/react-dom**: TypeScript type definitions

### External Services
- **Supabase**: Cloud-hosted PostgreSQL database with authentication
  - Project URL: `https://xfnmfsdkruicnaiihjew.supabase.co`
  - Handles user authentication, application data storage, and CRUD operations
  - Uses anonymous key for client-side access (row-level security should be configured in Supabase dashboard)