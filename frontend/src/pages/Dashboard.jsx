

import { useState, useEffect, useCallback, useRef } from 'react';

import {
  PackageCheck,
  MapPin,
  Plus,
  X,
  Clock3,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  Leaf,
  Users,
  HeartHandshake,
  Truck,
  ShieldCheck,
  ArrowRight,
  CalendarDays
} from 'lucide-react';

import { Link } from 'react-router-dom';
import MapPreview from '../components/MapPreview';

const API_ORIGIN = (
  import.meta.env.VITE_API_URL || 'http://localhost:5000'
).replace(/\/$/, '');

const initialFormData = {
  title: '',
  category: '',
  quantity: '',
  quantityUnit: 'kg',
  pickupAddress: '',
  collectionDeadline: '',
  description: '',
  allergens: '',
  storageConditions: '',
  foodSafetyNotes: ''
};

const categories = [
  { value: 'produce', label: 'Fruits and vegetables' },
  { value: 'bakery', label: 'Bakery' },
  { value: 'dairy', label: 'Dairy' },
  { value: 'prepared-meals', label: 'Prepared meals' },
  { value: 'packaged', label: 'Packaged food' },
  { value: 'other', label: 'Other' }
];

const units = [
  { value: 'kg', label: 'Kilograms (kg)' },
  { value: 'items', label: 'Items' },
  { value: 'packs', label: 'Packs' },
  { value: 'litres', label: 'Litres' }
];

const roleInformation = {
  donor: {
    label: 'Food Donor',
    heading: 'Your donation workspace',
    description: 'Manage your food donations and help good food reach people who need it.',
    icon: PackageCheck
  },
  recipient: {
    label: 'Food Recipient',
    heading: 'Your food discovery workspace',
    description: 'Explore available food donations and discover opportunities for your organisation.',
    icon: HeartHandshake
  },
  volunteer: {
    label: 'Volunteer',
    heading: 'Your volunteer workspace',
    description: 'Be part of the team connecting surplus food with communities.',
    icon: Truck
  },
  admin: {
    label: 'Administrator',
    heading: 'Administration workspace',
    description: 'Platform administration and oversight.',
    icon: ShieldCheck
  }
};

function getMinimumDeadline() {
  const date = new Date();
  date.setMinutes(date.getMinutes() + 1);

  const offset = date.getTimezoneOffset() * 60000;

  return new Date(date.getTime() - offset)
    .toISOString()
    .slice(0, 16);
}

function getMaximumDeadline() {
  const deadline = new Date();
  deadline.setDate(deadline.getDate() + 7);

  const localOffset = deadline.getTimezoneOffset() * 60000;

  return new Date(deadline.getTime() - localOffset)
    .toISOString()
    .slice(0, 16);
}

function formatDate(dateValue) {
  if (!dateValue) return 'Not specified';

  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) {
    return 'Invalid date';
  }

  return date.toLocaleString();
}

function formatStatus(status) {
  if (!status) return 'Unknown';

  return status.charAt(0).toUpperCase() + status.slice(1);
}

function getStatusCount(donations, status) {
  return donations.filter(
    donation => donation.status === status
  ).length;
}

