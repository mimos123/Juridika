import React from 'react';
import { Link } from 'react-router-dom';

const SignupSelect = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 responsive-py-12 responsive-px-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full responsive-space-y-8 space-y-8">
        <div>
          <h2 className="mt-6 text-center text-2xl md:text-3xl font-extrabold text-gray-900">
            Create New Account
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            Choose the type of account you want to create
          </p>
        </div>
        
        <div className="mt-8 space-y-4">
          <div className="grid grid-cols-1 gap-4">
            <Link
              to="/signup/client"
              className="group relative w-full flex justify-center py-4 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition duration-150 ease-in-out"
            >
              <div className="text-center">
                <div className="text-base md:text-lg font-semibold">Client Account</div>
                <div className="text-xs md:text-sm opacity-90">For people looking for lawyers</div>
              </div>
            </Link>
            
            <Link
              to="/signup/avocat"
              className="group relative w-full flex justify-center py-4 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition duration-150 ease-in-out"
            >
              <div className="text-center">
                <div className="text-base md:text-lg font-semibold">Lawyer Account</div>
                <div className="text-xs md:text-sm opacity-90">For lawyers registered with the Bar Association</div>
              </div>
            </Link>
          </div>
          
          <div className="text-center">
            <p className="text-sm text-gray-600">
              Already have an account?{' '}
              <Link
                to="/login"
                className="font-medium text-blue-600 hover:text-blue-500"
              >
                Sign In
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SignupSelect;
