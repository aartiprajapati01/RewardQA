import { useState, useRef, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { useLanguage } from '../../context/LanguageContext'
import OTPModal from './OTPModal'
import './LanguageSwitcher.css'

const LANGUAGES = [
  { code: 'en', flag: '🇺🇸' },
  { code: 'es', flag: '🇪🇸' },
  { code: 'hi', flag: '🇮🇳' },
  { code: 'pt', flag: '🇧🇷' },
  { code: 'zh', flag: '🇨🇳' },
  { code: 'fr', flag: '🇫🇷' },
]

export default function LanguageSwitcher() {
  const { t } = useTranslation()
  const { currentLanguage, switchLanguage } = useLanguage()
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const [pendingLang, setPendingLang] = useState(null)
  const wrapperRef = useRef(null)

  useEffect(() => {
    function handleClickOutside(e) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setDropdownOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  function handleSelectLanguage(code) {
    setDropdownOpen(false)
    if (code === currentLanguage) return
    setPendingLang(code)
  }

  function handleOTPSuccess(lang) {
    switchLanguage(lang)
    setPendingLang(null)
  }

  function handleOTPCancel() {
    setPendingLang(null)
  }

  const currentLang = LANGUAGES.find(l => l.code === currentLanguage)

  return (
    <>
      <div className="lang-switcher-wrapper" ref={wrapperRef}>
        <button className="lang-btn" onClick={() => setDropdownOpen(o => !o)}>
          <span className="lang-globe">🌐</span>
          <span>{currentLang?.flag} {currentLanguage.toUpperCase()}</span>
        </button>

        {dropdownOpen && (
          <div className="lang-dropdown">
            {LANGUAGES.map(lang => (
              <div
                key={lang.code}
                className={`lang-option ${lang.code === currentLanguage ? 'active' : ''}`}
                onClick={() => handleSelectLanguage(lang.code)}
              >
                <span>{lang.flag} {t(`language.names.${lang.code}`)}</span>
                {lang.code === currentLanguage && (
                  <span className="lang-option-check">✓</span>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {pendingLang && (
        <OTPModal
          targetLanguage={pendingLang}
          onSuccess={handleOTPSuccess}
          onCancel={handleOTPCancel}
        />
      )}
    </>
  )
}