export default function Dashboard() {
  const donationFormRef = useRef(null);
  const [user, setUser] = useState(null);
  const [token, setToken] = useState('');
  const [authReady, setAuthReady] = useState(false);

  const [donations, setDonations] = useState([]);
  const [donationRequests, setDonationRequests] = useState([]);
  const [availableVolunteerAssignments, setAvailableVolunteerAssignments] = useState([]);
const [myVolunteerAssignments, setMyVolunteerAssignments] = useState([]);
const [volunteerLoading, setVolunteerLoading] = useState(false);
const [volunteerActionId, setVolunteerActionId] = useState('');
const [transportActionId, setTransportActionId] = useState('');
const [myTransportAssignments, setMyTransportAssignments] = useState([]);

const [requestLoading, setRequestLoading] = useState(false);
const [requestActionId, setRequestActionId] = useState('');
const [requestMessage, setRequestMessage] = useState({});
  const [adminApplications, setAdminApplications] = useState([]);
const [adminHistory, setAdminHistory] = useState([]);
const [adminLoading, setAdminLoading] = useState(false);
const [adminActionId, setAdminActionId] = useState('');
const [reviewNotes, setReviewNotes] = useState({});

const [loading, setLoading] = useState(true);
const [submitting, setSubmitting] = useState(false);

const [showForm, setShowForm] = useState(false);
const [formData, setFormData] = useState(initialFormData);

const [error, setError] = useState('');
const [success, setSuccess] = useState('');

useEffect(() => {
  if (showForm && donationFormRef.current) {
    donationFormRef.current.scrollIntoView({
      behavior: 'smooth',
      block: 'start'
    });
  }
}, [showForm]);

// ======================================
// LOAD AUTHENTICATED USER
// ======================================

useEffect(() => {
  const savedToken = localStorage.getItem('foodlink_token');
  const savedUser = localStorage.getItem('foodlink_user');

  setToken(savedToken || '');

  if (savedUser) {
    try {
      setUser(JSON.parse(savedUser));
    } catch {
      localStorage.removeItem('foodlink_user');
      setUser(null);
    }
  }

  setAuthReady(true);
}, []);

  // ======================================
  // FETCH DONATIONS BASED ON USER ROLE
  // ======================================

  const fetchDonations = useCallback(async () => {
    if (!authReady) return;

    // Volunteers do not yet have an assignment endpoint.
    // Administrators use a separate administration workspace.
    if (
      user?.role === 'volunteer' ||
      user?.role === 'admin'
    ) {
      setDonations([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError('');

    try {
      const isDonor = user?.role === 'donor';

      const endpoint = isDonor
        ? '/api/donations/mine'
        : '/api/donations?status=available';

      const headers = {};

      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }

      const response = await fetch(
        `${API_ORIGIN}${endpoint}`,
        { headers }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || 'Unable to load donations.'
        );
      }

      setDonations(data.donations || []);

    } catch (err) {
      setError(
        err.message || 'Unable to connect to the FoodLink server.'
      );
    } finally {
      setLoading(false);
    }
  }, [authReady, token, user?.role]);

  useEffect(() => {
    fetchDonations();
  }, [fetchDonations]);
  // ======================================
// FETCH DONATION REQUESTS
// ======================================

const fetchDonationRequests = useCallback(async () => {
  if (!authReady || !token) return;

  if (user?.role !== 'donor' && user?.role !== 'recipient') {
    setDonationRequests([]);
    return;
  }

  setRequestLoading(true);

  try {
    const endpoint = user.role === 'donor'
      ? '/api/donation-requests/incoming'
      : '/api/donation-requests/mine';

    const response = await fetch(`${API_ORIGIN}${endpoint}`, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Unable to load donation requests.');
    }

    setDonationRequests(data.requests || []);

  } catch (err) {
    setError(err.message || 'Unable to load donation requests.');
  } finally {
    setRequestLoading(false);
  }
}, [authReady, token, user?.role]);

useEffect(() => {
  fetchDonationRequests();
}, [fetchDonationRequests]);






// ======================================
// FETCH VOLUNTEER ASSIGNMENTS
// ======================================


// ======================================
// FETCH VOLUNTEER ASSIGNMENTS
// ======================================

const fetchVolunteerAssignments = useCallback(async () => {
  if (!authReady || !token) return;

  if (user?.role !== 'volunteer') {
    setAvailableVolunteerAssignments([]);
    setMyVolunteerAssignments([]);
    return;
  }

  setVolunteerLoading(true);
  setError('');

  try {
    const headers = {
      Authorization: `Bearer ${token}`
    };

    const [availableResponse, myResponse] = await Promise.all([
      fetch(`${API_ORIGIN}/api/volunteer-assignments/available`, { headers }),
      fetch(`${API_ORIGIN}/api/volunteer-assignments/mine`, { headers })
    ]);

    const availableData = await availableResponse.json();
    const myData = await myResponse.json();

    if (!availableResponse.ok) {
      throw new Error(
        availableData.message || 'Unable to load available assignments.'
      );
    }

    if (!myResponse.ok) {
      throw new Error(
        myData.message || 'Unable to load your assignments.'
      );
    }

    setAvailableVolunteerAssignments(availableData.assignments || []);
    setMyVolunteerAssignments(myData.assignments || []);

  } catch (err) {
    setError(err.message || 'Unable to load volunteer assignments.');
  } finally {
    setVolunteerLoading(false);
  }
}, [authReady, token, user?.role]);

// ======================================
// DONOR / RECIPIENT: FETCH MY TRANSPORT ASSIGNMENTS
// ======================================

const fetchMyTransportAssignments = useCallback(async () => {
  if (!authReady) return;

  if (
    !token ||
    !['donor', 'recipient'].includes(user?.role) ||
    user?.isVerified !== true
  ) {
    setMyTransportAssignments([]);
    return;
  }

  try {
    const response = await fetch(
      `${API_ORIGIN}/api/volunteer-assignments/mine`,
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data.message || 'Unable to load transport assignments.'
      );
    }

    setMyTransportAssignments(data.assignments || []);

  } catch (err) {
    console.error('Transport assignments error:', err);
  }
}, [authReady, token, user?.role, user?.isVerified]);

// ======================================   
// LOAD VOLUNTEER AND TRANSPORT ASSIGNMENTS
// ======================================

useEffect(() => {
  fetchVolunteerAssignments();
  fetchMyTransportAssignments();
}, [
  fetchVolunteerAssignments,
  fetchMyTransportAssignments
]);


// ======================================
// FETCH ADMIN VERIFICATION DATA
// ======================================

const fetchAdminData = useCallback(async () => {
  if (!authReady || user?.role !== 'admin' || !token) return;

  setAdminLoading(true);
  setError('');

  try {
    const headers = {
      Authorization: `Bearer ${token}`
    };

    const [pendingResponse, historyResponse] = await Promise.all([
      fetch(
        `${API_ORIGIN}/api/admin/verifications/pending`,
        { headers }
      ),
      fetch(
        `${API_ORIGIN}/api/admin/verifications/history`,
        { headers }
      )
    ]);

    const pendingData = await pendingResponse.json();
    const historyData = await historyResponse.json();

    if (!pendingResponse.ok) {
      throw new Error(
        pendingData.message || 'Unable to load pending applications.'
      );
    }

    if (!historyResponse.ok) {
      throw new Error(
        historyData.message || 'Unable to load verification history.'
      );
    }

    setAdminApplications(pendingData.applications || []);
    setAdminHistory(historyData.applications || []);

  } catch (err) {
    setError(
      err.message || 'Unable to load administrator information.'
    );
  } finally {
    setAdminLoading(false);
  }
}, [authReady, token, user?.role]);

useEffect(() => {
  if (authReady && user?.role === 'admin') {
    fetchAdminData();
  }
}, [authReady, user?.role, fetchAdminData]);

// ======================================
// REVIEW VERIFICATION APPLICATION
// ======================================

const handleVerificationReview = async (userId, status) => {
  if (!token || user?.role !== 'admin') return;

  const action = status === 'approved' ? 'approve' : 'reject';

  const confirmed = window.confirm(
    `Are you sure you want to ${action} this account?`
  );

  if (!confirmed) return;

  setAdminActionId(userId);
  setError('');
  setSuccess('');

  try {
    const response = await fetch(
      `${API_ORIGIN}/api/admin/verifications/${userId}`,
      {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          status,
          notes: reviewNotes[userId] || ''
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data.message || 'Unable to review this application.'
      );
    }

    setSuccess(data.message || 'Application reviewed successfully.');

    setReviewNotes(previous => {
      const updated = { ...previous };
      delete updated[userId];
      return updated;
    });

    await fetchAdminData();

  } catch (err) {
    setError(
      err.message || 'Something went wrong while reviewing the application.'
    );
  } finally {
    setAdminActionId('');
  }
};

// ======================================
// VOLUNTEER: ACCEPT AN ASSIGNMENT
// ======================================

const handleAcceptVolunteerAssignment = async (assignmentId) => {
  if (!token || user?.role !== 'volunteer') return;

  setVolunteerActionId(assignmentId);
  setError('');
  setSuccess('');

  try {
    const response = await fetch(
      `${API_ORIGIN}/api/volunteer-assignments/${assignmentId}/accept`,
      {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Unable to accept this assignment.');
    }

    setSuccess(data.message || 'Assignment accepted successfully.');

    await fetchVolunteerAssignments();

  } catch (err) {
    setError(err.message || 'Unable to accept this assignment.');
  } finally {
    setVolunteerActionId('');
  }
};


// ======================================
// VOLUNTEER: UPDATE ASSIGNMENT PROGRESS
// ======================================

const handleUpdateVolunteerAssignment = async (assignmentId, status) => {
  if (!token || user?.role !== 'volunteer') return;

  const confirmationMessages = {
    picked_up: 'Confirm that you have picked up the food?',
    in_transit: 'Confirm that the food is now in transit?',
    delivered: 'Confirm that the food has been delivered to the recipient?'
  };

  if (!window.confirm(confirmationMessages[status])) return;

  setVolunteerActionId(assignmentId);
  setError('');
  setSuccess('');

  try {
    const response = await fetch(
      `${API_ORIGIN}/api/volunteer-assignments/${assignmentId}/status`,
      {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ status })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Unable to update assignment progress.');
    }

    setSuccess(data.message || 'Assignment progress updated successfully.');

    await fetchVolunteerAssignments();

  } catch (err) {
    setError(err.message || 'Unable to update assignment progress.');
  } finally {
    setVolunteerActionId('');
  }
};
  // ======================================
  // HANDLE FORM CHANGES
  // ======================================

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData(previous => ({
      ...previous,
      [name]: value
    }));
  };

  // ======================================
  // SUBMIT A NEW DONATION
  // ======================================

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError('');
    setSuccess('');

    if (!token || !user) {
      setError('Please sign in before creating a donation.');
      return;
    }

    if (user.role !== 'donor') {
      setError('Only donor accounts can create donations.');
      return;
    }

    if (!user.isVerified) {
      setError(
        'Your donor account must be verified before you can list food.'
      );
      return;
    }

    const numericQuantity = Number(formData.quantity);

    if (
      !Number.isFinite(numericQuantity) ||
      numericQuantity < 0.1
    ) {
      setError('Enter a valid quantity of at least 0.1.');
      return;
    }

    const deadline = new Date(formData.collectionDeadline);

    if (
      !formData.collectionDeadline ||
      Number.isNaN(deadline.getTime()) ||
      deadline <= new Date()
    ) {
      setError('Please select a future collection deadline.');
      return;
    }

    const donationPayload = {
      title: formData.title.trim(),
      category: formData.category,
      quantity: numericQuantity,
      quantityUnit: formData.quantityUnit,
      pickupAddress: formData.pickupAddress.trim(),
      collectionDeadline: deadline.toISOString(),
      description: formData.description.trim(),
      allergens: formData.allergens
        .split(',')
        .map(item => item.trim())
        .filter(Boolean),
      storageConditions: formData.storageConditions.trim(),
      foodSafetyNotes: formData.foodSafetyNotes.trim()
    };

    setSubmitting(true);

    try {
      const response = await fetch(
        `${API_ORIGIN}/api/donations`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify(donationPayload)
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || 'Unable to create donation.'
        );
      }

      setSuccess(
        data.message || 'Your donation was created successfully.'
      );

      setFormData(initialFormData);
      setShowForm(false);

      await fetchDonations();

    } catch (err) {
      setError(
        err.message || 'Something went wrong while submitting your donation.'
      );
    } finally {
      setSubmitting(false);
    }
  };

