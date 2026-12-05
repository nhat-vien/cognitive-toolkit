'use client';

import React, { useId, useState } from 'react';
import type { GuestMigrationCategory, SupportNeed } from '../../clinical/guest-data-migration.ts';

export interface WelcomePalette {
  surface: string;
  background: string;
  border: string;
  primary: string;
  onPrimary?: string;
  textPrimary: string;
  textSecondary: string;
  accent: string;
  sosBanner: string;
}

export type WelcomeAuthStep = 'welcome' | 'login' | 'register' | 'forgot' | 'reset';

type Lang = 'vi' | 'en';
type AuthResult = { ok: boolean; text: string };

export interface WelcomeAuthScreenProps {
  lang: Lang;
  palette: WelcomePalette;
  darkBrand?: boolean;
  initialStep?: WelcomeAuthStep;
  /** Set when a guest is creating an account to keep the data already on this device. */
  guestUpgrade?: boolean;
  onStartAsGuest: () => void;
  onLogin: (email: string, password: string, keep: GuestMigrationCategory[]) => Promise<AuthResult>;
  onRegister: (
    params: { email: string; password: string; displayName: string },
    keep: GuestMigrationCategory[],
  ) => Promise<AuthResult>;
  onGoogle: (keep: GuestMigrationCategory[]) => Promise<AuthResult>;
  onForgotPassword: (email: string, keep: GuestMigrationCategory[]) => Promise<AuthResult>;
  onResetPassword: (newPassword: string) => Promise<AuthResult>;
  /** Leaves the upgrade flow and returns to the app. */
  onCancelUpgrade?: () => void;
  demoSlot?: React.ReactNode;
}

const GoogleIcon = () => (
  <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true">
    <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
    <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
    <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
    <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
  </svg>
);

