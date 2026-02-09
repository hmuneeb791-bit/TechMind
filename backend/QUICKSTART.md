# TeachMind Backend - Quick Start Guide

## Prerequisites
- Python 3.10 or higher
- Git
- (Optional) Ollama for local AI

## Installation Steps

### 1. Install Python Dependencies
```bash
pip install -r requirements.txt
```

### 2. Configure Environment
```bash
# Copy the example environment file
copy .env.example .env

# Edit .env and update:
# - SECRET_KEY (generate a secure random string)
# - OPENAI_API_KEY (if using OpenAI)
```

### 3. Run the Server
```bash
python main.py
```

Server starts at: `http://localhost:8000`

### 4. Test the API
```bash
# Open another terminal and run:
python test_auth.py
```

## First Steps

### Create Admin Account
```bash
# Use the API or run test_auth.py
# Default credentials created:
# Username: admin
# Password: admin123
```

### Access API Documentation
Open browser:
- Swagger UI: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc

### Test AI Features
1. Upload a PDF via `/content/upload`
2. Ingest it via `/agent/ingest`
3. Query via `/agent/query`

## Optional: Install Ollama (Local AI)

### Windows
1. Download from https://ollama.ai
2. Install Ollama
3. Pull a model:
```bash
ollama pull llama3
```

### Verify Ollama
```bash
# Should return list of models
curl http://localhost:11434/api/tags
```

## Docker Deployment

### Quick Start
```bash
docker-compose up -d
```

### Pull Ollama Model (in container)
```bash
docker exec -it techmind-ollama ollama pull llama3
```

## Troubleshooting

### Port Already in Use
Change port in `main.py`:
```python
uvicorn.run(app, host="0.0.0.0", port=8001)  # Changed from 8000
```

### Database Errors
Delete and recreate:
```bash
del techmind.db
python main.py  # Will auto-create tables
```

### Import Errors
Reinstall dependencies:
```bash
pip install --upgrade -r requirements.txt
```

## Next Steps

1. Read full documentation in README.md
2. Explore API at /docs
3. Review code structure
4. Customize for your needs

## Support

For issues, check:
- README.md for detailed docs
- /docs for API reference
- Source code comments
