# Campus Lost & Found

A campus lost-and-found board built with React, Vite, Express, and MongoDB. Express serves both the `/api/v1` API and the production React app from one service.

## Requirements

- Node.js 20 or newer
- MongoDB running locally, or a MongoDB Atlas connection string

## Local development

1. Make sure MongoDB is installed and running locally. By default, the API connects to `mongodb://localhost:27017/campus_lost_found`. To use another database, copy `.env.example` to `.env` and set `MONGODB_URI`.
2. Install dependencies from the repository root:

   ```sh
   npm install
   ```

3. Start the API and Vite development server:

   ```sh
   npm run dev
   ```

   The API runs on `http://localhost:5000`; Vite runs on `http://localhost:5173` and proxies API requests to Express.

Reports include the date and time they were lost or found. Search matches item names, descriptions, locations, and typed ISO dates (`YYYY-MM-DD` or `YYYY-MM`); the From/To controls filter a date range. An optional phone number appears publicly as a call link. Use the edit control on a card or table row to update a report; MongoDB refreshes its `updatedAt` timestamp.

### Try the frontend without MongoDB

Run the demo mode to use 15 built-in sample reports without starting the API:

```sh
npm run dev:demo
```

In demo mode you can search, filter, submit, edit, and remove reports. Changes are held in browser memory and reset on refresh; they are not saved to MongoDB. Sample phone numbers are fictional and do not reach real people.

## Build and test

```sh
npm run build
npm test
npm run test:e2e
```

The API tests use `mongodb-memory-server` and do not require a separate MongoDB instance.
The first E2E run may require installing the Playwright browser with `npx playwright install chromium`.
If Chrome or Edge is already installed, you can set `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` to its executable instead.

## Deploy the frontend to Render

The root `render.yaml` defines a Render Static Site. It builds and publishes `client/dist` with `VITE_DEMO_MODE=true`, so the frontend runs without the Express API or MongoDB. The deployed sample reports are for preview only; user changes are not persisted.

### Push to GitHub

After creating an empty GitHub repository, run:

```sh
git add .
git commit -m "Build Campus Lost & Found portal"
git remote add origin https://github.com/YOUR-USERNAME/YOUR-REPOSITORY.git
git push -u origin main
```

### Deploy

1. Push this repository to GitHub.
2. In Render, choose **New + → Blueprint**, select the repository, and apply the `render.yaml` Blueprint.
3. Render builds and deploys the static frontend. No backend or database environment variables are needed for this demo deployment.

To deploy a fully functional, persistent portal later, deploy the Express API separately and change the frontend from demo mode to use that API.
