# Appointment Booking System

Manage customers, staff, and appointments from a React dashboard. The frontend sends GraphQL queries and mutations to a Node.js API that stores records in MySQL through Sequelize.

## Features

- The **Dashboard** shows customer and staff totals, pending and completed appointment counts, and upcoming appointments in date and time order.
- On the **Customers** page, you can add, view, edit, and delete customers or search by name or email. Name, email, and phone are required.
- The **Staff** page supports the same operations and requires a role in addition to name, email, and phone.
- The **Appointments** page lets you select a customer and staff member, enter a title and optional description, pick a date and time, and update the status. Search by title or customer name and combine the search with status and date filters.

New appointments default to **Pending**. Other statuses are **Confirmed**, **Completed**, and **Cancelled**. Cancelling keeps the record in the appointment list. Deleting removes it. A customer or staff member with linked appointments cannot be deleted.

The dashboard uses Indian Standard Time (`Asia/Kolkata`) for upcoming appointments. It includes pending and confirmed appointments scheduled for the current time or later.

## Project structure

| Directory | Purpose |
| --- | --- |
| `backend/src/config` | MySQL connection settings |
| `backend/src/models` | Sequelize models and relationships |
| `backend/src/graphql` | GraphQL schema and resolvers |
| `frontend/src/pages` | Dashboard, Customers, Staff and Appointments |
| `frontend/src/components` | Shared layout, dialogs, forms and status badges |
| `frontend/src/graphql` | Apollo Client, queries and mutations |

The frontend uses React, TypeScript, Vite, React Router, Tailwind CSS and Apollo Client. The backend uses Node.js, Express, Apollo Server, Sequelize and the MySQL driver `mysql2`.

## Local setup

Use Node.js 24 with npm, a running MySQL server, and a MySQL account with access to the application database. The commands below assume a fresh checkout. Start each terminal in the project root, the directory containing `backend/` and `frontend/`.

### 1. Prepare MySQL

Create a database in your MySQL client, or use an existing database for this project. For example, you can run the following SQL.

```sql
CREATE DATABASE IF NOT EXISTS appointment_booking;
```

The backend calls `sequelize.authenticate()` and then `sequelize.sync()` on startup. It creates missing tables in the selected database. The configured MySQL account needs permission to create tables and read and write records. No separate table import is required.

### 2. Start the backend

In the first terminal, install dependencies and create the local configuration file.

```bash
cd backend
npm ci
cp -n .env.example .env
```

Set `DB_USER` and `DB_PASSWORD` in `backend/.env` to your local MySQL credentials. Use the database name from step 1. Keep real credentials in the local file only.

```dotenv
DB_NAME=appointment_booking
DB_USER=your_mysql_username
DB_PASSWORD=your_mysql_password
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DIALECT=mysql

# Optional Unix socket. Leave empty for a TCP connection.
DB_SOCKET_PATH=

PORT=4000
```

For a local Unix socket, set `DB_SOCKET_PATH` to the path used by your MySQL installation, for example `/var/run/mysqld/mysqld.sock`. Leave it blank when using the host and port.

Start the API from the backend directory.

```bash
node src/index.js
```

Keep the terminal running. The local GraphQL endpoint used here is [http://localhost:4000/graphql](http://localhost:4000/graphql). If the server reports a different port, use that port in the frontend configuration.

### 3. Start the frontend

In the second terminal, install dependencies and create the frontend configuration file.

```bash
cd frontend
npm ci
cp -n .env.example .env
```

Set the API endpoint in `frontend/.env`.

```dotenv
VITE_GRAPHQL_URL=http://localhost:4000/graphql
```

Start Vite from the frontend directory.

```bash
npm run dev
```

Open the local URL printed by Vite, usually [http://localhost:5173](http://localhost:5173). The dashboard is the landing page.

## Try a booking

1. Create a customer and a staff member using test details. Enter a 10-digit phone number for each.
2. Open **Appointments** and select **New appointment**. Choose both records, enter a title, and select a future date and time. Save with the default **Pending** status.
3. Check the dashboard for the new appointment. In **Appointments**, search for the customer's name and filter by the selected date and status.
4. Change the status to **Confirmed**. Clear the filters to see the updated record.
5. Cancel the test booking. It should remain under **Cancelled** and disappear from the upcoming list.

## GraphQL operations

| Area | Queries | Mutations |
| --- | --- | --- |
| Customers | `customers`, `customer` | `createCustomer`, `updateCustomer`, `deleteCustomer` |
| Staff | `staffMembers`, `staff` | `createStaff`, `updateStaff`, `deleteStaff` |
| Appointments | `appointments`, `appointment` | `createAppointment`, `updateAppointment`, `deleteAppointment` |
| Dashboard | `dashboard` | — |

To cancel a booking, use `updateAppointment` with the appointment ID and an input containing `status: Cancelled`.

### Check the API

Run this query at the GraphQL endpoint to compare the API response with the dashboard.

```graphql
query DashboardCheck {
  dashboard {
    totalCustomers
    totalStaff
    pendingAppointments
    completedAppointments
    upcomingAppointments {
      id
      title
      date
      time
      status
      customer {
        name
      }
    }
  }
}
```

## Frontend checks

Run these commands from `frontend/`.

```bash
npm run lint
npm run build
```