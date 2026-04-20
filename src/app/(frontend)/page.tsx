'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'

export default function Home() {
  const [products, setProducts] = useState<any[]>([])
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch products
        const prodRes = await fetch('/api/products?depth=1')
        if (prodRes.ok) {
          const prodData = await prodRes.json()
          setProducts(prodData.docs || [])
        }

        // Fetch current user
        const userRes = await fetch('/api/users/me')
        if (userRes.ok) {
          const userData = await userRes.json()
          setUser(userData.user)
        }
      } catch (err) {
        console.error('Error fetching data:', err)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  const handleBuyNow = () => {
    router.push('/order-success')
  }

  const handleLogout = async () => {
    await fetch('/api/users/logout', { method: 'POST' })
    setUser(null)
    router.refresh()
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Navigation */}
      <nav className="bg-white shadow-sm p-4 sticky top-0 z-20 w-full">
        <div className="max-w-6xl mx-auto flex justify-between items-center px-4">
          <h1 className="text-2xl font-bold text-blue-600 cursor-pointer" onClick={() => router.push('/')}>
            MyStore
          </h1>
          <div className="flex gap-4">
            {user ? (
              <div className="flex items-center gap-4">
                <span className="text-gray-600 hidden sm:inline">Hello, {user.name}</span>
                {user.role === 'seller' && (
                  <button
                    onClick={() => router.push('/sellerhome')}
                    className="bg-blue-100 text-blue-600 px-4 py-2 rounded-lg font-medium hover:bg-blue-200 transition cursor-pointer"
                  >
                    Dashboard
                  </button>
                )}
                <button
                  onClick={handleLogout}
                  className="text-red-500 hover:underline font-medium cursor-pointer"
                >
                  Logout
                </button>
              </div>
            ) : (
              <>
                <button onClick={() => router.push('/login')} className="text-gray-600 hover:text-blue-600 font-medium cursor-pointer">
                  Login
                </button>
                <button
                  onClick={() => router.push('/sellerlogin')}
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-700 transition cursor-pointer"
                >
                  Seller Portal
                </button>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="bg-blue-600 text-white py-16 px-4 text-center">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-4xl font-extrabold mb-4">Welcome to Our Marketplace</h2>
          <p className="text-xl text-blue-100">Find the best products from top sellers around the world.</p>
        </div>
      </section>

      {/* Product Grid */}
      <main className="max-w-6xl mx-auto py-12 px-4 w-full flex-grow">
        <h3 className="text-2xl font-bold text-gray-800 mb-8">Featured Products</h3>
        
        {loading ? (
          <div className="text-center py-12 text-gray-500">Loading products...</div>
        ) : products.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
            <p className="text-gray-500 italic mb-4">No products available at the moment.</p>
            <p className="text-sm text-gray-400">If you are a seller, log in to the Seller Portal to add your first product!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {products.map((product) => (
              <div key={product.id} className="bg-white rounded-2xl shadow-md overflow-hidden hover:shadow-xl transition-all duration-300 flex flex-col h-full border border-gray-100">
                <div className="h-56 bg-gray-100 relative group overflow-hidden">
                  {product.image ? (
                    <img
                      src={product.image.url}
                      alt={typeof product.image === 'object' ? product.image.alt || product.title : product.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-400 bg-gray-50">
                      <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                    </div>
                  )}
                </div>
                <div className="p-6 flex flex-col flex-grow">
                  <div className="mb-4">
                    <h4 className="text-lg font-bold text-gray-900 mb-1 leading-tight">{product.title}</h4>
                    <p className="text-gray-500 text-sm line-clamp-2 h-10">{product.description}</p>
                  </div>
                  <div className="mt-auto flex items-center justify-between gap-2">
                    <span className="text-2xl font-black text-blue-600">INR {product.price}</span>
                    <button
                      onClick={handleBuyNow}
                      className="bg-blue-600 text-white px-5 py-2.5 rounded-xl font-bold hover:bg-blue-700 transition active:scale-95 shadow-lg shadow-blue-200 cursor-pointer"
                    >
                      Buy Now
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 py-8 px-4 text-center mt-auto">
        <p className="text-gray-500 text-sm">© 2026 MyStore Marketplace. Built with Payload CMS & Next.js.</p>
      </footer>
    </div>
  )
}