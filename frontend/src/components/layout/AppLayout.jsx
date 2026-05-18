import { Outlet } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useLocation } from 'react-router-dom'
import Sidebar from './Sidebar'
import Topbar from './Topbar'
import Footer from './Footer'
import { fadeUp } from '../../utils/variants'

export default function AppLayout() {
  const location = useLocation()

  return (
    <div style={{ display: 'flex', minHeight: '100svh', background: 'var(--clr-bg)' }}>
      <Sidebar />

      <div style={{
        flex: 1,
        marginLeft: 'var(--sidebar-width)',
        display: 'flex',
        flexDirection: 'column',
        minWidth: 0,
      }}>
        <Topbar />

        <main style={{ flex: 1, padding: '28px', overflowY: 'auto', minHeight: 'calc(100svh - var(--topbar-height))' }}>
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              exit={{ opacity: 0, transition: { duration: 0.15 } }}
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </main>

        <Footer />
      </div>
    </div>
  )
}