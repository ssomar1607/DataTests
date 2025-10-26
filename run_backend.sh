#!/bin/bash
set -e

echo "Starting DataTest Backend..."

# Activate virtual environment
source venv/bin/activate

# Run the backend
python backend/main.py
