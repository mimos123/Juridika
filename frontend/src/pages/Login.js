import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import {
  MDBBtn,
  MDBContainer,
  MDBCard,
  MDBCardBody,
  MDBCardImage,
  MDBRow,
  MDBCol,
  MDBIcon,
  MDBInput
} from 'mdb-react-ui-kit';

const Login = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [errors, setErrors] = useState({});
  
  const { login, loading, error, clearError } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Clear errors when user starts typing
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
    
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Invalid email format';
    }
    
    if (!formData.password) {
      newErrors.password = 'Password is required';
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
      const response = await login(formData);
      
      // Redirect based on user type and role
      if (response.user.userType === 'Client') {
        if (response.user.role === 'admin') {
          navigate('/admin/dashboard');
        } else {
          navigate('/client/dashboard');
        }
      } else if (response.user.userType === 'Avocat') {
        navigate('/avocat/dashboard');
      }
    } catch (err) {
      console.error('Login error:', err);
    }
  };

  return (
    <MDBContainer className="mdb-container-mobile my-3 d-flex justify-content-center align-items-center" style={{ minHeight: '100vh' }}>
      <div className="mdb-card-responsive" style={{ maxWidth: '700px', width: '90%' }}>
        <MDBCard>
          <MDBRow className='mdb-row-mobile g-0'>
            <MDBCol md='5' className="d-none d-md-block">
              <MDBCardImage 
                src='/20943399.jpg' 
                alt="login form" 
                className='rounded-start w-100 h-100'
                style={{ objectFit: 'contain', minHeight: '400px' }}
              />
            </MDBCol>

            <MDBCol md='7' xs='12'>
              <MDBCardBody className='mdb-card-body-mobile d-flex flex-column p-4'>
                <div className='d-flex flex-row mt-2 justify-content-center justify-content-md-start'>
              
                  <span className="mdb-title-mobile h2 fw-bold mb-0">Juridika</span>
                </div>

                <h6 className="mdb-subtitle-mobile fw-normal my-3 pb-2 text-center text-md-start" style={{letterSpacing: '1px'}}>
                  Sign into your account
                </h6>

              {error && (
                <div className="alert alert-danger mb-3" role="alert">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit}>
                <MDBInput 
                  wrapperClass='mb-4' 
                  label='Email address' 
                  id='email'
                  name='email'
                  type='email' 
                  size="lg"
                  value={formData.email}
                  onChange={handleChange}
                  className={errors.email ? 'border-danger' : ''}
                />
                {errors.email && (
                  <p className="text-danger small mb-3">{errors.email}</p>
                )}

                <MDBInput 
                  wrapperClass='mb-4' 
                  label='Password' 
                  id='password'
                  name='password'
                  type='password' 
                  size="lg"
                  value={formData.password}
                  onChange={handleChange}
                  className={errors.password ? 'border-danger' : ''}
                />
                {errors.password && (
                  <p className="text-danger small mb-3">{errors.password}</p>
                )}

                <MDBBtn 
                  className="mdb-btn-mobile mb-4 px-5" 
                  color='dark' 
                  size='lg' 
                  type="submit"
                  disabled={loading}
                >
                  {loading ? 'Signing in...' : 'Login'}
                </MDBBtn>
              </form>

              <div className="text-center text-md-start">
                <a className="small text-muted d-block mb-2" href="#!">Forgot password?</a>
                <p className="mb-5 pb-lg-2" style={{color: '#393f81'}}>
                  Don't have an account?{' '}
                  <Link to="/signup" style={{color: '#393f81'}}>Register here</Link>
                </p>

                <div className='d-flex flex-column flex-md-row justify-content-start'>
                  <a href="#!" className="small text-muted me-1 mb-1 mb-md-0">Terms of use.</a>
                  <a href="#!" className="small text-muted">Privacy policy</a>
                </div>
              </div>
            </MDBCardBody>
          </MDBCol>
        </MDBRow>
      </MDBCard>
      </div>
    </MDBContainer>
  );
};

export default Login;