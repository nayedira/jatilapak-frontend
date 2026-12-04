import { request } from './client'
import { authSession } from '../session'
import type {
  RegisterPayload, RegisterData,
  VerifyOtpPayload, VerifyOtpData,
  ResendOtpPayload,
  LoginPayload, LoginData,
  RefreshTokenPayload, TokenPairData,
} from './types'

export const register = (p: RegisterPayload) => request<RegisterData>('POST', '/auth/register', p)
export const verifyOtp = (p: VerifyOtpPayload) => request<VerifyOtpData>('POST', '/auth/verify-otp', p)
export const resendOtp = (p: ResendOtpPayload) => request<unknown>('POST', '/auth/resend-otp', p)
export const login = (p: LoginPayload) => request<LoginData>('POST', '/auth/login', p)
export const refreshSession = (p: RefreshTokenPayload) => request<TokenPairData>('POST', '/auth/refresh', p)
export const logoutApi = (p: RefreshTokenPayload) => request<unknown>('POST', '/auth/logout', p)

export async function logoutSession(): Promise<void> {
  const rt = authSession.refreshToken()
  authSession.clear()
  if (rt) {
    await logoutApi({ refresh_token: rt }).catch(() => {})
  }
}