// ======================================
// RECIPIENT: REQUEST A DONATION
// ======================================

const handleDonationRequest = async (donationId) => {
  if (!token || user?.role !== 'recipient') return;

  if (!verified) {
    setError('Your recipient account must be verified before requesting food.');
    return;
  }

  setRequestActionId(donationId);
  setError('');
  setSuccess('');

  try {
    const response = await fetch(
      `${API_ORIGIN}/api/donation-requests`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          donationId,
          message: requestMessage[donationId] || ''
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Unable to submit your request.');
    }

    setSuccess(data.message || 'Your donation request has been submitted.');

    setRequestMessage(previous => ({
      ...previous,
      [donationId]: ''
    }));

    await Promise.all([
      fetchDonationRequests(),
      fetchDonations()
    ]);

  } catch (err) {
    setError(err.message || 'Unable to submit your request.');
  } finally {
    setRequestActionId('');
  }
};


// ======================================
// DONOR: APPROVE OR REJECT REQUEST
// ======================================

const handleDonationRequestReview = async (requestId, decision) => {
  if (!token || user?.role !== 'donor') return;

  const action = decision === 'approved' ? 'approve' : 'reject';

  if (!window.confirm(`Are you sure you want to ${action} this request?`)) {
    return;
  }

  setRequestActionId(requestId);
  setError('');
  setSuccess('');

  try {
    const response = await fetch(
      `${API_ORIGIN}/api/donation-requests/${requestId}/review`,
      {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ decision })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Unable to review this request.');
    }

    setSuccess(data.message || `Request ${decision} successfully.`);

    await Promise.all([
      fetchDonationRequests(),
      fetchDonations()
    ]);

  } catch (err) {
    setError(err.message || 'Unable to review this request.');
  } finally {
    setRequestActionId('');
  }
};


// ======================================
// RECIPIENT: CANCEL PENDING REQUEST
// ======================================

