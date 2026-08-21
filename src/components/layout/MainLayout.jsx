import Sidebar from './Sidebar/Sidebar'
import Navbar  from './Navbar/Navbar'
import Footer  from './Footer/Footer'

const MainLayout = ({ children, title }) => (
  <div className="flex min-h-screen bg-slate-50">
    <Sidebar />
    <div className="flex-1 flex flex-col">
      <Navbar title={title} />
      <main className="flex-1 p-6 overflow-y-auto">
        {children}
      </main>
      <Footer />
    </div>
  </div>
)

export default MainLayout