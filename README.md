PyServer for LearnLoop
======================

This Flask app provides authentication endpoints for the LearnLoop demo and serves the static client.

Setup & Run
-----------

```bash
cd pyserver
python -m pip install -r requirements.txt
python -m pyserver.app
```

The server runs on port 5000 by default. Endpoints:
- POST /api/register { username, email, password }
- POST /api/login { email, password }
- GET /api/profile (Authorization: Bearer <token>)
