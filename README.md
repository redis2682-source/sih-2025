# POWERGRID IT Ticketing System

A comprehensive AI-based centralized IT ticketing system for POWERGRID with blockchain SLA management, built with Node.js, Express, MongoDB, and Solidity smart contracts.

## 🚀 Features

### Core Functionality
- **Centralized Ticket Management**: Unified ticketing system for all IT support requests
- **AI-Powered Classification**: Automatic ticket categorization, priority assignment, and solution suggestions
- **Blockchain SLA Management**: Smart contracts for transparent SLA tracking and enforcement
- **Multi-Source Ingestion**: Support for chatbot, email, GLPI, Solman, and web portal inputs
- **Knowledge Base**: Comprehensive self-service knowledge base with search capabilities
- **Team Management**: Advanced team structure with skill-based routing and capacity management

### Advanced Features
- **Real-time Notifications**: Email, SMS, and push notifications
- **Escalation Management**: Automated escalation based on SLA violations
- **Analytics & Reporting**: Comprehensive dashboards and performance metrics
- **Multi-language Support**: Support for 11 Indian languages
- **Role-based Access Control**: Granular permissions system
- **File Attachments**: Support for ticket attachments and knowledge base documents

## 🏗️ Architecture

### Backend Stack
- **Node.js** with Express.js framework
- **MongoDB** for data persistence
- **JWT** for authentication
- **Web3.js** for blockchain integration
- **Solidity** smart contracts for SLA management
- **Redis** for caching and session management

### Smart Contract Features
- SLA creation and tracking
- Automatic violation detection
- Escalation management
- Transparent audit trail

## 📁 Project Structure

```
sih/
├── config/
│   ├── database.js          # MongoDB connection configuration
│   └── blockchain.js        # Web3 and smart contract integration
├── controllers/
│   ├── authController.js    # Authentication logic
│   ├── ticketController.js  # Ticket management
│   ├── ingestionController.js # Multi-source data ingestion
│   └── knowledgeController.js # Knowledge base management
├── middleware/
│   └── auth.js             # JWT authentication middleware
├── models/
│   ├── User.js             # User schema with roles and permissions
│   ├── Ticket.js           # Ticket schema with SLA tracking
│   ├── Team.js             # Team management schema
│   └── KnowledgeBase.js    # Knowledge base article schema
├── routes/
│   ├── index.js            # Main router configuration
│   └── modules/
│       ├── auth.js         # Authentication routes
│       ├── tickets.js      # Ticket management routes
│       ├── ingestion.js    # Data ingestion routes
│       ├── knowledge.js    # Knowledge base routes
│       └── sla.js          # SLA and blockchain routes
├── contracts/
│   ├── SLAContract.sol     # Solidity smart contract
│   └── compiled/
│       └── SLAContract.json # Compiled contract ABI
├── server.js               # Main application entry point
├── package.json            # Dependencies and scripts
└── config.env              # Environment configuration
```

## 🛠️ Installation & Setup

### Prerequisites
- Node.js (>= 16.0.0)
- MongoDB
- Redis (optional, for caching)
- Ganache or Ethereum node (for blockchain features)

### 1. Clone the Repository
```bash
git clone https://github.com/redis2682-source/sih.git
cd sih
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Environment Configuration
Copy `config.env` and update the following variables:

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# Database
MONGODB_URI=mongodb://localhost:27017/powergrid-tickets
DB_NAME=powergrid-tickets

# Authentication
JWT_SECRET=your-super-secret-jwt-key
JWT_EXPIRE=7d

# Client Configuration
CLIENT_URL=http://localhost:3000

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

# Security
BCRYPT_ROUNDS=12

# Email Configuration
EMAIL_SERVICE=gmail
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password
EMAIL_FROM=POWERGRID IT Support <powergrid.tickets@gmail.com>

# SMS Configuration (Twilio)
TWILIO_ACCOUNT_SID=your-twilio-sid
TWILIO_AUTH_TOKEN=your-twilio-token
TWILIO_PHONE_NUMBER=your-twilio-number

# Redis Configuration
REDIS_URL=redis://localhost:6379
REDIS_PASSWORD=your-redis-password

# Blockchain Configuration
BLOCKCHAIN_NETWORK=ganache
BLOCKCHAIN_RPC_URL=http://localhost:7545
PRIVATE_KEY=your-private-key
CONTRACT_ADDRESS=your-contract-address

# External System Integration
GLPI_API_URL=your-glpi-url
GLPI_API_TOKEN=your-glpi-token
SOLMAN_API_URL=your-solman-url
SOLMAN_API_TOKEN=your-solman-token

# File Upload
MAX_FILE_SIZE=10485760
UPLOAD_PATH=./uploads

# Notifications
ENABLE_EMAIL_NOTIFICATIONS=true
ENABLE_SMS_NOTIFICATIONS=true
ENABLE_PUSH_NOTIFICATIONS=true

# SLA Configuration
DEFAULT_SLA_CRITICAL=60
DEFAULT_SLA_HIGH=240
DEFAULT_SLA_MEDIUM=480
DEFAULT_SLA_LOW=1440

# AI Service
AI_SERVICE_URL=http://localhost:8000
AI_API_KEY=your-ai-service-key
```

