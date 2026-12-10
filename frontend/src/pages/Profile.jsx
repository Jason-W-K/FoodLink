
import { useEffect, useState } from 'react';
import {
  UserRound,
  Mail,
  Building2,
  ShieldCheck,
  Clock3,
  CalendarDays,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  XCircle,
  ArrowLeft
} from 'lucide-react';
import { Link } from 'react-router-dom';

const API_ORIGIN = (
  import.meta.env.VITE_API_URL || 'http://localhost:5000'
).replace(/\/$/, '');

const roleLabels = {
  donor: 'Food Donor',
  recipient: 'Food Recipient',
  volunteer: 'Volunteer',
  admin: 'Administrator'
};

export default function Profile() {
  const [profile, setProfile] = useState(null);
const [loading, setLoading] = useState(true);
const [error, setError] = useState('');

const [organisationName, setOrganisationName] = useState('');
const [organisationAddress, setOrganisationAddress] = useState('');
const [savingProfile, setSavingProfile] = useState(false);
const [profileSaveMessage, setProfileSaveMessage] = useState('');
const [profileSaveError, setProfileSaveError] = useState('');

  useEffect(() => {
    const fetchProfile = async () => {
      const token = localStorage.getItem('foodlink_token');

      if (!token) {
        setError('Please sign in to view your profile.');
        setLoading(false);
        return;
      }

      try {
        const response = await fetch(`${API_ORIGIN}/api/auth/me`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || 'Unable to load your profile.');
        }

        setProfile(data.user);
        setOrganisationName(data.user.organisationName || '');
setOrganisationAddress(data.user.organisationAddress || '');

        // Keep the locally stored user information up to date.
        const storedUser = JSON.parse(
          localStorage.getItem('foodlink_user') || '{}'
        );

        localStorage.setItem(
          'foodlink_user',
          JSON.stringify({
            ...storedUser,
            ...data.user
          })
        );

        window.dispatchEvent(new Event('foodlink-auth-change'));

      } catch (err) {
        setError(err.message || 'Something went wrong.');
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);
  const handleProfileUpdate = async (event) => {
  event.preventDefault();

  const token = localStorage.getItem('foodlink_token');

  if (!token) {
    setProfileSaveError('Please sign in again.');
    return;
  }

  setSavingProfile(true);
  setProfileSaveMessage('');
  setProfileSaveError('');

  try {
    const payload = {
      organisationName: organisationName.trim()
    };

    if (profile.role === 'recipient') {
      payload.organisationAddress = organisationAddress.trim();
    }

    const response = await fetch(`${API_ORIGIN}/api/auth/profile`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify(payload)
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Unable to update your profile.');
    }

    setProfile((previous) => ({
      ...previous,
      ...data.user
    }));

    const storedUser = JSON.parse(
      localStorage.getItem('foodlink_user') || '{}'
    );

    localStorage.setItem(
      'foodlink_user',
      JSON.stringify({
        ...storedUser,
        ...data.user
      })
    );

    window.dispatchEvent(new Event('foodlink-auth-change'));

    setProfileSaveMessage(data.message || 'Profile updated successfully.');

  } catch (err) {
    setProfileSaveError(err.message || 'Unable to update your profile.');
  } finally {
    setSavingProfile(false);
  }
};
  const formatDate = (date) => {
    if (!date) return 'Not available';

    return new Date(date).toLocaleDateString('en-KE', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  };

  const verificationStatus = profile?.verificationStatus ||
    (profile?.isVerified ? 'approved' : 'pending');

  const statusInformation = {
    approved: {
      label: 'Verified account',
      description: 'Your account has been approved by FoodLink administration.',
      icon: CheckCircle2,
      className: 'profile-status-approved'
    },
    pending: {
      label: 'Verification pending',
      description: 'Your account is awaiting administrator review.',
      icon: Clock3,
      className: 'profile-status-pending'
    },
    rejected: {
      label: 'Verification rejected',
      description: 'Your verification application was not approved.',
      icon: XCircle,
      className: 'profile-status-rejected'
    }
  };

  const status = statusInformation[verificationStatus] ||
    statusInformation.pending;

  if (loading) {
    return (
      <main className="profile-page">
        <div className="profile-message">
          <RefreshCw className="profile-spinner" size={25} />
          <p>Loading your profile...</p>
        </div>
      </main>
    );
  }

  if (error || !profile) {
    return (
      <main className="profile-page">
        <div className="profile-message profile-error">
          <AlertCircle size={28} />
          <h2>Unable to load profile</h2>
          <p>{error || 'Your profile could not be found.'}</p>
          <Link to="/login" className="profile-back-link">
            Go to sign in
          </Link>
        </div>
      </main>
    );
  }

  const StatusIcon = status.icon;

  return (
    <main className="profile-page">

      <div className="profile-container">

        <Link to="/dashboard" className="profile-back-link">
          <ArrowLeft size={17} />
          Back to dashboard
        </Link>

        {/* PROFILE HEADER */}
        <section className="profile-header">

          <div className="profile-avatar">
            <UserRound size={38} />
          </div>

          <div className="profile-header-info">
            <span className="profile-eyebrow">
              FOODLINK ACCOUNT
            </span>

            <h1>{profile.name}</h1>

            <p>{roleLabels[profile.role] || profile.role}</p>
          </div>

          <span className={`profile-status-badge ${status.className}`}>
            <StatusIcon size={16} />
            {status.label}
          </span>

        </section>

        {/* PROFILE CONTENT */}
        <div className="profile-grid">

          <section className="profile-card">

            <div className="profile-card-heading">
              <UserRound size={20} />
              <h2>Personal information</h2>
            </div>

            <div className="profile-detail">
              <span className="profile-detail-icon">
                <UserRound size={19} />
              </span>

              <div>
                <span>Full name</span>
                <strong>{profile.name}</strong>
              </div>
            </div>

            <div className="profile-detail">
              <span className="profile-detail-icon">
                <Mail size={19} />
              </span>

              <div>
                <span>Email address</span>
                <strong>{profile.email}</strong>
              </div>
            </div>

            <div className="profile-detail">
              <span className="profile-detail-icon">
                <Building2 size={19} />
              </span>

              <div>
                <span>Organisation</span>
                <strong>
                  {profile.organisationName || 'Not provided'}
                </strong>
              </div>
            </div>

            <div className="profile-detail">
              <span className="profile-detail-icon">
                <ShieldCheck size={19} />
              </span>

              <div>
                <span>Account type</span>
                <strong>
                  {roleLabels[profile.role] || profile.role}
                </strong>
              </div>
            </div>

            {/* EDIT ORGANISATION DETAILS */}
<div className="profile-edit-section">

  <div className="profile-card-heading">
    <Building2 size={20} />
    <h2>Organisation details</h2>
  </div>

  <form onSubmit={handleProfileUpdate} className="profile-edit-form">

    <div className="form-group">
      <label htmlFor="profileOrganisationName">
        Organisation name
      </label>

      <input
        id="profileOrganisationName"
        type="text"
        value={organisationName}
        onChange={(event) => setOrganisationName(event.target.value)}
        maxLength={150}
        placeholder="Enter your organisation name"
      />
    </div>

    {profile.role === 'recipient' && (
      <div className="form-group">
        <label htmlFor="profileOrganisationAddress">
          Organisation delivery address
        </label>

        <textarea
          id="profileOrganisationAddress"
          value={organisationAddress}
          onChange={(event) => setOrganisationAddress(event.target.value)}
          maxLength={300}
          rows={3}
          required
          placeholder="Enter the full address where food donations should be delivered"
        />

        <small>
          This address helps volunteers know where to deliver approved food donations.
        </small>
      </div>
    )}

    {profileSaveError && (
      <p className="profile-save-error">
        {profileSaveError}
      </p>
    )}

    {profileSaveMessage && (
      <p className="profile-save-success">
        {profileSaveMessage}
      </p>
    )}

    <button
      type="submit"
      className="profile-save-button"
      disabled={savingProfile}
    >
      {savingProfile ? 'Saving...' : 'Save changes'}
    </button>

  </form>
</div>

          </section>

          <section className="profile-card">

            <div className="profile-card-heading">
              <ShieldCheck size={20} />
              <h2>Account verification</h2>
            </div>

            <div className={`profile-verification-box ${status.className}`}>
              <StatusIcon size={25} />

              <div>
                <strong>{status.label}</strong>
                <p>{status.description}</p>
              </div>
            </div>

            <div className="profile-detail">
              <span className="profile-detail-icon">
                <CalendarDays size={19} />
              </span>

              <div>
                <span>Review date</span>
                <strong>
                  {formatDate(profile.verificationReviewedAt)}
                </strong>
              </div>
            </div>

            {profile.verificationReviewedBy?.name && (
              <div className="profile-detail">
                <span className="profile-detail-icon">
                  <UserRound size={19} />
                </span>

                <div>
                  <span>Reviewed by</span>
                  <strong>
                    {profile.verificationReviewedBy.name}
                  </strong>
                </div>
              </div>
            )}

            {profile.verificationNotes && (
              <div className="profile-review-notes">
                <strong>Administrator review notes</strong>
                <p>{profile.verificationNotes}</p>
              </div>
            )}

          </section>

          <section className="profile-card profile-account-card">

            <div className="profile-card-heading">
              <Clock3 size={20} />
              <h2>Account activity</h2>
            </div>

            <div className="profile-detail">
              <span className="profile-detail-icon">
                <CalendarDays size={19} />
              </span>

              <div>
                <span>Member since</span>
                <strong>{formatDate(profile.createdAt)}</strong>
              </div>
            </div>

            <p className="profile-account-note">
              Thank you for being part of FoodLink and helping
              build a community where good food reaches people
              who need it.
            </p>

          </section>

        </div>

      </div>

    </main>
  );
}
