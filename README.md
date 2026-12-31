# DevTrack – Developer Task Management System

DevTrack is a full-stack task management application built with MongoDB, Express.js, React.js and Node.js. It helps a developer organise work, track progress, set priorities and manage deadlines from one dashboard.

## Features

- Create, view, update and delete tasks.
- Set task title, description, priority, status and due date.
- Search tasks by title or description.
- Filter tasks by status and priority.
- Dashboard summary for total, pending, in-progress and completed tasks.
- Server-side validation and consistent API error responses.
- Responsive React interface with loading, empty and error states.

## Technology

| Layer | Technology |
|---|---|
| Frontend | React, Vite, JavaScript, CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| API | REST, JSON |
| Testing | Manual workflow checklist; API test instructions below |
| Development | VS Code, Code0 extension, Git and GitHub |

## Architecture

```text
devtrack-mern/
├── client/                 # React frontend
│   └── src/
│       ├── components/     # Reusable UI components
│       ├── services/       # API communication
│       ├── App.jsx
│       └── main.jsx
└── server/                 # Express backend
    ├── src/
    │   ├── config/         # MongoDB connection
    │   ├── controllers/    # Request handlers
    │   ├── middleware/     # Error handling
    │   ├── models/         # Mongoose schemas
    │   ├── routes/         # REST endpoints
    │   └── app.js
    └── server.js
```

### Request flow

1. A user interacts with the React interface.
2. The frontend service sends an HTTP request to the Express REST API.
3. Express routes the request to the relevant controller.
4. The controller validates input and uses the Mongoose model.
5. MongoDB stores or retrieves the task.
6. The API returns a JSON response and React updates the interface.

## Prerequisites

- Node.js 18.18+ (Node.js 20 LTS recommended)
- npm
- MongoDB local service or a MongoDB Atlas connection string
- Git

## Setup and installation

### 1. Clone the repository

```bash
git clone https://github.com/Vignesh-coder-cell./devtrack-mern.git
cd devtrack-mern
```

### 2. Configure the backend

```bash
cd server
npm install
```

Copy `.env.example` to `.env` and configure:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/devtrack
CLIENT_ORIGIN=http://localhost:5173
```

For MongoDB Atlas, replace `MONGODB_URI` with your Atlas connection string. Keep `.env` private; never commit credentials.

### 3. Start the backend

```bash
npm run dev
```

The API runs at `http://localhost:5000`. Check `http://localhost:5000/api/health`.

### 4. Configure and start the frontend

Open a second terminal:

```bash
cd client
npm install
```

Create `client/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

Then run:

```bash
npm run dev
```

Open the local URL printed by Vite (normally `http://localhost:5173`).

## API reference

Base URL: `http://localhost:5000/api`

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/health` | API and database health |
| GET | `/tasks` | List tasks; supports `search`, `status`, `priority` query parameters |
| GET | `/tasks/:id` | Get one task |
| POST | `/tasks` | Create a task |
| PUT | `/tasks/:id` | Update a task |
| DELETE | `/tasks/:id` | Delete a task |

Example create request:

```json
{
  "title": "Prepare for technical interview",
  "description": "Revise JavaScript, React and REST APIs",
  "priority": "high",
  "status": "in-progress",
  "dueDate": "2027-01-10"
}
```

Valid priorities: `low`, `medium`, `high`.  
Valid statuses: `todo`, `in-progress`, `completed`.

## Validation and error handling

- Task title is required and has a maximum length.
- Priority and status are restricted to supported values.
- Invalid MongoDB IDs return a 400 response.
- Missing tasks return a 404 response.
- Invalid request bodies return a 400 response with a useful message.
- Unexpected server errors are handled by central error middleware.
- The frontend displays API errors and prevents empty task titles.

## Testing checklist

Run through these workflows after starting MongoDB, the backend and frontend:

1. Create a task with all fields and verify it appears in the list.
2. Try submitting a task without a title; verify validation prevents it.
3. Edit a task and confirm the changed values persist after refresh.
4. Change a task status and verify the dashboard counts update.
5. Filter by status and priority.
6. Search using a word from a task title or description.
7. Delete a task and verify it disappears.
8. Request a non-existent task ID and verify a 404 response.
9. Stop MongoDB and verify the app reports a connection/API error instead of silently showing success.

You can also test the API with Postman or Thunder Client using the endpoint table above.

## Screenshots / demonstration

Add your own screenshots after running the application:

- `docs/dashboard.png`
- `docs/create-task.png`
- `docs/filter-tasks.png`

A short screen recording can be uploaded to Google Drive or another shareable platform and linked here.

## AI development experience – Code0

The assessment specifically asks candidates to use the Code0 VS Code extension. Use Code0 during your own development and replace the example prompts below with the actual prompts, verification steps and outcomes from your session. Do not claim an activity you did not perform.

Suggested activity log (complete this honestly):

| # | Development activity | What I asked Code0 | What I independently verified | Final outcome |
|---|---|---|---|---|
| 1 | Understand project structure | Ask Code0 to explain the client/server folders and request flow. | Traced a task request from React service to Express controller and MongoDB model. | [Write your actual outcome] |
| 2 | Backend API review | Ask Code0 to review task CRUD routes and validation. | Sent valid and invalid requests using Postman/Thunder Client. | [Write your actual outcome] |
| 3 | Frontend component improvement | Ask Code0 to review the task form and list components. | Tested required fields, edit flow and responsive layout in the browser. | [Write your actual outcome] |
| 4 | Debugging | Ask Code0 to help investigate an error you actually encounter. | Reproduced the issue, checked logs and retested the corrected workflow. | [Write your actual outcome] |
| 5 | Test/documentation review | Ask Code0 to suggest missing test cases and README improvements. | Executed the checklist and updated documentation based on actual results. | [Write your actual outcome] |

## Known limitations

- This assessment version is a single-user task manager and does not include authentication or role-based access control.
- Tasks are stored in one MongoDB collection.
- Automated end-to-end browser tests are not included; use the documented manual checklist and API client tests.
- Add authentication and deployment configuration if extending this into a production application.

## Author

**Vignesh GN**  
MERN Stack Practical Assessment – Frigga Cloud Labs

---
Before submission, replace `YOUR_USERNAME`, add screenshots, complete the Code0 activity log with real observations, and verify the project on your own machine.