### 4. Database Setup
```bash
# Start MongoDB
mongod

# The application will automatically create necessary indexes
```

### 5. Blockchain Setup (Optional)
```bash
# Start Ganache or connect to Ethereum network
# Deploy the smart contract
npm run compile-contracts
npm run migrate
```

### 6. Start the Application
```bash
# Development mode
npm run dev

# Production mode
npm start
```

## 🔧 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user profile

### Tickets
- `POST /api/tickets` - Create new ticket
- `GET /api/tickets` - Get user's tickets
- `GET /api/tickets/:id` - Get specific ticket
- `PUT /api/tickets/:id` - Update ticket
- `DELETE /api/tickets/:id` - Delete ticket
- `POST /api/tickets/:id/comments` - Add comment
- `POST /api/tickets/:id/assign` - Assign ticket
- `POST /api/tickets/:id/escalate-if-violated` - Check and escalate if SLA violated
- `GET /api/tickets/onchain/:ticketNumber` - Get on-chain SLA details

### Knowledge Base
- `POST /api/knowledge` - Create knowledge article
- `GET /api/knowledge` - Search articles
- `GET /api/knowledge/:id` - Get specific article
- `PUT /api/knowledge/:id` - Update article

### Data Ingestion
- `POST /api/ingest` - Ingest tickets from external sources

### SLA & Blockchain
- `GET /api/sla/status` - Get blockchain network status
- `GET /api/sla/violated` - Get tickets with SLA violations

### Health Check
- `GET /health` - System health status

## 🎯 Key Features Explained

### SLA Management
The system uses smart contracts to ensure transparent and tamper-proof SLA tracking:
- Automatic SLA creation when tickets are created
- Real-time violation detection
- Automated escalation on violations
- Immutable audit trail on blockchain

### AI Integration
- Automatic ticket classification
- Priority assignment based on content analysis
- Solution suggestions from knowledge base
- Sentiment analysis for customer satisfaction

### Multi-Source Support
- **Chatbot**: Direct integration with AI chatbot
- **Email**: Email parsing and ticket creation
- **GLPI/Solman**: Webhook integration with existing systems
- **Web Portal**: Direct user interface
- **Mobile App**: API support for mobile applications

### Team Management
- Skill-based ticket routing
- Capacity management and load balancing
- Performance tracking and analytics
- Escalation path configuration

## 🔒 Security Features

- JWT-based authentication
- Role-based access control
- Rate limiting
- Input validation and sanitization
- Helmet.js for security headers
- CORS configuration
- Password hashing with bcrypt

## 📊 Monitoring & Analytics

- Real-time SLA tracking
- Performance metrics
- User activity monitoring
- System health checks
- Blockchain transaction monitoring

## 🚀 Deployment

### Docker Deployment
```bash
# Build Docker image
docker build -t powergrid-tickets .

# Run with Docker Compose
docker-compose up -d
```

### Production Considerations
- Use PM2 for process management
- Configure reverse proxy (Nginx)
- Set up SSL certificates
- Configure MongoDB replica set
- Use Redis for session storage
- Set up monitoring and logging

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Contact the development team
- Check the documentation

## 🔮 Future Enhancements

- Mobile application
- Advanced AI features
- Integration with more external systems
- Advanced analytics dashboard
- Multi-tenant support
- API versioning
- Webhook system for real-time updates

---

**Built with ❤️ for POWERGRID Corporation of India**
