import { Routes, Route } from "react-router"

import MainLayout from "./components/layout/Mainlayout"

import Dashboard from "./pages/Dashboard"
import Customers from "./pages/Customers"
import Staff from "./pages/Staff"
import Appointments from "./pages/Appointments"

const App = () => {
  return (
    <Routes>
      <Route path="/" element={<MainLayout />}>
        <Route index element={<Dashboard />} />

        <Route path="customers" element={<Customers />} />

        <Route path="staff" element={<Staff />} />

        <Route path="appointments" element={<Appointments />} />
      </Route>
    </Routes>
  )
}

export default App