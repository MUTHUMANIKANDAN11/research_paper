import { useState, useEffect } from 'react';
import { papersService } from '../services/papers';
import { useToast } from '../context/ToastContext';
import PaperCard from '../components/PaperCard';
import Loading from '../components/Loading';
import EmptyState from '../components/EmptyState';
import { FileText } from 'lucide-react';

const BrowsePapersPage = () => {
  const [papers, setPapers] = useState([]);
  const [loading, setLoading] = useState(true);
  const { error } = useToast();

  useEffect(() => {
    const fetchPapers = async () => {
      try {
        const data = await papersService.getApprovedPapers();
        setPapers(Array.isArray(data) ? data : []);
      } catch (err) {
        error('Failed to load papers');
      } finally {
        setLoading(false);
      }
    };

    fetchPapers();
  }, [error]);

  if (loading) {
    return <Loading />;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Browse Research Papers</h1>
          <p className="text-gray-600">
            Explore our collection of peer-reviewed research papers
          </p>
        </div>

        {papers.length === 0 ? (
          <div className="bg-white rounded-lg border border-gray-200 p-12">
            <EmptyState
              icon={FileText}
              title="No papers available"
              description="There are no approved papers to display at this time."
            />
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {papers.map((paper) => (
              <PaperCard key={paper._id} paper={paper} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default BrowsePapersPage;
