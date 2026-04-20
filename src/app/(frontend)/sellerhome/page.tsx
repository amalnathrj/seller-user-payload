'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'

export default function SellerHome() {
  const [products, setProducts] = useState<any[]>([])
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [price, setPrice] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [loading, setLoading] = useState(false)
  const [user, setUser] = useState<any>(null)
  const router = useRouter()

  useEffect(() => {
    // 1. Get current logged-in user
    const fetchUser = async () => {
      const res = await fetch('/api/users/me')
      if (res.ok) {
        const data = await res.json()
        if (data.user && data.user.role === 'seller') {
          setUser(data.user)
          fetchProducts(data.user.id)
        } else {
          router.push('/sellerlogin')
        }
      } else {
        router.push('/sellerlogin')
      }
    }
    fetchUser()
  }, [router])

  const fetchProducts = async (sellerId: string) => {
    const res = await fetch(`/api/products?where[seller][equals]=${sellerId}&depth=1`)
    if (res.ok) {
      const data = await res.json()
      setProducts(data.docs)
    }
  }

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      let imageId = null

      // Upload image if provided
      if (file) {
        const formData = new FormData()
        formData.append('file', file)
        formData.append('alt', title || 'No Description')
        const mediaRes = await fetch('/api/media', {
          method: 'POST',
          body: formData,
        })
        if (mediaRes.ok) {
          const mediaData = await mediaRes.json()
          // Payload 3 might return the document directly or wrapped in 'doc'
          imageId = mediaData.doc ? mediaData.doc.id : mediaData.id
          if (!imageId) {
            console.error('Upload succeeded but no ID returned:', mediaData)
            alert('Image upload succeeded but failed to get an ID.')
          }
        } else {
          const errorData = await mediaRes.json().catch(() => ({}))
          console.error('Image upload failed:', errorData)
          alert(`Image upload failed: ${errorData.errors?.[0]?.message || 'Unknown error'}`)
          setLoading(false)
          return // Stop if image upload failed
        }
      }

      // Create product
      const productRes = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          description,
          price: Number(price),
          image: imageId,
          seller: user.id,
        }),
      })

      if (productRes.ok) {
        alert('Product added successfully!')
        setTitle('')
        setDescription('')
        setPrice('')
        setFile(null)
        fetchProducts(user.id)
      } else {
        alert('Failed to add product.')
      }
    } catch (err) {
      alert('An error occurred.')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this product?')) return

    const res = await fetch(`/api/products/${id}`, {
      method: 'DELETE',
    })

    if (res.ok) {
      setProducts(products.filter((p) => p.id !== id))
    } else {
      alert('Failed to delete.')
    }
  }

  const handleLogout = async () => {
    await fetch('/api/users/logout', { method: 'POST' })
    router.push('/sellerlogin')
  }

  if (!user) return <div className="p-8 text-center">Loading...</div>

  return (
    <div className="min-h-screen bg-gray-100 p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-800">Seller Dashboard</h1>
          <button
            onClick={handleLogout}
            className="text-red-500 hover:underline cursor-pointer font-medium"
          >
            Logout
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Add Product Form */}
          <div className="md:col-span-1">
            <article className="bg-white p-6 rounded-xl shadow-lg">
              <h2 className="text-xl font-semibold mb-6 text-gray-700">Add New Product</h2>
              <form onSubmit={handleAddProduct} className="flex flex-col gap-4">
                <input
                  type="text"
                  placeholder="Product Title"
                  className="border border-gray-300 p-2.5 rounded-lg focus:ring-2 focus:ring-blue-400 outline-none text-black"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />
                <textarea
                  placeholder="Description"
                  className="border border-gray-300 p-2.5 rounded-lg focus:ring-2 focus:ring-blue-400 outline-none h-24 text-black"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
                <input
                  type="number"
                  placeholder="Price (INR)"
                  className="border border-gray-300 p-2.5 rounded-lg focus:ring-2 focus:ring-blue-400 outline-none text-black"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  required
                />
                <div>
                  <label className="block text-sm text-gray-500 mb-1">Product Image</label>
                  <input
                    type="file"
                    className="text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                    onChange={(e) => setFile(e.target.files?.[0] || null)}
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="bg-blue-600 text-white p-3 rounded-lg hover:bg-blue-700 transition font-semibold disabled:bg-gray-400 cursor-pointer"
                >
                  {loading ? 'Adding...' : 'Add Product'}
                </button>
              </form>
            </article>
          </div>

          {/* Product List */}
          <div className="md:col-span-2">
            <h2 className="text-xl font-semibold mb-6 text-gray-700">My Products</h2>
            <div className="grid grid-cols-1 gap-4">
              {products.length === 0 ? (
                <p className="text-gray-500 italic">No products added yet.</p>
              ) : (
                products.map((product) => (
                  <div
                    key={product.id}
                    className="bg-white p-4 rounded-xl shadow flex justify-between items-center"
                  >
                    <div className="flex items-center gap-4">
                      {product.image && typeof product.image === 'object' && product.image.url && (
                        <img
                          src={product.image.url}
                          alt={product.title}
                          className="w-16 h-16 object-cover rounded-lg"
                        />
                      )}
                      <div>
                        <h3 className="font-bold text-gray-800">{product.title}</h3>
                        <p className="text-blue-600 font-medium"> INR {product.price}</p>
                      </div>
                    </div>
                    <button
                      onClick={() => handleDelete(product.id)}
                      className="text-red-500 hover:bg-red-50 p-2 rounded-lg transition cursor-pointer"
                    >
                      Delete
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
