# Library Management Hub - Setup Guide

## Quick Start

### Prerequisites
- Node.js 18+ and npm
- Angular CLI (`npm install -g @angular/cli`)
- Git

### Initial Setup

1. **Create Angular Project**:
```bash
ng new library-management-hub --routing --style=scss --strict --standalone
cd library-management-hub
```

2. **Install Dependencies**:
```bash
# Tailwind CSS
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init

# Signal Store and utilities
npm install @ngrx/signals
npm install date-fns

# Development tools
npm install --save-dev json-server concurrently prettier

# Optional: NgRx DevTools for debugging
npm install @ngrx/store-devtools
```

3. **Configure Tailwind**:

Create/update `tailwind.config.js`:
```javascript
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{html,ts}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#eff6ff',
          100: '#dbeafe',
          200: '#bfdbfe',
          300: '#93c5fd',
          400: '#60a5fa',
          500: '#3b82f6',
          600: '#2563eb',
          700: '#1d4ed8',
          800: '#1e40af',
          900: '#1e3a8a',
        },
        secondary: {
          50: '#f9fafb',
          100: '#f3f4f6',
          200: '#e5e7eb',
          300: '#d1d5db',
          400: '#9ca3af',
          500: '#6b7280',
          600: '#4b5563',
          700: '#374151',
          800: '#1f2937',
          900: '#111827',
        },
        success: {
          50: '#f0fdf4',
          100: '#dcfce7',
          500: '#10b981',
          600: '#059669',
          700: '#047857',
        },
        danger: {
          50: '#fef2f2',
          100: '#fee2e2',
          500: '#ef4444',
          600: '#dc2626',
          700: '#b91c1c',
        },
        warning: {
          50: '#fffbeb',
          100: '#fef3c7',
          500: '#f59e0b',
          600: '#d97706',
          700: '#b45309',
        }
      }
    }
  },
  plugins: [],
}
```

Update `src/styles.scss`:
```scss
@tailwind base;
@tailwind components;
@tailwind utilities;

/* Custom base styles */
@layer base {
  body {
    @apply bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100;
  }
}
```

4. **Setup TypeScript Path Aliases**:

Update `tsconfig.json`:
```json
{
  "compilerOptions": {
    "baseUrl": "./",
    "paths": {
      "@core/*": ["src/app/core/*"],
      "@shared/*": ["src/app/shared/*"],
      "@features/*": ["src/app/features/*"],
      "@environments/*": ["src/environments/*"]
    }
  }
}
```

5. **Create Folder Structure**:
```bash
cd src/app

# Core
mkdir -p core/models core/services core/interceptors core/guards

# Shared
mkdir -p shared/components shared/pipes shared/directives shared/utils

# Features
mkdir -p features/resources/{data,feature,ui}
mkdir -p features/notes/{data,feature,ui}
mkdir -p features/categories/{data,feature,ui}
mkdir -p features/tags/{data,feature,ui}
mkdir -p features/dashboard/{feature,ui}

# Layouts
mkdir -p layouts/main-layout layouts/auth-layout
```

6. **Setup Proxy for API**:

Create `proxy.conf.json` in project root:
```json
{
  "/api": {
    "target": "http://localhost:3000",
    "secure": false,
    "pathRewrite": {
      "^/api": ""
    },
    "changeOrigin": true,
    "logLevel": "debug"
  }
}
```

Update `angular.json`:
```json
{
  "projects": {
    "library-management-hub": {
      "architect": {
        "serve": {
          "options": {
            "proxyConfig": "proxy.conf.json"
          }
        }
      }
    }
  }
}
```

7. **Copy Configuration Files**:
- Copy `.vscode/settings.json` from this repo
- Copy `.prettierrc` from this repo
- Copy `db.json` from this repo
- Copy `.gitignore` from this repo

