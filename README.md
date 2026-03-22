# Full-Stack Next.js + Express (No TypeScript)

This project is a modern boilerplate for building full-stack applications using Next.js for the frontend and Express for the backend. It uses **JSX** components and standard **JavaScript** only.

## Project Structure

- `client/`: Next.js application (Frontend)
- `server/`: Express application (Backend API)
- `package.json`: Root manager for running both services.

## Getting Started

To run the entire project (Client & Server) simultaneously, follow these steps:

1. **Install Dependencies** (if not already done):
   ```bash
   # From the root directory
   npm install
   ```

2. **Run the Project**:
   ```bash
   npm start
   ```
   - Client will be available at: [http://localhost:3000](http://localhost:3000)
   - Server will be available at: [http://localhost:5000](http://localhost:5000)

## Features Included

- **Next.js**: Modern frontend with Pages router.
- **Express**: Robust backend with API routing.
- **CORS Support**: Pre-configured to allow frontend-backend communication.
- **Nodemon**: Automatic server restarts during development.
- **Concurrently**: Run both apps with one command.
- **Aesthetic UI**: Premium minimalist design with dark mode support.

## Backend API

- `GET /api/message`: Returns a simple message to verify the connection.

Happy coding, Sanu! 🚀
