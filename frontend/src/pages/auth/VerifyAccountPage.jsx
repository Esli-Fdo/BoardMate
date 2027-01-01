import { useState, useRef, useEffect } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Lock, ArrowRight, ArrowLeft } from 'lucide-react'
import Button from '../../components/common/Button'
import { resendOtp, verifyOtp } from '../../services/authService'

function VerifyAccountPage() {
  const location = useLocation()
  const navigate = useNavigate()

  // 6 digit OTP boxes
  const [otp, setOtp] = useState(['', '', '', '', '', ''])
  const inputRefs = useRef([])

  // Resend timer (initialized to 42s as in the Figma design)
  const [now, setNow] = useState(() => Date.now())
  const [error, setError] = useState(null)
  const [statusMessage, setStatusMessage] = useState(null)
  const [isVerifying, setIsVerifying] = useState(false)
  const [isResending, setIsResending] = useState(false)

  // Registration data passed via router state if available
  // Registration details returned by the backend
  const [verification, setVerification] = useState(
    () => location.state ?? null
  )

  const verificationId = verification?.verificationId

  const userEmail = verification?.maskedEmail || 'Not available'

  const maskedPhone =
    verification?.maskedPhoneNumber || 'Not available'
  const resendTime = Date.parse(
    verification?.resendAvailableAt || ''
  )

  const countdown = Number.isFinite(resendTime)
    ? Math.max(0, Math.ceil((resendTime - now) / 1000))
    : 0

  const canResend =
    !!verificationId &&
    Number.isFinite(resendTime) &&
    countdown === 0
  const expiryTime = Date.parse(
    verification?.expiresAt || ''
  )

  const isExpired =
    !Number.isFinite(expiryTime) ||
    expiryTime <= now
  // Countdown timer effect
  useEffect(() => {
    const timer = setInterval(() => {
      setNow(Date.now())
    }, 1000)

    return () => clearInterval(timer)
  }, [])

  // Focus the first input on page load
  useEffect(() => {
    inputRefs.current[0]?.focus()
  }, [])

  const handleChange = (index, value) => {
    setError(null)
    const sanitized = value.replace(/[^0-9]/g, '')

    if (!sanitized) {
      const newOtp = [...otp]
      newOtp[index] = ''
      setOtp(newOtp)
      return
    }

    const newOtp = [...otp]
    newOtp[index] = sanitized.slice(-1)
    setOtp(newOtp)

    // Automatically focus next input box
    if (index < 5 && sanitized) {
      inputRefs.current[index + 1]?.focus()
    }
  }

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace') {
      if (!otp[index] && index > 0) {
        inputRefs.current[index - 1]?.focus()
        const newOtp = [...otp]
        newOtp[index - 1] = ''
        setOtp(newOtp)
      } else {
        const newOtp = [...otp]
        newOtp[index] = ''
        setOtp(newOtp)
      }
    } else if (e.key === 'ArrowLeft' && index > 0) {
      inputRefs.current[index - 1]?.focus()
    } else if (e.key === 'ArrowRight' && index < 5) {
      inputRefs.current[index + 1]?.focus()
    }
  }

  const handlePaste = (e) => {
    e.preventDefault()
    setError(null)
    const pasted = e.clipboardData.getData('text').replace(/[^0-9]/g, '').slice(0, 6)

    if (pasted.length > 0) {
      const newOtp = [...otp]
      for (let i = 0; i < pasted.length; i++) {
        newOtp[i] = pasted[i]
      }
      setOtp(newOtp)
      const nextFocus = Math.min(pasted.length, 5)
      inputRefs.current[nextFocus]?.focus()
    }
  }

  const handleResend = async () => {
    if (!canResend || isResending || isVerifying) {
      return
    }

    setError(null)
    setStatusMessage(null)
    setIsResending(true)

    try {
      const result = await resendOtp({
        verificationId,
      })

      if (!result.verificationId) {
        throw new Error('Verification details are missing.')
      }

      // Save the new verification information
      setVerification((previous) => ({
        ...previous,
        ...result,
      }))

      // Update the countdown immediately
      setNow(Date.now())

      // Clear previous OTP digits
      setOtp(['', '', '', '', '', ''])

      inputRefs.current[0]?.focus()

      setStatusMessage({
        type: 'success',
        text: 'A new verification code has been requested.',
      })
    } catch (error) {
      setError(error.message || 'Unable to resend OTP.')
    } finally {
      setIsResending(false)
    }
  }

  const handleVerify = async (e) => {
    e.preventDefault()

    if (isVerifying || isResending) {
      return
    }

    setError(null)
    setStatusMessage(null)

    // Check whether a verification request exists
    if (!verificationId) {
      setError('Please register your account first.')
      return
    }

    // Check that all six digits are entered
    const fullCode = otp.join('')

    if (!/^[0-9]{6}$/.test(fullCode)) {
      setError('Please enter all 6 digits of the verification code.')
      return
    }

    // Check whether the OTP has expired
    const expiryTime = Date.parse(
      verification?.expiresAt || ''
    )

    if (!Number.isFinite(expiryTime) || expiryTime <= Date.now()) {
      setError('Your OTP has expired. Please request a new code.')
      return
    }

    setIsVerifying(true)

    try {
      // Send the OTP to the backend
      const result = await verifyOtp({
        verificationId: verificationId,
        code: fullCode,
      })

      if (!result.userId || !result.accessToken) {
        throw new Error('Authentication details are missing.')
      }

      // Clear the OTP after successful verification
      setOtp(['', '', '', '', '', ''])

      // Temporary navigation until authentication context is ready
      navigate('/login', {
        replace: true,
        state: {
          accountVerified: true,
        },
      })
    } catch (error) {
      setError(error.message || 'Unable to verify your account.')
    } finally {
      setIsVerifying(false)
    }
  }
  if (
    !verificationId ||
    !Number.isFinite(resendTime) ||
    !Number.isFinite(Date.parse(verification?.expiresAt || ''))
  ) {
    return (
      <div className="flex flex-col justify-center text-center">
        <h1 className="text-2xl font-bold text-ink">
          Verification unavailable
        </h1>

        <p className="mt-3 text-sm text-muted">
          Please register your account before verifying it.
        </p>

        <Button
          as={Link}
          to="/signup"
          fullWidth
          size="lg"
          className="mt-6"
        >
          Back to Sign Up
        </Button>
      </div>
    )
  }

  return (
    <div className="flex flex-col justify-center">
      {/* Top Lock Badge */}
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-soft text-primary shadow-xs">
        <Lock size={22} className="stroke-[2.2]" />
      </div>

      {/* Headings */}
      <div className="mt-5 text-center">
        <h1 className="text-2xl font-bold tracking-tight text-ink">Verify your account</h1>
        <p className="mx-auto mt-1.5 max-w-xs text-xs text-muted">
          Enter the 6-digit code sent to your email or phone number.
        </p>
      </div>

      {/* Target Contact Pill */}
      <div className="mx-auto mt-4 inline-flex items-center gap-2 rounded-full border border-line bg-page px-3.5 py-1 text-xs text-ink">
        <span className="h-1.5 w-1.5 rounded-full bg-primary" />
        <span className="font-medium text-ink">
          {userEmail} / {maskedPhone}
        </span>
        <button
          type="button"
          onClick={() => navigate('/signup')}
          className="ml-1 font-semibold text-ink hover:underline"
        >
          Edit
        </button>
      </div>

      {/* Status Notice */}
      {statusMessage && (
        <div className="mt-5 flex items-center justify-between rounded-xl bg-primary-soft p-3 text-xs text-primary">
          <span>{statusMessage.text}</span>
          <button
            type="button"
            onClick={() => setStatusMessage(null)}
            className="ml-2 font-bold hover:opacity-70"
          >
            ×
          </button>
        </div>
      )}

      {/* OTP Form */}
      <form onSubmit={handleVerify} className="mt-6" noValidate>
        {/* 6 Digit Inputs */}
        <div className="flex items-center justify-center gap-2.5 sm:gap-3">
          {otp.map((digit, index) => (
            <input
              key={index}
              ref={(el) => {
                inputRefs.current[index] = el
              }}
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              maxLength={1}
              autoComplete="one-time-code"
              value={digit}
              placeholder={String(index + 1)}
              onChange={(e) => handleChange(index, e.target.value)}
              onKeyDown={(e) => handleKeyDown(index, e)}
              onPaste={handlePaste}
              className={`h-13 w-11 rounded-xl border bg-white text-center text-lg font-bold text-ink placeholder:font-normal placeholder:text-muted/40 transition-all focus:outline-none focus:ring-2 sm:h-14 sm:w-12 ${error
                ? 'border-danger focus:ring-danger/30'
                : 'border-line focus:border-primary focus:ring-primary/20'
                }`}
            />
          ))}
        </div>

        {error && <p className="mt-3 text-center text-xs text-danger">{error}</p>}
        {isExpired && (
          <p className="mt-3 text-center text-xs text-danger">
            Your OTP has expired. Please request a new code.
          </p>
        )}

        {/* Resend Code Section */}
        <div className="mt-5 text-center text-xs">
          <p className="font-medium text-ink">
            {countdown > 0 ? (
              <>
                Resend code in{' '}
                <span className="font-bold">
                  {String(Math.floor(countdown / 60)).padStart(2, '0')}:
                  {String(countdown % 60).padStart(2, '0')}
                </span>
              </>
            ) : (
              <span className="text-muted">You can now request a new code</span>
            )}
          </p>

          <p className="mt-1 text-muted">
            Didn&apos;t get a code?{' '}
            <button
              type="button"
              onClick={handleResend}
              disabled={!canResend || isResending || isVerifying}
              className={`font-semibold transition-colors ${canResend
                ? 'cursor-pointer text-primary hover:underline'
                : 'cursor-not-allowed text-muted/60'
                }`}
            >
              {isResending ? 'Resending...' : 'Resend Code'}
            </button>
          </p>
        </div>

        {/* Verify & Continue Button */}
        <Button
          type="submit"
          fullWidth
          size="lg"
          rightIcon={ArrowRight}
          disabled={isVerifying || isResending || isExpired}
          className="mt-6"
        >
          {isVerifying ? 'Verifying...' : 'Verify & Continue'}
        </Button>
      </form>

      {/* Return to Login */}
      <div className="mt-6 text-center">
        <Link
          to="/login"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-muted transition-colors hover:text-ink"
        >
          <ArrowLeft size={14} />
          <span>Back to login</span>
        </Link>
      </div>
    </div>
  )
}

export default VerifyAccountPage
