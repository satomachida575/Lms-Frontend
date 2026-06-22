import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { authApi } from '@lms/api-client';
import { useAuth } from '../store/auth';

const profileSchema = z.object({ full_name: z.string().min(2) });
const pwSchema = z.object({
  current_password: z.string().min(1),
  new_password: z.string().min(8).regex(/[A-Z]/).regex(/[0-9]/),
  confirm: z.string(),
}).refine((d) => d.new_password === d.confirm, { message: 'Mật khẩu không khớp', path: ['confirm'] });

export function ProfilePage() {
  const { user } = useAuth();
  const [profileOk, setProfileOk] = useState(false);
  const [pwOk, setPwOk] = useState(false);
  const [pwError, setPwError] = useState('');

  const profileForm = useForm({ resolver: zodResolver(profileSchema), defaultValues: { full_name: user?.full_name ?? '' } });
  const pwForm = useForm({ resolver: zodResolver(pwSchema) });

  const onProfileSave = async (d: { full_name: string }) => {
    await authApi.updateMe(d);
    setProfileOk(true);
    setTimeout(() => setProfileOk(false), 3000);
  };

  const onPasswordChange = async (d: { current_password: string; new_password: string }) => {
    setPwError('');
    try {
      await authApi.changePassword(d);
      setPwOk(true);
      pwForm.reset();
    } catch {
      setPwError('Mật khẩu hiện tại không đúng.');
    }
  };

  return (
    <div className="max-w-xl space-y-8">
      <h1 className="text-2xl font-bold text-gray-900">Hồ sơ cá nhân</h1>

      {/* Profile info */}
      <div className="card space-y-4">
        <h2 className="font-semibold text-gray-900">Thông tin cá nhân</h2>
        <div>
          <label className="text-sm text-gray-500">Email</label>
          <p className="font-medium text-gray-900">{user?.email}</p>
        </div>
        <form onSubmit={profileForm.handleSubmit(onProfileSave)} className="space-y-3">
          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1">Họ và tên</label>
            <input type="text" className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" {...profileForm.register('full_name')} />
          </div>
          {profileOk && <p className="text-green-600 text-sm">Đã lưu thay đổi!</p>}
          <button type="submit" className="btn-primary" disabled={profileForm.formState.isSubmitting}>Lưu</button>
        </form>
      </div>

      {/* Change password */}
      <div className="card space-y-4">
        <h2 className="font-semibold text-gray-900">Đổi mật khẩu</h2>
        {pwOk ? (
          <p className="text-green-600 text-sm">Đổi mật khẩu thành công!</p>
        ) : (
          <form onSubmit={pwForm.handleSubmit(onPasswordChange as never)} className="space-y-3">
            {['current_password', 'new_password', 'confirm'].map((field) => (
              <div key={field}>
                <label className="text-sm font-medium text-gray-700 block mb-1">
                  {field === 'current_password' ? 'Mật khẩu hiện tại' : field === 'new_password' ? 'Mật khẩu mới' : 'Xác nhận mật khẩu mới'}
                </label>
                <input type="password" className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" {...pwForm.register(field as never)} />
              </div>
            ))}
            {pwError && <p className="text-red-600 text-sm">{pwError}</p>}
            <button type="submit" className="btn-primary" disabled={pwForm.formState.isSubmitting}>Đổi mật khẩu</button>
          </form>
        )}
      </div>
    </div>
  );
}
