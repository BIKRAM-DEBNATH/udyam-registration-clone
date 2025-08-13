# Database Setup Guide

## Prerequisites

- MongoDB installed and running locally or MongoDB Atlas connection string
- Node.js installed

## Setup Instructions

### 1. Install Dependencies

\`\`\`bash
cd scripts
npm install
\`\`\`

### 2. Environment Variables

Create a `.env` file in the backend directory:

\`\`\`env
MONGODB_URI=mongodb://localhost:27017/udyam-registration
# OR for MongoDB Atlas:
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/udyam-registration
\`\`\`

### 3. Initialize Database

\`\`\`bash
cd scripts
npm run init
\`\`\`

This will:
- Connect to MongoDB
- Create necessary indexes
- Set up collections

### 4. Seed Sample Data (Optional)

\`\`\`bash
npm run seed
\`\`\`

This will populate the database with sample form submissions for testing.

### 5. View Database Statistics

\`\`\`bash
npm run stats
\`\`\`

## Database Management

### Backup Database

\`\`\`bash
npm run backup
\`\`\`

Creates a timestamped backup file in the `backups/` directory.

### Restore Database

\`\`\`bash
npm run restore path/to/backup-file.json
\`\`\`

### Manual Operations

You can also run individual scripts:

\`\`\`bash
node init-database.js
node seed-database.js
node backup-database.js
node database-stats.js
node restore-database.js backup-file.json
\`\`\`

## Database Schema

### FormData Collection

\`\`\`javascript
{
  step: Number,           // 1 or 2
  formData: Object,       // Form field data
  validationErrors: Array, // Validation error history
  isComplete: Boolean,    // Registration completion status
  submittedAt: Date,      // Submission timestamp
  createdAt: Date,        // Document creation
  updatedAt: Date         // Last update
}
\`\`\`

### Indexes

- `step`: For filtering by form step
- `submittedAt`: For chronological queries
- `isComplete`: For completion status filtering
- `formData.email`: For email lookups (sparse)
- `formData.mobile`: For mobile number lookups (sparse)

## Production Considerations

1. **Security**: Use MongoDB Atlas or secure your local MongoDB instance
2. **Backups**: Set up automated backups using MongoDB tools
3. **Monitoring**: Implement database monitoring and alerting
4. **Scaling**: Consider sharding for high-volume applications
5. **Indexes**: Monitor and optimize indexes based on query patterns