8. **Update package.json Scripts**:
```json
{
  "scripts": {
    "ng": "ng",
    "start": "ng serve",
    "build": "ng build",
    "watch": "ng build --watch --configuration development",
    "test": "ng test",
    "lint": "ng lint",
    "api": "json-server --watch db.json --port 3000",
    "dev": "concurrently \"npm run start\" \"npm run api\"",
    "format": "prettier --write \"src/**/*.{ts,html,scss,json}\"",
    "format:check": "prettier --check \"src/**/*.{ts,html,scss,json}\""
  }
}
```

## Running the Application

### Development Mode
```bash
# Start both Angular dev server and mock API
npm run dev

# Angular will be available at: http://localhost:4200
# Mock API will be available at: http://localhost:3000
```

### Individual Servers
```bash
# Start only Angular dev server
npm start

# Start only mock API server
npm run api
```

## Project Structure After Setup

```
library-management-hub/
├── .vscode/
│   ├── settings.json
│   └── extensions.json
├── src/
│   ├── app/
│   │   ├── core/
│   │   │   ├── models/
│   │   │   ├── services/
│   │   │   ├── interceptors/
│   │   │   └── guards/
│   │   ├── shared/
│   │   │   ├── components/
│   │   │   ├── pipes/
│   │   │   ├── directives/
│   │   │   └── utils/
│   │   ├── features/
│   │   │   ├── resources/
│   │   │   ├── notes/
│   │   │   ├── categories/
│   │   │   ├── tags/
│   │   │   └── dashboard/
│   │   ├── layouts/
│   │   ├── app.component.ts
│   │   ├── app.config.ts
│   │   └── app.routes.ts
│   ├── assets/
│   ├── environments/
│   ├── styles.scss
│   └── index.html
├── db.json
├── proxy.conf.json
├── tailwind.config.js
├── tsconfig.json
├── angular.json
├── package.json
├── .prettierrc
├── .gitignore
├── CLAUDE.md
├── SETUP.md
└── README.md
```

## Next Steps

1. **Create Core Models** (see CLAUDE.md for examples):
   - `core/models/resource.model.ts`
   - `core/models/note.model.ts`
   - `core/models/category.model.ts`
   - `core/models/tag.model.ts`

2. **Create Services**:
   - `core/services/base-http.service.ts`
   - `features/resources/data/resource.service.ts`
   - etc.

3. **Create Signal Stores**:
   - `features/resources/resources.store.ts`
   - `features/notes/notes.store.ts`
   - etc.

4. **Create Components**:
   - Start with shared components (buttons, cards, inputs)
   - Then create feature-specific UI components
   - Finally create smart components (pages)

5. **Setup Routing**:
   - Configure routes in `app.routes.ts`
   - Add navigation in layout

## Troubleshooting

### Issue: Tailwind classes not working
**Solution**:
- Verify `tailwind.config.js` has correct `content` paths
- Run `ng serve` with `--poll` flag on some systems
- Clear `.angular/cache` folder

### Issue: API calls returning 404
**Solution**:
- Verify mock API is running (`npm run api`)
- Check `proxy.conf.json` configuration
- Verify API calls use `/api` prefix

### Issue: TypeScript path aliases not working
**Solution**:
- Verify `tsconfig.json` has correct `baseUrl` and `paths`
- Restart VS Code / development server
- Check that paths don't include file extensions

### Issue: Changes not reflecting in browser
**Solution**:
- Hard refresh browser (Ctrl+Shift+R / Cmd+Shift+R)
- Clear browser cache
- Restart dev server

## VSCode Recommended Extensions

Install these extensions for the best development experience:
- Angular Language Service
- Prettier - Code formatter
- ESLint
- Tailwind CSS IntelliSense
- Material Icon Theme
- Angular Console

## Additional Resources

- [Angular Documentation](https://angular.dev)
- [NgRx Signals](https://ngrx.io/guide/signals)
- [Tailwind CSS](https://tailwindcss.com)
- [TypeScript](https://www.typescriptlang.org)
