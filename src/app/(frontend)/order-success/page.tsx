'use client'
import { useRouter } from 'next/navigation'

export default function OrderSuccess() {
  const router = useRouter()

  return (
    <div className="min-h-screen bg-white flex flex-col items-center justify-center p-4">
      <div className="max-w-md w-full text-center">
        <div className="mb-8 flex justify-center">
          <div className="bg-green-100 p-4 rounded-full">
            <svg className="w-16 h-16 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
            </svg>
          </div>
        </div>
        
        <h1 className="text-4xl font-extrabold text-gray-900 mb-4">Order Successful!</h1>
        <p className="text-xl text-gray-600 mb-8">
          Thank you for your purchase. Your order has been received and is being processed.
        </p>

        <div className="space-y-4">
          <button
            onClick={() => router.push('/')}
            className="w-full bg-blue-600 text-white py-3 rounded-xl font-bold hover:bg-blue-700 transition shadow-lg shadow-blue-200 cursor-pointer"
          >
            Back to Shop
          </button>
          <button
            onClick={() => router.push('/login')}
            className="w-full bg-gray-50 text-gray-700 py-3 rounded-xl font-bold hover:bg-gray-100 transition border border-gray-200 cursor-pointer"
          >
            View My Account
          </button>
        </div>

        <p className="mt-12 text-gray-400 text-sm">
          This is a demo order for demonstration purposes only.
        </p>
      </div>
    </div>
  )
}
