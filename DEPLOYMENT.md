# 🚀 Deployment Guide

## 📋 What to Upload vs What to Keep Private

### ✅ **SAFE TO UPLOAD (Public Repository)**

#### **Root Files:**
- `README.md` - Documentation
- `DEPLOYMENT.md` - This file
- `demo.py` - Demo script
- `start-dev.bat` / `start-dev.sh` - Development scripts
- `.gitignore` - Git ignore rules

#### **Backend Files:**
- `backend/main.py` - FastAPI server code
- `backend/requirements.txt` - Python dependencies
- `backend/.env.example` - Environment template
- `backend/.gitignore` - Backend ignore rules

#### **Frontend Files:**
- `frontend/src/` - All source code
- `frontend/public/` - Public assets
- `frontend/package.json` - Dependencies
- `frontend/package-lock.json` - Lock file
- `frontend/vite.config.js` - Vite configuration
- `frontend/tailwind.config.js` - Tailwind configuration
- `frontend/eslint.config.js` - ESLint configuration
- `frontend/.env.example` - Environment template
- `frontend/.gitignore` - Frontend ignore rules

### ❌ **NEVER UPLOAD (Keep Private)**

#### **Environment Files:**
- `backend/.env` - Contains API keys
- `frontend/.env` - Contains configuration
- Any `*.env` files

#### **Generated/Runtime Files:**
- `backend/venv/` - Virtual environment (HUGE!)
- `backend/__pycache__/` - Python cache
- `backend/indexes/` - Vector store data
- `backend/sessions/` - Session data
- `frontend/node_modules/` - Dependencies (HUGE!)
- `frontend/dist/` - Build output

#### **Personal Data:**
- `*.pdf` files you upload
- `*.log` files
- Personal documents
- API keys or tokens

## 🔧 Setup Instructions

### 1. **Clone and Setup Environment**

```bash
# Clone your repository
git clone <your-repo-url>
cd rag-app

# Backend setup
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt

# Copy environment template and fill in your keys
cp .env.example .env
# Edit .env with your actual API keys

# Frontend setup
cd ../frontend
npm install

# Copy environment template
cp .env.example .env
# Edit .env if needed
```

### 2. **Get Required API Keys**

#### **Groq API Key (Required):**
1. Go to [Groq Console](https://console.groq.com/)
2. Sign up/Login
3. Create an API key
4. Add to `backend/.env`: `GROQ_API_KEY=your_key_here`

#### **HuggingFace Token (Optional):**
1. Go to [HuggingFace](https://huggingface.co/settings/tokens)
2. Create a token
3. Add to `backend/.env`: `HF_TOKEN=your_token_here`

### 3. **Run the Application**

```bash
# Option 1: Use startup scripts
./start-dev.sh  # Linux/Mac
start-dev.bat   # Windows

# Option 2: Manual startup
# Terminal 1 - Backend
cd backend
python main.py

# Terminal 2 - Frontend
cd frontend
npm run dev
```

## 🌐 Deployment Options

### **Option 1: Vercel + Railway**
- **Frontend**: Deploy to Vercel
- **Backend**: Deploy to Railway
- **Cost**: Free tier available

### **Option 2: Netlify + Heroku**
- **Frontend**: Deploy to Netlify
- **Backend**: Deploy to Heroku
- **Cost**: Free tier available

### **Option 3: AWS/Google Cloud**
- **Frontend**: S3 + CloudFront / Firebase Hosting
- **Backend**: EC2 / Cloud Run
- **Cost**: Pay as you use

### **Option 4: DigitalOcean**
- **Full Stack**: Single droplet
- **Cost**: $5/month minimum

## 📁 Repository Structure

```
rag-app/
├── 📄 README.md                    ✅ Upload
├── 📄 DEPLOYMENT.md                ✅ Upload
├── 📄 .gitignore                   ✅ Upload
├── 🐍 demo.py                      ✅ Upload
├── 🚀 start-dev.sh                 ✅ Upload
├── 🚀 start-dev.bat                ✅ Upload
├── backend/
│   ├── 📄 main.py                  ✅ Upload
│   ├── 📄 requirements.txt         ✅ Upload
│   ├── 📄 .env.example             ✅ Upload
│   ├── 📄 .gitignore               ✅ Upload
│   ├── 🔒 .env                     ❌ NEVER UPLOAD
│   ├── 📁 venv/                    ❌ NEVER UPLOAD
│   ├── 📁 __pycache__/             ❌ NEVER UPLOAD
│   ├── 📁 indexes/                 ❌ NEVER UPLOAD
│   └── 📁 sessions/                ❌ NEVER UPLOAD
└── frontend/
    ├── 📁 src/                     ✅ Upload
    ├── 📁 public/                  ✅ Upload
    ├── 📄 package.json             ✅ Upload
    ├── 📄 package-lock.json        ✅ Upload
    ├── 📄 vite.config.js           ✅ Upload
    ├── 📄 tailwind.config.js       ✅ Upload
    ├── 📄 .env.example             ✅ Upload
    ├── 📄 .gitignore               ✅ Upload
    ├── 🔒 .env                     ❌ NEVER UPLOAD
    ├── 📁 node_modules/            ❌ NEVER UPLOAD
    └── 📁 dist/                    ❌ NEVER UPLOAD
```

## 🔐 Security Checklist

- [ ] `.env` files are in `.gitignore`
- [ ] API keys are not in source code
- [ ] `.env.example` files have placeholder values
- [ ] `node_modules/` and `venv/` are ignored
- [ ] No personal documents in repository
- [ ] Environment variables are set in deployment platform

## 🆘 Troubleshooting

### **"Module not found" errors:**
```bash
# Backend
cd backend && pip install -r requirements.txt

# Frontend
cd frontend && npm install
```

### **"API key not found" errors:**
- Check `.env` file exists
- Verify API key is correct
- Restart the server after adding keys

### **CORS errors:**
- Check `ALLOWED_ORIGINS` in backend `.env`
- Verify frontend URL matches allowed origins
