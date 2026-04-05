import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { fetchFactories, fetchFactory, updateFactory } from "../api";

const initialForm = {
  status: "RUNNING",
  production_rate: "",
  production_target: "",
  current_output: "",
  line_count: "",
  manager_name: "",
};

export default function AdminPage() {
  const [factories, setFactories] = useState([]);
  const [selectedFactoryId, setSelectedFactoryId] = useState("");
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const loadFactories = async () => {
      try {
        const data = await fetchFactories();
        if (!isMounted) {
          return;
        }

        setFactories(data);
        if (data.length > 0) {
          setSelectedFactoryId(String(data[0].id));
        }
      } catch (requestError) {
        if (isMounted) {
          setError("공장 목록을 불러오지 못했습니다.");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadFactories();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (!selectedFactoryId) {
      return;
    }

    let isMounted = true;

    const loadFactory = async () => {
      try {
        const data = await fetchFactory(selectedFactoryId);
        if (!isMounted) {
          return;
        }

        setForm({
          status: data.status,
          production_rate: data.production_rate,
          production_target: data.production_target,
          current_output: data.current_output,
          line_count: data.line_count,
          manager_name: data.manager_name,
        });
        setError("");
        setMessage("");
      } catch (requestError) {
        if (isMounted) {
          setError("선택한 공장 정보를 불러오지 못했습니다.");
        }
      }
    };

    loadFactory();

    return () => {
      isMounted = false;
    };
  }, [selectedFactoryId]);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (!selectedFactoryId) {
      setError("공장을 먼저 선택해 주세요.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setMessage("");

      await updateFactory(selectedFactoryId, {
        status: form.status,
        production_rate: Number(form.production_rate),
        production_target: Number(form.production_target),
        current_output: Number(form.current_output),
        line_count: Number(form.line_count),
        manager_name: form.manager_name,
      });

      setMessage("공장 정보가 저장되었습니다.");
    } catch (requestError) {
      setError("공장 정보 저장에 실패했습니다.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <p className="message">관리자 페이지를 불러오는 중입니다...</p>;
  }

  return (
    <section>
      <div className="section-header">
        <div>
          <p className="eyebrow">Admin</p>
          <h2>관리자 페이지</h2>
        </div>
        <Link className="action-button muted" to="/">
          대시보드로 이동
        </Link>
      </div>

      <form className="form-panel" onSubmit={handleSubmit}>
        <label className="form-field">
          <span>공장 선택</span>
          <select
            name="factory_id"
            value={selectedFactoryId}
            onChange={(event) => setSelectedFactoryId(event.target.value)}
          >
            {factories.map((factory) => (
              <option key={factory.id} value={factory.id}>
                {factory.name} ({factory.location})
              </option>
            ))}
          </select>
        </label>

        <div className="form-grid">
          <label className="form-field">
            <span>상태</span>
            <select name="status" value={form.status} onChange={handleChange}>
              <option value="RUNNING">가동중</option>
              <option value="MAINTENANCE">보수중</option>
              <option value="STOPPED">중단</option>
            </select>
          </label>

          <label className="form-field">
            <span>생산 목표</span>
            <input
              name="production_target"
              type="number"
              value={form.production_target}
              onChange={handleChange}
            />
          </label>

          <label className="form-field">
            <span>현재 생산량</span>
            <input
              name="current_output"
              type="number"
              value={form.current_output}
              onChange={handleChange}
            />
          </label>

          <label className="form-field">
            <span>라인 수</span>
            <input
              name="line_count"
              type="number"
              value={form.line_count}
              onChange={handleChange}
            />
          </label>

          <label className="form-field">
            <span>담당자</span>
            <input
              name="manager_name"
              value={form.manager_name}
              onChange={handleChange}
            />
          </label>
        </div>

        {message ? <p className="message success">{message}</p> : null}
        {error ? <p className="message error">{error}</p> : null}

        <div className="form-actions">
          <button className="action-button" type="submit" disabled={saving}>
            {saving ? "저장 중..." : "저장하기"}
          </button>
        </div>
      </form>
    </section>
  );
}
