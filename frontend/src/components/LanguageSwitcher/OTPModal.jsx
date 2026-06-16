import { useState, useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import api from '../../api'
import './LanguageSwitcher.css'

export default function OTPModal({ targetLanguage, onSuccess, onCancel }) {
  const { t } = useTranslation()
  const [phase, setPhase] = useState('idle')
  const [otpInput, setOtpInput] = useState('')
  const [devOtp, setDevOtp] = useState(null)
  const [sendError, setSendError] = useState('')
  const [verifyError, setVerifyError] = useState('')
  const [countdown, setCountdown] = useState(300)
  const [resendCooldown, setResendCooldown] = useState(0)
  const timerRef = useRef(null)
  const resendRef = useRef(null)

  const langName = t(`language.names.${targetLanguage}`)
  const isFrench = targetLanguage === 'fr'

  useEffect(() => {
    return () => {
      clearInterval(timerRef.current)
      clearInterval(resendRef.current)
    }
  }, [])

  function startCountdown() {
    setCountdown(300)
    setResendCooldown(30)
    clearInterval(timerRef.current)
    clearInterval(resendRef.current)

    timerRef.current = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) { clearInterval(timerRef.current); return 0 }
        return prev - 1
      })
    }, 1000)

    resendRef.current = setInterval(() => {
      setResendCooldown(prev => {
        if (prev <= 1) { clearInterval(resendRef.current); return 0 }
        return prev - 1
      })
    }, 1000)
  }

  async function handleSendOtp() {
    setSendError('')
    setPhase('sending')
    try {
      const res = await api.post('/language/send-otp', { target_language: targetLanguage })
      setDevOtp(res.data.dev_otp)
      setPhase('awaiting_code')
      startCountdown()
    } catch (e) {
      setSendError(t('language.otp.errorSend'))
      setPhase('idle')
    }
  }

  async function handleVerify() {
    setVerifyError('')
    setPhase('verifying')
    try {
      await api.post('/language/verify-otp', {
        target_language: targetLanguage,
        otp_code: otpInput,
      })
      setPhase('success')
      clearInterval(timerRef.current)
      onSuccess(targetLanguage)
    } catch {
      setVerifyError(t('language.otp.errorVerify'))
      setPhase('awaiting_code')
    }
  }

  function handleResend() {
    setOtpInput('')
    setVerifyError('')
    setDevOtp(null)
    setPhase('idle')
    handleSendOtp()
  }

  function formatCountdown(s) {
    const m = Math.floor(s / 60)
    const sec = s % 60
    return `${m}:${String(sec).padStart(2, '0')}`
  }

  return (
    <div className="otp-overlay" onClick={e => e.target === e.currentTarget && onCancel()}>
      <div className="otp-modal">
        <h3>{t('language.otp.title')}</h3>

        {phase === 'idle' || phase === 'sending' ? (
          <>
            <p>
              {isFrench
                ? t('language.otp.descriptionEmail', { language: langName })
                : t('language.otp.descriptionMobile', { language: langName })}
            </p>
            {sendError && <p className="otp-error">{sendError}</p>}
            <div className="otp-modal-actions">
              <button className="btn btn-primary" onClick={handleSendOtp} disabled={phase === 'sending'}>
                {phase === 'sending' ? t('language.otp.sending') : t('language.otp.sendOtp')}
              </button>
              <button className="btn" onClick={onCancel} style={{ background: '#eee', color: '#333' }}>
                {t('language.otp.cancel')}
              </button>
            </div>
          </>
        ) : (
          <>
            <p>
              {isFrench
                ? t('language.otp.descriptionEmail', { language: langName })
                : t('language.otp.descriptionMobile', { language: langName })}
            </p>
            {devOtp && (
              <div className="otp-dev-hint">
                {t('language.otp.devMode', { code: devOtp })}
              </div>
            )}
            <label style={{ fontSize: '0.88rem', color: '#555', fontWeight: 600 }}>
              {t('language.otp.otpLabel')}
            </label>
            <input
              className="otp-input-field"
              type="text"
              maxLength={6}
              placeholder={t('language.otp.otpPlaceholder')}
              value={otpInput}
              onChange={e => setOtpInput(e.target.value.replace(/\D/g, ''))}
              autoFocus
            />
            <div className={`otp-countdown ${countdown < 60 ? 'expiring' : ''}`}>
              {t('language.otp.expiry')} — {formatCountdown(countdown)}
            </div>
            {verifyError && <p className="otp-error">{verifyError}</p>}
            <div className="otp-modal-actions">
              <button
                className="btn btn-accent"
                onClick={handleVerify}
                disabled={otpInput.length < 6 || phase === 'verifying' || countdown === 0}
              >
                {phase === 'verifying' ? t('language.otp.verifying') : t('language.otp.verify')}
              </button>
              <button className="btn" onClick={onCancel} style={{ background: '#eee', color: '#333' }}>
                {t('language.otp.cancel')}
              </button>
            </div>
            <button className="otp-resend" onClick={handleResend} disabled={resendCooldown > 0}>
              {resendCooldown > 0
                ? `${t('language.otp.resend')} (${resendCooldown}s)`
                : t('language.otp.resend')}
            </button>
          </>
        )}
      </div>
    </div>
  )
}
