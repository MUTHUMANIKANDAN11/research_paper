import { Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { papersService } from '../../services/papers';
import { useToast } from '../../context/ToastContext';
import PaperCard from '../../components/PaperCard';
import Loading from '../../components/Loading';
import EmptyState from '../../components/EmptyState';
import { FileText, Eye, Users, UserCheck, UserPlus } from 'lucide-react';
import { adminService } from '../../services/admin';
import Modal from '../../components/Modal';

const ManagePapersPage = () => {
  const [papers, setPapers] = useState([]);
  const [users, setUsers] = useState([]);
  const [selectedPaper, setSelectedPaper] = useState(null);
  const [selectedReviewer, setSelectedReviewer] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);
  const { error, success } = useToast();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [papersData, usersData] = await Promise.all([
          papersService.getAllPapers(),
          adminService.getUsers(),
        ]);
        setPapers(Array.isArray(papersData) ? papersData : []);
        setUsers((Array.isArray(usersData) ? usersData : usersData.users || []).filter((u) => u.role !== 'admin'));
      } catch (err) {
        error('Failed to load data');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [error]);

  const handleOpenModal = (paper) => {
    setSelectedPaper(paper);
    setSelectedReviewer('');
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedPaper(null);
    setSelectedReviewer('');
  };

  const handleAssign = async () => {
    if (!selectedReviewer) {
      error('Please select a reviewer');
      return;
    }

    setSubmitting(true);

    try {
      await adminService.assignPaper(selectedPaper._id, {
        reviewerId: selectedReviewer,
      });
      success('Reviewer assigned successfully!');

      // Refresh papers to show new assignment
      const updatedPapers = await papersService.getAllPapers();
      setPapers(Array.isArray(updatedPapers) ? updatedPapers : []);

      handleCloseModal();
    } catch (err) {
      error(err.response?.data?.message || 'Failed to assign reviewer');
    } finally {
      setSubmitting(false);
    }
  };

  const getAvailableReviewers = () => {
    if (!selectedPaper) return [];

    const ownerId = typeof selectedPaper.ownerId === 'object' ? selectedPaper.ownerId._id : selectedPaper.ownerId;
    const collaboratorIds = (selectedPaper.collaborators || []).map(c => typeof c === 'object' ? c._id : c);
    const assignedIds = (selectedPaper.assignedReviewers || []).map(r => typeof r === 'object' ? r._id : r);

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

  if (loading) {
    return <Loading />;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Manage Papers</h1>
          <p className="text-gray-600">View and manage all submitted research papers</p>
        </div>

        {papers.length === 0 ? (
          <div className="bg-white rounded-lg border border-gray-200 p-12">
            <EmptyState
              icon={FileText}
              title="No papers found"
              description="No papers have been submitted yet."
            />
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Paper Details
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Authors
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Reviewers
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {papers.map((paper) => (
                    <tr key={paper._id} className="hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <div className="flex items-center">
                          <div className="flex-shrink-0 h-10 w-10 bg-gray-100 rounded-lg flex items-center justify-center">
                            <FileText className="h-5 w-5 text-gray-500" />
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900 line-clamp-1">{paper.title}</div>
                            <div className="text-sm text-gray-500 line-clamp-1">{paper.abstract}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex flex-col gap-1">
                          <div className="flex items-center gap-1.5 text-sm font-medium text-gray-900">
                            <span className="w-1.5 h-1.5 bg-gray-900 rounded-full"></span>
                            {typeof paper.ownerId === 'object' ? paper.ownerId.name : 'Unknown'}
                          </div>
                          {paper.collaborators?.map((collab) => (
                            <div key={typeof collab === 'object' ? collab._id : collab} className="flex items-center gap-1.5 text-sm text-gray-600 pl-3">
                              <span className="w-1 h-1 bg-gray-400 rounded-full"></span>
                              {typeof collab === 'object' ? collab.name : 'Unknown'}
                            </div>
                          ))}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex flex-col gap-2">
                          {paper.assignedReviewers && paper.assignedReviewers.length > 0 ? (
                            <div className="flex flex-col gap-1">
                              {paper.assignedReviewers.map((reviewer) => (
                                <div key={typeof reviewer === 'object' ? reviewer._id : reviewer} className="flex items-center gap-1.5 text-sm text-gray-600">
                                  <UserCheck className="w-3.5 h-3.5 text-gray-400" />
                                  {typeof reviewer === 'object' ? reviewer.name : 'Unknown'}
                                </div>
                              ))}
                            </div>
                          ) : (
                            <span className="text-sm text-gray-400 italic">No reviewers assigned</span>
                          )}
                          <button
                            onClick={() => handleOpenModal(paper)}
                            className="bg-gray-50 text-gray-600 hover:bg-gray-100 hover:text-gray-900 border border-gray-200 text-xs font-medium px-2 py-1.5 rounded flex items-center justify-center gap-1 w-fit mt-1 transition-colors"
                          >
                            <UserPlus className="w-3 h-3" />
                            Assign
                          </button>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium 
                            ${paper.status === 'accepted' ? 'bg-green-100 text-green-800' :
                              paper.status === 'rejected' ? 'bg-red-100 text-red-800' :
                                paper.status === 'reviewed' ? 'bg-purple-100 text-purple-800' :
                                  paper.status === 'under_review' ? 'bg-yellow-100 text-yellow-800' :
                                    'bg-gray-100 text-gray-800'}`}
                        >
                          {paper.status ? paper.status.replace('_', ' ').toUpperCase() : 'SUBMITTED'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <Link
                          to={`/papers/${paper._id}`}
                          className="text-blue-600 hover:text-blue-900 flex items-center gap-1"
                        >
                          <Eye className="w-4 h-4" />
                          View Paper
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        <Modal
          isOpen={isModalOpen}
          onClose={handleCloseModal}
          title="Assign Reviewer"
        >
          {selectedPaper && (
            <div className="space-y-4">
              <div className="bg-gray-50 p-4 rounded-lg">
                <h3 className="font-medium text-gray-900 mb-1">{selectedPaper.title}</h3>
                <p className="text-sm text-gray-600 line-clamp-2">{selectedPaper.abstract}</p>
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
          )}
        </Modal>
      </div>
    </div>
  );
};

export default ManagePapersPage;