export function WelcomeAuthScreen(props: WelcomeAuthScreenProps) {
  const { lang, palette, guestUpgrade = false, darkBrand = false } = props;
  const vi = lang === 'vi';
  const [step, setStep] = useState<WelcomeAuthStep>(props.initialStep ?? (guestUpgrade ? 'register' : 'welcome'));
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [formMessage, setFormMessage] = useState<AuthResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [keepCheckins, setKeepCheckins] = useState(true);
  const [keepSafetyPlan, setKeepSafetyPlan] = useState(true);
  const [keepContacts, setKeepContacts] = useState(false);
  const ids = useId();

  const keep: GuestMigrationCategory[] = guestUpgrade
    ? [
        ...(keepCheckins ? (['checkins'] as const) : []),
        ...(keepSafetyPlan ? (['safety_plan'] as const) : []),
        ...(keepSafetyPlan && keepContacts ? (['contacts'] as const) : []),
      ]
    : [];

  const goTo = (next: WelcomeAuthStep) => {
    setStep(next);
    setEmailError('');
    setPasswordError('');
    setFormMessage(null);
    setPassword('');
    setShowPassword(false);
  };

  const validate = (needsPassword: boolean, minLength: boolean): boolean => {
    let ok = true;
    if (step !== 'reset') {
      if (!email.trim() || !email.includes('@')) {
        setEmailError(vi ? 'Vui lòng nhập email hợp lệ.' : 'Please enter a valid email.');
        ok = false;
      } else setEmailError('');
    }
    if (needsPassword) {
      if (!password) {
        setPasswordError(vi ? 'Vui lòng nhập mật khẩu.' : 'Please enter your password.');
        ok = false;
      } else if (minLength && password.length < 6) {
        setPasswordError(vi ? 'Mật khẩu cần ít nhất 6 ký tự.' : 'Password needs at least 6 characters.');
        ok = false;
      } else setPasswordError('');
    }
    return ok;
  };

  const run = async (fn: () => Promise<AuthResult>) => {
    setBusy(true);
    setFormMessage(null);
    try {
      const res = await fn();
      setFormMessage(res);
      return res;
    } finally {
      setBusy(false);
    }
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    if (step === 'login') {
      if (!validate(true, false)) return;
      await run(() => props.onLogin(email, password, keep));
    } else if (step === 'register') {
      if (!validate(true, true)) return;
      await run(() => props.onRegister({ email, password, displayName }, keep));
    } else if (step === 'forgot') {
      if (!validate(false, false)) return;
      await run(() => props.onForgotPassword(email, keep));
    } else if (step === 'reset') {
      if (!validate(true, true)) return;
      const res = await run(() => props.onResetPassword(password));
      if (res.ok) {
        setStep('login');
        setPassword('');
      }
    }
  };

  const primaryBtn: React.CSSProperties = {
    width: '100%',
    minHeight: '52px',
    padding: '12px 18px',
    borderRadius: '10px',
    backgroundColor: palette.primary,
    color: palette.onPrimary ?? '#ffffff',
    border: 'none',
    fontWeight: 700,
    fontSize: '1rem',
    cursor: busy ? 'wait' : 'pointer',
    opacity: busy ? 0.7 : 1,
  };
  const linkBtn: React.CSSProperties = {
    background: 'none',
    border: 'none',
    padding: '10px 8px',
    minHeight: '44px',
    color: palette.primary,
    textDecoration: 'underline',
    fontWeight: 600,
    fontSize: '0.92rem',
    cursor: 'pointer',
  };
  const inputStyle: React.CSSProperties = { width: '100%', marginTop: '6px', boxSizing: 'border-box' };
  const errorStyle: React.CSSProperties = { margin: '4px 0 0', fontSize: '0.82rem', color: palette.sosBanner, fontWeight: 600 };
  const labelStyle: React.CSSProperties = { fontSize: '0.9rem', fontWeight: 500, display: 'block' };

  const googleButton = (
    <button
      type="button"
      disabled={busy}
      onClick={() => void run(() => props.onGoogle(keep))}
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '12px',
        width: '100%',
        minHeight: '48px',
        padding: '12px 18px',
        borderRadius: '12px',
        backgroundColor: '#ffffff',
        color: '#3c4043',
        border: '1px solid #dadce0',
        fontSize: '0.94rem',
        fontWeight: 600,
        cursor: 'pointer',
      }}
    >
      <GoogleIcon />
      <span>{vi ? 'Tiếp tục với Google' : 'Continue with Google'}</span>
    </button>
  );

  const divider = (
    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', margin: '14px 0', color: palette.textSecondary, fontSize: '0.8rem' }}>
      <div style={{ flex: 1, height: '1px', backgroundColor: palette.border }} />
      <span>{vi ? 'hoặc' : 'or'}</span>
      <div style={{ flex: 1, height: '1px', backgroundColor: palette.border }} />
    </div>
  );

  const emailField = (
    <label style={labelStyle}>
      Email
      <input
        type="email"
        autoComplete="email"
        value={email}
        onChange={(e) => setEmail((e.target as HTMLInputElement).value)}
        placeholder="ban@example.com"
        className="sanctuary-input"
        aria-invalid={emailError ? true : undefined}
        aria-describedby={emailError ? `${ids}-email-err` : undefined}
        style={inputStyle}
      />
      {emailError && (
        <p id={`${ids}-email-err`} role="alert" style={errorStyle}>
          {emailError}
        </p>
      )}
    </label>
  );

  const passwordField = (labelText: string, autoComplete: string) => (
    <div>
      <label htmlFor={`${ids}-pw`} style={labelStyle}>
        {labelText}
      </label>
      <div style={{ position: 'relative', marginTop: '6px' }}>
        <input
          id={`${ids}-pw`}
          type={showPassword ? 'text' : 'password'}
          autoComplete={autoComplete}
          value={password}
          onChange={(e) => setPassword((e.target as HTMLInputElement).value)}
          className="sanctuary-input"
          aria-invalid={passwordError ? true : undefined}
          aria-describedby={passwordError ? `${ids}-pw-err` : undefined}
          style={{ width: '100%', boxSizing: 'border-box', paddingRight: '76px' }}
        />
        <button
          type="button"
          aria-pressed={showPassword}
          onClick={() => setShowPassword((v) => !v)}
          style={{
            position: 'absolute',
            right: '4px',
            top: '50%',
            transform: 'translateY(-50%)',
            minHeight: '40px',
            padding: '6px 10px',
            background: 'none',
            border: 'none',
            color: palette.primary,
            fontWeight: 600,
            fontSize: '0.84rem',
            cursor: 'pointer',
          }}
        >
          {showPassword ? (vi ? 'Ẩn' : 'Hide') : vi ? 'Hiện' : 'Show'}
        </button>
      </div>
      {passwordError && (
        <p id={`${ids}-pw-err`} role="alert" style={errorStyle}>
          {passwordError}
        </p>
      )}
    </div>
  );

  const message = formMessage && (
    <p
      role={formMessage.ok ? 'status' : 'alert'}
      style={{
        margin: 0,
        padding: '10px 12px',
        borderRadius: '10px',
        fontSize: '0.86rem',
        fontWeight: 600,
        backgroundColor: formMessage.ok ? 'rgba(106, 168, 130, 0.15)' : 'rgba(197, 101, 72, 0.12)',
        color: formMessage.ok ? palette.accent : palette.sosBanner,
      }}
    >
      {formMessage.text}
    </p>
  );

  const backButton = (
    <button
      type="button"
      onClick={() => {
        if (guestUpgrade && (step === 'register' || step === 'login')) props.onCancelUpgrade?.();
        else goTo(step === 'forgot' ? 'login' : guestUpgrade ? 'register' : 'welcome');
      }}
      style={{ ...linkBtn, textDecoration: 'none', padding: '8px 0', marginBottom: '6px' }}
    >
      {vi ? '← Quay lại' : '← Back'}
    </button>
  );

  const keepDataBlock = guestUpgrade && (step === 'register' || step === 'login') && (
    <fieldset
      style={{
        margin: '0 0 16px',
        padding: '12px 14px',
        borderRadius: '14px',
        border: `1px solid ${palette.border}`,
        backgroundColor: palette.background,
      }}
    >
      <legend style={{ fontWeight: 700, fontSize: '0.9rem', padding: '0 6px' }}>
        {vi ? 'Chọn những gì mang theo' : 'Choose what to keep'}
      </legend>
      {(
        [
          [keepCheckins, setKeepCheckins, vi ? 'Check-in & biểu đồ' : 'Check-ins & chart', false],
          [keepSafetyPlan, setKeepSafetyPlan, vi ? 'Kế hoạch An toàn' : 'Safety Plan', false],
          [
            keepSafetyPlan && keepContacts,
            setKeepContacts,
            vi ? 'Liên hệ người tin cậy & bác sĩ trong Kế hoạch An toàn' : 'Trusted & clinician contacts in the Safety Plan',
            !keepSafetyPlan,
          ],
        ] as const
      ).map(([checked, setter, label, disabled]) => (
        <label
          key={label}
          style={{ display: 'flex', alignItems: 'center', gap: '10px', minHeight: '40px', fontSize: '0.9rem', opacity: disabled ? 0.5 : 1 }}
        >
          <input
            type="checkbox"
            checked={checked}
            disabled={disabled}
            onChange={(e) => setter((e.target as HTMLInputElement).checked)}
            style={{ width: '20px', height: '20px' }}
          />
          {label}
        </label>
      ))}
      <p style={{ margin: '6px 0 0', fontSize: '0.8rem', color: palette.textSecondary, lineHeight: 1.45 }}>
        {vi
          ? 'Dữ liệu vẫn nằm trên máy này và được gắn với tài khoản mới của bạn.'
          : 'The data stays on this device and is attached to your new account.'}
      </p>
    </fieldset>
  );

  if (step === 'welcome') {
    return (
      <main
        id="haven-main-content"
        tabIndex={-1}
        style={{
          width: '100%',
          maxWidth: '1120px',
          margin: '0 auto',
          padding: 'clamp(40px, 9vw, 96px) clamp(22px, 4vw, 40px) 48px',
          boxSizing: 'border-box',
          color: palette.textPrimary,
        }}
      >
        <div style={{ maxWidth: '560px' }}>
          <div style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'center', marginBottom: '28px' }}>
            <img src={darkBrand ? '/brand/haven-mark-light.png' : '/brand/haven-mark.png'} alt="" width={112} height={112} style={{ objectFit: 'contain' }} />
            <span className="haven-serif" style={{ fontSize: '1.9rem', letterSpacing: '0.16em', marginTop: '4px' }}>HAVEN</span>
            <span style={{ fontSize: '0.95rem', color: palette.textSecondary, letterSpacing: '0.04em' }}>
              {vi ? 'Nơi bình tâm' : 'A place of calm'}
            </span>
          </div>
          <div
            style={{
              textTransform: 'uppercase',
              letterSpacing: '0.13em',
              fontSize: '0.8rem',
              fontWeight: 700,
              color: palette.textSecondary,
            }}
          >
            {vi ? 'Chào mừng bạn' : 'Welcome'}
          </div>
          <h1 className="haven-serif" style={{ margin: '18px 0', fontSize: 'clamp(2.25rem, 5vw, 3.6rem)', lineHeight: 1.14 }}>
            {vi ? 'Mình cùng chậm lại một chút nhé.' : 'Let us slow down for a moment.'}
          </h1>
          <p style={{ margin: '0 0 28px', maxWidth: '480px', color: palette.textSecondary, lineHeight: 1.6, fontSize: '1.05rem' }}>
            {vi ? 'Một nơi yên tĩnh để lắng lại, mỗi ngày vài phút.' : 'A quiet place to settle, a few minutes a day.'}
          </p>
          <button
            type="button"
            onClick={props.onStartAsGuest}
            style={{ ...primaryBtn, width: 'auto', minHeight: '52px', padding: '12px 26px', borderRadius: '8px', fontWeight: 600 }}
          >
            {vi ? 'Bắt đầu ngay' : 'Start now'} <span aria-hidden="true">&nbsp;→</span>
          </button>
          <p style={{ margin: '10px 0 0', fontSize: '0.88rem', color: palette.textSecondary }}>
            {vi ? 'Không cần tài khoản.' : 'No account needed.'}
          </p>
          <button type="button" onClick={() => goTo('login')} style={{ ...linkBtn, marginTop: '14px', paddingLeft: 0 }}>
            {vi ? 'Tôi đã có tài khoản · Đăng nhập' : 'I already have an account · Sign in'}
          </button>
          <p style={{ margin: '14px 0 0', fontSize: '0.82rem', color: palette.textSecondary, lineHeight: 1.5 }}>
            {vi
              ? 'Dữ liệu chỉ lưu trên máy này cho tới khi bạn tạo tài khoản.'
              : 'Your data stays on this device until you create an account.'}
          </p>
        </div>
        {props.demoSlot}
      </main>
    );
  }

  return (
    <main
      id="haven-main-content"
      tabIndex={-1}
      style={{ width: '100%', maxWidth: '460px', margin: '24px auto', padding: '0 16px', boxSizing: 'border-box' }}
    >
      <section
        style={{
          padding: 'clamp(18px, 4vw, 28px)',
          borderRadius: '14px',
          backgroundColor: palette.surface,
          border: `1px solid ${palette.border}`,
          boxShadow: '0 8px 28px rgba(38, 63, 75, 0.06)',
          boxSizing: 'border-box',
          color: palette.textPrimary,
        }}
      >
        {(step === 'login' || step === 'register') && (
          <div>
            {backButton}
            <h1 style={{ margin: '0 0 14px', fontSize: '1.35rem' }}>
              {guestUpgrade
                ? vi ? 'Giữ dữ liệu của bạn' : 'Keep your data'
                : step === 'login'
                  ? vi ? 'Đăng nhập' : 'Sign in'
                  : vi ? 'Tạo tài khoản' : 'Create account'}
            </h1>
            {keepDataBlock}
            {googleButton}
            {divider}
            <form noValidate onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {step === 'register' && (
                <label style={labelStyle}>
                  {vi ? 'Tên gọi (không bắt buộc)' : 'Name (optional)'}
                  <input
                    type="text"
                    autoComplete="nickname"
                    value={displayName}
                    onChange={(e) => setDisplayName((e.target as HTMLInputElement).value)}
                    placeholder={vi ? 'Ví dụ: Minh Anh' : 'e.g., Minh Anh'}
                    className="sanctuary-input"
                    style={inputStyle}
                  />
                </label>
              )}
              {emailField}
              {passwordField(
                step === 'register' ? (vi ? 'Mật khẩu (ít nhất 6 ký tự)' : 'Password (at least 6 characters)') : vi ? 'Mật khẩu' : 'Password',
                step === 'register' ? 'new-password' : 'current-password',
              )}
              {message}
              <button type="submit" disabled={busy} style={primaryBtn}>
                {step === 'login' ? (vi ? 'Đăng nhập' : 'Sign in') : vi ? 'Tạo tài khoản' : 'Create account'}
              </button>
            </form>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginTop: '8px' }}>
              {step === 'login' && (
                <button type="button" onClick={() => goTo('forgot')} style={linkBtn}>
                  {vi ? 'Quên mật khẩu?' : 'Forgot password?'}
                </button>
              )}
              <button type="button" onClick={() => goTo(step === 'login' ? 'register' : 'login')} style={linkBtn}>
                {step === 'login'
                  ? vi ? 'Chưa có tài khoản? Tạo mới' : 'No account yet? Create one'
                  : vi ? 'Đã có tài khoản? Đăng nhập' : 'Already have an account? Sign in'}
              </button>
            </div>
            {step === 'register' && (
              <p style={{ margin: '10px 0 0', fontSize: '0.8rem', color: palette.textSecondary, lineHeight: 1.5 }}>
                {vi
                  ? 'Check-in và kế hoạch của bạn lưu trên máy này. Google chỉ dùng để xác thực.'
                  : 'Your check-ins and plans are stored on this device. Google is only used to verify you.'}
              </p>
            )}
          </div>
        )}

        {step === 'forgot' && (
          <div>
            {backButton}
            <h1 style={{ margin: '0 0 6px', fontSize: '1.35rem' }}>{vi ? 'Đặt lại mật khẩu' : 'Reset password'}</h1>
            <p style={{ margin: '0 0 14px', color: palette.textSecondary, fontSize: '0.92rem', lineHeight: 1.5 }}>
              {vi ? 'Nhập email, Haven gửi cho bạn đường dẫn đặt lại.' : 'Enter your email and Haven will send you a reset link.'}
            </p>
            <form noValidate onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {emailField}
              {message}
              <button type="submit" disabled={busy} style={primaryBtn}>
                {vi ? 'Gửi đường dẫn' : 'Send link'}
              </button>
            </form>
          </div>
        )}

        {step === 'reset' && (
          <div>
            <h1 style={{ margin: '0 0 14px', fontSize: '1.35rem' }}>{vi ? 'Đặt mật khẩu mới' : 'Set a new password'}</h1>
            <form noValidate onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {passwordField(vi ? 'Mật khẩu mới (ít nhất 6 ký tự)' : 'New password (at least 6 characters)', 'new-password')}
              {message}
              <button type="submit" disabled={busy} style={primaryBtn}>
                {vi ? 'Lưu mật khẩu mới' : 'Save new password'}
              </button>
            </form>
          </div>
        )}
      </section>
    </main>
  );
}

