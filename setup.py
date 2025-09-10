#!/usr/bin/env python3
"""
🚀 Personal Learning Assistant Setup Script
Helps you set up the environment and configuration files
"""

import os
import sys
import subprocess
import shutil
from pathlib import Path

def print_header(text):
    print(f"\n{'='*50}")
    print(f"🚀 {text}")
    print(f"{'='*50}")

def print_step(step, text):
    print(f"\n{step}. {text}")

def print_success(text):
    print(f"✅ {text}")

def print_error(text):
    print(f"❌ {text}")

def print_warning(text):
    print(f"⚠️  {text}")

def check_python():
    """Check if Python is installed and version"""
    try:
        version = sys.version_info
        if version.major >= 3 and version.minor >= 8:
            print_success(f"Python {version.major}.{version.minor}.{version.micro} found")
            return True
        else:
            print_error(f"Python 3.8+ required, found {version.major}.{version.minor}")
            return False
    except:
        print_error("Python not found")
        return False

def check_node():
    """Check if Node.js is installed"""
    try:
        result = subprocess.run(['node', '--version'], capture_output=True, text=True)
        if result.returncode == 0:
            version = result.stdout.strip()
            print_success(f"Node.js {version} found")
            return True
        else:
            print_error("Node.js not found")
            return False
    except:
        print_error("Node.js not found")
        return False

def setup_backend():
    """Set up backend environment"""
    print_step("1", "Setting up Backend")
    
    backend_dir = Path("backend")
    if not backend_dir.exists():
        print_error("Backend directory not found")
        return False
    
    os.chdir(backend_dir)
    
    # Create virtual environment
    if not Path("venv").exists():
        print("Creating virtual environment...")
        subprocess.run([sys.executable, "-m", "venv", "venv"])
        print_success("Virtual environment created")
    else:
        print_success("Virtual environment already exists")
    
    # Install requirements
    print("Installing Python dependencies...")
    if os.name == 'nt':  # Windows
        pip_path = "venv\\Scripts\\pip"
    else:  # Unix/Linux/Mac
        pip_path = "venv/bin/pip"
    
    try:
        subprocess.run([pip_path, "install", "-r", "requirements.txt"], check=True)
        print_success("Python dependencies installed")
    except subprocess.CalledProcessError:
        print_error("Failed to install Python dependencies")
        return False
    
    # Setup .env file
    if not Path(".env").exists():
        if Path(".env.example").exists():
            shutil.copy(".env.example", ".env")
            print_success("Created .env file from template")
            print_warning("Please edit backend/.env and add your API keys!")
        else:
            print_error(".env.example not found")
    else:
        print_success(".env file already exists")
    
    os.chdir("..")
    return True

def setup_frontend():
    """Set up frontend environment"""
    print_step("2", "Setting up Frontend")
    
    frontend_dir = Path("frontend")
    if not frontend_dir.exists():
        print_error("Frontend directory not found")
        return False
    
    os.chdir(frontend_dir)
    
    # Install npm dependencies
    print("Installing Node.js dependencies...")
    try:
        subprocess.run(["npm", "install"], check=True)
        print_success("Node.js dependencies installed")
    except subprocess.CalledProcessError:
        print_error("Failed to install Node.js dependencies")
        return False
    
    # Setup .env file
    if not Path(".env").exists():
        if Path(".env.example").exists():
            shutil.copy(".env.example", ".env")
            print_success("Created .env file from template")
        else:
            print_error(".env.example not found")
    else:
        print_success(".env file already exists")
    
    os.chdir("..")
    return True

def show_next_steps():
    """Show what to do next"""
    print_header("Next Steps")
    
    print("\n1. 🔑 Get API Keys:")
    print("   - Groq API: https://console.groq.com/")
    print("   - HuggingFace (optional): https://huggingface.co/settings/tokens")
    
    print("\n2. 📝 Edit Configuration:")
    print("   - Edit backend/.env and add your GROQ_API_KEY")
    print("   - Edit frontend/.env if needed")
    
    print("\n3. 🚀 Start the Application:")
    print("   - Windows: start-dev.bat")
    print("   - Linux/Mac: ./start-dev.sh")
    print("   - Or manually:")
    print("     Terminal 1: cd backend && python main.py")
    print("     Terminal 2: cd frontend && npm run dev")
    
    print("\n4. 🌐 Open in Browser:")
    print("   - Frontend: http://localhost:5173")
    print("   - Backend API: http://localhost:8000")
    
    print("\n5. 📚 Upload PDFs and start chatting!")

def main():
    """Main setup function"""
    print_header("Personal Learning Assistant Setup")
    
    # Check prerequisites
    print_step("0", "Checking Prerequisites")
    
    if not check_python():
        print_error("Please install Python 3.8+ and try again")
        return
    
    if not check_node():
        print_error("Please install Node.js and try again")
        return
    
    # Setup backend
    if not setup_backend():
        print_error("Backend setup failed")
        return
    
    # Setup frontend
    if not setup_frontend():
        print_error("Frontend setup failed")
        return
    
    print_success("Setup completed successfully!")
    show_next_steps()

if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        print("\n\n❌ Setup cancelled by user")
    except Exception as e:
        print(f"\n\n❌ Setup failed: {e}")
        print("Please check the error and try again")
