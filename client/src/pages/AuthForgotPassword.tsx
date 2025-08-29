import React, { useState } from 'react';
import { Link, useLocation } from 'wouter';
import { useMutation } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Mail, ArrowLeft, Key, Lock } from 'lucide-react';

export default function AuthForgotPassword() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [step, setStep] = useState<'email' | 'code' | 'reset'>('email');
  const [formData, setFormData] = useState({
    email: '',
    resetCode: '',
    newPassword: '',
    confirmPassword: ''
  });

  const sendResetEmailMutation = useMutation({
    mutationFn: async (email: string) => {
      const response = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email }),
      });
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || '이메일 전송에 실패했습니다.');
      }
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "인증 메일 발송",
        description: "비밀번호 재설정 링크가 이메일로 전송되었습니다.",
      });
      setStep('code');
    },
    onError: (error: Error) => {
      toast({
        title: "전송 실패",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const verifyCodeMutation = useMutation({
    mutationFn: async (data: { email: string; code: string }) => {
      const response = await fetch('/api/auth/verify-reset-code', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || '인증 코드가 올바르지 않습니다.');
      }
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "인증 성공",
        description: "새로운 비밀번호를 설정해주세요.",
      });
      setStep('reset');
    },
    onError: (error: Error) => {
      toast({
        title: "인증 실패",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const resetPasswordMutation = useMutation({
    mutationFn: async (data: { email: string; code: string; newPassword: string }) => {
      const response = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || '비밀번호 재설정에 실패했습니다.');
      }
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "비밀번호 재설정 완료",
        description: "새로운 비밀번호로 로그인해주세요.",
      });
      setLocation('/auth/login');
    },
    onError: (error: Error) => {
      toast({
        title: "재설정 실패",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleEmailSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.email) {
      sendResetEmailMutation.mutate(formData.email);
    }
  };

  const handleCodeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.resetCode) {
      verifyCodeMutation.mutate({
        email: formData.email,
        code: formData.resetCode
      });
    }
  };

  const handlePasswordReset = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (formData.newPassword !== formData.confirmPassword) {
      toast({
        title: "비밀번호 불일치",
        description: "비밀번호와 비밀번호 확인이 일치하지 않습니다.",
        variant: "destructive",
      });
      return;
    }
    
    if (formData.newPassword.length < 6) {
      toast({
        title: "비밀번호 오류",
        description: "비밀번호는 최소 6자 이상이어야 합니다.",
        variant: "destructive",
      });
      return;
    }

    resetPasswordMutation.mutate({
      email: formData.email,
      code: formData.resetCode,
      newPassword: formData.newPassword
    });
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const renderStep = () => {
    switch (step) {
      case 'email':
        return (
          <form onSubmit={handleEmailSubmit} className="space-y-6">
            <div className="space-y-2">
              <label htmlFor="email" className="text-sm font-medium text-gray-700 dark:text-gray-300">
                이메일 주소
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <Input
                  id="email"
                  type="email"
                  placeholder="등록된 이메일을 입력하세요"
                  value={formData.email}
                  onChange={(e) => handleInputChange('email', e.target.value)}
                  className="pl-10 h-12 bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700 focus:border-orange-400 dark:focus:border-orange-500"
                  data-testid="input-email"
                  required
                />
              </div>
            </div>

            <Button
              type="submit"
              disabled={sendResetEmailMutation.isPending || !formData.email}
              className="w-full h-12 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-semibold text-lg shadow-lg hover:shadow-xl transition-all duration-200"
              data-testid="button-send-email"
            >
              {sendResetEmailMutation.isPending ? '전송 중...' : '재설정 링크 전송'}
            </Button>
          </form>
        );

      case 'code':
        return (
          <form onSubmit={handleCodeSubmit} className="space-y-6">
            <div className="text-center text-sm text-gray-600 dark:text-gray-400 mb-4">
              <strong>{formData.email}</strong>로 전송된 인증 코드를 입력하세요.
            </div>
            
            <div className="space-y-2">
              <label htmlFor="resetCode" className="text-sm font-medium text-gray-700 dark:text-gray-300">
                인증 코드
              </label>
              <div className="relative">
                <Key className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <Input
                  id="resetCode"
                  type="text"
                  placeholder="6자리 인증 코드"
                  value={formData.resetCode}
                  onChange={(e) => handleInputChange('resetCode', e.target.value)}
                  className="pl-10 h-12 bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700 focus:border-orange-400 dark:focus:border-orange-500 text-center text-lg tracking-widest"
                  data-testid="input-reset-code"
                  maxLength={6}
                  required
                />
              </div>
            </div>

            <div className="flex gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => setStep('email')}
                className="flex-1"
                data-testid="button-back-to-email"
              >
                이전
              </Button>
              <Button
                type="submit"
                disabled={verifyCodeMutation.isPending || !formData.resetCode}
                className="flex-1 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600"
                data-testid="button-verify-code"
              >
                {verifyCodeMutation.isPending ? '확인 중...' : '코드 확인'}
              </Button>
            </div>
          </form>
        );

      case 'reset':
        return (
          <form onSubmit={handlePasswordReset} className="space-y-6">
            <div className="space-y-4">
              <div className="space-y-2">
                <label htmlFor="newPassword" className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  새 비밀번호
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <Input
                    id="newPassword"
                    type="password"
                    placeholder="새 비밀번호 (최소 6자)"
                    value={formData.newPassword}
                    onChange={(e) => handleInputChange('newPassword', e.target.value)}
                    className="pl-10 h-12 bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700 focus:border-orange-400 dark:focus:border-orange-500"
                    data-testid="input-new-password"
                    minLength={6}
                    required
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <label htmlFor="confirmPassword" className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  비밀번호 확인
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <Input
                    id="confirmPassword"
                    type="password"
                    placeholder="새 비밀번호 재입력"
                    value={formData.confirmPassword}
                    onChange={(e) => handleInputChange('confirmPassword', e.target.value)}
                    className="pl-10 h-12 bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700 focus:border-orange-400 dark:focus:border-orange-500"
                    data-testid="input-confirm-password"
                    required
                  />
                </div>
              </div>
            </div>

            <Button
              type="submit"
              disabled={resetPasswordMutation.isPending || !formData.newPassword || !formData.confirmPassword}
              className="w-full h-12 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-semibold text-lg shadow-lg hover:shadow-xl transition-all duration-200"
              data-testid="button-reset-password"
            >
              {resetPasswordMutation.isPending ? '재설정 중...' : '비밀번호 재설정'}
            </Button>
          </form>
        );

      default:
        return null;
    }
  };

  const getTitle = () => {
    switch (step) {
      case 'email': return '비밀번호 찾기';
      case 'code': return '인증 코드 확인';
      case 'reset': return '새 비밀번호 설정';
      default: return '비밀번호 찾기';
    }
  };

  const getDescription = () => {
    switch (step) {
      case 'email': return '등록된 이메일로 재설정 링크를 보내드립니다';
      case 'code': return '이메일로 전송된 인증 코드를 입력하세요';
      case 'reset': return '새로운 비밀번호를 설정하세요';
      default: return '';
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-50 dark:from-gray-900 dark:to-black">
      <div className="w-full max-w-md px-4">
        {/* Back Button */}
        <div className="mb-6">
          <Button
            variant="ghost"
            onClick={() => setLocation('/auth/login')}
            className="flex items-center gap-2 text-orange-600 hover:text-orange-700"
            data-testid="button-back"
          >
            <ArrowLeft className="w-4 h-4" />
            로그인으로 돌아가기
          </Button>
        </div>

        <Card className="backdrop-blur-sm bg-white/90 dark:bg-black/90 shadow-2xl border-orange-200 dark:border-orange-800">
          <CardHeader className="text-center space-y-2">
            <div className="mx-auto w-16 h-16 bg-gradient-to-br from-orange-400 to-amber-500 rounded-full flex items-center justify-center mb-4">
              <Key className="w-8 h-8 text-white" />
            </div>
            <CardTitle className="text-3xl font-bold bg-gradient-to-r from-orange-600 to-amber-600 bg-clip-text text-transparent">
              {getTitle()}
            </CardTitle>
            <CardDescription className="text-gray-600 dark:text-gray-400 text-lg">
              {getDescription()}
            </CardDescription>
          </CardHeader>
          
          <CardContent>
            {renderStep()}
            
            <div className="mt-6 text-center">
              <Link href="/auth/login">
                <button className="text-sm text-orange-600 hover:text-orange-700 dark:text-orange-400 dark:hover:text-orange-300 transition-colors">
                  로그인 페이지로 이동
                </button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}