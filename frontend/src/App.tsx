import { Routes, Route } from "react-router"
import Dashboard from "./pages/Dashboard"
import Staff from "./pages/Staff"
import Customers from "./pages/Customers"
import Appointments from "./pages/Appointments"

const App = () => {
  return (
    <>
      <Routes>
        <Route path="/" element={ <Dashboard/> }/>
        <Route path="/customers" element={ <Customers/> }/>
        <Route path="/staff" element={ <Staff/> }/>
        <Route path="/appointments" element={ <Appointments/> }/>
      </Routes>
    </>
  )
}
export default App
