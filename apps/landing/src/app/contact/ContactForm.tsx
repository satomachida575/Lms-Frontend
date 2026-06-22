'use client';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { contactApi } from '@lms/api-client';

const schema = z.object({
  name: z.string().min(2, 'Tên tối thiểu 2 ký tự'),
  email: z.string().email('Email không hợp lệ'),
  subject: z.string().min(3, 'Chủ đề tối thiểu 3 ký tự'),
  message: z.string().min(10, 'Nội dung tối thiểu 10 ký tự'),
});
type FormData = z.infer<typeof schema>;

export function ContactForm() {
  const [success, setSuccess] = useState(false);

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data: FormData) => {
    await contactApi.submit(data);
    setSuccess(true);
  };

  if (success) {
    return (
      <div className="text-center space-y-3 py-8" data-testid="contact-success">
        <div className="text-5xl">✅</div>
        <h2 className="text-xl font-bold text-gray-900">Gửi thành công!</h2>
        <p className="text-gray-600">Chúng tôi sẽ liên hệ lại với bạn trong vòng 24 giờ.</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" data-testid="contact-form">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="form-label">Họ và tên</label>
          <input type="text" className="input-field" {...register('name')} />
          {errors.name && <p className="form-error">{errors.name.message}</p>}
        </div>
        <div>
          <label className="form-label">Email</label>
          <input type="email" className="input-field" {...register('email')} />
          {errors.email && <p className="form-error">{errors.email.message}</p>}
        </div>
      </div>
      <div>
        <label className="form-label">Chủ đề</label>
        <input type="text" className="input-field" {...register('subject')} />
        {errors.subject && <p className="form-error">{errors.subject.message}</p>}
      </div>
      <div>
        <label className="form-label">Nội dung</label>
        <textarea rows={5} className="input-field resize-none" {...register('message')} />
        {errors.message && <p className="form-error">{errors.message.message}</p>}
      </div>
      <button type="submit" className="btn-primary w-full" disabled={isSubmitting}>
        {isSubmitting ? 'Đang gửi...' : 'Gửi tin nhắn'}
      </button>
    </form>
  );
}
