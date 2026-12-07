# Kanban Board for Task Management

A task management application for organizing work,
tracking progress and monitoring team productivity.

## Features

- Registration and browser-based login
- Protected frontend routes
- Drag-and-drop Kanban board
- Task creation, editing and deletion
- Task priorities, deadlines and overdue tracking
- Rich text task descriptions
- Subtask checklists and progress tracking
- Task comments
- Search, filtering and sorting
- Workspace team directory
- Profile settings
- Overdue task notifications
- Productivity analytics
- Responsive navigation
- Browser-based data persistence

## Technology Stack

- React
- Vite
- Redux Toolkit
- Tailwind CSS
- React Router
- Hello Pangea DnD
- Recharts
- Tiptap
- DOMPurify
- Lucide React

## Installation

    npm install
    npm run dev

## Production Build

    npm run build

## Project Structure

    src/
      app/
      components/
      data/
      features/
      pages/
      services/
      utils/

## Current Limitations

This implementation is a frontend prototype.

Authentication and persistence use browser storage.
Workspace roles are local directory metadata, not
server-enforced permissions. Tasks are shared within
the browser rather than isolated by workspace.

Node.js, Express, PostgreSQL, Prisma, JWT authentication,
secure authorization and Socket.io collaboration
require backend implementation.

## Team

Tech Titans
