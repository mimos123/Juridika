import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import {
  MDBBtn,
  MDBContainer,
  MDBCard,
  MDBCardBody,
  MDBRow,
  MDBCol,
  MDBInput
} from 'mdb-react-ui-kit';

const AuthPage = () => {
  const [isSignIn, setIsSignIn] = useState(true);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    username: ''
  });
  const [errors, setErrors] = useState({});

  const { login, signupClient, loading, error, clearError } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));

    if (errors[name]) {
      setErrors((prev) => ({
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

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Invalid email format';
    }

    if (!formData.password) {
      newErrors.password = 'Password is required';
    }

    if (!isSignIn && !formData.username.trim()) {
      newErrors.username = 'Username is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    try {
      if (isSignIn) {
        await login({ email: formData.email, password: formData.password });
        navigate('/client/dashboard');
      } else {
        await signupClient({
          email: formData.email,
          password: formData.password,
          username: formData.username
        });
        navigate('/client/dashboard');
      }
    } catch (err) {
      console.error('Auth error:', err);
    }
  };

  return (
    <MDBContainer className="my-3 d-flex justify-content-center align-items-center" style={{ minHeight: '100vh' }}>
      <MDBCard style={{ maxWidth: '900px', width: '100%' }}>
        <MDBRow className="g-0">
          <MDBCol
            md="6"
            className="d-flex flex-column justify-content-center align-items-center bg-primary text-white"
            style={{
              transition: 'transform 0.5s ease-in-out',
              transform: isSignIn ? 'translateX(0)' : 'translateX(100%)',
            }}
          >
            <h2>{isSignIn ? 'Hello, Welcome!' : 'Welcome Back!'}</h2>
            <p>{isSignIn ? "Don't have an account?" : 'Already have an account?'}</p>
            <MDBBtn color="light" onClick={() => setIsSignIn(!isSignIn)}>
              {isSignIn ? 'Register' : 'Login'}
            </MDBBtn>
          </MDBCol>

          <MDBCol md="6" className="p-4">
            <MDBCardBody 
                          style={{
                              transition: 'transform 0.5s ease-in-out',
                              transform: isSignIn ? 'translateX(0)' : 'translateX(-100%)',
                          }}>
              <h3 className="text-center mb-4">{isSignIn ? 'Login' : 'Registration'}</h3>

              {error && (
                <div className="alert alert-danger mb-3" role="alert">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit}>
                {!isSignIn && (
                  <MDBInput
                    wrapperClass="mb-4"
                    label="Username"
                    id="username"
                    name="username"
                    type="text"
                    value={formData.username}
                    onChange={handleChange}
                    className={errors.username ? 'border-danger' : ''}
                  />
                )}

                <MDBInput
                  wrapperClass="mb-4"
                  label="Email address"
                  id="email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  className={errors.email ? 'border-danger' : ''}
                />
                {errors.email && (
                  <p className="text-danger small mb-3">{errors.email}</p>
                )}

                <MDBInput
                  wrapperClass="mb-4"
                  label="Password"
                  id="password"
                  name="password"
                  type="password"
                  value={formData.password}
                  onChange={handleChange}
                  className={errors.password ? 'border-danger' : ''}
                />
                {errors.password && (
                  <p className="text-danger small mb-3">{errors.password}</p>
                )}

                <MDBBtn
                  className="mb-4 px-5"
                  color="primary"
                  size="lg"
                  type="submit"
                  disabled={loading}
                >
                  {loading ? (isSignIn ? 'Signing in...' : 'Registering...') : isSignIn ? 'Login' : 'Register'}
                </MDBBtn>
              </form>

              {!isSignIn && (
                <div className="text-center">
                  <Link to="/signup/avocat" className="btn btn-link">
                    Register as Lawyer
                  </Link>
                </div>
              )}
            </MDBCardBody>
          </MDBCol>
        </MDBRow>
      </MDBCard>
    </MDBContainer>
  );
};

export default AuthPage;
