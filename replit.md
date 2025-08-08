# Overview

ChoreChamp is a family chore management web application that gamifies household tasks for children while providing parents with oversight and control. The system allows parents to create and assign jobs/chores to their kids, who can claim, complete, and earn allowance for their work. The application features role-based dashboards, real-time job tracking, and a reward system designed to motivate children through achievement badges and level progression.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
The frontend is built with React 18 using TypeScript and Vite as the build tool. The UI leverages shadcn/ui components built on top of Radix UI primitives for accessible, customizable interface elements. Styling is handled through Tailwind CSS with a custom design system featuring child-friendly colors (coral, mint, sunny themes). The application uses Wouter for lightweight client-side routing and TanStack Query for server state management with caching and synchronization.

## Backend Architecture
The backend follows a REST API pattern built with Express.js and TypeScript. The server implements middleware for request logging, JSON parsing, and error handling. Route handlers are organized in a dedicated routes module that provides CRUD operations for users and jobs. The architecture separates concerns by implementing an abstraction layer (IStorage interface) that currently uses an in-memory storage implementation but is designed to easily swap to a database-backed solution.

## Data Storage Solutions
The current implementation uses in-memory storage (MemStorage class) with sample family data for development and demonstration purposes. However, the codebase is configured for PostgreSQL integration through Drizzle ORM, with database schemas defined for users and jobs tables. The Drizzle configuration points to a PostgreSQL database via environment variables, indicating the production intent to use persistent storage.

## Authentication and Authorization
The application currently operates without formal authentication, using a simple user-switching mechanism in the UI for demonstration purposes. Role-based access control is implemented at the UI level, with separate dashboards for parents and kids. The backend API endpoints are currently open but structured to support user-based authorization when authentication is implemented.

## External Dependencies
- **Neon Database**: Configured as the PostgreSQL provider through `@neondatabase/serverless`
- **Drizzle ORM**: Database toolkit for TypeSQL with PostgreSQL dialect
- **TanStack Query**: Server state management for API calls and caching
- **shadcn/ui + Radix UI**: Comprehensive UI component library for accessible interfaces
- **Tailwind CSS**: Utility-first CSS framework for responsive design
- **Vite**: Fast build tool with hot module replacement for development
- **Express.js**: Web framework for the REST API server
- **TypeScript**: Static typing across the entire stack

The system is architected as a monorepo with shared TypeScript schemas between client and server, ensuring type safety across the full stack. The development workflow supports both local development with Vite's dev server and production builds with static asset serving.