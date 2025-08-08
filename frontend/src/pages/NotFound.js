import React from 'react';
import Navbar from '../components/Navbar';

const NotFound = () => (
  <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center">
    <Navbar />
    <div className="text-center mt-8">
      <h1 className="text-5xl font-bold text-blue-700 mb-4">404</h1>
      <h2 className="text-2xl font-semibold text-gray-800 mb-2">Page Not Found</h2>
      <p className="text-gray-600 mb-6">Sorry, the page you are looking for does not exist.</p>
      <a href="/" className="text-blue-600 hover:underline">Go to Home</a>
    </div>
  </div>
);

export default NotFound;
