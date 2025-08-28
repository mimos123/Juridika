import React, { useState } from 'react';

const PaymentModal = ({ isOpen, onClose, onPaymentConfirm, appointment }) => {
  const [paymentData, setPaymentData] = useState({
    cardNumber: '',
    expiryDate: '',
    cvv: '',
    cardholderName: '',
    billingAddress: ''
  });
  const [isProcessing, setIsProcessing] = useState(false);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setPaymentData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handlePaymentSubmit = async (e) => {
    e.preventDefault();
    setIsProcessing(true);

    // Simulate payment processing
    setTimeout(() => {
      setIsProcessing(false);
      onPaymentConfirm(appointment._id);
      onClose();
      alert('Payment successful! Your appointment is now pending lawyer confirmation.');
    }, 2000);
  };

  if (!isOpen) return null;

  return (
    <div className="payment-modal-overlay">
      <div className="payment-modal">
        <div className="payment-modal-header">
          <h2>Complete Payment</h2>
          <button className="close-btn" onClick={onClose}>×</button>
        </div>

        <div className="payment-modal-body">
          <div className="appointment-summary">
            <h3>Appointment Details</h3>
            <div className="summary-item">
              <span>Lawyer:</span>
              <span>{appointment.avocatId?.fullName || appointment.avocatId?.nom || 'Legal Advisor'}</span>
            </div>
            <div className="summary-item">
              <span>Date:</span>
              <span>{new Date(appointment.date).toLocaleDateString()}</span>
            </div>
            <div className="summary-item">
              <span>Time:</span>
              <span>{appointment.heure}</span>
            </div>
            <div className="summary-item total">
              <span>Total Amount:</span>
              <span>$150.00</span>
            </div>
          </div>

          <form onSubmit={handlePaymentSubmit} className="payment-form">
            <div className="form-section">
              <h3>Payment Information</h3>

              <div className="form-group">
                <label htmlFor="cardholderName">Cardholder Name</label>
                <input
                  type="text"
                  id="cardholderName"
                  name="cardholderName"
                  value={paymentData.cardholderName}
                  onChange={handleInputChange}
                  placeholder="John Doe"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="cardNumber">Card Number</label>
                <input
                  type="text"
                  id="cardNumber"
                  name="cardNumber"
                  value={paymentData.cardNumber}
                  onChange={handleInputChange}
                  placeholder="1234 5678 9012 3456"
                  maxLength="19"
                  required
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="expiryDate">Expiry Date</label>
                  <input
                    type="text"
                    id="expiryDate"
                    name="expiryDate"
                    value={paymentData.expiryDate}
                    onChange={handleInputChange}
                    placeholder="MM/YY"
                    maxLength="5"
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="cvv">CVV</label>
                  <input
                    type="text"
                    id="cvv"
                    name="cvv"
                    value={paymentData.cvv}
                    onChange={handleInputChange}
                    placeholder="123"
                    maxLength="4"
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="billingAddress">Billing Address</label>
                <input
                  type="text"
                  id="billingAddress"
                  name="billingAddress"
                  value={paymentData.billingAddress}
                  onChange={handleInputChange}
                  placeholder="123 Main St, City, State, ZIP"
                  required
                />
              </div>
            </div>

            <div className="payment-actions">
              <button type="button" className="cancel-btn" onClick={onClose}>
                Cancel
              </button>
              <button type="submit" className="pay-btn" disabled={isProcessing}>
                {isProcessing ? 'Processing...' : 'Pay $150.00'}
              </button>
            </div>
          </form>
        </div>
      </div>

      <style jsx>{`
        .payment-modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0, 0, 0, 0.5);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
        }

        .payment-modal {
          background: #FFFFFF;
          border-radius: 16px;
          width: 90%;
          max-width: 500px;
          max-height: 90vh;
          overflow-y: auto;
          box-shadow: 0 20px 60px rgba(27, 38, 59, 0.15);
        }

        .payment-modal-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 24px 32px;
          border-bottom: 1px solid #F4F4F4;
        }

        .payment-modal-header h2 {
          margin: 0;
          color: #1B263B;
          font-size: 1.5rem;
          font-weight: 700;
        }

        .close-btn {
          background: none;
          border: none;
          font-size: 24px;
          color: #6b7280;
          cursor: pointer;
          padding: 0;
          width: 32px;
          height: 32px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .close-btn:hover {
          color: #374151;
        }

        .payment-modal-body {
          padding: 32px;
        }

        .appointment-summary {
          background: #F8FAFC;
          border-radius: 12px;
          padding: 20px;
          margin-bottom: 24px;
        }

        .appointment-summary h3 {
          margin: 0 0 16px 0;
          color: #1B263B;
          font-size: 1.1rem;
        }

        .summary-item {
          display: flex;
          justify-content: space-between;
          margin-bottom: 8px;
          color: #374151;
        }

        .summary-item.total {
          border-top: 1px solid #E5E7EB;
          padding-top: 8px;
          font-weight: 700;
          color: #1B263B;
          font-size: 1.1rem;
        }

        .payment-form {
          /* Form styles */
        }

        .form-section h3 {
          margin: 0 0 20px 0;
          color: #1B263B;
          font-size: 1.2rem;
        }

        .form-group {
          margin-bottom: 20px;
        }

        .form-group label {
          display: block;
          margin-bottom: 6px;
          color: #374151;
          font-weight: 600;
        }

        .form-group input {
          width: 100%;
          padding: 12px 16px;
          border: 2px solid #F4F4F4;
          border-radius: 8px;
          font-size: 16px;
          color: #2D2D2D;
          background: #FFFFFF;
          transition: border-color 0.2s ease;
        }

        .form-group input:focus {
          outline: none;
          border-color: #CFAE70;
          box-shadow: 0 0 0 3px rgba(207, 174, 112, 0.1);
        }

        .form-row {
          display: flex;
          gap: 16px;
        }

        .form-row .form-group {
          flex: 1;
        }

        .payment-actions {
          display: flex;
          gap: 12px;
          justify-content: flex-end;
          margin-top: 32px;
        }

        .cancel-btn, .pay-btn {
          padding: 12px 24px;
          border: none;
          border-radius: 8px;
          font-size: 16px;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .cancel-btn {
          background: #1D6A5E;
          color: #FFFFFF;
        }

        .cancel-btn:hover {
          background: #155448;
        }

        .pay-btn {
          background: #CFAE70;
          color: #1B263B;
        }

        .pay-btn:hover:not(:disabled) {
          background: #B8965C;
        }

        .pay-btn:disabled {
          background: #E6D9B5;
          cursor: not-allowed;
        }

        @media (max-width: 768px) {
          .payment-modal {
            width: 95%;
            margin: 20px;
          }

          .form-row {
            flex-direction: column;
          }
        }
      `}</style>
    </div>
  );
};

export default PaymentModal;
