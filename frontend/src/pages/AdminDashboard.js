import React from 'react';
import Navbar from '../components/Navbar';
import { useTranslation } from 'react-i18next';

const AdminDashboard = () => {
  const { t } = useTranslation();
  return (
    <div className="admin-dashboard">
      <Navbar />
      <div className="admin-container">
        <header className="admin-header">
          <h1>{t('adminDashboard.adminConsole')}</h1>
          <p>{t('adminDashboard.manageUsers')}</p>
        </header>

        <section className="admin-actions">
          <div className="card">
            <h3>{t('adminDashboard.pendingVerifications')}</h3>
            <p>{t('adminDashboard.pendingVerificationsDesc')}</p>
            <div className="card-actions">
              <button className="primary">{t('adminDashboard.viewRequests')}</button>
              <button className="secondary">{t('adminDashboard.export')}</button>
            </div>
          </div>

          <div className="card">
            <h3>{t('adminDashboard.platformSettings')}</h3>
            <p>{t('adminDashboard.platformSettingsDesc')}</p>
            <div className="card-actions">
              <button className="primary">{t('adminDashboard.openSettings')}</button>
              <button className="secondary">{t('adminDashboard.backup')}</button>
            </div>
          </div>
        </section>
      </div>

  <style>{`
        .admin-dashboard { background: #F4F4F4; min-height: 100vh; font-family: 'Inter', 'Merriweather', sans-serif; }
        .admin-container { max-width: 1100px; margin: 28px auto; padding: 24px; }
        .admin-header h1 { color: #1B263B; font-size: 2rem; margin: 0 0 6px 0; font-family: 'Merriweather', serif; }
        .admin-header p { color: #2D2D2D; margin: 0 0 18px 0; }
        .admin-actions { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 20px; }
        .card { background: #FFFFFF; padding: 20px; border-radius: 12px; border: 1px solid #F4F4F4; box-shadow: 0 6px 20px rgba(27,38,59,0.04); }
        .card h3 { margin: 0 0 8px 0; color: #1B263B; }
        .card p { margin: 0 0 12px 0; color: #6b7280; }
        .card-actions { display: flex; gap: 12px; }
        .primary { background: #CFAE70; color: #1B263B; padding: 10px 16px; border: none; border-radius: 8px; font-weight: 700; cursor: pointer; }
        .primary:hover { background: #B8965C; }
        .secondary { background: #1D6A5E; color: white; padding: 10px 16px; border: none; border-radius: 8px; font-weight: 700; cursor: pointer; }
        .secondary:hover { background: #155448; }
  `}</style>
    </div>
  );
};

export default AdminDashboard;
