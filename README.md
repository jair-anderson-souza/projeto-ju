# LinkedIn Clone - Microservices Architecture

A LinkedIn-style application with dual database architecture featuring Neo4j for relationship data and MySQL for transactional data.

## 🏗️ Architecture Overview

This project implements a microservices architecture with two main services:

### Core Service (MySQL)
- **Port**: 3001
- **Database**: MySQL 8.0
- **Purpose**: Handles transactional data (users, posts, comments, jobs, companies, messages)
- **Features**: JWT authentication, pagination, validation, file upload support

### People Graph Service (Neo4j)
- **Port**: 3002  
- **Database**: Neo4j 5.11
- **Purpose**: Manages relationship data and graph operations
- **Features**: Connection recommendations, shortest paths, affinity ranking, skill endorsements

## 🚀 Quick Start

### Prerequisites
- Node.js 16+ 
- Docker & Docker Compose
- Git

### 1. Clone and Setup
```bash
git clone <repository-url>
cd linkedin-clone
npm run install-all
```

### 2. Environment Configuration
Copy the environment files and configure them:

```bash
# Core Service
cp core-service/env.example core-service/.env
# Edit core-service/.env with your configuration

# Graph Service  
cp people-graph-service/env.example people-graph-service/.env
# Edit people-graph-service/.env with your configuration
```

### 3. Start Databases
```bash
npm run docker:up
```

Wait for databases to be ready:
- MySQL: http://localhost:3306
- Neo4j Browser: http://localhost:7474 (neo4j/neo4jpassword)

### 4. Initialize Core Service Database
```bash
cd core-service
npm run migrate
npm run seed
```

### 5. Start Services
```bash
# Development mode (both services)
npm run dev

# OR start individually
npm run dev:core    # Core service only
npm run dev:graph   # Graph service only
```

## 📚 API Documentation

### Core Service Endpoints

#### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `GET /api/auth/profile` - Get current user profile

#### Users
- `GET /api/users` - Get all users (with filtering)
- `GET /api/users/:id` - Get specific user
- `PUT /api/users/:id` - Update user profile
- `DELETE /api/users/:id` - Delete user account

#### Posts
- `GET /api/posts` - Get all posts (with filtering)
- `POST /api/posts` - Create new post
- `GET /api/posts/:id` - Get specific post
- `PUT /api/posts/:id` - Update post
- `DELETE /api/posts/:id` - Delete post
- `POST /api/posts/:id/like` - Like a post

### Graph Service Endpoints

#### Connections
- `POST /api/graph/connect/:userId/:targetId` - Connect two users
- `GET /api/graph/suggestions/:userId` - Get connection suggestions
- `GET /api/graph/shortest-path?from=&to=` - Find shortest connection path
- `GET /api/graph/people-you-may-know` - Get people recommendations
- `GET /api/graph/connections/count/:userId` - Get connection count
- `GET /api/graph/connections/mutual/:userId` - Get mutual connections
- `GET /api/graph/affinity-ranking` - Get affinity-based recommendations

#### Skills & Endorsements
- `POST /api/graph/endorse/:userId/:skillId` - Endorse user skill

#### Company Operations
- `POST /api/graph/follow/company/:companyId` - Follow company
- `POST /api/graph/work-experience` - Add work experience

#### Sync Operations
- `POST /api/graph/sync/user` - Sync user to graph database
- `POST /api/graph/sync/company` - Sync company to graph database

## 🛢️ Database Schemas

### MySQL Tables

#### Users
```sql
- id (Primary Key)
- email (Unique)
- password (Hashed)
- first_name, last_name
- headline, summary
- profile_image_url
- location, industry
- date_of_birth
- status (active/inactive/suspended)
- created_at, updated_at
```

#### Companies
```sql
- id (Primary Key)
- name, description
- industry, website
- logo_url, location
- size, founded_date
- status, timestamps
```

#### Posts
```sql
- id (Primary Key)
- user_id (Foreign Key)
- content, media_urls (JSON)
- likes_count, comments_count, shares_count
- visibility (public/connections/private)
- status, timestamps
```

### Neo4j Graph Model

#### Nodes
- `User`: id, email, firstName, lastName, headline, location, industry
- `Company`: id, name, description, industry, location
- `Skill`: name

#### Relationships
- `(:User)-[:CONNECTED_TO]-(:User)`: User connections
- `(:User)-[:FOLLOWS]->(:Company)`: Following companies
- `(:User)-[:WORKED_AT]->(:Company)`: Work experience
- `(:User)-[:ENDORSED]->(:User)`: Skill endorsements
- `(:User)-[:HAS_SKILL]->(:Skill)`: User skills

