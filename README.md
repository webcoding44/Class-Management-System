# Classes — Learning Dashboard

A modern class-management dashboard designed to help educational teams organize classes, monitor trainee progress, and keep learning activities in one place.

![Classes Learning Dashboard](./SaaS.png)

## Overview

**Classes — Learning Dashboard** is an educational management interface for viewing class information and following learning activity. Its dashboard brings key information together, including class statistics, trainee and instructor details, learning materials, and class progress.

The current interface preview includes sample data. Replace it with live application data when connecting the project to your own environment.

## Highlights

- **Dashboard overview** — View at-a-glance figures for total classes, active classes, trainees, and learning materials.
- **Class management interface** — Browse classes and review class details in a visual card-based layout.
- **Learning progress** — See progress indicators for classes and follow weekly learning activity.
- **Trainee and instructor details** — View trainee summaries and the instructor associated with a class.
- **Learning resources** — See the learning materials associated with each class.
- **Groups and discussions** — Access dedicated areas for group organization and class discussions.

## Technology Stack

- **Framework:** Next.js 16
- **UI library:** React 19
- **Language:** TypeScript
- **Styling:** Tailwind CSS 4
- **Database:** PostgreSQL (`pg`)
- **ORM:** Drizzle ORM
- **Animation:** GSAP
- **Icons:** Lucide React

## Getting Started

### Prerequisites

- Node.js and npm
- PostgreSQL, if you are working with database-backed functionality

### Installation

1. Clone the repository:

   ```bash
   git clone https://github.com/webcoding44/Class-Management-System.git
   ```

2. Open the project directory:

   ```bash
   cd Class-Management-System
   ```

3. Install dependencies:

   ```bash
   npm install
   ```

4. Start the development server:

   ```bash
   npm run dev
   ```

5. Open [http://localhost:3000](http://localhost:3000) in your browser.

### Database

The project includes PostgreSQL and Drizzle ORM dependencies. Before using database-backed functionality, configure the PostgreSQL connection using the environment variables expected by the project's database configuration. Keep credentials in a local environment file and never commit secrets to the repository.

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Next.js development server. |
| `npm run build` | Build the application for production. |
| `npm run start` | Start the production server after building. |
| `npm run lint` | Run ESLint. |
| `npm run typecheck` | Run the TypeScript compiler without emitting files. |

## Project Status

The supplied dashboard screenshots are marked as preview mode and display sample data. Verify that database-backed workflows are connected to live data before interpreting dashboard figures as real operational data.

## Contributing

Suggestions, bug reports, and pull requests are welcome. For substantial changes, please open an issue first to discuss the proposed update.

## License

No license has been specified for this repository yet.
