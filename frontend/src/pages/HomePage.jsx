import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { fetchDashboard, fetchFactories } from "../api";
import { getStatusLabel } from "../statusLabels";

export default function HomePage() {
  const [factories, setFactories] = useState([]);
  const [urgentNotice, setUrgentNotice] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const loadData = async () => {
      try {
        const [factoryData, dashboardData] = await Promise.all([
          fetchFactories(),
          fetchDashboard(),
        ]);

        if (isMounted) {
          setFactories(factoryData);
          setUrgentNotice(dashboardData.urgent_notices?.[0] || null);
          setError("");
        }
      } catch (requestError) {
        if (isMounted) {
          setError("대시보드 데이터를 불러오지 못했습니다.");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadData();
    const timer = setInterval(loadData, 5000);

    return () => {
      isMounted = false;
      clearInterval(timer);
    };
  }, []);

  if (loading) {
    return <p className="message">대시보드를 불러오는 중입니다...</p>;
  }

  if (error) {
    return <p className="message error">{error}</p>;
  }

  return (
    <section>
      <div className="section-header">
        <div>
          <h2>대시보드</h2>
        </div>
        <div className="section-actions">
          <Link className="action-button" to="/dashboard">
            전체 요약 보기
          </Link>
        </div>
      </div>

      <div className="card-grid">
        {factories.map((factory) => (
          <Link key={factory.id} to={`/factory/${factory.id}`} className="factory-card">
            <div className="card-top">
              <h3>{factory.name}</h3>
              <span className={`status-badge ${factory.status.toLowerCase()}`}>
                {getStatusLabel(factory.status)}
              </span>
            </div>
            <p>{factory.location}</p>
            <dl className="card-stats">
              <div>
                <dt>생산율</dt>
                <dd>{factory.production_rate}%</dd>
              </div>
              <div>
                <dt>목표</dt>
                <dd>{factory.production_target}</dd>
              </div>
            </dl>
          </Link>
        ))}
      </div>

      {urgentNotice ? (
        <Link to={`/board/${urgentNotice.id}`} className="home-urgent-card">
          <div className="home-urgent-title-row">
            <h3>전사 긴급 공지</h3>
            <span>›</span>
          </div>
          <p>[긴급 공지] {urgentNotice.title}</p>
        </Link>
      ) : null}
    </section>
  );
}
