# Deployment Guide

## Prerequisites

- Docker and Docker Compose installed
- Node.js 18+ (for local development)
- MongoDB (local or cloud)

## Quick Start with Docker

### 1. Clone and Setup

\`\`\`bash
git clone <repository-url>
cd udyam-registration-clone
\`\`\`

### 2. Environment Configuration

Create environment files:

**backend/.env**
\`\`\`env
NODE_ENV=production
PORT=5000
MONGODB_URI=mongodb://admin:password123@mongodb:27017/udyam-registration?authSource=admin
CORS_ORIGIN=http://localhost:3000
\`\`\`

### 3. Start with Docker Compose

\`\`\`bash
docker-compose up -d
\`\`\`

This will start:
- MongoDB on port 27017
- Backend API on port 5000
- Frontend on port 3000

### 4. Initialize Database

\`\`\`bash
cd scripts
npm install
npm run init
npm run seed  # Optional: Add sample data
\`\`\`

## Manual Deployment

### Backend Deployment

\`\`\`bash
cd backend
npm install
npm start
\`\`\`

### Frontend Deployment

\`\`\`bash
cd frontend
npm install
npm run build
npm install -g serve
serve -s build -l 3000
\`\`\`

## Production Deployment

### 1. Cloud Database Setup

**MongoDB Atlas:**
1. Create cluster at mongodb.com
2. Get connection string
3. Update MONGODB_URI in environment

### 2. Backend Deployment (Heroku/Railway/Vercel)

\`\`\`bash
# Build backend image
docker build -t udyam-backend ./backend

# Deploy to your platform
# Set environment variables:
# - NODE_ENV=production
# - MONGODB_URI=<your-mongodb-connection-string>
# - PORT=5000
\`\`\`

### 3. Frontend Deployment (Netlify/Vercel)

\`\`\`bash
cd frontend
npm run build
# Deploy build/ directory to your platform
\`\`\`

## Environment Variables

### Backend
- `NODE_ENV`: production/development
- `PORT`: Server port (default: 5000)
- `MONGODB_URI`: MongoDB connection string
- `CORS_ORIGIN`: Frontend URL for CORS

### Frontend
- `REACT_APP_API_URL`: Backend API URL (if different from proxy)

## Health Checks

### Backend Health Check
\`\`\`bash
curl http://localhost:5000/health
\`\`\`

### Database Connection Test
\`\`\`bash
cd scripts
npm run stats
\`\`\`

## Monitoring

### Application Logs
\`\`\`bash
# Docker logs
docker-compose logs -f backend
docker-compose logs -f frontend

# PM2 (if using)
pm2 logs
\`\`\`

### Database Monitoring
\`\`\`bash
cd scripts
npm run stats  # Get database statistics
\`\`\`

## Backup and Recovery

### Create Backup
\`\`\`bash
cd scripts
npm run backup
\`\`\`

### Restore from Backup
\`\`\`bash
cd scripts
npm run restore path/to/backup-file.json
\`\`\`

## Security Considerations

1. **Environment Variables**: Never commit .env files
2. **Database Security**: Use strong passwords and connection encryption
3. **CORS**: Configure proper CORS origins
4. **Rate Limiting**: Implemented in backend
5. **Input Validation**: All inputs are validated
6. **HTTPS**: Use HTTPS in production

## Troubleshooting

### Common Issues

1. **Database Connection Failed**
   - Check MongoDB is running
   - Verify connection string
   - Check network connectivity

2. **CORS Errors**
   - Update CORS_ORIGIN environment variable
   - Check frontend URL configuration

3. **Build Failures**
   - Clear node_modules and reinstall
   - Check Node.js version compatibility

### Debug Mode

\`\`\`bash
# Backend debug
cd backend
DEBUG=* npm run dev

# Frontend debug
cd frontend
npm start
\`\`\`
