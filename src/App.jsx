import { useState } from 'react'
import { 
  Home, Settings, CreditCard, Gamepad2, BarChart3, Shield, 
  Menu, X, Bell, Search, User, LogOut, ChevronDown, Zap 
} from 'lucide-react'
import DashboardOverview from './components/DashboardOverview'
import IntegrationManagement from './components/IntegrationManagement'
import PaymentProcessing from './components/PaymentProcessing'
import GamingOffers from './components/GamingOffers'
import Analytics from './components/Analytics'
import SecurityFraud from './components/SecurityFraud'

function App() {
  const [activeTab, setActiveTab] = useState('dashboard')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [userMenuOpen, setUserMenuOpen] = useState(false)

  const navigation = [
    { 
      id: 'dashboard', 
      name: 'Dashboard', 
      icon: Home, 
      color: 'from-blue-500 to-blue-600',
      description: 'Overview & insights'
    },
    { 
      id: 'integrations', 
      name: 'Integrations', 
      icon: Settings, 
      color: 'from-purple-500 to-purple-600',
      description: 'Manage connections'
    },
    { 
      id: 'payments', 
      name: 'Payments', 
      icon: CreditCard, 
      color: 'from-green-500 to-green-600',
      description: 'Payment processing'
    },
    { 
      id: 'gaming', 
      name: 'Gaming & Offers', 
      icon: Gamepad2, 
      color: 'from-orange-500 to-orange-600',
      description: 'Gaming rewards'
    },
    { 
      id: 'analytics', 
      name: 'Analytics', 
      icon: BarChart3, 
      color: 'from-indigo-500 to-indigo-600',
      description: 'Data & reports'
    },
    { 
      id: 'security', 
      name: 'Security', 
      icon: Shield, 
      color: 'from-red-500 to-red-600',
      description: 'Fraud detection'
    },
  ]

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <DashboardOverview />
      case 'integrations':
        return <IntegrationManagement />
      case 'payments':
        return <PaymentProcessing />
      case 'gaming':
        return <GamingOffers />
      case 'analytics':
        return <Analytics />
      case 'security':
        return <SecurityFraud />
      default:
        return <DashboardOverview />
    }
  }

  return (
    <div className="flex h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-slate-100 relative overflow-hidden">
      {/* Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-blue-400/20 to-purple-400/20 rounded-full blur-3xl animate-pulse-slow"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-tr from-purple-400/20 to-pink-400/20 rounded-full blur-3xl animate-pulse-slow" style={{animationDelay: '1.5s'}}></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-gradient-to-r from-cyan-400/10 to-blue-400/10 rounded-full blur-3xl animate-bounce-light"></div>
      </div>
      {/* Sidebar overlay for mobile */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 z-40 bg-black/30 backdrop-blur-md lg:hidden animate-fade-in" 
          onClick={() => setSidebarOpen(false)} 
        />
      )}

      {/* Sidebar */}
      <div className={`
        fixed inset-y-0 left-0 z-50 w-72 bg-white/90 backdrop-blur-xl shadow-2xl transform transition-all duration-500 ease-out border-r border-white/50
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} 
        lg:translate-x-0 lg:static lg:inset-0 lg:shadow-lg
      `}>
        {/* Sidebar Header */}
        <div className="flex items-center justify-between h-20 px-6 border-b border-white/20 bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-blue-600/20 to-purple-600/20"></div>
          <div className="absolute inset-0 opacity-50">
            <div className="w-full h-full bg-gradient-to-r from-transparent via-white/5 to-transparent animate-pulse"></div>
          </div>
          <div className="flex items-center space-x-3 relative z-10">
            <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl flex items-center justify-center shadow-xl relative overflow-hidden group">
              <div className="absolute inset-0 bg-gradient-to-r from-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              <Zap className="w-6 h-6 text-white relative z-10 group-hover:scale-110 transition-transform duration-300" />
            </div>
            <div className="animate-fade-in">
              <h1 className="text-xl font-bold text-white text-shadow tracking-wide">Jackson</h1>
              <p className="text-xs text-slate-300/90 font-medium tracking-wider">Admin Portal</p>
            </div>
          </div>
          <button 
            onClick={() => setSidebarOpen(false)} 
            className="lg:hidden p-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-all duration-200 relative z-10 group"
          >
            <X className="w-5 h-5 group-hover:scale-110 transition-transform duration-200" />
          </button>
        </div>
        
        {/* Navigation */}
        <nav className="flex-1 px-4 py-6 space-y-1 relative">
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-blue-50/30 to-transparent pointer-events-none"></div>
          {navigation.map((item) => {
            const Icon = item.icon
            const isActive = activeTab === item.id
            
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id)
                  setSidebarOpen(false)
                }}
                className={`
                  group w-full flex items-center px-4 py-4 text-left rounded-xl transition-all duration-300 transform relative overflow-hidden
                  ${isActive 
                    ? 'bg-gradient-to-r ' + item.color + ' text-white shadow-lg hover:shadow-xl scale-105 hover:scale-110' 
                    : 'text-slate-600 hover:bg-white/60 hover:text-slate-900 hover:scale-105 hover:shadow-sm'
                  }
                `}
              >
                <div className={`
                  p-2.5 rounded-xl mr-4 transition-all duration-300 relative overflow-hidden
                  ${isActive 
                    ? 'bg-white/20 shadow-inner' 
                    : 'bg-slate-100 group-hover:bg-white group-hover:shadow-sm'
                  }
                `}>
                  {isActive && <div className="absolute inset-0 bg-gradient-to-r from-white/30 to-white/10 animate-pulse"></div>}
                  <Icon className={`w-5 h-5 relative z-10 transition-all duration-300 ${isActive ? 'text-white drop-shadow-sm' : 'text-slate-600 group-hover:text-slate-800 group-hover:scale-110'}`} />
                </div>
                <div className="flex-1 relative z-10">
                  <div className={`font-semibold tracking-wide transition-colors duration-300 ${isActive ? 'text-white text-shadow' : 'text-slate-900'}`}>
                    {item.name}
                  </div>
                  <div className={`text-sm transition-colors duration-300 ${isActive ? 'text-white/90' : 'text-slate-500 group-hover:text-slate-600'}`}>
                    {item.description}
                  </div>
                </div>
              </button>
            )
          })}
        </nav>

        {/* Sidebar Footer */}
        <div className="p-4 border-t border-white/20 relative">
          <div className="absolute inset-0 bg-gradient-to-t from-slate-50/50 to-transparent"></div>
          <div className="flex items-center space-x-3 p-3 rounded-xl bg-white/60 hover:bg-white/80 transition-all duration-300 cursor-pointer group hover:shadow-sm border border-white/50 relative z-10">
            <div className="w-10 h-10 bg-gradient-to-r from-green-400 to-blue-500 rounded-full flex items-center justify-center shadow-md group-hover:shadow-lg transition-all duration-300 group-hover:scale-110 relative overflow-hidden">
              <div className="absolute inset-0 bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              <User className="w-5 h-5 text-white relative z-10" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-semibold text-slate-900 truncate group-hover:text-primary-700 transition-colors duration-300">Admin User</div>
              <div className="text-sm text-slate-500 truncate group-hover:text-slate-600 transition-colors duration-300">admin@jackson.app</div>
            </div>
            <ChevronDown className="w-4 h-4 text-slate-400 group-hover:text-slate-600 transition-all duration-300 group-hover:scale-110" />
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0 relative z-10">
        {/* Top bar */}
        <header className="h-20 bg-white/80 backdrop-blur-xl border-b border-white/50 shadow-sm relative">
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-blue-50/30 to-transparent"></div>
          <div className="flex items-center justify-between h-full px-6 relative z-10">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-white/60 hover:shadow-sm transition-all duration-200 group"
              >
                <Menu className="w-6 h-6 group-hover:scale-110 transition-transform duration-200" />
              </button>
              
              <div className="hidden sm:flex items-center space-x-4">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search anything..."
                    className="pl-10 pr-4 py-3 w-80 bg-white/60 backdrop-blur-sm border border-white/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500/50 focus:border-primary-500/50 focus:bg-white/80 transition-all duration-300 placeholder:text-slate-400 shadow-sm focus:shadow-md"
                  />
                </div>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-3 px-3 py-2 bg-white/60 rounded-xl border border-white/50 shadow-sm">
                <div className="relative">
                  <div className="w-2 h-2 bg-success-400 rounded-full animate-pulse"></div>
                  <div className="pulse-ring w-2 h-2 bg-success-400"></div>
                </div>
                <span className="text-slate-600 text-sm font-medium">All systems operational</span>
              </div>
              
              <button className="relative p-2.5 text-slate-600 hover:bg-white/60 rounded-xl transition-all duration-200 group hover:shadow-sm">
                <Bell className="w-5 h-5 group-hover:scale-110 transition-transform duration-200" />
                <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-danger-500 rounded-full animate-pulse shadow-sm"></span>
              </button>

              <div className="relative">
                <button
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="flex items-center space-x-2 p-2 rounded-xl hover:bg-white/60 transition-all duration-200 group hover:shadow-sm"
                >
                  <div className="w-8 h-8 bg-gradient-to-r from-purple-400 to-pink-500 rounded-full flex items-center justify-center shadow-md group-hover:shadow-lg transition-all duration-300 group-hover:scale-110 relative overflow-hidden">
                    <div className="absolute inset-0 bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                    <User className="w-4 h-4 text-white relative z-10" />
                  </div>
                  <ChevronDown className="w-4 h-4 text-slate-600 group-hover:text-slate-800 transition-colors duration-200" />
                </button>

                {userMenuOpen && (
                  <div className="absolute right-0 mt-2 w-48 bg-white/90 backdrop-blur-xl rounded-xl shadow-lg border border-white/50 py-2 z-50 animate-slide-down">
                    <button className="flex items-center w-full px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50/80 transition-colors duration-200 group">
                      <User className="w-4 h-4 mr-3 group-hover:scale-110 transition-transform duration-200" />
                      Profile
                    </button>
                    <button className="flex items-center w-full px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50/80 transition-colors duration-200 group">
                      <Settings className="w-4 h-4 mr-3 group-hover:scale-110 transition-transform duration-200" />
                      Settings
                    </button>
                    <hr className="my-2 border-white/30" />
                    <button className="flex items-center w-full px-4 py-2.5 text-sm text-danger-600 hover:bg-danger-50/80 transition-colors duration-200 group">
                      <LogOut className="w-4 h-4 mr-3 group-hover:scale-110 transition-transform duration-200" />
                      Sign out
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto bg-gradient-to-br from-slate-50/50 via-transparent to-blue-50/30 relative">
          <div className="absolute inset-0 bg-white/20 backdrop-blur-sm"></div>
          <div className="p-6 relative z-10">
            <div className="animate-fade-in">
              {renderContent()}
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}

export default App