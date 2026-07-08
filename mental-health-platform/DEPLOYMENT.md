# Deployment Instructions

This document outlines the steps to deploy the Mental Healthcare AI Platform.

## 1. Environment Variables

### Backend (`server/.env`)
- `MONGODB_URI`: Your MongoDB connection string (e.g., from MongoDB Atlas)
- `JWT_SECRET`: A secure random string for JWT signing
- `PORT`: Usually 5000 (Render will set this automatically)
- `HF_TOKEN`: Your Hugging Face API token for the Inference API

### Frontend (`client/.env.production`)
- `VITE_API_URL`: The URL of your deployed backend (e.g., `https://my-mental-health-api.onrender.com/api`)

---

## 2. Deploying the Backend (Render)

1. Create an account on [Render](https://render.com/).
2. Click **New +** and select **Web Service**.
3. Connect your GitHub repository containing this project.
4. Set the following configuration:
   - **Root Directory**: `mental-health-platform/server`
   - **Environment**: `Node`
   - **Build Command**: `npm install && npm install typescript -g && tsc`
   - **Start Command**: `node dist/index.js` (Ensure your `tsconfig.json` compiles to `dist`)
5. In the **Environment** tab, add the environment variables listed in Section 1.
6. Click **Create Web Service**. 

Wait for the deployment to finish and note the provided Render URL.

---

## 3. Deploying the Frontend (Vercel)

1. Create an account on [Vercel](https://vercel.com/).
2. Click **Add New** -> **Project**.
3. Import your GitHub repository.
4. Set the following configuration:
   - **Framework Preset**: `Vite`
   - **Root Directory**: `mental-health-platform/client`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
5. In the **Environment Variables** section, add `VITE_API_URL` pointing to your Render backend URL.
6. Click **Deploy**.

Vercel will build and deploy your React 19 application. Once finished, it will provide a live URL.

## Post-Deployment Validation

1. Visit your Vercel frontend URL.
2. Verify the 3D Spline Robot loads correctly on the Landing Page.
3. Test the Login/Registration flow (this confirms MongoDB connection via Render).
4. Go to the Chat Interface and test a message containing "sad" or "suicide" to ensure the Hugging Face AI and Crisis Mode trigger correctly.
