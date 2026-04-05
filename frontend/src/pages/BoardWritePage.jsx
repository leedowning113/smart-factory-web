import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { createNotice } from "../api";

const initialForm = {
  title: "",
  author_name: "",
  category: "",
  notice_status: "NOTICE",
  content: "",
};

export default function BoardWritePage() {
  const [form, setForm] = useState(initialForm);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (!form.title || !form.author_name || !form.category || !form.content) {
      setError("모든 항목을 입력해 주세요.");
      return;
    }

    try {
      setSubmitting(true);
      setError("");
      await createNotice(form);
      navigate("/board");
    } catch (requestError) {
      setError("게시글 등록에 실패했습니다.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section>
      <div className="section-header">
        <div>
          <p className="eyebrow">Board Write</p>
          <h2>게시글 작성</h2>
        </div>
        <Link className="action-button muted" to="/board">
          게시판으로 돌아가기
        </Link>
      </div>

      <form className="form-panel" onSubmit={handleSubmit}>
        <label className="form-field">
          <span>제목</span>
          <input name="title" value={form.title} onChange={handleChange} />
        </label>

        <div className="form-grid">
          <label className="form-field">
            <span>작성자</span>
            <input name="author_name" value={form.author_name} onChange={handleChange} />
          </label>
          <label className="form-field">
            <span>분류</span>
            <input name="category" value={form.category} onChange={handleChange} />
          </label>
          <label className="form-field">
            <span>상태</span>
            <select name="notice_status" value={form.notice_status} onChange={handleChange}>
              <option value="NOTICE">공지</option>
              <option value="URGENT">긴급 공지</option>
            </select>
          </label>
        </div>

        <label className="form-field">
          <span>내용</span>
          <textarea name="content" value={form.content} onChange={handleChange} rows="8" />
        </label>

        {error ? <p className="message error">{error}</p> : null}

        <div className="form-actions">
          <button className="action-button" type="submit" disabled={submitting}>
            {submitting ? "등록 중..." : "등록하기"}
          </button>
        </div>
      </form>
    </section>
  );
}
