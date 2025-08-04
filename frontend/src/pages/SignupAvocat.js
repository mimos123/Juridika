import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const SignupAvocat = () => {
    const [formData, setFormData] = useState({
        email: '',
        password: '',
        confirmPassword: '',
        fullName: '',
        phone: '',
        ville: '',
        specialites: '',
        diplome: '',
        documentsVerif: ''
    });
    const [errors, setErrors] = useState({});

    const { signupAvocat, loading, error, clearError } = useAuth();
    const navigate = useNavigate();

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));

        // nms7 el errors ki el user yekteb - Clear errors when typing
        if (errors[name]) {
            setErrors(prev => ({
                ...prev,
                [name]: ''
            }));
        }
        if (error) {
            clearError();
        }
    };

    const validateForm = () => {
        const newErrors = {};
        if (!formData.email.trim()) newErrors.email = 'Email is required';
        if (!formData.password) newErrors.password = 'Password is required';
        else if (formData.password.length < 6) newErrors.password = 'Password must be at least 6 characters';
        if (!formData.confirmPassword) newErrors.confirmPassword = 'Password confirmation is required';
        else if (formData.password !== formData.confirmPassword) newErrors.confirmPassword = 'Passwords do not match';
        if (!formData.fullName.trim()) newErrors.fullName = 'Full name is required';
        if (!formData.phone.trim()) newErrors.phone = 'Phone number is required';
        if (!formData.ville.trim()) newErrors.ville = 'City is required';
        if (!formData.specialites.trim()) newErrors.specialites = 'Specialities are required';
        if (!formData.diplome.trim()) newErrors.diplome = 'Diploma is required';
        if (!formData.documentsVerif.trim()) newErrors.documentsVerif = 'Verification documents are required';
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!validateForm()) {
            return;
        }

        try {
            await signupAvocat({
                email: formData.email,
                password: formData.password,
                fullName: formData.fullName,
                phone: formData.phone,
                ville: formData.ville,
                specialites: formData.specialites,
                diplome: formData.diplome,
                documentsVerif: formData.documentsVerif
            });

            // إعادة التوجيه إلى لوحة التحكم للمحامي - Redirect to avocat dashboard
            navigate('/avocat/dashboard');
        } catch (err) {
            console.error('Signup error:', err);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl w-full space-y-8">
                <div>
                    <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
                        Create Lawyer Account
                    </h2>
                    <p className="mt-2 text-center text-sm text-gray-600">
                        Or{' '}
                        <Link
                            to="/login"
                            className="font-medium text-green-600 hover:text-green-500"
                        >
                            sign in to existing account
                        </Link>
                    </p>
                </div>

                <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
                    {error && (
                        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
                            {error}
                        </div>
                    )}

                    <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label htmlFor="fullName" className="block text-sm font-medium text-gray-700">
                                    Full Name
                                </label>
                                <input
                                    id="fullName"
                                    name="fullName"
                                    type="text"
                                    required
                                    className={`mt-1 relative block w-full px-3 py-2 border ${errors.fullName ? 'border-red-300' : 'border-gray-300'
                                        } placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-green-500 focus:border-green-500 focus:z-10 sm:text-sm`}
                                    placeholder="Full Name"
                                    value={formData.fullName}
                                    onChange={handleChange}
                                />
                                {errors.fullName && (
                                    <p className="mt-1 text-sm text-red-600">{errors.fullName}</p>
                                )}
                            </div>

                            <div>
                                <label htmlFor="ville" className="block text-sm font-medium text-gray-700">
                                    City
                                </label>
                                <select
                                    id="ville"
                                    name="ville"
                                    required
                                    className={`mt-1 relative block w-full px-3 py-2 border ${errors.ville ? 'border-red-300' : 'border-gray-300'
                                        } placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-green-500 focus:border-green-500 focus:z-10 sm:text-sm`}
                                    value={formData.ville}
                                    onChange={handleChange}
                                >
                                    <option value="">Select a city</option>
                                    <option value="Tunis">Tunis</option>
                                    <option value="Sfax">Sfax</option>
                                    <option value="Sousse">Sousse</option>
                                    <option value="Gabes">Gabes</option>
                                    <option value="Bizerte">Bizerte</option>
                                    <option value="Ariana">Ariana</option>
                                    <option value="Gafsa">Gafsa</option>
                                    <option value="Monastir">Monastir</option>
                                    <option value="Kairouan">Kairouan</option>
                                    <option value="Kasserine">Kasserine</option>
                                    <option value="Mahdia">Mahdia</option>
                                    <option value="Nabeul">Nabeul</option>
                                    <option value="Tozeur">Tozeur</option>
                                    <option value="Zaghouan">Zaghouan</option>
                                    <option value="Beja">Beja</option>
                                    <option value="Jendouba">Jendouba</option>
                                    <option value="Kebili">Kebili</option>
                                    <option value="Medenine">Medenine</option>
                                    <option value="Siliana">Siliana</option>
                                    <option value="Tataouine">Tataouine</option>
                                    <option value="Manouba">Manouba</option>
                                    <option value="Sidi Bouzid">Sidi Bouzid</option>
                                    <option value="Kef">Kef</option>
                                </select>
                                {errors.ville && (
                                    <p className="mt-1 text-sm text-red-600">{errors.ville}</p>
                                )}
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                                    Email Address
                                </label>
                                <input
                                    id="email"
                                    name="email"
                                    type="email"
                                    autoComplete="email"
                                    required
                                    className={`mt-1 relative block w-full px-3 py-2 border ${errors.email ? 'border-red-300' : 'border-gray-300'
                                        } placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-green-500 focus:border-green-500 focus:z-10 sm:text-sm`}
                                    placeholder="Email Address"
                                    value={formData.email}
                                    onChange={handleChange}
                                />
                                {errors.email && (
                                    <p className="mt-1 text-sm text-red-600">{errors.email}</p>
                                )}
                            </div>

                            <div>
                                <label htmlFor="phone" className="block text-sm font-medium text-gray-700">
                                    Phone Number
                                </label>
                                <input
                                    id="phone"
                                    name="phone"
                                    type="tel"
                                    required
                                    className={`mt-1 relative block w-full px-3 py-2 border ${errors.phone ? 'border-red-300' : 'border-gray-300'
                                        } placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-green-500 focus:border-green-500 focus:z-10 sm:text-sm`}
                                    placeholder="Phone Number"
                                    value={formData.phone}
                                    onChange={handleChange}
                                />
                                {errors.phone && (
                                    <p className="mt-1 text-sm text-red-600">{errors.phone}</p>
                                )}
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label htmlFor="specialites" className="block text-sm font-medium text-gray-700">
                                    Specialities
                                </label>
                                <select
                                    id="specialites"
                                    name="specialites"
                                    multiple
                                    required
                                    className={`mt-1 relative block w-full px-3 py-2 border ${errors.specialites ? 'border-red-300' : 'border-gray-300'} placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-green-500 focus:border-green-500 focus:z-10 sm:text-sm`}
                                    value={formData.specialites ? formData.specialites.split(',') : []}
                                    onChange={(e) => {
                                        const selectedOptions = Array.from(e.target.selectedOptions).map(option => option.value);
                                        setFormData(prev => ({
                                            ...prev,
                                            specialites: selectedOptions.join(',')
                                        }));
                                    }}
                                >
                                    <option value="Civil Law">Civil Law</option>
                                    <option value="Criminal Law">Criminal Law</option>
                                    <option value="Corporate Law">Corporate Law</option>
                                    <option value="Family Law">Family Law</option>
                                    <option value="Intellectual Property">Intellectual Property</option>
                                    <option value="Labor Law">Labor Law</option>
                                    <option value="Tax Law">Tax Law</option>
                                    <option value="Real Estate Law">Real Estate Law</option>
                                </select>
                                {errors.specialites && (
                                    <p className="mt-1 text-sm text-red-600">{errors.specialites}</p>
                                )}
                            </div>

                            <div>
                                <label htmlFor="diplome" className="block text-sm font-medium text-gray-700">
                                    Diploma
                                </label>
                                <input
                                    id="diplome"
                                    name="diplome"
                                    type="text"
                                    required
                                    className={`mt-1 relative block w-full px-3 py-2 border ${errors.diplome ? 'border-red-300' : 'border-gray-300'
                                        } placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-green-500 focus:border-green-500 focus:z-10 sm:text-sm`}
                                    placeholder="Diploma"
                                    value={formData.diplome}
                                    onChange={handleChange}
                                />
                                {errors.diplome && (
                                    <p className="mt-1 text-sm text-red-600">{errors.diplome}</p>
                                )}
                            </div>
                        </div>

                        <div>
                            <label htmlFor="documentsVerif" className="block text-sm font-medium text-gray-700">
                                Verification Documents
                            </label>
                            <input
                                id="documentsVerif"
                                name="documentsVerif"
                                type="text"
                                required
                                className={`mt-1 relative block w-full px-3 py-2 border ${errors.documentsVerif ? 'border-red-300' : 'border-gray-300'
                                    } placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-green-500 focus:border-green-500 focus:z-10 sm:text-sm`}
                                placeholder="Verification Documents (comma separated URLs or names)"
                                value={formData.documentsVerif}
                                onChange={handleChange}
                            />
                            {errors.documentsVerif && (
                                <p className="mt-1 text-sm text-red-600">{errors.documentsVerif}</p>
                            )}
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                                    Password
                                </label>
                                <input
                                    id="password"
                                    name="password"
                                    type="password"
                                    autoComplete="new-password"
                                    required
                                    className={`mt-1 relative block w-full px-3 py-2 border ${errors.password ? 'border-red-300' : 'border-gray-300'
                                        } placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-green-500 focus:border-green-500 focus:z-10 sm:text-sm`}
                                    placeholder="Password"
                                    value={formData.password}
                                    onChange={handleChange}
                                />
                                {errors.password && (
                                    <p className="mt-1 text-sm text-red-600">{errors.password}</p>
                                )}
                            </div>

                            <div>
                                <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700">
                                    Confirm Password
                                </label>
                                <input
                                    id="confirmPassword"
                                    name="confirmPassword"
                                    type="password"
                                    autoComplete="new-password"
                                    required
                                    className={`mt-1 relative block w-full px-3 py-2 border ${errors.confirmPassword ? 'border-red-300' : 'border-gray-300'
                                        } placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-green-500 focus:border-green-500 focus:z-10 sm:text-sm`}
                                    placeholder="Confirm Password"
                                    value={formData.confirmPassword}
                                    onChange={handleChange}
                                />
                                {errors.confirmPassword && (
                                    <p className="mt-1 text-sm text-red-600">{errors.confirmPassword}</p>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4">
                        <div className="flex">
                            <div className="ml-3">
                                <p className="text-sm text-yellow-700">
                                    <strong>Note:</strong> Your account will be reviewed by the administration before activation. Please ensure all entered data is correct.
                                </p>
                            </div>
                        </div>
                    </div>

                    <div>
                        <button
                            type="submit"
                            disabled={loading}
                            className="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {loading ? (
                                <div className="flex items-center">
                                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                                    Creating account...
                                </div>
                            ) : (
                                'Submit'
                            )}
                        </button>
                    </div>

                    <div className="text-center">
                        <Link
                            to="/signup"
                            className="font-medium text-blue-200 hover:text-green-500"
                        >
                            Go Back
                        </Link>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default SignupAvocat;