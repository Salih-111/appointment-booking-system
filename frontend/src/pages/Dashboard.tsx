import { useQuery } from "@apollo/client/react"
import { GET_DASHBOARD } from "../graphql/queries/dashboard"
import type { DashboardData } from "../types/dashboard"

import SummaryCard from "../components/common/SummaryCard"
import { Users, BriefcaseBusiness, Clock, CircleCheck } from "lucide-react"

import { Link } from "react-router"
import StatusBadge from "../components/common/StatusBadge"
import { formatDate, formatTime, getInitials } from "../utils/format"

const Dashboard = () => {
  const result = useQuery<DashboardData>(GET_DASHBOARD)

  if (result.loading) {
    return <p>Loading dashboard...</p>
  }

  if (result.error) {
    return <p>{result.error.message}</p>
  }

  if (!result.data) {
    return <p>No dashboard data available</p>
  }

  const dashboard = result.data.dashboard

  return (
    <div>
      <h1 className="mb-6 text-3xl font-bold text-slate-900">Dashboard</h1>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          title="Total customers"
          value={dashboard.totalCustomers}
          description="In your customer list"
          icon={Users}
          iconColor="bg-blue-50 text-violet-700"
        />

        <SummaryCard
          title="Total staff members"
          value={dashboard.totalStaff}
          description="Across your team"
          icon={BriefcaseBusiness}
          iconColor="bg-purple-50 text-purple-700"
        />

        <SummaryCard
          title="Pending appointments"
          value={dashboard.pendingAppointments}
          description="Awaiting confirmation"
          icon={Clock}
          iconColor="bg-amber-50 text-amber-700"
        />

        <SummaryCard
          title="Completed appointments"
          value={dashboard.completedAppointments}
          description="Successfully wrapped up"
          icon={CircleCheck}
          iconColor="bg-emerald-50 text-emerald-700"
        />
      </div>

      {/* Upcoming Appointments */}
      <section className="mt-6 overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="flex items-center justify-between gap-3 p-5">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Upcoming appointments
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              A quick look at your upcoming schedule.
            </p>
          </div>

          <Link
            to="/appointments"
            className="shrink-0 text-sm font-semibold text-violet-700 hover:text-violet-900"
          >
            View all
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-162 text-left">
            <thead className="bg-slate-50 text-sm text-slate-600">
              <tr>
                <th className="px-5 py-3 font-medium">Appointment</th>
                <th className="px-5 py-3 font-medium">Customer</th>
                <th className="px-5 py-3 font-medium">Date & Time</th>
                <th className="px-5 py-3 font-medium">Status</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {dashboard.upcomingAppointments.length === 0 ? (
                <tr>
                  <td
                    colSpan={4}
                    className="px-5 py-10 text-center text-sm text-slate-500"
                  >
                    No upcoming appointments
                  </td>
                </tr>
              ) : (
                dashboard.upcomingAppointments.map((appointment) => (
                  <tr key={appointment.id} className="hover:bg-slate-50">
                    <td className="px-5 py-4 text-sm font-medium text-slate-900">
                      {appointment.title}
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-violet-100 text-xs font-semibold text-violet-700">
                          {getInitials(appointment.customer.name)}
                        </span>

                        <span className="text-sm text-slate-700">
                          {appointment.customer.name}
                        </span>
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <p className="text-sm font-medium text-slate-800">
                        {formatDate(appointment.date)}
                      </p>

                      <p className="mt-1 text-sm text-slate-500">
                        {formatTime(appointment.time)}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      <StatusBadge status={appointment.status} />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}

export default Dashboard
