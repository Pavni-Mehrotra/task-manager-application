# 🚀 Task Manager Application (MERN Stack)

A full-stack **Task Management System** built using the **MERN stack** (MongoDB, Express, React, Node.js) that helps teams manage projects, assign tasks, and collaborate efficiently with **role-based access control**.

---

## 🌟 Features

### 🔐 Authentication & Authorization

* User Registration & Login (JWT based)
* Secure password hashing (bcrypt)
* Role-based access:

  * **Admin** → Full control (projects, tasks, members)
  * **Member** → Limited access (view & update assigned tasks)

---

### 📁 Project Management

* Create, update, and delete projects
* View all projects in a dashboard
* Search and filter projects
* Project status tracking (Pending / Completed)

---

### 👥 Team Collaboration

* Add members to projects
* Assign users to specific projects
* Only assigned members can access project data

---

### ✅ Task Management

* Create tasks under projects
* Assign tasks to members
* Track task status:

  * Pending
  * Completed
  * Overdue

---

### 📊 Dashboard Insights

* Total Projects
* Completed Projects
* Pending Projects
* Task Statistics (Total, Completed, Pending, Overdue)

---

## 🛠️ Tech Stack

### Frontend

* React.js (Vite)
* Tailwind CSS
* Axios

### Backend

* Node.js
* Express.js
* MongoDB (Atlas)
* Mongoose

### Authentication

* JSON Web Tokens (JWT)
* bcrypt

---

## 📂 Project Structure

```
task-manager-application/
│
├── backend/
│   ├── controllers/
│   ├── models/
│   ├── routes/
│   ├── middleware/
│   ├── config/
│   └── server.js
│
├── frontend/
│   ├── src/
│   └── public/
│
└── package.json
```

---

## ⚙️ Installation & Setup

### 1️⃣ Clone the repository

```bash
git clone https://github.com/your-username/task-manager-application.git
cd task-manager-application
```

---

### 2️⃣ Setup Backend

```bash
cd backend
npm install
```

Create `.env` file inside backend:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
```

Run backend:

```bash
npm run dev
```

---

### 3️⃣ Setup Frontend

```bash
cd frontend
npm install
npm run dev
```

---

## 🚀 Production Deployment

This project can be deployed as a **monolithic app**:

### Steps:

1. Build frontend

```bash
cd frontend
npm run build
```

2. Serve frontend from backend

3. Deploy backend (Railway / Render)

---

## 🌐 API Endpoints

### Auth Routes

* `POST /api/auth/register`
* `POST /api/auth/login`

### Project Routes

* `GET /api/projects`
* `POST /api/projects`
* `PUT /api/projects/:id`
* `DELETE /api/projects/:id`

### Task Routes

* `GET /api/tasks`
* `POST /api/tasks`
* `PUT /api/tasks/:id`
* `DELETE /api/tasks/:id`

---

## 🔒 Role-Based Access

| Feature        | Admin | Member |
| -------------- | ----- | ------ |
| Create Project | ✅     | ❌      |
| Add Members    | ✅     | ❌      |
| View Projects  | ✅     | ✅      |
| Create Tasks   | ✅     | ❌      |
| Update Tasks   | ✅     | ✅      |
| Delete Project | ✅     | ❌      |

---

## 📸 Screenshots

* Dashboard
* Project Management
* Task Board
* Add Members Modal

*(Add your screenshots here)*

---

## 🧠 Future Improvements

* 🔔 Notifications system
* 📅 Deadlines & reminders
* 📊 Charts & analytics
* 📱 Mobile responsiveness improvements
* 🌐 Deployment with CI/CD

---

## 🤝 Contributing

Contributions are welcome!

1. Fork the repo
2. Create a new branch
3. Commit changes
4. Open a Pull Request

---

## 📜 License

This project is licensed under the **MIT License**.

---

## 👩‍💻 Author

**Khushboo Chauhan**

* GitHub: https://github.com/Pavni-Mehrotra
* LinkedIn: *(add your link)*

---

⭐ If you like this project, don't forget to star the repository!
