import { useEffect, useState } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { getEngagement } from '../../services/engagementService.js';
import Layout from '../../components/Layout/Layout.jsx';
import './Engagement.css';

const Engagement = () => {
  const [engagement, setEngagement] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchEngagement = async () => {
      try {
        const data = await getEngagement();
        setEngagement(data.sort((a, b) => new Date(a.date) - new Date(b.date)));
      } catch (error) {
        console.error('Error fetching engagement:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchEngagement();
  }, []);

  if (loading) return <Layout><div>Loading...</div></Layout>;

  const chartData = engagement.map(record => ({
    date: new Date(record.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    score: record.score
  }));

  const avgEngagement = engagement.length > 0
    ? (engagement.reduce((sum, e) => sum + e.score, 0) / engagement.length).toFixed(1)
    : 0;

  return (
    <Layout>
      <div className="page-container">
        <h1>Engagement</h1>
        <div className="engagement-summary">
          <div className="summary-card">
            <h3>Average Engagement</h3>
            <p className="summary-value">{avgEngagement}/100</p>
          </div>
          <div className="summary-card">
            <h3>Total Records</h3>
            <p className="summary-value">{engagement.length}</p>
          </div>
        </div>
        <div className="chart-container">
          <h2>Engagement Over Time</h2>
          {engagement.length > 0 ? (
            <ResponsiveContainer width="100%" height={400}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis domain={[0, 100]} />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="score" stroke="#2563eb" strokeWidth={2} name="Engagement Score" />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="no-data">No engagement data available</div>
          )}
        </div>
        <div className="engagement-list">
          <h2>Recent Records</h2>
          <table className="engagement-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Score</th>
                <th>Notes</th>
              </tr>
            </thead>
            <tbody>
              {engagement.length === 0 ? (
                <tr>
                  <td colSpan="3" className="no-data">No engagement records found</td>
                </tr>
              ) : (
                engagement.slice().reverse().map((record) => (
                  <tr key={record._id}>
                    <td>{new Date(record.date).toLocaleDateString()}</td>
                    <td>
                      <span className="score-badge">{record.score}/100</span>
                    </td>
                    <td>{record.notes || '-'}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </Layout>
  );
};

export default Engagement;
