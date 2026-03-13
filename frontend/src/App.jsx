import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Layout from './components/Layout'
import HomePage from './pages/HomePage'
import TermPage from './pages/TermPage'
import EditTermPage from './pages/EditTermPage'
import NewTermPage from './pages/NewTermPage'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<HomePage />} />
          <Route path="terms/:id" element={<TermPage />} />
          <Route path="terms/:id/edit" element={<EditTermPage />} />
          <Route path="terms/new" element={<NewTermPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </BrowserRouter>
  )
}