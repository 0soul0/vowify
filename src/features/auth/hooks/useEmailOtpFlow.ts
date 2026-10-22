import { useState, useEffect } from 'react';
import { sendVerificationCodeAction, verifyOtpAction } from '@/actions/auth';
import { CreateVerifyOtpSchema } from '@/shared/schemas/authSchema';
import { formDataToObject, getErrorMsg } from '@/shared/utils/formHelper';
import { useI18n } from '@/shared/i18n/I18nContext';
import { TypeEmailOtp } from '@/shared/type';


interface UseEmailOtpFlowReturn {
  email: string;
  setEmail: (v: string) => void;
  otp: string;
  setOtp: (v: string) => void;
  errorMsg: string;
  setErrorMsg: (v: string) => void;
  isSubmitting: boolean;
  resendCountdown: number;
  setResendCountdown: (v: number) => void;
  sendCode: (type: string) => Promise<boolean>;
  handleOtpSubmit: (
    e: React.FormEvent<HTMLFormElement>,
    onSuccess: () => void,
  ) => Promise<void>;
  handleResend: () => Promise<void>;
}


export function useEmailOtpFlow(): UseEmailOtpFlowReturn {
  const { t } = useI18n();

  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [resendCountdown, setResendCountdown] = useState(0);

  // 重發驗證碼倒數計時
  useEffect(() => {
    if (resendCountdown <= 0) return;
    const timer = setTimeout(() => setResendCountdown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [resendCountdown]);

  const sendCode = async (type: string): Promise<boolean> => {
    setErrorMsg('');
    setIsSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('email', email);
      formData.append('type', type);
      const result = await sendVerificationCodeAction(formData);
      if (!result.success) {
        setErrorMsg(result.error || '發送失敗');
        return false;
      }
      return true;
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : '伺服器連線失敗');
      return false;
    } finally {
      setIsSubmitting(false);
    }
  };


  const handleResend = async () => {
    if (resendCountdown > 0 || isSubmitting) return;
    const ok = await sendCode(TypeEmailOtp.UNLIMITED);
    if (ok) setResendCountdown(60);
  };

  const handleOtpSubmit = async (
    e: React.FormEvent<HTMLFormElement>,
    onSuccess: () => void,
  ) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const validated = CreateVerifyOtpSchema().safeParse(formDataToObject(formData));
    if (!validated.success) {
      setErrorMsg(getErrorMsg(validated, t));
      return;
    }
    setErrorMsg('');
    setIsSubmitting(true);
    try {
      const result = await verifyOtpAction(formData);
      if (result.success) {
        onSuccess();
      } else {
        setErrorMsg(result.error || '驗證碼錯誤或已過期');
      }
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : '驗證失敗，請稍後重試');
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    email,
    setEmail,
    otp,
    setOtp,
    errorMsg,
    setErrorMsg,
    isSubmitting,
    resendCountdown,
    setResendCountdown,
    sendCode,
    handleOtpSubmit,
    handleResend,
  };
}