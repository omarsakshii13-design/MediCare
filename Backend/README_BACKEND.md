# MediCare Backend (Flask + SQLite)

This is an educational backend starter for the MediCare frontend.

## Included modules

- Patient and doctor registration
- Login, logout and current-user endpoint
- Password hashing
- Role-based access checks
- Doctor directory
- Patient appointment requests
- Doctor/admin appointment status updates
- Feedback submission
- Admin-only user and feedback listings
- SQLite database created automatically

## Requirements

- Python 3.10 or newer
- pip

## Setup on Windows

Open Command Prompt in the `backend` folder:

```bat
py -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env
```

Edit `.env` and change `SECRET_KEY`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD`.

Start the server:

```bat
python app.py
```

Open `http://127.0.0.1:5000/`.

The database file `medicare.db` is created automatically.

## API endpoints

| Method | Endpoint | Access |
|---|---|---|
| GET | `/api/health` | Public |
| POST | `/api/register` | Public (patient/doctor) |
| POST | `/api/login` | Public |
| POST | `/api/logout` | Logged-in |
| GET | `/api/me` | Logged-in |
| GET | `/api/doctors` | Public |
| POST | `/api/appointments` | Patient |
| GET | `/api/appointments` | Logged-in |
| PATCH | `/api/appointments/<id>` | Assigned doctor/admin |
| POST | `/api/feedback` | Public |
| GET | `/api/feedback` | Admin |
| GET | `/api/admin/users` | Admin |

## Example JSON: registration

```json
{
  "full_name": "Demo Patient",
  "email": "patient@example.com",
  "password": "DemoPassword123!",
  "phone": "9000000000",
  "role": "patient"
}
```

## Example JSON: login

```json
{
  "email": "patient@example.com",
  "password": "DemoPassword123!",
  "role": "patient"
}
```

## Example JSON: appointment

```json
{
  "doctor_id": 2,
  "appointment_date": "2027-01-15",
  "appointment_time": "10:30",
  "reason": "General consultation"
}
```

## Important integration note

The existing HTML forms need to be connected to these endpoints. Forms that currently use `action=""` or `method="get"` will not automatically call the JSON API. Use JavaScript `fetch()` with `credentials: "same-origin"` and send JSON to the relevant endpoint, or convert the forms to normal Flask form routes.

The existing `login.html`, `register.html`, and `feedback.html` should be reviewed and updated to match the field names in the API. The current project also contains a school-themed `login2.html`, which should not be used as the MediCare login page without replacing its contents.

## Safety and production limitations

This is a learning/demo backend, not a production healthcare system. Do not use real patient information. Before any real deployment, add CSRF protection for browser sessions, HTTPS, secure cookie settings, rate limiting, email verification, password reset, audit logging, database backups, stronger access controls, privacy review, and applicable healthcare/legal compliance. Never expose debug mode publicly.
