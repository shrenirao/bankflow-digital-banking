import DashboardProvider from './context/DashboardProvider'
import CustomerDashboard from './pages/CustomerDashboard'

function App() {
  return (
    <DashboardProvider>
      <CustomerDashboard />
    </DashboardProvider>
  )
}

export default App
