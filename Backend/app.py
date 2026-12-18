import os
from datetime import datetime, date
from functools import wraps

from flask import Flask, request, jsonify, send_from_directory
from flask_sqlalchemy import SQLAlchemy
from flask_login import (
    LoginManager, UserMixin, login_user, logout_user,
    login_required, current_user
)
from werkzeug.security import generate_password_hash, check_password_hash
from dotenv import load_dotenv

load_dotenv()

PROJECT_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
app = Flask(
    __name__,
    static_folder=PROJECT_ROOT,
    static_url_path=""
)
app.config["SECRET_KEY"] = os.getenv("SECRET_KEY", "dev-only-change-this-secret")
app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///" + os.path.join(os.path.dirname(__file__), "medicare.db")
app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False
app.config["SESSION_COOKIE_HTTPONLY"] = True
app.config["SESSION_COOKIE_SAMESITE"] = "Lax"

db = SQLAlchemy(app)
login_manager = LoginManager(app)
login_manager.login_view = None


# ----------------------------- DATABASE MODELS -----------------------------

class User(UserMixin, db.Model):
    id = db.Column(db.Integer, primary_key=True)
    full_name = db.Column(db.String(120), nullable=False)
    email = db.Column(db.String(160), unique=True, nullable=False, index=True)
    password_hash = db.Column(db.String(255), nullable=False)
    role = db.Column(db.String(20), nullable=False, default="patient")
    phone = db.Column(db.String(25))
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def set_password(self, password):
        self.password_hash = generate_password_hash(password)

    def check_password(self, password):
        return check_password_hash(self.password_hash, password)

    def public_dict(self):
        return {
            "id": self.id,
            "full_name": self.full_name,
            "email": self.email,
            "role": self.role,
            "phone": self.phone
        }


