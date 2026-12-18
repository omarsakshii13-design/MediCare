# MediCare – Smart Hospital Management System

MediCare is a web-based hospital management system designed to simplify hospital operations by providing separate dashboards for patients, doctors, and administrators.

The application supports patient registration, appointment booking, doctor appointment management, and centralized administration.

## Features

### Patient
- Register and log in securely.
- View available doctors.
- Book appointments.
- View appointment history and status.
- Submit feedback.

### Doctor
- Log in to a dedicated dashboard.
- View assigned patient appointments.
- Approve or cancel pending appointments.
- Mark approved appointments as completed.
- View appointment statistics.

### Administrator
- Secure admin login.
- View total users, patients, and doctors.
- Monitor all appointments.
- View patient feedback.
- Manage hospital information through a centralized dashboard.

## Technology Stack

**Frontend**
- HTML5
- CSS3
- JavaScript
- Bootstrap

**Backend**
- Python
- Flask
- Flask-SQLAlchemy
- Flask-Login

**Database**
- SQLite

## Project Structure

```text
Medi-care/
│
├── Backend/
│   ├── app.py
│   ├── requirements.txt
│   ├── README_BACKEND.md
│   └── .gitignore
│
├── css/
├── js/
│   └── script.js
├── images/
│
├── home.html
├── login.html
├── register.html
├── patient.html
├── doctor.html
├── admin.html
├── aboutUs.html
├── feedback.html
│
└── README.md
```

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/omarsakshii13-design/MediCare.git
cd MediCare
```

### 2. Create a virtual environment

```bash
cd Backend
python -m venv .venv
```

### 3. Activate the virtual environment

Windows:

```bash
.venv\Scripts\activate
```

### 4. Install dependencies

```bash
pip install -r requirements.txt
```

### 5. Configure environment variables

Create a `.env` file inside the `Backend` folder.

Add:

```env
SECRET_KEY=your-own-secret-key
FLASK_DEBUG=false
ADMIN_EMAIL=admin@medicare.test
ADMIN_PASSWORD=your-own-test-password
```

Use your own secret key and strong test password. Never upload `.env` to GitHub.

### 6. Run the application

From the `Backend` directory:

```bash
python app.py
```

Open the application at:

http://127.0.0.1:5000/

## Database Design

The application uses SQLite with three primary models:

- **User:** Stores patient, doctor, and administrator account information.
- **Appointment:** Stores patient appointments, assigned doctors, dates, times, reasons, and statuses.
- **Feedback:** Stores feedback submitted by users.

The Appointment model uses foreign keys to connect patients and doctors with their respective user records.

## Future Improvements

- Email and appointment notifications.
- Improved appointment scheduling.
- Enhanced analytics for administrators.
- Additional security and deployment improvements.
- Responsive UI improvements.

## Author

Developed as an academic major project.

**Project:** MediCare – Smart Hospital Management System