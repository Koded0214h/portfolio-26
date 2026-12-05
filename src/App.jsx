import { Route, Routes } from 'react-router-dom'
import Layout from './components/Layout.jsx'
import Home from './pages/Home.jsx'
import { Experience, ProjectDetail, Projects, Skills, Work } from './pages/Engineer.jsx'
import { About, Article, Writing } from './pages/Thinker.jsx'
import { Archive, Playground } from './pages/Archive.jsx'
import { Achievements, Contact, Speaking } from './pages/Record.jsx'
import NotFound from './pages/NotFound.jsx'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="about" element={<About />} />
        <Route path="projects" element={<Projects />} />
        <Route path="projects/:slug" element={<ProjectDetail />} />
        <Route path="work" element={<Work />} />
        <Route path="experience" element={<Experience />} />
        <Route path="skills" element={<Skills />} />
        <Route path="writing" element={<Writing />} />
        <Route path="writing/:slug" element={<Article />} />
        <Route path="playground" element={<Playground />} />
        <Route path="archive" element={<Archive />} />
        <Route path="speaking" element={<Speaking />} />
        <Route path="achievements" element={<Achievements />} />
        <Route path="contact" element={<Contact />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
