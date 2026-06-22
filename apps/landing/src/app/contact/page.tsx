import type { Metadata } from 'next';
import { ContactForm } from './ContactForm';

export const metadata: Metadata = {
  title: 'Liên hệ',
  description: 'Liên hệ với chúng tôi để được hỗ trợ.',
};

export default function ContactPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <div className="text-center mb-10">
        <h1 className="text-3xl font-bold text-gray-900">Liên hệ với chúng tôi</h1>
        <p className="mt-2 text-gray-600">Chúng tôi sẽ phản hồi trong vòng 24 giờ.</p>
      </div>
      <div className="bg-white rounded-2xl border p-8">
        <ContactForm />
      </div>
    </div>
  );
}