## 🧪 Testing with Postman

Import the provided collection: `postman-collection.json`

### Test Flow:
1. **Register/Login** - Get authentication token
2. **Create User Data** - Posts, profile updates
3. **Sync to Graph** - Sync user/company data to Neo4j
4. **Test Graph Operations** - Connections, recommendations
5. **Verify Relationships** - Check graph queries

### Collection Variables:
- `core_service_url`: http://localhost:3001/api
- `graph_service_url`: http://localhost:3002/api  
- `auth_token`: Auto-set after login
- `user_id`: Auto-set after login

## 🔧 Development

### Project Structure
```
linkedin-clone/
├── core-service/           # MySQL-based transactional service
│   ├── src/
│   │   ├── controllers/    # Route handlers
│   │   ├── models/        # Database models
│   │   ├── routes/        # API routes
│   │   ├── middleware/    # Auth, validation middleware  
│   │   ├── config/        # Database, app configuration
│   │   └── utils/         # Validation schemas
│   ├── migrations/        # Database migrations
│   └── seeds/            # Seed data
├── people-graph-service/  # Neo4j-based graph service
│   └── src/
│       ├── controllers/   # Graph route handlers
│       ├── services/      # Graph business logic
│       ├── routes/        # Graph API routes
│       ├── middleware/    # Authentication
│       └── config/        # Neo4j configuration
└── docker-compose.yml     # Database services
```

### Adding New Features

#### Core Service
1. Create migration: `knex migrate:make feature_name`
2. Add model in `src/models/`
3. Create controller in `src/controllers/`
4. Add routes in `src/routes/`
5. Update validation schemas in `src/utils/validation.js`

#### Graph Service  
1. Add Cypher queries to `src/services/graphService.js`
2. Create controller methods in `src/controllers/graphController.js`
3. Add routes in `src/routes/graph.js`

## 🚦 Health Checks

- Core Service: http://localhost:3001/api/health
- Graph Service: http://localhost:3002/api/health

## 📊 Key Features Implemented

### Core Service Features
✅ User authentication with JWT  
✅ User registration and profile management  
✅ Post creation, editing, and deletion  
✅ Post likes and engagement tracking  
✅ Server-side validation with Joi  
✅ Pagination and filtering  
✅ Comprehensive error handling  
✅ Structured logging with Winston  

### Graph Service Features  
✅ User connection management  
✅ Connection suggestions (2nd degree)  
✅ Shortest path finding  
✅ "People you may know" recommendations  
✅ Mutual connections discovery  
✅ Skill endorsements  
✅ Company following  
✅ Work experience tracking  
✅ Affinity-based ranking algorithm  

### Graph Algorithms Implemented
✅ **Connection Count**: Count user's direct connections  
✅ **Shortest Path**: Find minimum connection path between users  
✅ **Mutual Friends**: Find common connections between users  
✅ **Affinity Ranking**: Multi-factor recommendation algorithm considering:
   - Mutual connections (weight: 3)
   - Common skills (weight: 2)  
   - Same companies (weight: 4)
   - Same industry (weight: 2)
   - Same location (weight: 1)

## 🔒 Security Features

- JWT-based authentication
- Password hashing with bcrypt
- Input validation and sanitization
- CORS configuration
- Helmet.js security headers
- SQL injection prevention with parameterized queries
- Cypher injection prevention with parameterized queries

## 🐳 Docker Services

The `docker-compose.yml` includes:
- **MySQL 8.0**: Transactional database
- **Neo4j 5.11**: Graph database with APOC plugins
- **Redis**: Caching layer (configured but not implemented in this version)

## 🔗 Service Communication

Services communicate via HTTP REST APIs. The graph service validates authentication by calling the core service's profile endpoint.

## 📈 Performance Considerations

- Database indexes on frequently queried fields
- Connection pooling for MySQL
- Neo4j constraints and indexes for optimal graph traversal
- Pagination on all list endpoints
- Efficient Cypher queries with appropriate MATCH patterns

## 🚧 Future Enhancements

- [ ] Real-time messaging with WebSockets
- [ ] File upload and storage integration
- [ ] Advanced search with Elasticsearch
- [ ] Caching layer with Redis
- [ ] Message queues for async processing
- [ ] Notification system
- [ ] Admin dashboard
- [ ] API rate limiting
- [ ] Comprehensive test suites
- [ ] CI/CD pipeline
- [ ] Production deployment configuration

## 📝 License

MIT License - See LICENSE file for details

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

---

**Built with ❤️ using Node.js, MySQL, Neo4j, and Docker**