class Appointment(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    patient_id = db.Column(db.Integer, db.ForeignKey("user.id"), nullable=False)
    doctor_id = db.Column(db.Integer, db.ForeignKey("user.id"), nullable=True)
    appointment_date = db.Column(db.Date, nullable=False)
    appointment_time = db.Column(db.String(10), nullable=False)
    reason = db.Column(db.String(500), nullable=False)
    status = db.Column(db.String(20), nullable=False, default="pending")
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    patient = db.relationship("User", foreign_keys=[patient_id])
    doctor = db.relationship("User", foreign_keys=[doctor_id])

    def public_dict(self):
        return {
            "id": self.id,
            "patient": self.patient.full_name if self.patient else None,
            "doctor": self.doctor.full_name if self.doctor else None,
            "appointment_date": self.appointment_date.isoformat(),
            "appointment_time": self.appointment_time,
            "reason": self.reason,
            "status": self.status
        }


class Feedback(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("user.id"), nullable=True)
    name = db.Column(db.String(120), nullable=False)
    age = db.Column(db.Integer, nullable=True)
    gender = db.Column(db.String(20))
    category = db.Column(db.String(40))
    message = db.Column(db.String(2000), nullable=False)
    contact = db.Column(db.String(25))
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    user = db.relationship("User", foreign_keys=[user_id])

    def public_dict(self):
        return {
            "id": self.id,
            "name": self.name,
            "category": self.category,
            "message": self.message,
            "created_at": self.created_at.isoformat()
        }


@login_manager.user_loader
def load_user(user_id):
    return db.session.get(User, int(user_id))


# ----------------------------- HELPERS --------------------------------------

def json_error(message, status=400):
    return jsonify({"success": False, "message": message}), status


def role_required(*roles):
    def decorator(view):
        @wraps(view)
        @login_required
        def wrapped(*args, **kwargs):
            if current_user.role not in roles:
                return json_error("You do not have permission to access this resource.", 403)
            return view(*args, **kwargs)
        return wrapped
    return decorator


def request_data():
    return request.get_json(silent=True) or request.form.to_dict()


# ----------------------------- FRONTEND -------------------------------------

@app.get("/")
def index():
    return send_from_directory(PROJECT_ROOT, "home.html")


# ----------------------------- AUTHENTICATION -------------------------------

@app.post("/api/register")
def register():
    data = request_data()
    full_name = (data.get("full_name") or data.get("firstname") or "").strip()
    email = (data.get("email") or "").strip().lower()
    password = data.get("password") or ""
    phone = (data.get("phone") or data.get("contact") or "").strip()
    role = (data.get("role") or data.get("usertype") or "patient").strip().lower()

    if not full_name or not email or not password:
        return json_error("Full name, email and password are required.")
    if role not in ("patient", "doctor"):
        return json_error("Public registration is available for patients and doctors only.")
    if len(password) < 8:
        return json_error("Password must contain at least 8 characters.")
    if User.query.filter_by(email=email).first():
        return json_error("An account with this email already exists.", 409)

    user = User(full_name=full_name, email=email, phone=phone, role=role)
    user.set_password(password)
    db.session.add(user)
    db.session.commit()

    return jsonify({
        "success": True,
        "message": "Registration successful. You can now log in.",
        "user": user.public_dict()
    }), 201


@app.post("/api/login")
def login():
    data = request_data()
    email = (data.get("email") or data.get("userid") or "").strip().lower()
    password = data.get("password") or ""
    role = (data.get("role") or data.get("usertype") or "").strip().lower()

    user = User.query.filter_by(email=email).first()
    if not user or not user.check_password(password):
        return json_error("Invalid email or password.", 401)
    if role and role != user.role:
        return json_error("Selected account type does not match this account.", 403)

    login_user(user)
    return jsonify({"success": True, "message": "Login successful.", "user": user.public_dict()})


@app.post("/api/logout")
@login_required
def logout():
    logout_user()
    return jsonify({"success": True, "message": "Logged out successfully."})


@app.get("/api/me")
@login_required
def me():
    return jsonify({"success": True, "user": current_user.public_dict()})


# ----------------------------- DOCTORS ---------------------------------------

@app.get("/api/doctors")
def list_doctors():
    doctors = User.query.filter_by(role="doctor").order_by(User.full_name.asc()).all()
    return jsonify({"success": True, "doctors": [d.public_dict() for d in doctors]})


# ----------------------------- APPOINTMENTS ---------------------------------

@app.post("/api/appointments")
@role_required("patient")
def create_appointment():
    data = request_data()
    date_text = (data.get("appointment_date") or "").strip()
    time_text = (data.get("appointment_time") or "").strip()
    reason = (data.get("reason") or "").strip()
    doctor_value = data.get("doctor_id")

    if not date_text or not time_text or not reason:
        return json_error("Date, time and reason are required.")
    try:
        appointment_date = date.fromisoformat(date_text)
    except ValueError:
        return json_error("Date must use YYYY-MM-DD format.")
    if appointment_date < date.today():
        return json_error("Appointment date cannot be in the past.")

    doctor_id = None
    if doctor_value not in (None, ""):
        try:
            doctor_id = int(doctor_value)
        except (TypeError, ValueError):
            return json_error("Invalid doctor selection.")
        doctor = User.query.filter_by(id=doctor_id, role="doctor").first()
        if not doctor:
            return json_error("Selected doctor was not found.")

    appointment = Appointment(
        patient_id=current_user.id,
        doctor_id=doctor_id,
        appointment_date=appointment_date,
        appointment_time=time_text,
        reason=reason
    )
    db.session.add(appointment)
    db.session.commit()
    return jsonify({
        "success": True,
        "message": "Appointment request submitted.",
        "appointment": appointment.public_dict()
    }), 201


@app.get("/api/appointments")
@login_required
def list_appointments():
    if current_user.role == "admin":
        records = Appointment.query.order_by(Appointment.appointment_date.desc()).all()
    elif current_user.role == "doctor":
        records = Appointment.query.filter_by(doctor_id=current_user.id).order_by(Appointment.appointment_date.desc()).all()
    else:
        records = Appointment.query.filter_by(patient_id=current_user.id).order_by(Appointment.appointment_date.desc()).all()
    return jsonify({"success": True, "appointments": [a.public_dict() for a in records]})


@app.patch("/api/appointments/<int:appointment_id>")
@role_required("doctor", "admin")
def update_appointment(appointment_id):
    appointment = db.session.get(Appointment, appointment_id)
    if not appointment:
        return json_error("Appointment not found.", 404)

    if current_user.role == "doctor" and appointment.doctor_id != current_user.id:
        return json_error("You cannot update this appointment.", 403)

    data = request_data()
    status = (data.get("status") or "").strip().lower()
    if status not in ("pending", "approved", "completed", "cancelled"):
        return json_error("Status must be pending, approved, completed or cancelled.")
    appointment.status = status
    db.session.commit()
    return jsonify({"success": True, "appointment": appointment.public_dict()})


# ----------------------------- FEEDBACK -------------------------------------

@app.post("/api/feedback")
def submit_feedback():
    data = request_data()
    name = (data.get("name") or data.get("full_name") or "").strip()
    message = (data.get("message") or data.get("feed") or "").strip()
    category = (data.get("category") or "").strip()
    gender = (data.get("gender") or "").strip()
    contact = (data.get("contact") or "").strip()
    age_value = data.get("age")

    if not name or not message:
        return json_error("Name and feedback message are required.")

    age = None
    if age_value not in (None, ""):
        try:
            age = int(age_value)
            if age < 1 or age > 120:
                return json_error("Please enter a valid age.")
        except (TypeError, ValueError):
            return json_error("Age must be a number.")

    feedback = Feedback(
        user_id=current_user.id if current_user.is_authenticated else None,
        name=name,
        age=age,
        gender=gender,
        category=category,
        message=message,
        contact=contact
    )
    db.session.add(feedback)
    db.session.commit()
    return jsonify({"success": True, "message": "Thank you. Your feedback has been saved."}), 201


@app.get("/api/feedback")
@role_required("admin")
def list_feedback():
    records = Feedback.query.order_by(Feedback.created_at.desc()).all()
    return jsonify({"success": True, "feedback": [f.public_dict() for f in records]})


# ----------------------------- ADMIN -----------------------------------------

@app.get("/api/admin/users")
@role_required("admin")
def admin_users():
    users = User.query.order_by(User.created_at.desc()).all()
    return jsonify({"success": True, "users": [u.public_dict() for u in users]})


@app.get("/api/health")
def health():
    return jsonify({"success": True, "message": "MediCare backend is running."})


# ----------------------------- INITIALIZATION -------------------------------

def create_admin_if_configured():
    email = os.getenv("ADMIN_EMAIL")
    password = os.getenv("ADMIN_PASSWORD")
    if email and password and not User.query.filter_by(email=email.lower()).first():
        admin = User(full_name="System Administrator", email=email.lower(), role="admin")
        admin.set_password(password)
        db.session.add(admin)
        db.session.commit()


with app.app_context():
    db.create_all()
    create_admin_if_configured()


if __name__ == "__main__":
    app.run(debug=os.getenv("FLASK_DEBUG", "false").lower() == "true")
