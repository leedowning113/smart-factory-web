import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { fetchNotice } from "../api";

function formatDateTime(dateString) {
  return new Date(dateString).toLocaleString("ko-KR");
}

function getNoticeStatusLabel(noticeStatus) {
  return noticeStatus === "URGENT" ? "긴급 공지" : "공지";
}

export default function NoticeDetailPage() {
  const { id } = useParams();
  const [notice, setNotice] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const loadNotice = async () => {
      try {
        const data = await fetchNotice(id);
        if (isMounted) {
          setNotice(data);
          setError("");
        }
      } catch (requestError) {
        if (isMounted) {
          setError("게시글을 불러오지 못했습니다.");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadNotice();

    return () => {
      isMounted = false;
    };
  }, [id]);

  if (loading) {
    return <p className="message">게시글을 불러오는 중입니다...</p>;
  }

  if (error) {
    return <p className="message error">{error}</p>;
  }

  return (
    <section>
      <div className="section-header">
        <div>
          <p className="eyebrow">Notice Detail</p>
          <h2>{notice.title}</h2>
        </div>
        <Link className="action-button muted" to="/">
          돌아가기
        </Link>
      </div>

      <article className="notice-panel">
        <div className="notice-meta">
          <span>상태: {getNoticeStatusLabel(notice.notice_status)}</span>
          <span>분류: {notice.category}</span>
          <span>작성자: {notice.author_name}</span>
          <span>작성일: {formatDateTime(notice.created_at)}</span>
        </div>
        <div className="notice-content">{notice.content}</div>
      </article>
    </section>
  );
}
