import { Route, Routes, Link } from 'react-router-dom'
import { MotionConfig } from 'framer-motion'
import { paths } from './data/paths'
import { ui } from './data/site'
import { Layout } from './components/Layout'
import { Home } from './routes/Home'
import { Conference } from './routes/Conference'
import { Catalog } from './routes/Catalog'
import { Seminars, SeminarDetail } from './routes/Seminars'

export function App(){
  return <MotionConfig reducedMotion="user"><Layout>
    <Routes>
      <Route path={paths.home} element={<Home/>}/>
      <Route path={paths.catalog} element={<Catalog/>}/>
      <Route path={paths.conference} element={<Conference/>}/>
      <Route path={paths.seminars} element={<Seminars/>}/>
      <Route path={paths.seminar} element={<SeminarDetail/>}/>
      <Route path="*" element={<div className="wrap content"><h1>{ui.unavailable}</h1><Link to="/">{ui.home}</Link></div>}/>
    </Routes>
  </Layout></MotionConfig>
}
