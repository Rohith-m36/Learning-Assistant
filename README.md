# 💬 Personal Learning Assistant

A modern, ChatGPT-style RAG (Retrieval-Augmented Generation) application built with React.js, Tailwind CSS, Material-UI, and FastAPI. Upload PDF documents and have intelligent conversations with your content.

## ✨ Features

- **Modern ChatGPT-like Interface**: Clean, responsive design inspired by OpenAI's ChatGPT
- **PDF Document Upload**: Support for multiple PDF files
- **Intelligent Chat**: Ask questions about your uploaded documents
- **Multi-language Support**: English, Telugu, Hindi, French, Spanish
- **Real-time Typing Animation**: Smooth typing effect for AI responses
- **Mobile-Friendly**: Responsive design that works on all devices
- **Session Management**: Persistent chat sessions
- **Dark Mode Support**: Automatic dark mode detection

## 🛠️ Tech Stack

### Frontend
- **React.js 19** - Modern React with hooks
- **Tailwind CSS 4** - Utility-first CSS framework
- **Material-UI** - React component library
- **Lucide React** - Beautiful icons
- **Framer Motion** - Smooth animations
- **Vite** - Fast build tool

### Backend
- **FastAPI** - Modern Python web framework
- **LangChain** - LLM application framework
- **Groq + Llama3** - Fast LLM inference
- **FAISS** - Vector similarity search
- **HuggingFace Embeddings** - Text embeddings
- **PyPDF** - PDF document processing

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ and npm/yarn
- Python 3.8+
- Groq API key (get from [Groq Console](https://console.groq.com/))

### Automated Setup
```bash
# Run the setup script (recommended)
python setup.py
```

### Manual Setup

### Backend Setup

1. **Navigate to backend directory:**
   ```bash
   cd rag-app/backend
   ```

2. **Create virtual environment:**
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

3. **Install dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

4. **Create .env file:**
   ```bash
   # Copy template and edit with your keys
   cp .env.example .env
   # Edit .env file:
   # GROQ_API_KEY=your_groq_api_key_here
   # HF_TOKEN=your_huggingface_token_here  # Optional
   ```

5. **Start the backend server:**
   ```bash
   python main.py
   ```
   The API will be available at `http://localhost:8000`

### Frontend Setup

1. **Navigate to frontend directory:**
   ```bash
   cd rag-app/frontend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Create .env file:**
   ```bash
   # Copy template (usually no changes needed)
   cp .env.example .env
   ```

4. **Start the development server:**
   ```bash
   npm run dev
   ```
   The app will be available at `http://localhost:5173`

## 📱 Usage

1. **Upload Documents**: Click the upload area in the sidebar and select PDF files
2. **Process Documents**: Click "Upload & Process" to create embeddings
3. **Start Chatting**: Once processing is complete, ask questions about your documents
4. **Multi-language**: Select your preferred response language from the dropdown
5. **New Session**: Click "New Chat" to start fresh

## 🔧 Configuration

### Environment Variables

**Backend (.env):**
```env
GROQ_API_KEY=your_groq_api_key_here
HF_TOKEN=your_huggingface_token_here
```

**Frontend (.env):**
```env
VITE_API_URL=http://localhost:8000
VITE_APP_NAME=Personal Learning Assistant
VITE_APP_VERSION=1.0.0
```

## 📦 Build for Production

### Frontend
```bash
cd rag-app/frontend
npm run build
```

### Backend
```bash
cd rag-app/backend
pip install -r requirements.txt
uvicorn main:app --host 0.0.0.0 --port 8000
```

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 📁 File Management

### **What to Upload to Git:**
- ✅ All source code (`.py`, `.jsx`, `.js`, `.css`)
- ✅ Configuration files (`package.json`, `requirements.txt`)
- ✅ Documentation (`.md` files)
- ✅ Template files (`.env.example`)

### **What to Keep Private:**
- ❌ Environment files (`.env`)
- ❌ Dependencies (`node_modules/`, `venv/`)
- ❌ Generated data (`indexes/`, `sessions/`)
- ❌ Personal files (your PDFs, logs)

See [FILE_GUIDE.md](FILE_GUIDE.md) for detailed information.

## 🙏 Acknowledgments

- [OpenAI](https://openai.com/) for ChatGPT interface inspiration
- [Groq](https://groq.com/) for fast LLM inference
- [LangChain](https://langchain.com/) for the RAG framework
- [Tailwind CSS](https://tailwindcss.com/) for the styling system