const handleCancelDonationRequest = async (requestId) => {
  if (!token || user?.role !== 'recipient') return;

  if (!window.confirm('Are you sure you want to cancel this request?')) {
    return;
  }

  setRequestActionId(requestId);
  setError('');
  setSuccess('');

  try {
    const response = await fetch(
      `${API_ORIGIN}/api/donation-requests/${requestId}/cancel`,
      {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Unable to cancel this request.');
    }

    setSuccess(data.message || 'Your request has been cancelled.');

    await fetchDonationRequests();

  } catch (err) {
    setError(err.message || 'Unable to cancel this request.');
  } finally {
    setRequestActionId('');
  }
};
// ======================================
// CONFIRM FOOD COLLECTION
// ======================================

const handleConfirmDonationCollection = async (donationId) => {
  if (!token || !['donor', 'recipient'].includes(user?.role)) return;

  const confirmationMessage = user.role === 'donor'
    ? 'Confirm that this food donation has been handed over to the recipient?'
    : 'Confirm that you have collected this food donation?';

  if (!window.confirm(confirmationMessage)) return;

  setRequestActionId(donationId);
  setError('');
  setSuccess('');

  try {
    const response = await fetch(
      `${API_ORIGIN}/api/donations/${donationId}/confirm-collection`,
      {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Unable to confirm collection.');
    }

    setSuccess(data.message || 'Your confirmation has been recorded.');

    await Promise.all([
      fetchDonations(),
      fetchDonationRequests()
    ]);

  } catch (err) {
    setError(err.message || 'Unable to confirm collection.');
  } finally {
    setRequestActionId('');
  }
};


// ======================================
// DONOR / RECIPIENT: REQUEST VOLUNTEER TRANSPORT
// ======================================

const handleRequestVolunteerTransport = async (donationId) => {
  if (!token || !['donor', 'recipient'].includes(user?.role)) return;

  if (!verified) {
    setError('Your account must be verified before requesting transport.');
    return;
  }

  if (!window.confirm(
    'Would you like to request volunteer transport for this donation?'
  )) return;

  setTransportActionId(donationId);
  setError('');
  setSuccess('');

  try {
    const response = await fetch(
      `${API_ORIGIN}/api/volunteer-assignments`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ donationId })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data.message || 'Unable to request volunteer transport.'
      );
    }

    setSuccess(
      data.message || 'Volunteer transport requested successfully.'
    );
    await fetchMyTransportAssignments();

  } catch (err) {
    setError(
      err.message || 'Unable to request volunteer transport.'
    );
  } finally {
    setTransportActionId('');
  }
};

  // ======================================
  // USER INFORMATION
  // ======================================

  const role = user?.role || 'guest';

  const roleData = roleInformation[role];

  const RoleIcon = roleData?.icon || HeartHandshake;

  const firstName = user?.name
    ? user.name.trim().split(/\s+/)[0]
    : 'there';

  const isDonor = role === 'donor';
  const isRecipient = role === 'recipient';
  const isVolunteer = role === 'volunteer';
  const isAdmin = role === 'admin';
  const isGuest = role === 'guest';

  const verified = user?.isVerified === true;

  // ======================================
  // RENDER DASHBOARD
  // ======================================

  return (
    <main className="dashboard-page">

      {/* ======================================
          PERSONAL WELCOME HEADER
      ====================================== */}

      <section className="dashboard-header">
        <div>
          <span className="section-kicker">
            FOODLINK WORKSPACE
          </span>

          <h1>
            Welcome{user?.name ? `, ${firstName}` : ' to FoodLink'}!
          </h1>

          <p>
            {roleData?.description ||
              'Join our community and help make food redistribution possible.'}
          </p>
        </div>

        {isDonor && verified && (
          <button
            className="button button-orange"
            type="button"
            onClick={() => {
              setError('');
              setSuccess('');
              setShowForm(true);
            }}
          >
            <Plus size={18} />
            Add donation
          </button>
        )}
      </section>

      {/* ======================================
          ACCOUNT INFORMATION
      ====================================== */}

      {user && (
        <section className="panel dashboard-profile">
          <div className="dashboard-profile-icon">
            <RoleIcon size={25} />
          </div>

          <div className="dashboard-profile-info">
            <span className="stat-label">YOUR ACCOUNT</span>

            <h2>{roleData?.label || 'FoodLink Member'}</h2>

            <p>
              {user.organisationName || user.email}
            </p>
          </div>

          <div className="dashboard-account-status">
            {verified ? (
              <span className="status status-available">
                <CheckCircle2 size={14} />
                Verified account
              </span>
            ) : (
              <span className="status status-requested">
                Pending verification
              </span>
            )}
          </div>
        </section>
      )}

      {/* ======================================
          GUEST VIEW
      ====================================== */}

      {isGuest && (
        <section className="panel dashboard-welcome-panel">
          <div className="dashboard-feature-icon">
            <HeartHandshake size={30} />
          </div>

          <div>
            <h2>Your FoodLink journey starts here.</h2>

            <p>
              Sign in to access your personal workspace, or create
              an account to join our food redistribution community.
            </p>

            <div className="dashboard-actions">
              <Link to="/login" className="button button-orange">
                Sign in
                <ArrowRight size={17} />
              </Link>

              <Link to="/register" className="button button-outline">
                Create account
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* ======================================
          DONOR VERIFICATION NOTICE
      ====================================== */}

      {isDonor && !verified && (
        <section className="auth-message auth-error">
          <ShieldCheck size={20} />

          <div>
            <strong>Your donor account is awaiting verification.</strong>

            <p>
              You can view your existing donation records, but you
              cannot publish new donations until your account has
              been verified by FoodLink administration.
            </p>
          </div>
        </section>
      )}

      {/* ======================================
          ERROR AND SUCCESS MESSAGES
      ====================================== */}

      {error && (
        <div className="auth-message auth-error" role="alert">
          <AlertCircle size={18} />
          {' '}{error}
        </div>
      )}

      {success && (
        <div className="auth-message auth-success" role="status">
          <CheckCircle2 size={18} />
          {' '}{success}
        </div>
      )}

      {/* ======================================
          DONOR DASHBOARD
      ====================================== */}

      {isDonor && (
        <>
          <section className="dashboard-section-heading">
            <div>
              <span className="section-kicker">
                DONOR OVERVIEW
              </span>

              <h2>Your donation activity</h2>

              <p>
                Keep track of the food you have contributed to the community.
              </p>
            </div>

            <button
              className="text-button"
              type="button"
              onClick={fetchDonations}
              disabled={loading}
            >
              <RefreshCw size={16} />
              Refresh
            </button>
          </section>

          <div className="stat-grid">

            <article className="stat-card">
              <span className="stat-icon">
                <PackageCheck />
              </span>

              <span className="stat-label">
                Total donations
              </span>

              <strong>
                {loading ? '...' : donations.length}
              </strong>

              <small>Your recorded food listings</small>
            </article>

            <article className="stat-card">
              <span className="stat-icon">
                <Leaf />
              </span>

              <span className="stat-label">
                Available
              </span>

              <strong>
                {loading ? '...' : getStatusCount(donations, 'available')}
              </strong>

              <small>Awaiting collection</small>
            </article>

            <article className="stat-card">
              <span className="stat-icon">
                <Clock3 />
              </span>

              <span className="stat-label">
                Reserved
              </span>

              <strong>
                {loading ? '...' : getStatusCount(donations, 'reserved')}
              </strong>

              <small>Reserved donations</small>
            </article>

            <article className="stat-card">
              <span className="stat-icon">
                <CheckCircle2 />
              </span>

              <span className="stat-label">
                Collected
              </span>

              <strong>
                {loading ? '...' : getStatusCount(donations, 'collected')}
              </strong>

              <small>Successfully collected</small>
            </article>

          </div>

          {/* DONOR'S OWN DONATIONS */}

          <section className="panel">
            <div className="panel-heading">
              <div>
                <h2>Your food donations</h2>

                <p>
                  Manage and monitor your own food listings.
                </p>
              </div>

              {verified && (
                <button
                  className="button button-orange"
                  type="button"
                  onClick={() => {
                    setError('');
                    setSuccess('');
                    setShowForm(true);
                  }}
                >
                  <Plus size={17} />
                  Add donation
                </button>
              )}
            </div>

            {loading ? (
              <p>Loading your donations...</p>
            ) : donations.length === 0 ? (
              <div className="empty-state">
                <PackageCheck size={38} />

                <h3>You haven't listed any food yet.</h3>

                <p>
                  Your donations will appear here once you publish
                  your first food listing.
                </p>

                {verified && (
                  <button
                    className="button button-orange"
                    type="button"
                    onClick={() => setShowForm(true)}
                  >
                    <Plus size={17} />
                    Create your first donation
                  </button>
                )}
              </div>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Food item</th>
                      <th>Quantity</th>
                      <th>Pickup address</th>
                      <th>Status</th>
                      <th>Deadline</th>
                      <th>Action</th>
                    </tr>
                  </thead>

                  <tbody>
                    {donations.map(donation => (
                      <tr key={donation._id}>
                        <td>
                          <strong>{donation.title}</strong>
                        </td>

                        <td>
                          {donation.quantity} {donation.quantityUnit}
                        </td>

                        <td>
                          <MapPin size={14} />
                          {' '}{donation.pickupAddress}
                        </td>

                        <td>
                          <span className={`status status-${donation.status}`}>
                            {formatStatus(donation.status)}
                          </span>
                        </td>

                        <td>
                          <Clock3 size={14} />
                          {' '}{formatDate(donation.collectionDeadline)}
                        </td>
<td>
  {donation.status === 'reserved' ? (
    <div className="dashboard-action-group">

      {donation.donorConfirmedAt ? (
        <span className="status status-reserved">
          Handover confirmed
        </span>
      ) : (
        <button
          className="button button-orange"
          type="button"
          disabled={requestActionId === donation._id}
          onClick={() => handleConfirmDonationCollection(donation._id)}
        >
          {requestActionId === donation._id
            ? 'Confirming...'
            : 'Confirm handover'}
        </button>
      )}

      {(() => {
        const assignment = myTransportAssignments.find(
          item => item.donation?._id === donation._id
        );

        return assignment ? (
          <span className="status status-reserved">
            Transport: {assignment.status.replace('_', ' ')}
          </span>
        ) : (
          <button
            className="button button-secondary"
            type="button"
            disabled={transportActionId === donation._id}
            onClick={() => handleRequestVolunteerTransport(donation._id)}
          >
            {transportActionId === donation._id
              ? 'Requesting...'
              : 'Request volunteer transport'}
          </button>
        );
      })()}

    </div>
  ) : donation.status === 'collected' ? (
    <span className="status status-collected">
      Completed
    </span>
  ) : (
    '—'
  )}
</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
        
            )}
          </section>

          {/* INCOMING DONATION REQUESTS */}

          <section className="panel">
            <div className="panel-heading">
              <div>
                <h2>Incoming donation requests</h2>
                <p>
                  Review requests from organisations interested in your food donations.
                </p>
              </div>
            </div>

            {requestLoading ? (
              <p>Loading incoming requests...</p>
            ) : donationRequests.length === 0 ? (
              <div className="empty-state">
                <HeartHandshake size={36} />
                <h3>No incoming requests yet.</h3>
                <p>Requests from food recipients will appear here.</p>
              </div>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Food item</th>
                      <th>Recipient</th>
                      <th>Message</th>
                      <th>Date requested</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>

                  <tbody>
                    {donationRequests.map(request => (
                      <tr key={request._id}>
                        <td>
                          <strong>{request.donation?.title || 'Food listing'}</strong>
                        </td>

                        <td>
                          {request.recipient?.organisationName ||
                            request.recipient?.name ||
                            'Food recipient'}
                        </td>

                        <td>{request.message || 'No message provided'}</td>

                        <td>{formatDate(request.createdAt)}</td>

                        <td>
                          <span className={`status status-${request.status}`}>
                            {formatStatus(request.status)}
                          </span>
                        </td>

                        <td>
                          {request.status === 'pending' && (
                            <div className="dashboard-actions">
                              <button
                                className="button button-orange"
                                type="button"
                                disabled={requestActionId === request._id}
                                onClick={() =>
                                  handleDonationRequestReview(request._id, 'approved')
                                }
                              >
                                {requestActionId === request._id ? 'Processing...' : 'Approve'}
                              </button>

                              <button
                                className="button button-outline"
                                type="button"
                                disabled={requestActionId === request._id}
                                onClick={() =>
                                  handleDonationRequestReview(request._id, 'rejected')
                                }
                              >
                                Reject
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}


      {/* ======================================
          RECIPIENT DASHBOARD
      ====================================== */}

      {isRecipient && (
        <>
          <section className="dashboard-section-heading">
            <div>
              <span className="section-kicker">
                RECIPIENT WORKSPACE
              </span>

              <h2>Discover available food</h2>

              <p>
                Explore food donations currently listed by verified donors.
              </p>
            </div>

            <button
              className="text-button"
              type="button"
              onClick={fetchDonations}
              disabled={loading}
            >
              <RefreshCw size={16} />
              Refresh
            </button>
          </section>

          <div className="stat-grid">
            <article className="stat-card">
              <span className="stat-icon">
                <PackageCheck />
              </span>

              <span className="stat-label">
                Available food listings
              </span>

              <strong>
                {loading ? '...' : donations.length}
              </strong>

              <small>Currently listed donations</small>
            </article>

            <article className="stat-card">
              <span className="stat-icon">
                <HeartHandshake />
              </span>

              <span className="stat-label">
                Your organisation
              </span>
<strong className="dashboard-stat-text">
  {user?.organisationName || 'Individual'}
</strong>

              <small>Account information</small>
            </article>
          </div>

          <section className="panel">
            <div className="panel-heading">
              <div>
               <h2>Available food donations</h2> 

                <p>
                  Review the available listings and their collection details.
                </p>
              </div>
            </div>

            {loading ? (
              <p>Loading available food...</p>
            ) : donations.length === 0 ? (
              <div className="empty-state">
                <PackageCheck size={38} />

                <h3>No food listings available right now.</h3>

                <p>
                  Check again later as donors continue adding surplus food.
                </p>
              </div>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Food item</th>
                      <th>Donor</th>
                      <th>Quantity</th>
                      <th>Pickup location</th>
                    <th>Collection deadline</th>
<th>Action</th>
</tr>
</thead>

<tbody>
  {donations.map(donation => {
    const existingRequest = donationRequests.find(
      request => request.donation?._id === donation._id
    );

    return (
      <tr key={donation._id}>
        <td>
          <strong>{donation.title}</strong>
        </td>

        <td>
          {donation.donor?.organisationName ||
            donation.donor?.name ||
            'FoodLink donor'}
        </td>

        <td>
          {donation.quantity} {donation.quantityUnit}
        </td>

        <td>
          <MapPin size={14} />
          {' '}{donation.pickupAddress}
        </td>

        <td>
          <CalendarDays size={14} />
          {' '}{formatDate(donation.collectionDeadline)}
        </td>

        <td>
          {existingRequest ? (
            <span className={`status status-${existingRequest.status}`}>
              {formatStatus(existingRequest.status)}
            </span>
          ) : (
            <button
              className="button button-orange"
              type="button"
              disabled={!verified || requestActionId === donation._id}
              onClick={() => handleDonationRequest(donation._id)}
            >
              {requestActionId === donation._id
                ? 'Submitting...'
                : 'Request food'}
            </button>
          )}
        </td>
      </tr>
    );
  })}
</tbody>
</table>
</div>
)}
</section>

<section className="dashboard-info-panel">
  <HeartHandshake size={24} />

  <div>
    <h3>Good food can make a difference.</h3>

    <p>
      Found food your organisation needs? Submit a request and
      the donor will review it. You can track the decision in
      your donation request history below.
    </p>
  </div>
</section>

<section className="dashboard-panel">
  <div className="section-heading">
    <div>
      <h2>Your donation requests</h2>
      <p>Track the status of food requests submitted by your organisation.</p>
    </div>
  </div>

  {requestLoading ? (
    <p>Loading your requests...</p>
  ) : donationRequests.length === 0 ? (
    <div className="empty-state">
      <HeartHandshake size={36} />
      <h3>No donation requests yet.</h3>
      <p>Your requests will appear here when you request available food.</p>
    </div>
  ) : (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Food item</th>
            <th>Donor</th>
            <th>Date requested</th>
            <th>Status</th>
            <th>Action</th>
          </tr>
        </thead>

        <tbody>
          {donationRequests.map(request => (
            <tr key={request._id}>
              <td>
                <strong>{request.donation?.title || 'Food listing'}</strong>
              </td>

              <td>
                {request.donor?.organisationName ||
                  request.donor?.name ||
                  'FoodLink donor'}
              </td>

              <td>{formatDate(request.createdAt)}</td>

              <td>
                <span className={`status status-${request.status}`}>
                  {formatStatus(request.status)}
                </span>
              </td>
<td>
  {request.status === 'pending' && (
    <button
      className="button button-secondary"
      type="button"
      disabled={requestActionId === request._id}
      onClick={() => handleCancelDonationRequest(request._id)}
    >
      Cancel request
    </button>
  )}

  {request.status === 'approved' &&
    request.donation?.status === 'reserved' && (
      <div className="dashboard-action-group">

        {request.donation?.recipientConfirmedAt ? (
          <span className="status status-reserved">
            Collection confirmed
          </span>
        ) : (
          <button
            className="button button-orange"
            type="button"
            disabled={requestActionId === request.donation?._id}
            onClick={() =>
              handleConfirmDonationCollection(request.donation._id)
            }
          >
            {requestActionId === request.donation?._id
              ? 'Confirming...'
              : 'Confirm collection'}
          </button>
        )}

        {(() => {
          const assignment = myTransportAssignments.find(
            item => item.donation?._id === request.donation?._id
          );

          return assignment ? (
            <span className="status status-reserved">
              Transport: {assignment.status.replace('_', ' ')}
            </span>
          ) : (
            <button
              className="button button-secondary"
              type="button"
              disabled={transportActionId === request.donation?._id}
              onClick={() =>
                handleRequestVolunteerTransport(request.donation._id)
              }
            >
              {transportActionId === request.donation?._id
                ? 'Requesting...'
                : 'Request volunteer transport'}
            </button>
          );
        })()}

      </div>
    )}

  {request.donation?.status === 'collected' && (
    <span className="status status-collected">
      Completed
    </span>
  )}
</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )}
</section>
        </>
      )}

      {/* ======================================
          VOLUNTEER DASHBOARD
      ====================================== */}

      
{isVolunteer && (
  <>
    <section className="dashboard-section-heading">
      <div>
        <span className="section-kicker">
          VOLUNTEER WORKSPACE
        </span>

        <h2>Make a difference through action.</h2>

        <p>
          Help coordinate the movement of surplus food to communities.
        </p>
      </div>
    </section>

    <div className="dashboard-role-grid">

      <article className="dashboard-role-card">
        <span className="dashboard-role-icon">
          <Truck size={26} />
        </span>

        <h3>Food collection</h3>

        <p>
          Collect surplus food from participating donors and
          support timely redistribution.
        </p>
      </article>

      <article className="dashboard-role-card">
        <span className="dashboard-role-icon">
          <Users size={26} />
        </span>

        <h3>Community support</h3>

        <p>
          Help recipient organisations receive food donations
          safely and on time.
        </p>
      </article>

      <article className="dashboard-role-card">
        <span className="dashboard-role-icon">
          <Leaf size={26} />
        </span>

        <h3>Environmental impact</h3>

        <p>
          Help reduce edible food waste through responsible
          food redistribution.
        </p>
      </article>

    </div>

    {/* AVAILABLE TRANSPORT ASSIGNMENTS */}
    <section className="panel">

      <div className="panel-heading">
        <div>
          <h2>Available transport assignments</h2>

          <p>
            Review open food collection and delivery tasks.
          </p>
        </div>

        <span className="dashboard-count">
          {availableVolunteerAssignments.length} available
        </span>
      </div>

      {volunteerLoading ? (
        <div className="empty-state">
          <RefreshCw size={30} className="profile-spinner" />
          <p>Loading available assignments...</p>
        </div>
      ) : availableVolunteerAssignments.length === 0 ? (
        <div className="empty-state">
          <Truck size={38} />

          <h3>No open assignments right now.</h3>

          <p>
            New transport requests from donors and recipient
            organisations will appear here.
          </p>
        </div>
      ) : (
        <div className="dashboard-role-grid">

          {availableVolunteerAssignments.map((assignment) => (
            <article
              className="dashboard-role-card"
              key={assignment._id}
            >
              <span className="dashboard-role-icon">
                <Truck size={25} />
              </span>

              <h3>
                {assignment.donation?.title || 'Food donation'}
              </h3>

              <p>
                <strong>Quantity:</strong>{' '}
                {assignment.donation?.quantity}{' '}
                {assignment.donation?.quantityUnit}
              </p>

              <p>
                <strong>Donor:</strong>{' '}
                {assignment.donor?.organisationName ||
                  assignment.donor?.name ||
                  'Donor organisation'}
              </p>

              <p>
                <strong>Recipient:</strong>{' '}
                {assignment.recipient?.organisationName ||
                  assignment.recipient?.name ||
                  'Recipient organisation'}
              </p>

              <p>
                <strong>Collection deadline:</strong>{' '}
                {assignment.donation?.collectionDeadline
                  ? new Date(
                      assignment.donation.collectionDeadline
                    ).toLocaleString('en-KE')
                  : 'Not available'}
              </p>

              <p>
                <strong>Pickup location:</strong> Shared after acceptance.
              </p>

              <button
                type="button"
                className="profile-save-button"
                disabled={volunteerActionId === assignment._id}
                onClick={() =>
                  handleAcceptVolunteerAssignment(assignment._id)
                }
              >
                {volunteerActionId === assignment._id
                  ? 'Accepting...'
                  : 'Accept assignment'}
              </button>
            </article>
          ))}

        </div>
      )}

    </section>

    {/* MY TRANSPORT ASSIGNMENTS */}
    <section className="panel">

      <div className="panel-heading">
      <div>
        <h2>My transport assignments</h2>
        <p>
          Track your active collections and completed deliveries.
        </p>
      </div>

      <span className="dashboard-count">
        {myVolunteerAssignments.length} assigned
      </span>
    </div>

    {volunteerLoading ? (
      <div className="empty-state">
        <p>Loading your assignments...</p>
      </div>
    ) : (
      <>
        {/* ACTIVE TRANSPORT ASSIGNMENTS */}
        <div className="volunteer-assignment-group">

          <div className="dashboard-section-heading">
            <div>
              <h3>Active transport assignments</h3>

              <p>
                Manage your ongoing food collections and deliveries.
              </p>
            </div>

            <span className="dashboard-count">
              {
                myVolunteerAssignments.filter(
                  assignment => assignment.status !== 'delivered'
                ).length
              } active
            </span>
          </div>

          {myVolunteerAssignments.filter(
            assignment => assignment.status !== 'delivered'
          ).length === 0 ? (
            <div className="empty-state">
              <Truck size={38} />

              <h3>No active assignments.</h3>

              <p>
                New transport assignments will appear here when
                you accept them.
              </p>
            </div>
          ) : (
            <div className="dashboard-role-grid">

              {myVolunteerAssignments
                .filter(assignment => assignment.status !== 'delivered')
                .map((assignment) => {

                  const nextSteps = {
                    accepted: {
                      status: 'picked_up',
                      label: 'Confirm food picked up'
                    },
                    picked_up: {
                      status: 'in_transit',
                      label: 'Confirm food in transit'
                    },
                    in_transit: {
                      status: 'delivered',
                      label: 'Confirm delivery'
                    }
                  };

                  const nextStep = nextSteps[assignment.status];

                  const pickupAddress =
                    assignment.donation?.pickupAddress || '';

                  const deliveryAddress =
                    assignment.recipient?.organisationAddress || '';

                  const pickupMapsUrl = pickupAddress
                    ? `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
                        pickupAddress
                      )}&travelmode=driving`
                    : '';

                  const deliveryMapsUrl =
                    pickupAddress && deliveryAddress
                      ? `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(
                          pickupAddress
                        )}&destination=${encodeURIComponent(
                          deliveryAddress
                        )}&travelmode=driving`
                      : '';

                  return (
                    <article
                      className="dashboard-role-card"
                      key={assignment._id}
                    >
                      <span className="dashboard-role-icon">
                        <Truck size={25} />
                      </span>

                      <h3>
                        {assignment.donation?.title || 'Food donation'}
                      </h3>

                      <p>
                        <strong>Status:</strong>{' '}
                        {assignment.status.replaceAll('_', ' ')}
                      </p>

                      <p>
                        <strong>Donor:</strong>{' '}
                        {assignment.donor?.organisationName ||
                          assignment.donor?.name ||
                          'Not available'}
                      </p>

                      <p>
                        <strong>Recipient:</strong>{' '}
                        {assignment.recipient?.organisationName ||
                          assignment.recipient?.name ||
                          'Not available'}
                      </p>

                      {/* PICKUP ADDRESS */}
                      <div>
                        <p>
                          <strong>Pickup address:</strong>
                        </p>

                        <p>{pickupAddress || 'Not available'}</p>

                        {pickupMapsUrl && (
                          <a
                            href={pickupMapsUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="map-navigation-link map-pickup-link"
                          >
                            <MapPin size={16} />
                            Navigate to pickup
                          </a>
                        )}
                      </div>

                      {/* DELIVERY ADDRESS */}
                      <div>
                        <p>
                          <strong>Delivery address:</strong>
                        </p>

                        <p>{deliveryAddress || 'Not available'}</p>

                        {deliveryMapsUrl && (
                          <a
                            href={deliveryMapsUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="map-navigation-link map-delivery-link"
                          >
                            <MapPin size={16} />
                            Navigate to recipient
                          </a>
                        )}
                      </div>

                      {/* INTERACTIVE MAP */}
                      {(pickupAddress || deliveryAddress) && (
                        <div className="assignment-map-section">
                          <h4>Transport route preview</h4>

                          <MapPreview
                            pickupAddress={pickupAddress}
                            deliveryAddress={deliveryAddress}
                          />
                        </div>
                      )}

                      {/* DELIVERY PROGRESS */}
                      {nextStep ? (
                        <button
                          type="button"
                          className="profile-save-button"
                          disabled={volunteerActionId === assignment._id}
                          onClick={() =>
                            handleUpdateVolunteerAssignment(
                              assignment._id,
                              nextStep.status
                            )
                          }
                        >
                          {volunteerActionId === assignment._id
                            ? 'Updating...'
                            : nextStep.label}
                        </button>
                      ) : (
                        <p>
                          <strong>Assignment status requires review.</strong>
                        </p>
                      )}
                    </article>
                  );
                })}

            </div>
          )}
        </div>

        {/* COMPLETED DELIVERY HISTORY */}
        <div className="volunteer-assignment-group">

          <div className="dashboard-section-heading">
            <div>
              <h3>Completed delivery history</h3>

              <p>
                Review food deliveries you have successfully completed.
              </p>
            </div>

            <span className="dashboard-count">
              {
                myVolunteerAssignments.filter(
                  assignment => assignment.status === 'delivered'
                ).length
              } completed
            </span>
          </div>

          {myVolunteerAssignments.filter(
            assignment => assignment.status === 'delivered'
          ).length === 0 ? (
            <div className="empty-state">
              <PackageCheck size={38} />

              <h3>No completed deliveries yet.</h3>

              <p>
                Your successfully delivered food assignments
                will appear here.
              </p>
            </div>
          ) : (
            <div className="dashboard-role-grid">

              {myVolunteerAssignments
                .filter(assignment => assignment.status === 'delivered')
                .map((assignment) => (

                  <article
                    className="dashboard-role-card"
                    key={assignment._id}
                  >
                    <span className="dashboard-role-icon">
                      <PackageCheck size={25} />
                    </span>

                    <h3>
                      {assignment.donation?.title || 'Food donation'}
                    </h3>

                    <p>
                      <strong>Status:</strong>{' '}
                      Delivered
                    </p>
                    <p>
  <strong>Completed on:</strong>{' '}
  {assignment.deliveredAt
    ? new Date(assignment.deliveredAt).toLocaleString(
        'en-KE',
        {
          timeZone: 'Africa/Nairobi',
          dateStyle: 'medium',
          timeStyle: 'short'
        }
      )
    : 'Completion time unavailable'}
</p>

                    <p>
                      <strong>Donor:</strong>{' '}
                      {assignment.donor?.organisationName ||
                        assignment.donor?.name ||
                        'Not available'}
                    </p>

                    <p>
                      <strong>Recipient:</strong>{' '}
                      {assignment.recipient?.organisationName ||
                        assignment.recipient?.name ||
                        'Not available'}
                    </p>

                    <p>
                      <strong>Pickup address:</strong>
                    </p>

                    <p>
                      {assignment.donation?.pickupAddress ||
                        'Not available'}
                    </p>

                    <p>
                      <strong>Delivery address:</strong>
                    </p>

                    <p>
                      {assignment.recipient?.organisationAddress ||
                        'Not available'}
                    </p>

                    <p>
                      <strong>Delivery completed successfully.</strong>
                    </p>

                  </article>

                ))}

            </div>
          )}
        </div>
      </>
    )}

    </section>
  </>
)}



{/* ======================================
    ADMIN DASHBOARD
====================================== */}

{isAdmin && (
  <>
    <section className="dashboard-section-heading">
      <div>
        <span className="section-kicker">
          ADMINISTRATION
        </span>

        <h2>Verification management</h2>

        <p>
          Review donor and recipient applications and manage
          trusted participation on FoodLink.
        </p>
      </div>

      <button
        className="text-button"
        type="button"
        onClick={fetchAdminData}
        disabled={adminLoading}
      >
        <RefreshCw size={16} />
        {adminLoading ? 'Refreshing...' : 'Refresh'}
      </button>
    </section>

    {/* ADMIN STATISTICS */}

    <div className="stat-grid">
      <article className="stat-card">
        <span className="stat-icon">
          <Clock3 />
        </span>

        <span className="stat-label">
          Pending applications
        </span>

        <strong>
          {adminLoading ? '...' : adminApplications.length}
        </strong>

        <small>Awaiting your review</small>
      </article>

      <article className="stat-card">
        <span className="stat-icon">
          <ShieldCheck />
        </span>

        <span className="stat-label">
          Approved accounts
        </span>

        <strong>
          {adminLoading
            ? '...'
            : adminHistory.filter(
                item => item.verificationStatus === 'approved'
              ).length}
        </strong>

        <small>Approved applications in history</small>
      </article>

      <article className="stat-card">
        <span className="stat-icon">
          <Users />
        </span>

        <span className="stat-label">
          Rejected applications
        </span>

        <strong>
          {adminLoading
            ? '...'
            : adminHistory.filter(
                item => item.verificationStatus === 'rejected'
              ).length}
        </strong>

        <small>Applications not approved</small>
      </article>
    </div>

    {/* PENDING APPLICATIONS */}

    <section className="panel">
      <div className="panel-heading">
        <div>
          <h2>Pending verification applications</h2>

          <p>
            Review the details before approving an organisation.
          </p>
        </div>

        <span className="status status-requested">
          {adminApplications.length} pending
        </span>
      </div>

      {adminLoading ? (
        <div className="empty-state">
          <RefreshCw size={30} />
          <h3>Loading applications...</h3>
        </div>
      ) : adminApplications.length === 0 ? (
        <div className="empty-state">
          <CheckCircle2 size={38} />

          <h3>No pending applications.</h3>

          <p>
            All currently retrieved applications have been reviewed.
            New applications will appear here.
          </p>
        </div>
      ) : (
        <div className="admin-application-list">
          {adminApplications.map(application => (
            <article
              className="dashboard-role-card"
              key={application._id}
            >
              <div className="panel-heading">
                <div>
                  <span className="section-kicker">
  {application.role === 'donor'
    ? 'FOOD DONOR'
    : application.role === 'recipient'
      ? 'FOOD RECIPIENT'
      : application.role === 'volunteer'
        ? 'VOLUNTEER'
        : 'OTHER ACCOUNT'}
</span>
                  <h3>{application.organisationName || 'Individual applicant'}</h3>

                  <p>{application.name}</p>
                </div>

                <span className="status status-requested">
                  Pending
                </span>
              </div>

              <div className="admin-application-details">
                <p>
                  <strong>Email:</strong> {application.email}
                </p>

                <p>
                  <strong>Account type:</strong> {formatStatus(application.role)}
                </p>

                <p>
                  <strong>Registered:</strong> {formatDate(application.createdAt)}
                </p>
              </div>

              <label className="admin-review-label">
                Review notes

                <textarea
                  rows="2"
                  maxLength={1000}
                  value={reviewNotes[application._id] || ''}
                  onChange={event => {
                    const value = event.target.value;

                    setReviewNotes(previous => ({
                      ...previous,
                      [application._id]: value
                    }));
                  }}
                  placeholder="Optional notes about this verification decision..."
                />
              </label>

              <div className="dashboard-actions">
                <button
                  className="button button-orange"
                  type="button"
                  disabled={adminActionId === application._id}
                  onClick={() =>
                    handleVerificationReview(
                      application._id,
                      'approved'
                    )
                  }
                >
                  <CheckCircle2 size={17} />
                  {adminActionId === application._id
                    ? 'Processing...'
                    : 'Approve'}
                </button>

                <button
                  className="button button-outline"
                  type="button"
                  disabled={adminActionId === application._id}
                  onClick={() =>
                    handleVerificationReview(
                      application._id,
                      'rejected'
                    )
                  }
                >
                  <X size={17} />
                  Reject
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>

    {/* VERIFICATION HISTORY */}

    <section className="panel">
      <div className="panel-heading">
        <div>
          <h2>Verification history</h2>

          <p>
            Previously reviewed donor and recipient applications.
          </p>
        </div>
      </div>

      {adminLoading ? (
        <p>Loading verification history...</p>
      ) : adminHistory.length === 0 ? (
        <div className="empty-state">
          <ShieldCheck size={36} />

          <h3>No verification history yet.</h3>

          <p>
            Decisions you make will be recorded here.
          </p>
        </div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Organisation</th>
                <th>Applicant</th>
                <th>Account type</th>
                <th>Decision</th>
                <th>Reviewed by</th>
                <th>Review date</th>
              </tr>
            </thead>

            <tbody>
              {adminHistory.map(application => (
                <tr key={application._id}>
                  <td>
                    <strong>
                      {application.organisationName || 'Individual'}
                    </strong>
                  </td>

                  <td>{application.name}</td>

                  <td>{formatStatus(application.role)}</td>

                  <td>
                    <span
                      className={`status status-${
                        application.verificationStatus === 'approved'
                          ? 'available'
                          : 'cancelled'
                      }`}
                    >
                      {formatStatus(application.verificationStatus)}
                    </span>
                  </td>

                  <td>
                    {application.verificationReviewedBy?.name ||
                      'Administrator'}
                  </td>

                  <td>
                    {formatDate(application.verificationReviewedAt)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  </>
)}

      {/* ======================================
          DONATION FORM
      ====================================== */}

      {showForm && isDonor && verified && (
        <section
  ref={donationFormRef}
  className="panel dashboard-form-panel"
>

          <div className="panel-heading">
            <div>
              <h2>Create a food donation</h2>

              <p>
                Provide accurate information about the food you want to donate.
              </p>
            </div>

            <button
              className="text-button"
              type="button"
              onClick={() => {
                setShowForm(false);
                setFormData(initialFormData);
                setError('');
              }}
            >
              <X size={20} />
              Close
            </button>
          </div>

          <form
            onSubmit={handleSubmit}
            className="donation-form"
          >

            <label>
              Food title

              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                placeholder="e.g. Fresh vegetables"
                maxLength={120}
                required
              />
            </label>

            <label>
              Food category

              <select
                name="category"
                value={formData.category}
                onChange={handleChange}
                required
              >
                <option value="">Select category</option>

                {categories.map(category => (
                  <option
                    key={category.value}
                    value={category.value}
                  >
                    {category.label}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Quantity

              <input
                type="number"
                name="quantity"
                value={formData.quantity}
                onChange={handleChange}
                placeholder="e.g. 20"
                min="0.1"
                step="0.1"
                required
              />
            </label>

            <label>
              Measurement unit

              <select
                name="quantityUnit"
                value={formData.quantityUnit}
                onChange={handleChange}
                required
              >
                {units.map(unit => (
                  <option
                    key={unit.value}
                    value={unit.value}
                  >
                    {unit.label}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Pickup address

              <input
                type="text"
                name="pickupAddress"
                value={formData.pickupAddress}
                onChange={handleChange}
                placeholder="Enter the full collection address"
                required
              />
            </label>

            <label>
              Collection deadline

              <input
  type="datetime-local"
  name="collectionDeadline"
  value={formData.collectionDeadline}
  onChange={handleChange}
  min={getMinimumDeadline()}
  max={getMaximumDeadline()}
  required
/>
            </label>

            <label>
              Description

              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Describe the food, its condition and quantity..."
                rows="4"
                maxLength={1000}
              />
            </label>

            <label>
              Allergens

              <input
                type="text"
                name="allergens"
                value={formData.allergens}
                onChange={handleChange}
                placeholder="e.g. Milk, peanuts, wheat (comma separated)"
              />
            </label>

            <label>
              Storage conditions

              <textarea
                name="storageConditions"
                value={formData.storageConditions}
                onChange={handleChange}
                placeholder="e.g. Keep refrigerated"
                rows="3"
              />
            </label>

            <label>
              Food safety notes

              <textarea
                name="foodSafetyNotes"
                value={formData.foodSafetyNotes}
                onChange={handleChange}
                placeholder="Include relevant food safety information..."
                rows="3"
              />
            </label>

            <button
              type="submit"
              className="button button-orange"
              disabled={submitting}
            >
              {submitting
                ? 'Submitting donation...'
                : 'Publish food donation'}
            </button>

          </form>
        </section>
      )}

      {/* ======================================
          FOOTER NOTE
      ====================================== */}

      <p className="demo-warning">
        FoodLink displays donation records retrieved from its backend.
        Features that have not yet been connected to the backend are
        clearly identified as unavailable.
      </p>

    </main>
  );
}
