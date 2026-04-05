import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { fetchNotices } from "../api";

function formatDate(dateString) {
  return new Date(dateString).toLocaleDateString("ko-KR");
}

function getNoticeStatusLabel(noticeStatus) {
  return noticeStatus === "URGENT" ? "긴급 공지" : "공지";
}

export default function BoardPage() {
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const loadNotices = async () => {
      try {
        const data = await fetchNotices();
        if (isMounted) {
          setNotices(data);
          setError("");
        }
      } catch (requestError) {
        if (isMounted) {
          setError("게시판 목록을 불러오지 못했습니다.");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadNotices();

    return () => {
      isMounted = false;
    };
  }, []);

  if (loading) {
    return <p className="message">게시판을 불러오는 중입니다...</p>;
  }

  if (error) {
    return <p className="message error">{error}</p>;
  }

  return (
    <section>
      <div className="section-header">
        <div>
          <p className="eyebrow">Board</p>
          <h2>전사 게시판</h2>
        </div>
        <div className="section-actions">
          <Link className="action-button muted" to="/">
            대시보드로 이동
          </Link>
          <Link className="action-button" to="/board/write">
            글 작성
          </Link>
        </div>
      </div>

      <div className="board-table">
        <div className="board-head board-row">
          <span>상태</span>
          <span>분류 / 제목</span>
          <span>작성자</span>
          <span>작성일</span>
        </div>

        {notices.map((notice) => (
          <Link key={notice.id} to={`/board/${notice.id}`} className="board-row board-link">
            <span className={`notice-status ${notice.notice_status === "URGENT" ? "urgent" : ""}`}>
              {getNoticeStatusLabel(notice.notice_status)}
            </span>
            <span className="board-title">
              [{notice.category}] {notice.title}
            </span>
            <span>{notice.author_name}</span>
            <span>{formatDate(notice.created_at)}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
