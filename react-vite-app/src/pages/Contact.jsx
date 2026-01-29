import { useState } from 'react';
import { FaHeadset, FaPhoneAlt, FaClock } from 'react-icons/fa';

const Contact = () => {
  const [form, setForm] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [status, setStatus] = useState('idle');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus('submitting');

    try {
      // In future you can POST to backend here
      await new Promise((resolve) => setTimeout(resolve, 800));
      setStatus('success');
      setForm({ name: '', email: '', subject: '', message: '' });
    } catch {
      setStatus('error');
    }
  };

  return (
    <main className="max-w-7xl mx-auto px-4 md:px-6 py-10">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Left: intro + contact info */}
        <section className="md:col-span-1 space-y-5">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-amazon_blue mb-3">
              Contact Us
            </h1>
            <p className="text-sm text-gray-600 leading-relaxed">
              Have a question about your order, wallet balance or products? Send us a
              message and our support team will get back to you as soon as possible.
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm space-y-4 text-sm">
            <div className="flex items-start gap-3">
              <div className="mt-0.5 flex h-9 w-9 items-center justify-center rounded-full bg-amazon_blue/5 text-amazon_blue">
                <FaHeadset size={16} />
              </div>
              <div>
                <p className="font-semibold text-gray-800">Customer Support</p>
                <p className="text-gray-600 text-xs">support@example.com</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="mt-0.5 flex h-9 w-9 items-center justify-center rounded-full bg-emerald-500/5 text-emerald-600">
                <FaPhoneAlt size={15} />
              </div>
              <div>
                <p className="font-semibold text-gray-800">Phone / WhatsApp</p>
                <p className="text-gray-600 text-xs">+92 300 0000000</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="mt-0.5 flex h-9 w-9 items-center justify-center rounded-full bg-amber-500/5 text-amber-600">
                <FaClock size={16} />
              </div>
              <div>
                <p className="font-semibold text-gray-800">Hours</p>
                <p className="text-gray-600 text-xs">Mon – Sat, 10:00 AM – 8:00 PM (PKT)</p>
              </div>
            </div>
          </div>
        </section>

        {/* Right: form */}
        <section className="md:col-span-2">
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 md:p-8">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">
              Send us a message
            </h2>

            {status === 'success' && (
              <div className="mb-4 rounded-lg border border-green-200 bg-green-50 px-3 py-2 text-xs text-green-700">
                Thanks for reaching out. We&apos;ll contact you shortly.
              </div>
            )}
            {status === 'error' && (
              <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                Something went wrong. Please try again.
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    name="name"
                    required
                    value={form.name}
                    onChange={handleChange}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-amazon_blue focus:ring-2 focus:ring-amazon_blue/20"
                    placeholder="Enter your name"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Email Address
                  </label>
                  <input
                    type="email"
                    name="email"
                    required
                    value={form.email}
                    onChange={handleChange}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-amazon_blue focus:ring-2 focus:ring-amazon_blue/20"
                    placeholder="you@example.com"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Subject
                </label>
                <input
                  type="text"
                  name="subject"
                  required
                  value={form.subject}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-amazon_blue focus:ring-2 focus:ring-amazon_blue/20"
                  placeholder="Order, wallet or general question"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Message
                </label>
                <textarea
                  name="message"
                  required
                  rows={4}
                  value={form.message}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-amazon_blue focus:ring-2 focus:ring-amazon_blue/20 resize-none"
                  placeholder="Write your message here..."
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={status === 'submitting'}
                  className="inline-flex items-center justify-center rounded-lg bg-amazon_blue px-6 py-2.5 text-sm font-semibold text-white hover:bg-amazon_yellow hover:text-black transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {status === 'submitting' ? 'Sending...' : 'Send Message'}
                </button>
              </div>
            </form>
          </div>
        </section>
      </div>
    </main>
  );
};

export default Contact;

