# 📁 File Management Guide

## 🎯 Quick Reference

### ✅ **ALWAYS UPLOAD TO GIT**
```
📄 Source code files (.py, .jsx, .js, .css, .html)
📄 Configuration files (.json, .js config files)
📄 Documentation (.md files)
📄 Package files (package.json, requirements.txt)
📄 Template files (.env.example)
📄 Scripts (start-dev.sh, setup.py)
```

### ❌ **NEVER UPLOAD TO GIT**
```
🔒 Environment files (.env)
📁 Dependencies (node_modules/, venv/)
📁 Build outputs (dist/, build/, __pycache__/)
📁 Generated data (indexes/, sessions/)
📄 Personal files (your PDFs, logs)
🔑 API keys and secrets
```

## 📋 Complete File Breakdown

### **Root Directory**
```
rag-app/
├── ✅ README.md                    # Project documentation
├── ✅ DEPLOYMENT.md                # Deployment guide
├── ✅ FILE_GUIDE.md                # This file
├── ✅ .gitignore                   # Git ignore rules
├── ✅ demo.py                      # API demo script
├── ✅ setup.py                     # Setup automation
├── ✅ start-dev.sh                 # Linux/Mac startup
├── ✅ start-dev.bat                # Windows startup
├── 📁 backend/                     # Backend code
└── 📁 frontend/                    # Frontend code
```

### **Backend Directory**
```
backend/
├── ✅ main.py                      # FastAPI server
├── ✅ requirements.txt             # Python dependencies
├── ✅ .env.example                 # Environment template
├── ✅ .gitignore                   # Backend ignore rules
├── ❌ .env                         # Your API keys (PRIVATE!)
├── ❌ venv/                        # Virtual environment (HUGE!)
├── ❌ __pycache__/                 # Python cache
├── ❌ indexes/                     # Vector store data
├── ❌ sessions/                    # Chat sessions
└── ❌ *.log                        # Log files
```

### **Frontend Directory**
```
frontend/
├── 📁 src/                         # ✅ Source code
│   ├── ✅ App.jsx                  # Main app
│   ├── ✅ main.jsx                 # Entry point
│   ├── ✅ index.css                # Global styles
│   ├── 📁 pages/                   # Page components
│   ├── 📁 components/              # Reusable components
│   └── 📁 utils/                   # Utility functions
├── 📁 public/                      # ✅ Static assets
├── ✅ package.json                 # Dependencies
├── ✅ package-lock.json            # Lock file
├── ✅ vite.config.js               # Vite config
├── ✅ tailwind.config.js           # Tailwind config
├── ✅ eslint.config.js             # ESLint config
├── ✅ .env.example                 # Environment template
├── ✅ .gitignore                   # Frontend ignore rules
├── ❌ .env                         # Your config (PRIVATE!)
├── ❌ node_modules/                # Dependencies (HUGE!)
└── ❌ dist/                        # Build output
```

## 🔍 File Size Reference

### **HUGE Files (Never Upload)**
- `node_modules/` - **100MB-1GB+** 📦 Dependencies
- `venv/` - **50MB-500MB+** 🐍 Python environment
- `dist/build/` - **10MB-100MB** 🏗️ Build outputs

### **Medium Files (Usually Don't Upload)**
- `*.pdf` - **1MB-50MB** 📄 Your documents
- `indexes/` - **1MB-100MB** 🗂️ Vector data
- `*.log` - **1KB-10MB** 📝 Log files

### **Small Files (Always Upload)**
- `*.py, *.jsx, *.js` - **1KB-100KB** 💻 Source code
- `*.md` - **1KB-50KB** 📖 Documentation
- `package.json` - **1KB-10KB** 📦 Config files

## 🚀 Upload Platforms

### **GitHub/GitLab (Free)**
```bash
# Initialize git repository
git init
git add .
git commit -m "Initial commit"
git remote add origin <your-repo-url>
git push -u origin main
```

### **Vercel (Frontend)**
```bash
# Connect GitHub repo to Vercel
# Automatic deployment on push
# Environment variables in dashboard
```

### **Railway (Backend)**
```bash
# Connect GitHub repo to Railway
# Automatic deployment on push
# Environment variables in dashboard
```

## 🔧 Environment Setup

### **1. Copy Templates**
```bash
# Backend
cp backend/.env.example backend/.env

# Frontend
cp frontend/.env.example frontend/.env
```

### **2. Get API Keys**
- **Groq**: https://console.groq.com/
- **HuggingFace**: https://huggingface.co/settings/tokens

### **3. Edit .env Files**
```bash
# backend/.env
GROQ_API_KEY=your_actual_key_here
HF_TOKEN=your_actual_token_here

# frontend/.env
VITE_API_URL=http://localhost:8000
```

## 🛡️ Security Best Practices

### **✅ DO:**
- Use `.env.example` for templates
- Add `.env` to `.gitignore`
- Use environment variables for secrets
- Keep API keys private
- Use different keys for dev/prod

### **❌ DON'T:**
- Commit `.env` files
- Put API keys in source code
- Share keys in chat/email
- Use production keys in development
- Upload personal documents

## 🆘 Common Issues

### **"node_modules not found"**
```bash
cd frontend
npm install
```

### **"venv not found"**
```bash
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
```

### **"API key not found"**
```bash
# Check .env file exists and has correct format
# No spaces around = sign
GROQ_API_KEY=your_key_here
```

### **"CORS error"**
```bash
# Check backend/.env has correct frontend URL
ALLOWED_ORIGINS=http://localhost:5173
```

## 📊 File Checklist

Before uploading to Git, verify:

- [ ] `.env` files are NOT included
- [ ] `node_modules/` is ignored
- [ ] `venv/` is ignored
- [ ] `.env.example` files are included
- [ ] `.gitignore` files are present
- [ ] No personal PDFs included
- [ ] No API keys in source code
- [ ] README.md is updated
- [ ] All source code is included
