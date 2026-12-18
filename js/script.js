
document.addEventListener("DOMContentLoaded", function () {

    // LOGIN FORM
    const loginForm = document.getElementById("loginForm");

    if (loginForm) {

        loginForm.addEventListener("submit", async function (event) {

            event.preventDefault();

            const role = document.getElementById("utype").value;
            const email = document.getElementById("userid").value.trim();
            const password = document.getElementById("pass").value;
            const message = document.getElementById("loginMessage");

            message.textContent = "Logging in...";

            try {
                const response = await fetch("/api/login", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    credentials: "same-origin",
                    body: JSON.stringify({
                        role: role,
                        email: email,
                        password: password
                    })
                });

                const data = await response.json();

                if (!response.ok) {
                    message.textContent = data.message || "Login failed.";
                    message.className = "mt-2 text-danger";
                    return;
                }

                message.textContent = "Login successful!";
                message.className = "mt-2 text-success";

                // Temporary: dashboard pages will be created later.

            } catch (error) {
                message.textContent =
                    "Unable to connect to the server.";
                message.className = "mt-2 text-danger";

                console.error(error);
            }
        });
    }

    // REGISTRATION FORM
    const registerForm = document.getElementById("registerForm");

    if (registerForm) {
        registerForm.addEventListener("submit", async function (event) {
            event.preventDefault();

            const fullName = document.getElementById("full_name").value.trim();
            const email = document.getElementById("registerEmail").value.trim();
            const phone = document.getElementById("phone").value.trim();
            const password = document.getElementById("registerPassword").value;
            const confirmPassword = document.getElementById("confirmPassword").value;
            const role = document.getElementById("registerRole").value;

            const message = document.getElementById("registerMessage");

            if (password !== confirmPassword) {
                message.textContent = "Passwords do not match.";
                message.className = "mt-3 text-danger";
                return;
            }

            if (password.length < 8) {
                message.textContent = "Password must contain at least 8 characters.";
                message.className = "mt-3 text-danger";
                return;
            }

            message.textContent = "Creating account...";
            message.className = "mt-3 text-primary";

            try {
                const response = await fetch("/api/register", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    credentials: "same-origin",
                    body: JSON.stringify({
                        full_name: fullName,
                        email: email,
                        phone: phone,
                        password: password,
                        role: role
                    })
                });

                const data = await response.json();

                if (!response.ok) {
                    message.textContent = data.message || "Registration failed.";
                    message.className = "mt-3 text-danger";
                    return;
                }

                message.textContent =
                    "Registration successful! You can now login.";

                message.className = "mt-3 text-success";

                registerForm.reset();

            } catch (error) {
                message.textContent = "Unable to connect to server.";
                message.className = "mt-3 text-danger";
                console.error(error);
            }
        });
    }

    // PATIENT DASHBOARD
    const patientWelcome = document.getElementById("patientWelcome");

    if (patientWelcome) {

        async function loadPatientDashboard() {
            try {
                const response = await fetch("/api/me", {
                    credentials: "same-origin"
                });

                if (!response.ok) {
                    window.location.href = "login.html";
                    return;
                }

                const data = await response.json();

                // Only patients can access this dashboard
                if (data.user.role !== "patient") {
                    window.location.href = "login.html";
                    return;
                }

                patientWelcome.textContent =
                    "Welcome, " + data.user.full_name + "!";

            } catch (error) {
                console.error("Dashboard error:", error);
                patientWelcome.textContent =
                    "Unable to load your account details.";
            }
        }

        loadPatientDashboard();

        // LOGOUT
        const logoutBtn = document.getElementById("logoutBtn");

        logoutBtn.addEventListener("click", async function () {
            try {
                const response = await fetch("/api/logout", {
                    method: "POST",
                    credentials: "same-origin"
                });

                if (response.ok) {
                    window.location.href = "login.html";
                } else {
                    alert("Logout failed. Please try again.");
                }

            } catch (error) {
                console.error("Logout error:", error);
            }
        });
    }

    // LOAD AVAILABLE DOCTORS
    const doctorsList = document.getElementById("doctorsList");
    const doctorSelect = document.getElementById("doctorSelect");

    if (doctorsList && doctorSelect) {

        async function loadDoctors() {
            try {
                const response = await fetch("/api/doctors", {
                    credentials: "same-origin"
                });

                const data = await response.json();

                if (!response.ok) {
                    doctorsList.textContent =
                        data.message || "Unable to load doctors.";
                    return;
                }

                doctorsList.innerHTML = "";
                doctorSelect.innerHTML =
                    '<option value="">Choose a doctor</option>';

                if (data.doctors.length === 0) {
                    doctorsList.textContent =
                        "No doctors registered yet.";
                    return;
                }

                data.doctors.forEach(function (doctor) {

                    const card = document.createElement("div");
                    card.className = "col-md-4";

                    const content = document.createElement("div");
                    content.className = "dashboard-card";

                    const heading = document.createElement("h5");
                    heading.textContent = doctor.full_name;

                    const email = document.createElement("p");
                    email.textContent = doctor.email;

                    content.appendChild(heading);
                    content.appendChild(email);
                    card.appendChild(content);
                    doctorsList.appendChild(card);

                    const option = document.createElement("option");
                    option.value = doctor.id;
                    option.textContent = doctor.full_name;

                    doctorSelect.appendChild(option);
                });

            } catch (error) {
                console.error("Doctor loading error:", error);
                doctorsList.textContent =
                    "Unable to connect to the server.";
            }
        }

        loadDoctors();
    }

    // BOOK APPOINTMENT
    const appointmentForm = document.getElementById("appointmentForm");

    if (appointmentForm) {

        appointmentForm.addEventListener("submit", async function (event) {
            event.preventDefault();

            const doctorId = document.getElementById("doctorSelect").value;
            const appointmentDate =
                document.getElementById("appointmentDate").value;
            const appointmentTime =
                document.getElementById("appointmentTime").value;
            const reason =
                document.getElementById("appointmentReason").value.trim();

            const message =
                document.getElementById("appointmentMessage");

            message.textContent = "Submitting appointment...";

            try {
                const response = await fetch("/api/appointments", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    credentials: "same-origin",
                    body: JSON.stringify({
                        doctor_id: doctorId ? Number(doctorId) : null,
                        appointment_date: appointmentDate,
                        appointment_time: appointmentTime,
                        reason: reason
                    })
                });

                const data = await response.json();

                if (!response.ok) {
                    message.textContent =
                        data.message || "Appointment booking failed.";
                    message.className = "mt-3 text-danger";
                    return;
                }

                message.textContent =
                    "Appointment booked successfully!";

                message.className = "mt-3 text-success";

                appointmentForm.reset();

            } catch (error) {
                console.error("Appointment error:", error);

                message.textContent =
                    "Unable to connect to the server.";

                message.className = "mt-3 text-danger";
            }
        });
    }

    // LOAD PATIENT APPOINTMENTS
    const appointmentsList = document.getElementById("appointmentsList");

    if (appointmentsList) {

        async function loadAppointments() {
            try {
                const response = await fetch("/api/appointments", {
                    credentials: "same-origin"
                });

                const data = await response.json();

                if (!response.ok) {
                    appointmentsList.innerHTML =
                        "<tr><td colspan='4'>Unable to load appointments.</td></tr>";
                    return;
                }

                appointmentsList.innerHTML = "";

                if (data.appointments.length === 0) {
                    appointmentsList.innerHTML =
                        "<tr><td colspan='4'>No appointments found.</td></tr>";
                    return;
                }

                data.appointments.forEach(function (appointment) {

                    const row = document.createElement("tr");

                    const dateCell = document.createElement("td");
                    dateCell.textContent = appointment.appointment_date;

                    const timeCell = document.createElement("td");
                    timeCell.textContent = appointment.appointment_time;

                    const reasonCell = document.createElement("td");
                    reasonCell.textContent = appointment.reason;

                    const statusCell = document.createElement("td");
                    statusCell.textContent = appointment.status;

                    row.appendChild(dateCell);
                    row.appendChild(timeCell);
                    row.appendChild(reasonCell);
                    row.appendChild(statusCell);

                    appointmentsList.appendChild(row);
                });

            } catch (error) {
                console.error("Appointment loading error:", error);

                appointmentsList.innerHTML =
                    "<tr><td colspan='4'>Server connection failed.</td></tr>";
            }
        }

        loadAppointments();
    }

    // DOCTOR DASHBOARD
    const doctorWelcome = document.getElementById("doctorWelcome");

    if (doctorWelcome) {

        async function loadDoctorDashboard() {

            try {
                // Verify logged-in user
                const userResponse = await fetch("/api/me", {
                    credentials: "same-origin"
                });

                if (!userResponse.ok) {
                    window.location.href = "login.html";
                    return;
                }

                const userData = await userResponse.json();

                if (userData.user.role !== "doctor") {
                    window.location.href = "login.html";
                    return;
                }

                doctorWelcome.textContent =
                    "Welcome, " + userData.user.full_name + "!";

                // Load doctor's appointments
                await loadDoctorAppointments();

            } catch (error) {
                console.error("Doctor dashboard error:", error);
                doctorWelcome.textContent =
                    "Unable to load doctor details.";
            }
        }

        async function loadDoctorAppointments() {

            const table = document.getElementById(
                "doctorAppointmentsList"
            );

            try {
                const response = await fetch("/api/appointments", {
                    credentials: "same-origin"
                });

                const data = await response.json();

                if (!response.ok) {
                    table.innerHTML =
                        "<tr><td colspan='6'>Unable to load appointments.</td></tr>";
                    return;
                }

                const appointments = data.appointments;

                document.getElementById("totalAppointments").textContent =
                    appointments.length;

                document.getElementById("pendingAppointments").textContent =
                    appointments.filter(a => a.status === "pending").length;

                document.getElementById("completedAppointments").textContent =
                    appointments.filter(a => a.status === "completed").length;

                table.innerHTML = "";

                if (appointments.length === 0) {
                    table.innerHTML =
                        "<tr><td colspan='6'>No appointments assigned yet.</td></tr>";
                    return;
                }

                appointments.forEach(function (appointment) {

                    const row = document.createElement("tr");

                    const values = [
                        appointment.patient,
                        appointment.appointment_date,
                        appointment.appointment_time,
                        appointment.reason,
                        appointment.status
                    ];

                    values.forEach(function (value) {
                        const cell = document.createElement("td");
                        cell.textContent = value || "Not available";
                        row.appendChild(cell);
                    });

                    const actionCell = document.createElement("td");

                    if (appointment.status === "pending") {

                        const approveBtn = document.createElement("button");
                        approveBtn.textContent = "Approve";
                        approveBtn.className = "btn btn-success btn-sm me-1";

                        approveBtn.addEventListener("click", function () {
                            updateAppointmentStatus(
                                appointment.id, "approved"
                            );
                        });

                        const cancelBtn = document.createElement("button");
                        cancelBtn.textContent = "Cancel";
                        cancelBtn.className = "btn btn-danger btn-sm";

                        cancelBtn.addEventListener("click", function () {
                            updateAppointmentStatus(
                                appointment.id, "cancelled"
                            );
                        });

                        actionCell.appendChild(approveBtn);
                        actionCell.appendChild(cancelBtn);

                    } else if (appointment.status === "approved") {

                        const completeBtn = document.createElement("button");
                        completeBtn.textContent = "Complete";
                        completeBtn.className = "btn btn-primary btn-sm";

                        completeBtn.addEventListener("click", function () {
                            updateAppointmentStatus(
                                appointment.id, "completed"
                            );
                        });

                        actionCell.appendChild(completeBtn);

                    } else {
                        actionCell.textContent = "No action available";
                    }

                    row.appendChild(actionCell);
                    table.appendChild(row);

                });

            } catch (error) {
                console.error("Appointment loading error:", error);
                table.innerHTML =
                    "<tr><td colspan='6'>Server connection failed.</td></tr>";
            }
        }

        // Update appointment status
        async function updateAppointmentStatus(id, status) {

            try {
                const response = await fetch(
                    "/api/appointments/" + id,
                    {
                        method: "PATCH",
                        headers: {
                            "Content-Type": "application/json"
                        },
                        credentials: "same-origin",
                        body: JSON.stringify({
                            status: status
                        })
                    }
                );

                const data = await response.json();

                const message = document.getElementById("doctorMessage");

                if (!response.ok) {
                    message.textContent =
                        data.message || "Unable to update appointment.";
                    message.className = "mt-3 text-danger";
                    return;
                }

                message.textContent =
                    "Appointment status updated successfully.";

                message.className = "mt-3 text-success";

                await loadDoctorAppointments();

            } catch (error) {
                console.error("Status update error:", error);
            }
        }

        loadDoctorDashboard();

        // Doctor Logout
        document.getElementById("doctorLogoutBtn")
            .addEventListener("click", async function () {

                try {
                    const response = await fetch("/api/logout", {
                        method: "POST",
                        credentials: "same-origin"
                    });

                    if (response.ok) {
                        window.location.href = "login.html";
                    } else {
                        alert("Logout failed.");
                    }

                } catch (error) {
                    console.error("Logout error:", error);
                }
            });
    }

    // ADMIN DASHBOARD
    const adminWelcome = document.getElementById("adminWelcome");

    if (adminWelcome) {

        async function loadAdminDashboard() {

            try {
                // Verify admin login
                const userResponse = await fetch("/api/me", {
                    credentials: "same-origin"
                });

                if (!userResponse.ok) {
                    window.location.href = "login.html";
                    return;
                }

                const userData = await userResponse.json();

                if (userData.user.role !== "admin") {
                    window.location.href = "login.html";
                    return;
                }

                adminWelcome.textContent =
                    "Welcome, " + userData.user.full_name + "!";

                // Load dashboard data
                await Promise.all([
                    loadAdminUsers(),
                    loadAdminAppointments(),
                    loadAdminFeedback()
                ]);

            } catch (error) {
                console.error("Admin dashboard error:", error);
                adminWelcome.textContent =
                    "Unable to load admin details.";
            }
        }

        // LOAD USERS
        async function loadAdminUsers() {

            const table = document.getElementById("adminUsersList");

            try {
                const response = await fetch("/api/admin/users", {
                    credentials: "same-origin"
                });

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.message || "Unable to load users.");
                }

                const users = data.users;

                document.getElementById("totalUsers").textContent =
                    users.length;

                document.getElementById("totalPatients").textContent =
                    users.filter(user => user.role === "patient").length;

                document.getElementById("totalDoctors").textContent =
                    users.filter(user => user.role === "doctor").length;

                table.innerHTML = "";

                if (users.length === 0) {
                    table.innerHTML =
                        "<tr><td colspan='5'>No users found.</td></tr>";
                    return;
                }

                users.forEach(function (user) {

                    const row = document.createElement("tr");

                    [
                        user.id,
                        user.full_name,
                        user.email,
                        user.role,
                        user.phone || "Not provided"
                    ].forEach(function (value) {

                        const cell = document.createElement("td");
                        cell.textContent = value;
                        row.appendChild(cell);

                    });

                    table.appendChild(row);
                });

            } catch (error) {
                console.error(error);
                table.innerHTML =
                    "<tr><td colspan='5'>Unable to load users.</td></tr>";
            }
        }

        // LOAD ALL APPOINTMENTS
        async function loadAdminAppointments() {

            const table = document.getElementById(
                "adminAppointmentsList"
            );

            try {
                const response = await fetch("/api/appointments", {
                    credentials: "same-origin"
                });

                const data = await response.json();

                if (!response.ok) {
                    throw new Error("Unable to load appointments.");
                }

                const appointments = data.appointments;

                document.getElementById(
                    "totalAdminAppointments"
                ).textContent = appointments.length;

                table.innerHTML = "";

                if (appointments.length === 0) {
                    table.innerHTML =
                        "<tr><td colspan='7'>No appointments found.</td></tr>";
                    return;
                }

                appointments.forEach(function (appointment) {

                    const row = document.createElement("tr");

                    [
                        appointment.id,
                        appointment.patient,
                        appointment.doctor || "Not assigned",
                        appointment.appointment_date,
                        appointment.appointment_time,
                        appointment.reason,
                        appointment.status
                    ].forEach(function (value) {

                        const cell = document.createElement("td");
                        cell.textContent = value || "Not available";
                        row.appendChild(cell);

                    });

                    table.appendChild(row);
                });

            } catch (error) {
                console.error(error);
                table.innerHTML =
                    "<tr><td colspan='7'>Unable to load appointments.</td></tr>";
            }
        }

        // LOAD PATIENT FEEDBACK
        async function loadAdminFeedback() {

            const table = document.getElementById("adminFeedbackList");

            try {
                const response = await fetch("/api/feedback", {
                    credentials: "same-origin"
                });

                const data = await response.json();

                if (!response.ok) {
                    throw new Error("Unable to load feedback.");
                }

                const feedback = data.feedback;

                table.innerHTML = "";

                if (feedback.length === 0) {
                    table.innerHTML =
                        "<tr><td colspan='5'>No feedback submitted yet.</td></tr>";
                    return;
                }

                feedback.forEach(function (item) {

                    const row = document.createElement("tr");

                    [
                        item.id,
                        item.name,
                        item.category || "General",
                        item.message,
                        item.created_at
                    ].forEach(function (value) {

                        const cell = document.createElement("td");
                        cell.textContent = value || "Not available";
                        row.appendChild(cell);

                    });

                    table.appendChild(row);
                });

            } catch (error) {
                console.error(error);
                table.innerHTML =
                    "<tr><td colspan='5'>Unable to load feedback.</td></tr>";
            }
        }

        // ADMIN LOGOUT
        document.getElementById("adminLogoutBtn")
            .addEventListener("click", async function () {

                try {
                    const response = await fetch("/api/logout", {
                        method: "POST",
                        credentials: "same-origin"
                    });

                    if (response.ok) {
                        window.location.href = "login.html";
                    } else {
                        alert("Logout failed.");
                    }

                } catch (error) {
                    console.error("Logout error:", error);
                }
            });

        loadAdminDashboard();
    }

});