export function SupportNeedQuestion(props: {
  lang: Lang;
  palette: WelcomePalette;
  onChoose: (need: SupportNeed) => void;
}) {
  const { lang, palette } = props;
  const vi = lang === 'vi';
  const options: Array<[SupportNeed, string, string, string]> = [
    ['anxiety', '🌊', vi ? 'Lo lắng, căng thẳng' : 'Worry and tension', ''],
    ['depression', '🌱', vi ? 'Buồn, kiệt sức, mất hứng thú' : 'Low mood, exhaustion, loss of interest', ''],
    ['bipolar', '🌙', vi ? 'Tâm trạng lên xuống, giấc ngủ thất thường' : 'Mood swings, irregular sleep', ''],
    [
      'unsure',
      '🤍',
      vi ? 'Mình chưa rõ' : "I'm not sure yet",
      vi ? 'Haven sẽ hỏi thêm vài câu ngắn khi bạn sẵn sàng.' : 'Haven will ask a few short questions when you are ready.',
    ],
  ];
  return (
    <main
      id="haven-main-content"
      tabIndex={-1}
      style={{ width: '100%', maxWidth: '460px', margin: '24px auto', padding: '0 16px', boxSizing: 'border-box' }}
    >
      <section
        style={{
          padding: 'clamp(18px, 4vw, 28px)',
          borderRadius: '24px',
          backgroundColor: palette.surface,
          border: `1px solid ${palette.border}`,
          color: palette.textPrimary,
        }}
      >
        <h1 style={{ margin: '0 0 6px', fontSize: '1.3rem', textAlign: 'center' }}>
          {vi ? 'Hôm nay bạn cần hỗ trợ điều gì?' : 'What would you like support with today?'}
        </h1>
        <p style={{ margin: '0 0 16px', color: palette.textSecondary, fontSize: '0.92rem', textAlign: 'center', lineHeight: 1.5 }}>
          {vi ? 'Chọn một ý gần nhất. Bạn đổi lại được trong Hồ sơ.' : 'Pick the closest one. You can change it later in Profile.'}
        </p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {options.map(([need, icon, label, hint]) => (
            <button
              key={need}
              type="button"
              onClick={() => props.onChoose(need)}
              style={{
                width: '100%',
                minHeight: '56px',
                textAlign: 'left',
                padding: '12px 14px',
                borderRadius: '14px',
                border: `1px solid ${palette.border}`,
                backgroundColor: palette.background,
                color: palette.textPrimary,
                cursor: 'pointer',
                fontSize: '0.98rem',
                fontWeight: 600,
              }}
            >
              <span aria-hidden="true" style={{ marginRight: '10px' }}>{icon}</span>
              {label}
              {hint && (
                <span style={{ display: 'block', fontWeight: 400, fontSize: '0.82rem', color: palette.textSecondary, marginTop: '2px' }}>
                  {hint}
                </span>
              )}
            </button>
          ))}
        </div>
        <div style={{ textAlign: 'center', marginTop: '10px' }}>
          <button
            type="button"
            onClick={() => props.onChoose('unsure')}
            style={{
              background: 'none',
              border: 'none',
              minHeight: '44px',
              padding: '10px',
              color: palette.primary,
              textDecoration: 'underline',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            {vi ? 'Bỏ qua' : 'Skip'}
          </button>
        </div>
      </section>
    </main>
  );
}
