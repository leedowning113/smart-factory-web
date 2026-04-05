import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { fetchDashboard } from "../api";
import { getStatusLabel } from "../statusLabels";

function getNoticeStatusLabel(noticeStatus) {
  return noticeStatus === "URGENT" ? "긴급 공지" : "공지";
}

function formatDate(dateString) {
  return new Date(dateString).toLocaleDateString("ko-KR");
}

export default function DashboardPage() {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const loadDashboard = async () => {
      try {
        const data = await fetchDashboard();
        if (isMounted) {
          setDashboard(data);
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

    loadDashboard();
    const timer = setInterval(loadDashboard, 5000);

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
          <p className="eyebrow">Dashboard</p>
          <h2>공장 운영 요약</h2>
        </div>
        <Link className="action-button muted" to="/">
          메인으로 이동
        </Link>
      </div>

      <div className="summary-grid">
        <article className="summary-card">
          <span>평균 생산율</span>
          <strong>{dashboard.average_production_rate}%</strong>
        </article>
        <article className="summary-card">
          <span>가동 공장 수</span>
          <strong>{dashboard.running_count}</strong>
        </article>
        <article className="summary-card">
          <span>전체 공장 수</span>
          <strong>{dashboard.total_count}</strong>
        </article>
      </div>

      <div className="dashboard-layout">
        <div className="detail-panel">
          <h3>상태별 공장 수</h3>
          {dashboard.status_counts.map((item) => (
            <div key={item.status} className="detail-row">
              <span>{getStatusLabel(item.status)}</span>
              <strong>{item.count}</strong>
            </div>
          ))}
        </div>

        <div className="detail-panel urgent-panel">
          <div className="panel-title-row">
            <h3>긴급 공지</h3>
            <Link className="inline-link" to="/board">
              게시판 보기
            </Link>
          </div>
          {dashboard.urgent_notices.length === 0 ? (
            <p className="message">현재 등록된 긴급 공지가 없습니다.</p>
          ) : (
            dashboard.urgent_notices.map((notice) => (
              <Link key={notice.id} to={`/board/${notice.id}`} className="urgent-notice-item">
                <div className="urgent-top">
                  <span className="notice-status urgent">
                    {getNoticeStatusLabel(notice.notice_status)}
                  </span>
                  <span className="urgent-date">{formatDate(notice.created_at)}</span>
                </div>
                <strong>{notice.title}</strong>
                <p>
                  {notice.category} | {notice.author_name}
                </p>
              </Link>
            ))
          )}
        </div>
      </div>
    </section>
  );
}
