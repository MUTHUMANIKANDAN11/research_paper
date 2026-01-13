import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { papersService } from '../services/papers';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';
import Loading from '../components/Loading';
import StatusBadge from '../components/StatusBadge';
import { FileText, User, Calendar, Download, Trash2, Star } from 'lucide-react';

const PaperDetailsPage = () => {
  const { id } = useParams();
  const [paper, setPaper] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const { error, success } = useToast();
  const { user, isAdmin } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const paperData = await papersService.getPaperById(id);
        setPaper(paperData.paper);

        try {
          const reviewsData = await papersService.getPaperReviews(id);
          setReviews(reviewsData.reviews || []);
        } catch (err) {
          setReviews([]);
        }
      } catch (err) {
        error('Failed to load paper details');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id, error]);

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
    if (typeof paper.ownerId === 'object') {
      return paper.ownerId._id === user?._id;
    }
    return paper.ownerId === user?._id;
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
              {paper.status && <StatusBadge status={paper.status} />}
            </div>
            {user && canDelete() && (
              <button
                onClick={handleDelete}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors flex items-center gap-2"
              >
                <Trash2 className="w-4 h-4" />
                Delete
              </button>
            )}
          </div>

          <div className="flex items-center gap-6 text-sm text-gray-600 mb-6 pb-6 border-b border-gray-200">
            <div className="flex items-center gap-2">
              <User className="w-4 h-4" />
              <span>{getOwnerName()}</span>
            </div>
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              <span>{formatDate(paper.uploadedAt || paper.createdAt)}</span>
            </div>
          </div>

          <div className="mb-8">
            <h2 className="text-lg font-semibold text-gray-900 mb-3">Abstract</h2>
            <p className="text-gray-700 leading-relaxed">{paper.abstract}</p>
          </div>

          {paper.pdfUrl && (
            <div className="mb-8">
              <h2 className="text-lg font-semibold text-gray-900 mb-3">View PDF</h2>
              <div className="flex gap-3">
                <a
                  href={`${import.meta.env.VITE_API_BASE || 'http://localhost:5000'}${paper.pdfUrl}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-colors flex items-center gap-2"
                >
                  <Download className="w-4 h-4" />
                  View PDF
                </a>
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
    </div>
  );
};

export default PaperDetailsPage;
