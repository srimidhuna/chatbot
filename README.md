# AI Workforce Assistant

A full-stack, multi-purpose AI assistant for academic learning, travel planning, and general questions.

![CI/CD](https://github.com/your-username/ai-workforce-assistant/actions/workflows/ci-cd.yml/badge.svg)
[![codecov](https://codecov.io/gh/your-username/ai-workforce-assistant/branch/main/graph/badge.svg)](https://codecov.io/gh/your-username/ai-workforce-assistant)

## 🚀 Features

- **Multi-Mode AI Assistant**: Switch between General, Academic, and Travel modes
- **Document Upload**: Upload and analyze PDF, TXT, DOCX, and MD files
- **Beautiful UI**: Modern, responsive glassmorphism design with dark/light themes
- **Real-time Chat**: Streaming-like responses with typing indicators
- **Secure API**: Rate limiting, CORS, and Helmet security headers
- **Fully Containerized**: Docker and Docker Compose support
- **CI/CD Pipeline**: Automated testing, building, and deployment

## 📋 Prerequisites

- Node.js 18+ 
- npm or yarn
- Docker (optional, for containerized deployment)

## 🛠️ Quick Start

### Local Development

1. **Clone the repository**
   ```bash
   git clone https://github.com/your-username/ai-workforce-assistant.git
   cd ai-workforce-assistant
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment**
   ```bash
   cp .env.example .env
   # Edit .env with your API keys
   ```

4. **Start development server**
   ```bash
   npm run dev
   ```

5. **Open in browser**
   ```
   http://localhost:3000
   ```

### Using Docker

1. **Build and run**
   ```bash
   docker-compose up --build
   ```

2. **Access the application**
   ```
   http://localhost:3000
   ```

## 🏗️ Project Structure

```
ai-workforce-assistant/
├── .github/
│   └── workflows/
│       └── ci-cd.yml          # CI/CD Pipeline
├── public/                     # Frontend (served statically)
│   ├── index.html
│   ├── styles.css
│   ├── components.css
│   ├── messages.css
│   └── app.js
├── server/                     # Backend API
│   ├── controllers/
│   │   ├── chatController.js
│   │   └── uploadController.js
│   ├── middleware/
│   │   ├── errorHandler.js
│   │   └── upload.js
│   ├── routes/
│   │   └── api.js
│   ├── services/
│   │   └── aiService.js
│   ├── utils/
│   │   └── logger.js
│   └── index.js               # Express entry point
├── tests/
│   └── api.test.js
├── uploads/                    # User uploaded files
├── logs/                       # Application logs
├── .env.example
├── .eslintrc.js
├── .gitignore
├── Dockerfile
├── docker-compose.yml
├── jest.config.js
├── package.json
└── README.md
```

## 🔌 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/health` | Health check |
| GET | `/api` | API information |
| GET | `/api/modes` | Get available modes |
| POST | `/api/chat` | Send chat message |
| GET | `/api/chat/history` | Get chat history |
| DELETE | `/api/chat/history` | Clear chat history |
| POST | `/api/upload` | Upload files |
| GET | `/api/uploads` | List uploaded files |
| DELETE | `/api/uploads/:fileId` | Delete a file |

### Chat API Example

```bash
curl -X POST http://localhost:3000/api/chat \
  -H "Content-Type: application/json" \
  -d '{"message": "Explain quantum computing", "mode": "academic"}'
```

## 🧪 Testing

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run linting
npm run lint

# Fix linting issues
npm run lint:fix
```

## 🔧 Configuration

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `NODE_ENV` | Environment mode | `development` |
| `PORT` | Server port | `3000` |
| `OPENAI_API_KEY` | OpenAI API key | - |
| `GROQ_API_KEY` | Groq API key (alternative) | - |
| `AI_BASE_URL` | Custom AI provider URL | OpenAI default |
| `AI_MODEL` | AI model to use | `gpt-3.5-turbo` |
| `CORS_ORIGIN` | Allowed CORS origins | `*` |
| `LOG_LEVEL` | Logging level | `info` |

### Using Groq Instead of OpenAI

```env
GROQ_API_KEY=your_groq_key
AI_BASE_URL=https://api.groq.com/openai/v1
AI_MODEL=llama-3.1-70b-versatile
```

## 🚢 Deployment

### Docker Deployment

```bash
# Build image
docker build -t ai-workforce-assistant .

# Run container
docker run -p 3000:3000 \
  -e OPENAI_API_KEY=your_key \
  ai-workforce-assistant
```

### Production with Docker Compose

```bash
docker-compose --profile production up -d
```

## 📊 CI/CD Pipeline

The GitHub Actions pipeline includes:

1. **Lint**: ESLint code quality checks
2. **Test**: Jest unit and integration tests
3. **Security**: npm audit and Snyk vulnerability scanning
4. **Build**: Docker image build and push to GHCR
5. **Deploy**: Automated deployment to staging/production
6. **Health Check**: Post-deployment verification

## 🔒 Security

- Helmet.js security headers
- Rate limiting (100 requests/15 min)
- CORS configuration
- Input validation
- File type restrictions
- Non-root Docker user

## 📝 License

MIT License - see [LICENSE](LICENSE) file

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📧 Support

For support, open an issue or contact the maintainers.

---

Built with ❤️ by AI Workforce Team
