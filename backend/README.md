# TeachMind Intelligent Education System - Backend

Production-ready, modular, cost-efficient backend for an AI-powered personalized education platform.

## 🚀 Features

### Core Features
- **Multi-Role Authentication** - JWT-based auth with Admin/Teacher/Student/Visitor roles
- **Content Management** - Upload and manage PDFs, videos, images, audio files
- **Real-time Messaging** - WebSocket-based chat with history and search
- **AI Agents** - Hybrid Ollama + OpenAI with multi-agent orchestration
- **RAG System** - Document ingestion, embeddings, FAISS vector search
- **Analytics & Progress** - Student analytics, learning streaks, dashboards
- **Quiz System** - AI-generated quizzes with auto-grading
- **Global Search** - Search across all content types

### Technical Highlights
- **Hybrid AI** - Ollama (free, local) + OpenAI (fallback) for cost optimization
- **Multi-Agent Architecture** - Orchestrator, RAG, and Learning agents
- **Role-Based Access Control** - Fine-grained permissions
- **RESTful API** - 30+ endpoints with OpenAPI documentation
- **WebSocket Support** - Real-time chat and notifications

## 📋 Requirements

- Python 3.10+
- SQLite (development) / PostgreSQL (production)
- Ollama (optional, for local AI)
- OpenAI API key (optional, for fallback)

## 🛠️ Installation

### 1. Clone Repository
```bash
git clone <repository-url>
cd "TechMind Edu System"
```

### 2. Create Virtual Environment
```bash
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

### 3. Install Dependencies
```bash
pip install -r requirements.txt
```

### 4. Configure Environment
```bash
cp .env.example .env
# Edit .env with your configuration
```

### 5. Run Application
```bash
python main.py
```

Server will start at `http://localhost:8000`

## 🐳 Docker Deployment

### Quick Start
```bash
docker-compose up -d
```

This starts:
- FastAPI backend (port 8000)
- Ollama AI service (port 11434)

### Pull Ollama Model
```bash
docker exec -it techmind-ollama ollama pull llama3
```

## 📚 API Documentation

Once running, visit:
- **Swagger UI**: `http://localhost:8000/docs`
- **ReDoc**: `http://localhost:8000/redoc`

## 🔑 API Endpoints

### Authentication
- `POST /auth/register` - Register new user
- `POST /auth/login` - Login and get JWT token
- `GET /auth/me` - Get current user profile

### Content Management
- `POST /content/upload` - Upload files or external links
- `GET /content/` - List all content
- `GET /content/{id}/download` - Download file

### Chat & Messaging
- `WS /chat/ws/{room_id}` - WebSocket chat connection
- `GET /chat/rooms/{room_id}/messages` - Get chat history

### AI Agents
- `POST /agent/query` - Query AI with auto-routing
- `POST /agent/ingest` - Ingest document into RAG
- `GET /agent/search` - Search knowledge base

### Analytics
- `POST /analytics/track` - Track student progress
- `GET /analytics/dashboard` - Get role-based dashboard
- `GET /analytics/stats` - Get completion statistics

### Quiz & Assessment
- `POST /features/quiz/generate` - AI-generate quiz
- `POST /features/quiz/submit` - Submit quiz answers
- `GET /features/quiz/history` - Get quiz history

### Search
- `POST /features/search` - Global search
- `GET /features/search/content` - Search by content type

## 🏗️ Project Structure

```
TechMind Edu System/
├── agents/              # Multi-agent system
│   ├── orchestrator.py  # Main orchestrator
│   ├── rag_agent.py     # RAG-based Q&A
│   └── learning_agent.py # Learning assistant
├── agent_api/           # Agent API endpoints
├── analytics/           # Analytics engine
├── analytics_api/       # Analytics endpoints
├── auth/                # Authentication
├── chat/                # Real-time messaging
├── content/             # Content management
├── db/                  # Database models
├── features/            # Quiz & search
├── quiz/                # Quiz system
├── rag/                 # RAG pipeline
├── utils/               # Utilities
├── config/              # Configuration
├── main.py              # FastAPI app
└── requirements.txt     # Dependencies
```

## ⚙️ Configuration

Edit `.env` file:

```env
# Application
APP_NAME="TeachMind Backend"
SECRET_KEY=your-secret-key-here

# Database
DATABASE_URL=sqlite:///./techmind.db

# AI Configuration
OLLAMA_BASE_URL=http://localhost:11434
OLLAMA_MODEL=llama3
OPENAI_API_KEY=your-openai-key  # Optional
AI_CONFIDENCE_THRESHOLD=0.7

# RAG
EMBEDDING_MODEL=sentence-transformers/all-MiniLM-L6-v2
VECTOR_STORE_PATH=./data/vector_store

# CORS
CORS_ORIGINS=http://localhost:3000,http://localhost:5173
```

## 🧪 Testing

### Run Authentication Tests
```bash
python test_auth.py
```

### Test AI Endpoints
```bash
# Ensure server is running
python test_phase2.py
```

## 📊 Database Schema

12 tables:
- **User** - User accounts
- **StudentProfile** / **TeacherProfile** - Role-specific profiles
- **Content** - Uploaded content metadata
- **Document** - Processed document chunks
- **Embedding** - Vector embeddings
- **Message** - Chat messages
- **Quiz** / **QuizResult** - Assessments
- **Progress** - Student progress tracking
- **AgentLog** - AI agent activity logs
- **Approval** - Account approval workflow

## 🤖 AI Architecture

### Hybrid AI Engine
1. **Primary**: Ollama (local, free) - llama3, mistral
2. **Fallback**: OpenAI - gpt-4o-mini (low confidence or Ollama unavailable)
3. **Cost Control**: Daily token limits, confidence thresholds

### Multi-Agent System
- **Orchestrator**: Routes queries to appropriate agent
- **RAG Agent**: Document-based Q&A
- **Learning Agent**: Personalized learning assistance

### RAG Pipeline
1. PDF processing (PyMuPDF)
2. Text chunking (500 chars, 50 overlap)
3. Embedding generation (sentence-transformers)
4. FAISS vector indexing
5. Semantic search and retrieval

## 🔒 Security

- Password hashing with bcrypt
- JWT token authentication
- Role-based access control
- File type validation
- CORS configuration
- Soft delete for content

## 📈 Analytics Features

- **Student Analytics**: Completion stats, learning streaks, quiz performance
- **Teacher Dashboard**: Class analytics, popular content
- **Admin Dashboard**: System-wide statistics
- **Progress Tracking**: Time spent, completion percentage
- **Weekly Activity**: Charts and trends

## 🚦 Production Checklist

- [ ] Change `SECRET_KEY` in `.env`
- [ ] Configure PostgreSQL (optional)
- [ ] Set up OpenAI API key
- [ ] Configure CORS origins
- [ ] Install Ollama and pull models
- [ ] Set up reverse proxy (nginx)
- [ ] Enable HTTPS
- [ ] Configure backup strategy
- [ ] Set up monitoring

## 📝 License

[Your License Here]

## 👥 Authors

[Your Name]

## 🙏 Acknowledgments

- FastAPI
- LangChain
- Sentence-Transformers
- FAISS
- Ollama
