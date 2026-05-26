Run backend:
cd backend
python3 -m venv ai-test-env
source ai-test-env/bin/activate
pip3 install -r requirements.txt
python3 -m uvicorn app.main:app --reload

Run frontend:
cd frontend
npm install
npm run dev

Code quality:
- Frontend: Prettier — `npm run format` (format), `npm run format:check` (check)
- Backend: Ruff — `ruff check .` (lint), `ruff format .` (format)
