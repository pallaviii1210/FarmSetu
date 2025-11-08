# Vercel Deployment Guide for FarmSetu

This guide will help you deploy both the Frontend and Backend of FarmSetu to Vercel.

## Prerequisites

1. **Vercel Account**: Sign up at [vercel.com](https://vercel.com)
2. **GitHub Account**: Your code should be on GitHub (recommended)
3. **MongoDB Atlas**: Cloud MongoDB database
4. **Razorpay Account**: For payment integration

## Deployment Strategy

We'll deploy:
- **Frontend** (React) → Vercel (Frontend)
- **Backend** (Express) → Vercel (Serverless Functions)

## Step 1: Deploy Backend to Vercel

### 1.1 Prepare Backend

1. Make sure your backend code is in the `Backend` folder
2. Ensure all dependencies are in `package.json`
3. The backend is configured to work as a serverless function

### 1.2 Deploy Backend

**Option A: Using Vercel CLI**

```bash
# Install Vercel CLI globally
npm install -g vercel

# Navigate to Backend directory
cd Backend

# Login to Vercel
vercel login

# Deploy
vercel

# Follow the prompts:
# - Set up and deploy? Yes
# - Which scope? Your account
# - Link to existing project? No
# - Project name? farmsetu-backend (or your choice)
# - Directory? ./
# - Override settings? No
```

**Option B: Using Vercel Dashboard**

1. Go to [vercel.com/dashboard](https://vercel.com/dashboard)
2. Click "Add New Project"
3. Import your Git repository
4. Set the root directory to `Backend`
5. Configure project settings:
   - **Framework Preset**: Other
   - **Root Directory**: `Backend`
   - **Build Command**: (leave empty)
   - **Output Directory**: (leave empty)
   - **Install Command**: `npm install`

### 1.3 Configure Backend Environment Variables

In Vercel Dashboard → Your Project → Settings → Environment Variables, add:

```
MONGO_URI=your_mongodb_atlas_connection_string
JWT_SECRET=your_jwt_secret_key
RAZORPAY_KEY_ID=rzp_test_YOUR_KEY_ID
RAZORPAY_KEY_SECRET=your_razorpay_key_secret
PORT=3000
```

**Important**: 
- Replace all placeholder values with your actual values
- Add these for all environments (Production, Preview, Development)
- After adding, redeploy the project

### 1.4 Get Backend URL

After deployment, Vercel will provide a URL like:
```
https://farmsetu-backend.vercel.app
```

**Save this URL** - you'll need it for the frontend configuration.

## Step 2: Deploy Frontend to Vercel

### 2.1 Update Frontend Configuration

1. The `base_url.js` is already configured to use environment variables
2. You'll set the API URL in Vercel environment variables

### 2.2 Deploy Frontend

**Option A: Using Vercel CLI**

```bash
# Navigate to Frontend directory
cd Frontend

# Deploy
vercel

# Follow the prompts:
# - Set up and deploy? Yes
# - Which scope? Your account
# - Link to existing project? No
# - Project name? farmsetu-frontend (or your choice)
# - Directory? ./
# - Override settings? No
```

**Option B: Using Vercel Dashboard**

1. Go to [vercel.com/dashboard](https://vercel.com/dashboard)
2. Click "Add New Project"
3. Import your Git repository (same repo, different project)
4. Set the root directory to `Frontend`
5. Configure project settings:
   - **Framework Preset**: Create React App
   - **Root Directory**: `Frontend`
   - **Build Command**: `npm run build`
   - **Output Directory**: `build`
   - **Install Command**: `npm install`

### 2.3 Configure Frontend Environment Variables

In Vercel Dashboard → Your Frontend Project → Settings → Environment Variables, add:

```
REACT_APP_API_URL=https://your-backend-url.vercel.app
```

**Important**: 
- Replace `https://your-backend-url.vercel.app` with your actual backend URL from Step 1.4
- Add this for all environments (Production, Preview, Development)
- After adding, redeploy the project

## Step 3: Update CORS Settings (if needed)

The backend already has CORS enabled. If you encounter CORS issues:

1. Update `Backend/index.js` to include your frontend URL:
```javascript
const corsOptions = {
  origin: [
    'https://your-frontend-url.vercel.app',
    'http://localhost:3000' // for local development
  ],
  credentials: true
};
app.use(cors(corsOptions));
```

## Step 4: Configure Razorpay

1. Go to [Razorpay Dashboard](https://dashboard.razorpay.com/)
2. Navigate to **Settings** → **Webhooks**
3. Add webhook URL: `https://your-backend-url.vercel.app/api/payment/webhook`
4. Select events: `payment.captured`, `payment.failed`

## Step 5: Test Deployment

1. **Test Backend**:
   - Visit: `https://your-backend-url.vercel.app/`
   - Should see: `{"message":"FarmSetu API is running"}`

2. **Test Frontend**:
   - Visit: `https://your-frontend-url.vercel.app`
   - Should see your application

3. **Test API Connection**:
   - Open browser console on frontend
   - Check if API calls are working
   - Verify no CORS errors

## Step 6: Update Razorpay with Production URL

1. Go to Razorpay Dashboard
2. Update your application settings with:
   - **Website URL**: `https://your-frontend-url.vercel.app`
   - **Webhook URL**: `https://your-backend-url.vercel.app/api/payment/webhook`

## Troubleshooting

### Backend Issues

**Problem**: Backend not starting
- **Solution**: Check environment variables are set correctly
- Check Vercel logs: Project → Deployments → Click on deployment → View Function Logs

**Problem**: MongoDB connection failing
- **Solution**: 
  - Verify MongoDB Atlas IP whitelist includes `0.0.0.0/0` (all IPs)
  - Check MongoDB connection string is correct
  - Verify database user has proper permissions

**Problem**: CORS errors
- **Solution**: Update CORS settings in `Backend/index.js` to include your frontend URL

### Frontend Issues

**Problem**: API calls failing
- **Solution**: 
  - Verify `REACT_APP_API_URL` is set correctly
  - Check browser console for errors
  - Verify backend is deployed and accessible

**Problem**: Build failing
- **Solution**: 
  - Check build logs in Vercel
  - Ensure all dependencies are in `package.json`
  - Verify Node.js version compatibility

### Payment Issues

**Problem**: Razorpay modal not opening
- **Solution**: 
  - Verify Razorpay keys are set in backend environment variables
  - Check browser console for errors
  - Verify Razorpay script is loaded

**Problem**: Payment verification failing
- **Solution**: 
  - Check backend logs
  - Verify `RAZORPAY_KEY_SECRET` is correct
  - Check payment verification endpoint

## Environment Variables Summary

### Backend (.env or Vercel)
```
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
RAZORPAY_KEY_ID=rzp_test_YOUR_KEY_ID
RAZORPAY_KEY_SECRET=your_razorpay_secret
PORT=3000
```

### Frontend (Vercel Environment Variables)
```
REACT_APP_API_URL=https://your-backend-url.vercel.app
```

## Custom Domains (Optional)

1. Go to Vercel Dashboard → Your Project → Settings → Domains
2. Add your custom domain
3. Follow DNS configuration instructions
4. Update Razorpay with new domain URLs

## Continuous Deployment

Vercel automatically deploys when you push to your connected Git repository:
- **Production**: Deploys from `main` or `master` branch
- **Preview**: Deploys from other branches

## Monitoring

1. **Vercel Analytics**: Enable in project settings
2. **Function Logs**: View in Vercel Dashboard → Deployments
3. **Error Tracking**: Consider adding Sentry or similar service

## Support

- **Vercel Docs**: [vercel.com/docs](https://vercel.com/docs)
- **Vercel Support**: [vercel.com/support](https://vercel.com/support)
- **Razorpay Docs**: [razorpay.com/docs](https://razorpay.com/docs)

## Next Steps

1. ✅ Deploy backend to Vercel
2. ✅ Deploy frontend to Vercel
3. ✅ Configure environment variables
4. ✅ Update Razorpay with production URLs
5. ✅ Test all functionality
6. ✅ Set up custom domain (optional)
7. ✅ Enable monitoring and analytics

Your FarmSetu application should now be live on Vercel! 🚀

