import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { papersService } from '../services/papers';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';
import Loading from '../components/Loading';
import StatusBadge from '../components/StatusBadge';
import { adminService } from '../services/admin';
import Modal from '../components/Modal';
import { FileText, User, Users, Calendar, Download, Trash2, Star, UserPlus, UserCheck } from 'lucide-react';

const PaperDetailsPage = () => {
  const { id } = useParams();
  const [paper, setPaper] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [users, setUsers] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedReviewer, setSelectedReviewer] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);
  const { error, success } = useToast();
  const { user, isAdmin } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const data = await papersService.getPaperById(id);
        setPaper(data);

        try {
          const reviewsData = await papersService.getPaperReviews(id);
          setReviews(Array.isArray(reviewsData) ? reviewsData : []);
        } catch (err) {
          setReviews([]);
        }
        if (isAdmin) {
          try {
            const usersData = await adminService.getUsers();
            setUsers((Array.isArray(usersData) ? usersData : usersData.users || []).filter((u) => u.role !== 'admin'));
          } catch (err) {
            console.error('Failed to load users for assignment', err);
          }
        }
      } catch (err) {
        error('Failed to load paper details');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id, error, isAdmin]);

  const handleOpenModal = () => {
    setSelectedReviewer('');
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedReviewer('');
  };

  const handleAssign = async () => {
    if (!selectedReviewer) {
      error('Please select a reviewer');
      return;
    }

    setSubmitting(true);

    try {
      await adminService.assignPaper(paper._id, {
        reviewerId: selectedReviewer,
      });
      success('Reviewer assigned successfully!');

      // Refresh paper data
      const updatedPaper = await papersService.getPaperById(id);
      setPaper(updatedPaper);

      handleCloseModal();
    } catch (err) {
      error(err.response?.data?.message || 'Failed to assign reviewer');
    } finally {
      setSubmitting(false);
    }
  };

  const getAvailableReviewers = () => {
    if (!paper) return [];

    const ownerId = typeof paper.ownerId === 'object' ? paper.ownerId._id : paper.ownerId;
    const collaboratorIds = (paper.collaborators || []).map(c => typeof c === 'object' ? c._id : c);
    const assignedIds = (paper.assignedReviewers || []).map(r => typeof r === 'object' ? r._id : r);

    return users.filter(user => {
      // Filter out admins (already done in fetch but good to doublcheck)
      if (user.role === 'admin') return false;

      // Filter out owner
      if (String(user._id) === String(ownerId)) return false;

      // Filter out collaborators
      if (collaboratorIds.some(id => String(id) === String(user._id))) return false;

      // Filter out already assigned reviewers
      if (assignedIds.some(id => String(id) === String(user._id))) return false;

      return true;
    });
  };

  const getPdfUrl = (url) => {
    if (!url) return '';
    if (url.startsWith('http')) return url;
    const baseUrl = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/api$/, '');
    return `${baseUrl}${url}`;
  };

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this paper?')) return;

    try {
      await papersService.deletePaper(id);
      success('Paper deleted successfully');
      navigate('/dashboard');
    } catch (err) {
      error('Failed to delete paper');
    }
  };

  const getOwnerName = () => {
    if (typeof paper.ownerId === 'object' && paper.ownerId?.name) {
      return paper.ownerId.name;
    }
    return 'Unknown';
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const canDelete = () => {
    if (isAdmin) return true;
    const userId = user?.id || user?._id;
    const paperOwnerId = paper.ownerId?._id || paper.ownerId;
    return userId && paperOwnerId && String(userId) === String(paperOwnerId);
  };

  if (loading) {
    return <Loading />;
  }

  if (!paper) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-semibold text-gray-900 mb-2">Paper not found</h2>
          <p className="text-gray-600">The paper you're looking for doesn't exist.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 mb-6">
          <div className="flex items-start justify-between mb-6">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-4">
                <FileText className="w-6 h-6 text-gray-600" />
                <h1 className="text-3xl font-bold text-gray-900">{paper.title}</h1>
              </div>
              {isAdmin ? (
                <div className="flex items-center gap-3">
                  <span className="text-sm font-medium text-gray-700">Status:</span>
                  <select
                    value={paper.status || 'submitted'}
                    onChange={async (e) => {
                      try {
                        const newStatus = e.target.value;
                        await adminService.updatePaperStatus(paper._id, newStatus);
                        success(`Status updated to ${newStatus.replace('_', ' ')}`);

                        // Update local state
                        setPaper(prev => ({ ...prev, status: newStatus }));

                        // If status became reviewed, we need a full refresh to potentially show the new reviewer (admin)
                        if (newStatus === 'reviewed') {
                          const updatedPaperFull = await papersService.getPaperById(id);
                          setPaper(updatedPaperFull);
                        }
                      } catch (err) {
                        error('Failed to update status');
                      }
                    }}
                    className={`text-xs font-medium rounded-full px-3 py-1.5 border-none cursor-pointer focus:ring-2 focus:ring-offset-1 focus:ring-indigo-500 outline-none appearance-none pr-8 relative bg-no-repeat bg-[right_0.5rem_center] bg-[length:1em_1em]
                      ${paper.status === 'accepted' ? 'bg-green-100 text-green-800' :
                        paper.status === 'rejected' ? 'bg-red-100 text-red-800' :
                          paper.status === 'reviewed' ? 'bg-purple-100 text-purple-800' :
                            paper.status === 'under_review' ? 'bg-yellow-100 text-yellow-800' :
                              'bg-gray-100 text-gray-800'}`}
                    style={{ backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e")` }}
                  >
                    <option value="submitted">SUBMITTED</option>
                    <option value="under_review">UNDER REVIEW</option>
                    <option value="reviewed">REVIEWED</option>
                    <option value="accepted">ACCEPTED</option>
                    <option value="rejected">REJECTED</option>
                  </select>
                </div>
              ) : (
                paper.status && <StatusBadge status={paper.status} />
              )}
            </div>
            {user && (canDelete() || isAdmin) && (
              <div className="flex gap-2">
                {isAdmin && (
                  <button
                    onClick={handleOpenModal}
                    className="px-4 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-colors flex items-center gap-2"
                  >
                    <UserPlus className="w-4 h-4" />
                    Assign Reviewer
                  </button>
                )}
                {canDelete() && (
                  <button
                    onClick={handleDelete}
                    className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors flex items-center gap-2"
                  >
                    <Trash2 className="w-4 h-4" />
                    Delete
                  </button>
                )}
              </div>
            )}
          </div>

          <div className="flex items-center gap-6 text-sm text-gray-600 mb-6 pb-6 border-b border-gray-200">
            <div className="flex items-center gap-2">
              <User className="w-4 h-4" />
              <span>
                Owner: {(() => {
                  const ownerName = getOwnerName();
                  const isMe = user && paper.ownerId && String(user.id) === String(paper.ownerId._id || paper.ownerId);
                  return isMe ? (
                    <span className="bg-blue-100 text-blue-800 px-1.5 py-0.5 rounded font-medium">{ownerName}</span>
                  ) : ownerName;
                })()}
              </span>
            </div>
            {paper.collaborators?.length > 0 && (
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4" />
                <span>
                  Collaborators: {paper.collaborators.map((c, idx) => {
                    const name = c.name || c;
                    const isMe = user && String(user.id) === String(c._id || c);
                    return (
                      <span key={idx}>
                        {isMe ? (
                          <span className="bg-blue-100 text-blue-800 px-1.5 py-0.5 rounded font-medium">{name}</span>
                        ) : name}
                        {idx < paper.collaborators.length - 1 && ', '}
                      </span>
                    );
                  })}
                </span>
              </div>
            )}
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              <span>{formatDate(paper.uploadedAt || paper.createdAt)}</span>
            </div>
          </div>

          <div className="mb-8">
            <h2 className="text-lg font-semibold text-gray-900 mb-3">Abstract</h2>
            <p className="text-gray-700 leading-relaxed">{paper.abstract}</p>
          </div>

          {isAdmin && (
            <div className="mb-8">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-lg font-semibold text-gray-900">Assigned Reviewers</h2>
                <span className="text-sm font-medium text-gray-500 bg-gray-100 px-3 py-1 rounded-full">
                  {reviews.filter(r => paper.assignedReviewers?.some(ar => String(ar._id || ar) === String(r.reviewerId._id || r.reviewerId))).length} / {paper.assignedReviewers?.length || 0} Reviewed
                </span>
              </div>
              {paper.assignedReviewers && paper.assignedReviewers.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                  {paper.assignedReviewers.map((reviewer) => {
                    const isReviewed = reviews.some(r => String(r.reviewerId._id || r.reviewerId) === String(reviewer._id || reviewer));
                    return (
                      <div key={typeof reviewer === 'object' ? reviewer._id : reviewer} className="flex flex-col gap-2 p-3 bg-gray-50 rounded-lg border border-gray-100">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-medium text-sm">
                            {typeof reviewer === 'object' ? reviewer.name.charAt(0).toUpperCase() : 'U'}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-gray-900 truncate">
                              {typeof reviewer === 'object' ? reviewer.name : 'Unknown'}
                            </p>
                            {typeof reviewer === 'object' && reviewer.email && (
                              <p className="text-xs text-gray-500 truncate">{reviewer.email}</p>
                            )}
                          </div>
                        </div>
                        <div className={`text-xs font-medium px-2 py-1 rounded w-fit self-end ${isReviewed ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                          {isReviewed ? 'Review Submitted' : 'Pending Review'}
                        </div>
                      </div>
                    )
                  })}
                </div>
              ) : (
                <p className="text-gray-500 italic text-sm">No reviewers assigned yet.</p>
              )}
            </div>
          )}

          {paper.pdfUrl && (
            <div className="mb-8">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-gray-900">Paper Document</h2>
                <a
                  href={getPdfUrl(paper.pdfUrl)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors flex items-center gap-2 text-sm font-medium"
                >
                  <Download className="w-4 h-4" />
                  Download PDF
                </a>
              </div>

              <div className="w-full h-[800px] bg-gray-100 rounded-xl border border-gray-200 overflow-hidden">
                <iframe
                  src={getPdfUrl(paper.pdfUrl)}
                  className="w-full h-full"
                  title="Paper Preview"
                />
              </div>
            </div>
          )}

          {reviews.length > 0 && (
            <div>
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Reviews</h2>
              <div className="space-y-4">
                {reviews.map((review) => (
                  <div key={review._id} className="border border-gray-200 rounded-lg p-6">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <User className="w-4 h-4 text-gray-600" />
                        <span className="font-medium text-gray-900">
                          {typeof review.reviewerId === 'object'
                            ? review.reviewerId.name
                            : 'Reviewer'}
                        </span>
                      </div>
                      <div className="flex items-center gap-1 text-yellow-600">
                        <Star className="w-4 h-4 fill-current" />
                        <span className="font-medium">{review.rating}/5</span>
                      </div>
                    </div>
                    <p className="text-gray-700 leading-relaxed">{review.comments}</p>
                    <p className="text-xs text-gray-500 mt-3">
                      {formatDate(review.createdAt)}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        title="Assign Reviewer"
      >
        <div className="space-y-4">
          <div className="bg-gray-50 p-4 rounded-lg">
            <h3 className="font-medium text-gray-900 mb-1">{paper.title}</h3>
            <p className="text-sm text-gray-600 line-clamp-2">{paper.abstract}</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select Reviewer
            </label>
            <select
              value={selectedReviewer}
              onChange={(e) => setSelectedReviewer(e.target.value)}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-900 focus:border-transparent outline-none transition-all"
            >
              <option value="">Choose a reviewer...</option>
              {getAvailableReviewers().map((user) => (
                <option key={user._id} value={user._id}>
                  {user.name} ({user.email})
                </option>
              ))}
            </select>
          </div>

          <div className="flex gap-3 pt-4">
            <button
              onClick={handleAssign}
              disabled={submitting || !selectedReviewer}
              className="flex-1 py-2.5 bg-gray-900 text-white rounded-lg font-medium hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {submitting ? 'Assigning...' : 'Assign Reviewer'}
            </button>
            <button
              onClick={handleCloseModal}
              className="px-6 py-2.5 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      </Modal>
    </div >
  );
};

export default PaperDetailsPage;
