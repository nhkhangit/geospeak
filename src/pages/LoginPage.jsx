import { useAuth } from '../contexts/AuthContext'
import { authApi } from '../services/api'

export default function LoginPage() {
  const handleGoogle = async () => {
    try {
      const res = await authApi.initGoogle()
      const url = res.data?.data?.auth_url || res.data?.auth_url
      if (url) window.location.href = url
    } catch (e) {
      console.error('Google login failed:', e)
    }
  }

  return (
    <div style={{
      minHeight: '100dvh',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: 'var(--s-6)',
      gap: 'var(--s-8)',
      background: 'var(--bg-base)',
      backgroundImage: `
        radial-gradient(ellipse 100% 60% at 50% -10%, rgba(99,102,241,0.2) 0%, transparent 60%),
        radial-gradient(circle at 85% 15%, rgba(167,139,250,0.1) 0%, transparent 40%)
      `,
    }}>
      {/* Hero */}
      <div style={{ textAlign: 'center', animation: 'fade-up 0.5s ease both' }}>
        <div style={{
          fontSize: '4rem',
          marginBottom: 'var(--s-4)',
          filter: 'drop-shadow(0 0 30px rgba(99,102,241,0.4))',
          animation: 'float 3s ease-in-out infinite',
        }}>🌍</div>
        <h1 className="gradient-text" style={{ fontSize: '2.5rem', fontWeight: 800, marginBottom: 'var(--s-2)' }}>
          GeoSpeak
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '1rem', maxWidth: '280px', lineHeight: 1.7 }}>
          Học tiếng Anh thực chiến theo lộ trình hằng ngày
        </p>
      </div>

      {/* Feature pills */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--s-2)', justifyContent: 'center', animation: 'fade-up 0.5s 0.1s ease both', opacity: 0 }}>
        {[
          { icon: '📚', text: 'Từ vựng & Ngữ pháp' },
          { icon: '🎧', text: 'Nghe & Viết' },
          { icon: '🌐', text: 'Dịch thuật' },
          { icon: '🎤', text: 'Luyện Speaking' },
        ].map(f => (
          <div key={f.text} style={{
            display: 'flex', alignItems: 'center', gap: '6px',
            padding: '6px 14px',
            borderRadius: 'var(--r-full)',
            background: 'var(--bg-raised)',
            border: '1px solid var(--border-subtle)',
            fontSize: '0.8rem', color: 'var(--text-secondary)',
          }}>
            <span>{f.icon}</span>
            {f.text}
          </div>
        ))}
      </div>

      {/* Login card */}
      <div style={{
        width: '100%', maxWidth: '380px',
        background: 'var(--bg-raised)',
        border: '1px solid var(--border-base)',
        borderRadius: 'var(--r-2xl)',
        padding: 'var(--s-6)',
        animation: 'fade-up 0.5s 0.2s ease both',
        opacity: 0,
      }}>
        <h2 style={{ fontSize: '1.1rem', marginBottom: 'var(--s-2)', textAlign: 'center' }}>
          Bắt đầu hành trình
        </h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.82rem', textAlign: 'center', marginBottom: 'var(--s-5)' }}>
          Đăng nhập để theo dõi tiến độ học tập
        </p>

        <button
          id="google-login-btn"
          onClick={handleGoogle}
          className="btn btn-primary btn-full btn-lg"
          style={{ borderRadius: 'var(--r-lg)', gap: 'var(--s-3)' }}
        >
          <svg width="20" height="20" viewBox="0 0 24 24">
            <path fill="#fff" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
            <path fill="rgba(255,255,255,0.85)" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
            <path fill="rgba(255,255,255,0.7)" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
            <path fill="rgba(255,255,255,0.6)" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
          </svg>
          Đăng nhập với Google
        </button>

        <p style={{
          textAlign: 'center',
          marginTop: 'var(--s-4)',
          color: 'var(--text-muted)',
          fontSize: '0.73rem',
        }}>
          Bằng cách đăng nhập, bạn đồng ý với Điều khoản sử dụng
        </p>
      </div>
    </div>
  )
}
