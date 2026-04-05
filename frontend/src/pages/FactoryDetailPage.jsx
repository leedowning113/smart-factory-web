import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { fetchFactory } from "../api";
import { getStatusLabel } from "../statusLabels";

export default function FactoryDetailPage() {
  const { id } = useParams();
  const [factory, setFactory] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const loadFactory = async () => {
      try {
        const data = await fetchFactory(id);
        if (isMounted) {
          setFactory(data);
          setError("");
        }
      } catch (requestError) {
        if (isMounted) {
          setError("상세 정보를 불러오지 못했습니다.");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadFactory();
    const timer = setInterval(loadFactory, 5000);

    return () => {
      isMounted = false;
      clearInterval(timer);
    };
  }, [id]);

  if (loading) {
    return <p className="message">공장 상세 정보를 불러오는 중입니다...</p>;
  }

  if (error) {
    return <p className="message error">{error}</p>;
  }

  return (
    <section>
      <div className="section-header">
        <div>
          <p className="eyebrow">Factory Detail</p>
          <h2>{factory.name}</h2>
        </div>
        <Link className="action-button muted" to="/">
          대시보드로 돌아가기
        </Link>
      </div>

      <div className="detail-panel">
        <div className="detail-row">
          <span>위치</span>
          <strong>{factory.location}</strong>
        </div>
        <div className="detail-row">
          <span>상태</span>
          <strong>{getStatusLabel(factory.status)}</strong>
        </div>
        <div className="detail-row">
          <span>생산율</span>
          <strong>{factory.production_rate}%</strong>
        </div>
        <div className="detail-row">
          <span>생산 목표</span>
          <strong>{factory.production_target}</strong>
        </div>
        <div className="detail-row">
          <span>현재 생산량</span>
          <strong>{factory.current_output}</strong>
        </div>
        <div className="detail-row">
          <span>라인 수</span>
          <strong>{factory.line_count}</strong>
        </div>
        <div className="detail-row">
          <span>담당자</span>
          <strong>{factory.manager_name}</strong>
        </div>
        <div className="detail-row">
          <span>최근 갱신</span>
          <strong>{new Date(factory.updated_at).toLocaleString()}</strong>
        </div>
      </div>
    </section>
  );
}
