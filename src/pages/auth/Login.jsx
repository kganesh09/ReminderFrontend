
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Eye,
  EyeOff,
  ShieldCheck
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'

export default function Login() {
  const { login, loading } = useAuth()
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')

  // Existing API integration - unchanged
  const handleLogin = async (e) => {
    e.preventDefault()
    setError('')

    try {
      const user = await login(email, password)

      if (user.role === 'SUPER_ADMIN') {
        navigate('/admin/dashboard')
      } else if (user.role === 'CLIENT') {
        navigate('/client/dashboard')
      } else if (user.role === 'EMPLOYEE') {
        navigate('/employee/dashboard')
      } else {
        setError('Invalid user role')
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Invalid email or password'
      )
    }
  }

  return (
    <div className="min-h-screen w-full flex bg-white">

      {/* LEFT IMAGE SECTION */}
      <div className="hidden lg:block lg:w-1/2 relative overflow-hidden">

        <img
          src="/login.webp"
          alt="Welcome"
          className="absolute inset-0 w-full h-full object-cover"
        />

        <div className="absolute inset-0 bg-black/5" />

      </div>

      {/* RIGHT LOGIN SECTION */}
      <div className="w-full lg:w-1/2 min-h-screen flex items-center justify-center px-6 sm:px-12 lg:px-16 py-12 bg-white">

        <div className="w-full max-w-[470px]">

          {/* HEADING */}
          <div className="mb-9">

            <p className="text-sm text-gray-500 mb-2">
              Welcome back
            </p>

            <h2 className="text-[32px] sm:text-[36px] font-bold text-[#17294F] leading-tight">
              Sign in to your account
            </h2>

            <p className="text-gray-500 text-[15px] mt-3">
              Enter your credentials to access the admin dashboard.
            </p>

          </div>

          {/* LOGIN FORM */}
          <form onSubmit={handleLogin} className="space-y-5">

            {/* EMAIL */}
            <div>

              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Email address
              </label>

              <input
                type="email"
                placeholder="Enter your email address"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full h-[51px] px-4 rounded-xl border border-gray-300 bg-[#EDF3FC] text-gray-900 text-sm outline-none transition-all focus:border-[#17285F] focus:ring-2 focus:ring-[#17285F]/10"
              />

            </div>

            {/* PASSWORD */}
            <div>

              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Password
              </label>

              <div className="relative">

                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter your password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full h-[51px] px-4 pr-12 rounded-xl border border-gray-300 bg-[#EDF3FC] text-gray-900 text-sm outline-none transition-all focus:border-[#17285F] focus:ring-2 focus:ring-[#17285F]/10"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#17285F]"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? (
                    <EyeOff size={19} />
                  ) : (
                    <Eye size={19} />
                  )}
                </button>

              </div>

            </div>

            {/* ERROR MESSAGE */}
            {error && (
              <p className="text-red-500 text-sm text-center">
                {error}
              </p>
            )}

            {/* SIGN IN BUTTON */}
            <button
              type="submit"
              disabled={loading}
              className="w-full h-[51px] rounded-xl bg-[#17285F] hover:bg-[#101D48] text-white font-semibold text-sm transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
            >
              {loading ? 'PLEASE WAIT...' : 'Sign in'}
            </button>

          </form>

          {/* SECURE CONNECTION */}
          <div className="flex items-center justify-center gap-2 mt-9 text-gray-400">

            <ShieldCheck size={16} />

            <span className="text-xs">
              Your connection is secure
            </span>

          </div>

          {/* FOOTER */}
          <div className="text-center mt-7">

            <p className="text-xs text-gray-400">
              © 2026 Admin Panel. All rights reserved.
            </p>

          </div>

        </div>

      </div>

    </div>
  )
}
