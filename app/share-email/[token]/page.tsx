'use client';

import { useEffect, useState } from 'react';

export default function ShareEmailPage({ params }: { params: { token: string } }) {
  const [emails, setEmails] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchEmails = async () => {
      try {
        // 获取共享收件箱中的邮件
        const response = await fetch(`/api/share-email/${params.token}/emails`);
        if (!response.ok) {
          throw new Error('Failed to fetch emails');
        }
        const data = await response.json();
        setEmails(data.emails);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchEmails();
  }, [params.token]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading emails...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center p-6 bg-white rounded-lg shadow">
          <h2 className="text-xl font-bold text-red-600 mb-2">Error</h2>
          <p className="text-gray-700">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 py-6 sm:px-6 lg:px-8 flex justify-between items-center">
          <h1 className="text-3xl font-bold text-gray-900">Shared Inbox</h1>
          <div className="text-sm text-gray-500">
            Public access • Token: {params.token.substring(0, 8)}...
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6 sm:px-6 lg:px-8">
        {/* Warning Banner */}
        <div className="mb-6 p-4 bg-yellow-50 border-l-4 border-yellow-400">
          <p className="text-sm text-yellow-700">
            <strong>Warning:</strong> This is a public inbox. Anyone with this link can view the emails.
            Do not use this for sensitive or private information.
          </p>
        </div>

        {/* Email List */}
        <div className="bg-white shadow rounded-lg overflow-hidden">
          {emails.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-500">No emails found in this inbox.</p>
            </div>
          ) : (
            <ul className="divide-y divide-gray-200">
              {emails.map((email) => (
                <li key={email.id} className="px-6 py-4 hover:bg-gray-50 transition-colors">
                  <div className="flex items-start">
                    <div className="flex-shrink-0">
                      <div className="h-10 w-10 rounded-full bg-orange-100 flex items-center justify-center">
                        <span className="text-orange-800 font-medium">
                          {email.fromAddr.charAt(0).toUpperCase()}
                        </span>
                      </div>
                    </div>
                    <div className="ml-4 flex-1">
                      <div className="flex items-center justify-between">
                        <h3 className="text-lg font-medium text-gray-900">{email.subject}</h3>
                        <span className="text-sm text-gray-500">
                          {new Date(email.receivedAt).toLocaleString()}
                        </span>
                      </div>
                      <p className="mt-1 text-sm text-gray-600">
                        From: {email.fromAddr}
                      </p>
                      <p className="mt-2 text-sm text-gray-700 line-clamp-2">
                        {email.bodyText || email.bodyHtml}
                      </p>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </main>
    </div>
  );
}