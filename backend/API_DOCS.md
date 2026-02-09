# API Documentation

## Base URL
```
http://localhost:8000
```

## Authentication

All endpoints except `/auth/register` and `/auth/login` require authentication via JWT bearer token.

### Get Token
```http
POST /auth/login
Content-Type: application/json

{
  "username": "admin",
  "password": "admin123"
}
```

Response:
```json
{
  "access_token": "eyJ0eXAiOiJKV1QiLCJhbGc...",
  "token_type": "bearer"
}
```

### Use Token
```http
GET /auth/me
Authorization: Bearer eyJ0eXAiOiJKV1QiLCJhbGc...
```

## Endpoints Overview

### Authentication (`/auth`)
| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/auth/register` | Register new user | No |
| POST | `/auth/login` | Login and get token | No |
| GET | `/auth/me` | Get current user | Yes |

### Content Management (`/content`)
| Method | Endpoint | Description | Roles |
|--------|----------|-------------|-------|
| POST | `/content/upload` | Upload file/URL | Teacher, Admin |
| GET | `/content/` | List content | All |
| GET | `/content/{id}` | Get content details | All |
| PUT | `/content/{id}` | Update content | Owner, Admin |
| DELETE | `/content/{id}` | Delete content | Owner, Admin |
| GET | `/content/{id}/download` | Download file | All |

### Chat & Messaging (`/chat`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| WS | `/chat/ws/{room_id}?token=...` | WebSocket connection |
| GET | `/chat/rooms/{room_id}/messages` | Get chat history |
| GET | `/chat/rooms/{room_id}/search?q=...` | Search messages |
| GET | `/chat/conversations` | Get user conversations |
| GET | `/chat/rooms/{room_id}/online` | Get online users |

### AI Agents (`/agent`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/agent/query` | Query AI system |
| POST | `/agent/ingest` | Ingest document to RAG |
| GET | `/agent/search?q=...` | Search knowledge base |
| POST | `/agent/context` | Context-aware query |

### Analytics (`/analytics`)
| Method | Endpoint | Description | Roles |
|--------|----------|-------------|-------|
| POST | `/analytics/track` | Track progress | Student |
| GET | `/analytics/progress` | Get user progress | All |
| GET | `/analytics/stats` | Get completion stats | All |
| GET | `/analytics/recent` | Recent activity | All |
| GET | `/analytics/student/{id}` | Student analytics | Teacher, Admin |
| GET | `/analytics/dashboard` | Role-based dashboard | All |
| GET | `/analytics/class` | Class analytics | Teacher, Admin |

### Quiz & Assessment (`/features/quiz`)
| Method | Endpoint | Description | Roles |
|--------|----------|-------------|-------|
| POST | `/features/quiz/create` | Create quiz | Teacher, Admin |
| POST | `/features/quiz/generate` | AI-generate quiz | Teacher, Admin |
| GET | `/features/quiz/{id}` | Get quiz | All |
| GET | `/features/quiz/content/{id}` | Get content quizzes | All |
| POST | `/features/quiz/submit` | Submit answers | Student |
| GET | `/features/quiz/results/{id}` | Get results | All |
| GET | `/features/quiz/history` | Quiz history | Student |

### Search (`/features/search`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/features/search` | Global search |
| GET | `/features/search/content?content_type=...` | Search by type |

## Request/Response Examples

### Register User
```http
POST /auth/register
Content-Type: application/json

{
  "username": "student1",
  "email": "student1@example.com",
  "password": "password123",
  "role": "student"
}
```

### Upload Content
```http
POST /content/upload
Authorization: Bearer {token}
Content-Type: multipart/form-data

title: "Introduction to Python"
content_type: "pdf"
description: "Python basics tutorial"
category: "Programming"
file: (binary file data)
```

### Query AI Agent
```http
POST /agent/query
Authorization: Bearer {token}
Content-Type: application/json

{
  "query": "Explain photosynthesis",
  "force_agent": "rag"
}
```

Response:
```json
{
  "success": true,
  "response": "Photosynthesis is the process by which...",
  "agent_used": "rag",
  "confidence": 0.85,
  "metadata": {
    "provider": "ollama",
    "model": "llama3",
    "has_context": true
  }
}
```

### Track Progress
```http
POST /analytics/track
Authorization: Bearer {token}
Content-Type: application/json

{
  "content_id": 1,
  "time_spent": 120,
  "progress_percentage": 50
}
```

### Generate Quiz
```http
POST /features/quiz/generate
Authorization: Bearer {token}
Content-Type: application/json

{
  "content_id": 1,
  "num_questions": 5,
  "difficulty": "medium"
}
```

### Global Search
```http
POST /features/search
Authorization: Bearer {token}
Content-Type: application/json

{
  "query": "python tutorial",
  "search_types": ["content", "documents"],
  "limit": 10
}
```

## WebSocket Chat

### Connect
```javascript
const ws = new WebSocket('ws://localhost:8000/chat/ws/room-1?token=YOUR_JWT_TOKEN');

ws.onmessage = (event) => {
  const data = JSON.parse(event.data);
  console.log('Message:', data);
};
```

### Send Message
```javascript
ws.send(JSON.stringify({
  content: "Hello, world!",
  recipient_id: null,
  is_group: true
}));
```

## Error Responses

### 401 Unauthorized
```json
{
  "detail": "Not authenticated"
}
```

### 403 Forbidden
```json
{
  "detail": "Not authorized to access this resource"
}
```

### 404 Not Found
```json
{
  "detail": "Content not found"
}
```

### 422 Validation Error
```json
{
  "detail": [
    {
      "loc": ["body", "email"],
      "msg": "field required",
      "type": "value_error.missing"
    }
  ]
}
```

## Rate Limiting

- OpenAI API: Configurable daily token limit (default: 100,000)
- No rate limiting on Ollama endpoints

## Best Practices

1. **Always use HTTPS in production**
2. **Store tokens securely (localStorage/sessionStorage)**
3. **Implement token refresh logic**
4. **Handle WebSocket reconnection**
5. **Validate file uploads client-side**
6. **Use pagination for large result sets**

## Testing with cURL

### Login
```bash
curl -X POST "http://localhost:8000/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}'
```

### Query AI
```bash
curl -X POST "http://localhost:8000/agent/query" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"query":"What is machine learning?"}'
```

For complete interactive documentation, visit `/docs` endpoint.
