import { useEffect, useState } from 'react';
import { getSubmissions } from '../../services/submissionService.js';
import { getEngagement } from '../../services/engagementService.js';
import Layout from '../../components/Layout/Layout.jsx';
import './Alerts.css';

const Alerts = () => {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAlerts = async () => {
      try {
        const [submissions, engagement] = await Promise.all([
          getSubmissions(),
          getEngagement()
        ]);

        const alertsList = [];

        // Check for poor performance (<= 37%)
        submissions.forEach(submission => {
          if (submission.marks !== null && submission.marks !== undefined) {
            const maxMarks = submission.assignmentId?.maxMarks || submission.quizId?.maxMarks || 100;
            const percentage = (submission.marks / maxMarks) * 100;
            if (percentage <= 37) {
              alertsList.push({
                type: 'poor_performance',
                title: `Poor Performance: ${submission.assignmentId?.title || submission.quizId?.title}`,
                message: `You scored ${submission.marks}/${maxMarks} (${percentage.toFixed(1)}%)`,
                date: submission.gradedAt || submission.submittedAt,
                severity: 'warning'
              });
            }
          }
        });

        // Check for low engagement (below 70%)
        engagement.forEach(eng => {
          if (eng.score < 70) {
            alertsList.push({
              type: 'low_engagement',
              title: 'Low Engagement',
              message: `Your engagement score is ${eng.score}/100`,
              date: eng.date,
              severity: 'warning'
            });
          }
        });

        // Sort by date (newest first)
        alertsList.sort((a, b) => new Date(b.date) - new Date(a.date));
        setAlerts(alertsList);
      } catch (error) {
        console.error('Error fetching alerts:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchAlerts();
  }, []);

  if (loading) return <Layout><div>Loading...</div></Layout>;

  return (
    <Layout>
      <div className="page-container">
        <h1>Performance Alerts</h1>
        {alerts.length === 0 ? (
          <div className="no-alerts">
            <p>No alerts at this time. Keep up the good work!</p>
          </div>
        ) : (
          <div className="alerts-list">
            {alerts.map((alert, index) => (
              <div key={index} className={`alert-card ${alert.severity}`}>
                <div className="alert-icon">
                  {alert.severity === 'warning' && '⚠️'}
                </div>
                <div className="alert-content">
                  <h3>{alert.title}</h3>
                  <p>{alert.message}</p>
                  <span className="alert-date">
                    {new Date(alert.date).toLocaleDateString()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
};

export default Alerts;
