#!/bin/bash
cd /Users/jsantos/Documents/git/vibe-coding-backend/backend
source venv/bin/activate
pytest tests/ -v --tb=line
