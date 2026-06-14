import { useState, useEffect } from 'react'
import Header from './components/Header'
import Footer from './components/Footer'
import ChatBot from './components/ChatBot'
import HomePage from './pages/HomePage'

export default function App() {
  const [activeCategory, setActiveCategory] = useState('all')
  const [activeSource,   setActiveSource]   = useState('all')
  const [searchQuery,    setSearchQuery]    = useState('')

  // Listen for source-change events from SourceFilter inside HomePage
  useEffect(() => {
    function handler(e) {
      setActiveSource(e.detail)
    }
    window.addEventListener('source-change', handler)
    return () => window.removeEventListener('source-change', handler)
  }, [])

  function handleCategory(cat) {
    setActiveCategory(cat)
    setSearchQuery('')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function handleSearch(q) {
    setSearchQuery(q)
    setActiveCategory('all')
    window.scrollTo({ top: 400, behavior: 'smooth' })
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header
        activeCategory={activeCategory}
        onCategory={handleCategory}
        onSearch={handleSearch}
      />
      <main className="flex-1">
        <HomePage
          activeCategory={activeCategory}
          activeSource={activeSource}
          searchQuery={searchQuery}
          onCategory={handleCategory}
        />
      </main>
      <Footer />
      <ChatBot />
    </div>
  )
}
